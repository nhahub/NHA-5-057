const Memory = require("../models/memory.model.js");
const Experience = require("../models/experience.model.js");
const Trip = require("../models/trip.model.js");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const { logAudit } = require("../utils/audit");
const { uploadToCloudinary, deleteUploadedImages } = require("../services/cloudinary.service");
const { isMemoryStaff, buildMemoryListFilter, canViewMemory } = require("../utils/memory-visibility");

const parseImages = (v) => {
  if (Array.isArray(v) || typeof v !== "string") return v;
  try {
    const p = JSON.parse(v);
    return Array.isArray(p) ? p : [v];
  } catch {
    return [v];
  }
};
const validUrls = (arr) =>
  arr.every((u) => {
    try {
      return ["http:", "https:"].includes(new URL(u).protocol);
    } catch {
      return false;
    }
  });

exports.createMemory = catchAsync(async (req, res, next) => {
  let { experience, tripId, title, description, images, image, rating } = req.body;
  images = parseImages(images);
  const uploaded = [];
  if (!images?.length && !image && !req.file) return next(new AppError("Please provide an image file or image URL", 400));
  const urls = images?.length ? images : image ? [image] : [];
  if (!req.file && !req.files?.length && !validUrls(urls))
    return next(new AppError("Images must be valid HTTP or HTTPS URLs", 400));
  if (!experience || !title || !description)
    return next(new AppError("Please provide all required fields (experience, title, description, image, rating)", 400));

  const numRating = rating !== undefined && rating !== null && rating !== "" ? Number(rating) : 5;
  if (isNaN(numRating) || numRating < 1 || numRating > 5)
    return next(new AppError("Rating must be a number between 1 and 5", 400));
  if (!(await Experience.findOne({ _id: experience, isActive: true }))) return next(new AppError("Experience not found", 404));

  let linkedTrip = null;
  if (tripId) {
    linkedTrip = await Trip.findOne({ _id: tripId, user: req.user.id, isActive: true });
    if (!linkedTrip) return next(new AppError("Trip not found or you are not authorized to link it", 404));
    if (!linkedTrip.experiences.map(String).includes(String(experience)))
      return next(new AppError("The selected experience is not part of this trip", 400));
  }

  if (req.file) {
    uploaded.push(await uploadToCloudinary(req.file.buffer, "echo-egypt/memories"));
    images = uploaded.map((a) => a.url);
  } else if (req.files?.length) {
    const r = await Promise.allSettled(req.files.map((f) => uploadToCloudinary(f.buffer, "echo-egypt/memories")));
    uploaded.push(...r.filter((x) => x.status === "fulfilled").map((x) => x.value));
    const failed = r.find((x) => x.status === "rejected");
    if (failed) {
      await deleteUploadedImages(uploaded);
      throw failed.reason;
    }
    images = uploaded.map((a) => a.url);
  } else if (image && !images?.length) images = [image];

  try {
    const memory = await Memory.create({
      user: req.user.id,
      experience,
      ...(linkedTrip && { trip: linkedTrip._id }),
      title,
      description,
      images,
      imageAssets: uploaded.map(({ url, publicId }) => ({ url, publicId })),
      rating: numRating,
    });
    res.status(201).json({ status: "success", data: { memory } });
  } catch (err) {
    await deleteUploadedImages(uploaded);
    throw err;
  }
});

async function listMemories(req, res, { staffModerationView = false } = {}) {
  const { experience, user, search, moderationStatus, all } = req.query;
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const staffAll = (staffModerationView || Boolean(all)) && isMemoryStaff(req.user?.role);
  const includeInactive = staffModerationView && req.query.includeInactive === "true";
  const filter = buildMemoryListFilter(req.user?.role, staffAll, includeInactive);

  if (staffAll && ["approved", "flagged", "hidden"].includes(moderationStatus)) filter.moderationStatus = moderationStatus;
  if (experience) filter.experience = experience;
  if (user) filter.user = user;
  if (search) {
    const term = String(search)
      .slice(0, 100)
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [{ title: { $regex: term, $options: "i" } }, { description: { $regex: term, $options: "i" } }];
  }

  const tripMatch = req.user?.role === "admin" ? {} : { user: req.user?.id || null };
  const [memories, total] = await Promise.all([
    Memory.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "name image")
      .populate(
        "experience",
        "name location governorate city images price duration durationDays durationUnit category moods",
      )
      .populate({ path: "trip", select: "title destination startDate endDate", match: tripMatch }),
    Memory.countDocuments(filter),
  ]);
  res.status(200).json({
    status: "success",
    results: memories.length,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    data: { memories },
  });
}

exports.getAllMemories = catchAsync((req, res) => listMemories(req, res));
exports.getAdminAllMemories = catchAsync((req, res) => listMemories(req, res, { staffModerationView: true }));

exports.getMemoryById = catchAsync(async (req, res, next) => {
  const memory = await Memory.findOne({ _id: req.params.id, isActive: true })
    .populate("user", "name image badge role")
    .populate(
      "experience",
      "name location governorate city images price category duration durationDays durationUnit stops",
    )
    .populate({
      path: "trip",
      select: "title destination startDate endDate",
      match: req.user?.role === "admin" ? {} : { user: req.user?.id || null },
    })
    .populate("comments.user", "name image badge role");
  if (!canViewMemory(memory, req.user?.role)) return next(new AppError("Memory not found", 404));
  res.status(200).json({ status: "success", data: { memory } });
});

exports.deleteMemory = catchAsync(async (req, res, next) => {
  const isAdmin = req.user?.role === "admin";
  const ownerQuery = {
    _id: req.params.id,
    ...(isAdmin ? {} : { user: req.user.id }),
  };
  const memory = await Memory.findOneAndUpdate(
    { ...ownerQuery, isActive: { $ne: false } },
    { isActive: false },
    { returnDocument: "after" },
  );

  if (!memory) {
    const alreadyDeleted = await Memory.exists(ownerQuery);
    if (alreadyDeleted) {
      return res.status(200).json({
        status: "success",
        message: "Memory was already deleted",
        data: { alreadyDeleted: true },
      });
    }
    return next(new AppError("Memory not found or you do not have permission to delete it", 404));
  }

  if (isAdmin)
    logAudit(req, {
      action: "memory.delete",
      resourceType: "memory",
      resourceId: memory._id,
      resourceLabel: memory.title,
      summary: `Admin deleted memory "${memory.title}"`,
    });
  res.status(200).json({ status: "success", message: "Memory deleted successfully" });
});

exports.getUserMemories = catchAsync(async (req, res) => {
  const memories = await Memory.find({
    user: req.params.userId,
    ...buildMemoryListFilter(req.user?.role, false),
  })
    .sort({ createdAt: -1 })
    .populate("user", "name image badge")
    .populate(
      "experience",
      "name location governorate city images price category duration durationDays durationUnit stops",
    )
    .populate({
      path: "trip",
      select: "title destination startDate endDate",
      match: { user: req.params.userId },
    });
  res.status(200).json({ status: "success", results: memories.length, data: { memories } });
});

exports.likeMemory = catchAsync(async (req, res, next) => {
  const memory = await Memory.findOne({ _id: req.params.id, isActive: true });
  if (!canViewMemory(memory, req.user?.role)) return next(new AppError("Memory not found", 404));
  if (!Array.isArray(memory.likes)) memory.likes = [];
  const idx = memory.likes.findIndex((uid) => String(uid) === String(req.user.id));
  const liked = idx === -1;
  if (liked) memory.likes.push(req.user.id);
  else memory.likes.splice(idx, 1);
  memory.likesCount = memory.likes.length;
  await memory.save({ validateBeforeSave: false });
  res.status(200).json({ status: "success", data: { liked, likesCount: memory.likesCount, memory } });
});

exports.addComment = catchAsync(async (req, res, next) => {
  const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
  if (!text) return next(new AppError("Please provide comment text", 400));
  if (text.length > 500) return next(new AppError("Comment cannot exceed 500 characters", 400));
  const memory = await Memory.findOne({ _id: req.params.id, isActive: true });
  if (!canViewMemory(memory, req.user?.role)) return next(new AppError("Memory not found", 404));
  if (!Array.isArray(memory.comments)) memory.comments = [];
  memory.comments.unshift({ user: req.user.id, text, createdAt: new Date() });
  await memory.save({ validateBeforeSave: false });
  await memory.populate("comments.user", "name image badge role");
  res.status(201).json({ status: "success", data: { comment: memory.comments[0], comments: memory.comments } });
});

exports.deleteComment = catchAsync(async (req, res, next) => {
  const memory = await Memory.findOne({ _id: req.params.id, isActive: true });
  if (!canViewMemory(memory, req.user?.role)) return next(new AppError("Memory not found", 404));
  const idx = memory.comments.findIndex((c) => String(c._id) === String(req.params.commentId));
  if (idx === -1) return next(new AppError("Comment not found", 404));
  const isOwner = String(memory.comments[idx].user?._id || memory.comments[idx].user) === String(req.user.id);
  if (!isOwner && req.user.role !== "admin") return next(new AppError("You do not have permission to delete this comment", 403));
  memory.comments.splice(idx, 1);
  await memory.save({ validateBeforeSave: false });
  await memory.populate("comments.user", "name image badge role");
  res.status(200).json({
    status: "success",
    message: "Comment deleted successfully",
    data: { comments: memory.comments },
  });
});

exports.moderateMemory = catchAsync(async (req, res, next) => {
  const { moderationStatus, notes } = req.body;
  if (!["approved", "flagged", "hidden"].includes(moderationStatus))
    return next(new AppError("Invalid moderation status. Must be 'approved', 'flagged', or 'hidden'", 400));
  const memory = await Memory.findByIdAndUpdate(
    req.params.id,
    {
      moderationStatus,
      moderationNotes: notes !== undefined ? notes : "",
      moderatedBy: req.user.id,
      moderatedAt: new Date(),
    },
    { returnDocument: "after", runValidators: true },
  )
    .populate("user", "name image")
    .populate("experience", "name location");
  if (!memory) return next(new AppError("Memory not found", 404));
  logAudit(req, {
    action: "memory.moderate",
    resourceType: "memory",
    resourceId: memory._id,
    resourceLabel: memory.title,
    summary: `Moderated memory status to '${moderationStatus}'`,
    changes: [{ field: "moderationStatus", from: "", to: moderationStatus }],
  });
  res.status(200).json({
    status: "success",
    message: `Memory moderation status updated to '${moderationStatus}'`,
    data: { memory },
  });
});

exports.restoreMemory = catchAsync(async (req, res, next) => {
  const memory = await Memory.findByIdAndUpdate(
    req.params.id,
    {
      isActive: true,
      moderationStatus: "approved",
      moderatedBy: req.user.id,
      moderatedAt: new Date(),
    },
    { returnDocument: "after" },
  )
    .populate("user", "name image")
    .populate("experience", "name location");
  if (!memory) return next(new AppError("Memory not found", 404));
  logAudit(req, {
    action: "memory.restore",
    resourceType: "memory",
    resourceId: memory._id,
    resourceLabel: memory.title,
    summary: `Restored memory "${memory.title}"`,
  });
  res.status(200).json({ status: "success", message: "Memory restored successfully", data: { memory } });
});
