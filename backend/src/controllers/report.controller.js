const Report = require("../models/report.model");
const Memory = require("../models/memory.model");
const User = require("../models/user.model");
const Experience = require("../models/experience.model");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");

const TARGET_MODEL_MAP = {
  memory: "Memory",
  user: "User",
  experience: "Experience",
};

// 1. Create Report (Authenticated User)
exports.createReport = catchAsync(async (req, res, next) => {
  const { targetType, targetId, reason, details } = req.body;

  if (!targetType || !targetId || !reason) {
    return next(new AppError("Target type, target ID, and reason are required", 400));
  }

  const targetModel = TARGET_MODEL_MAP[targetType?.toLowerCase()];
  if (!targetModel) {
    return next(new AppError("Invalid target type. Must be 'memory', 'user', or 'experience'", 400));
  }

  // Verify target entity exists
  let targetExists = false;
  if (targetType === "memory") {
    targetExists = await Memory.findOne({ _id: targetId, isActive: true });
  } else if (targetType === "user") {
    targetExists = await User.findOne({ _id: targetId, isActive: true });
  } else if (targetType === "experience") {
    targetExists = await Experience.findOne({ _id: targetId, isActive: true });
  }

  if (!targetExists) {
    return next(new AppError(`The reported ${targetType} was not found`, 404));
  }

  // Prevent duplicate pending reports by same reporter
  const existingPending = await Report.findOne({
    reporter: req.user.id,
    targetType,
    targetId,
    status: { $in: ["pending", "under_review"] },
  });
  if (existingPending) {
    return next(new AppError("You already have an active report under review for this item", 400));
  }

  const report = await Report.create({
    reporter: req.user.id,
    targetType,
    targetId,
    targetModel,
    reason,
    details: details || "",
  });

  // Hybrid Moderation: If reporting a memory, increment reportCount and mark flagged
  // Crucially: DO NOT hide the memory automatically
  if (targetType === "memory") {
    await Memory.findByIdAndUpdate(targetId, {
      $inc: { reportCount: 1 },
      $set: {
        ...(targetExists.moderationStatus === "approved" ? { moderationStatus: "flagged" } : {}),
      },
    });
  }

  res.status(201).json({
    status: "success",
    message: "Report submitted successfully. Our trust & safety team will review it.",
    data: { report },
  });
});

// 2. Get All Reports (Admin Only)
exports.getAllReports = catchAsync(async (req, res, next) => {
  const { status, targetType, search } = req.query;
  const pageValue = Number.parseInt(req.query.page, 10);
  const limitValue = Number.parseInt(req.query.limit, 10);
  const page = Number.isFinite(pageValue) && pageValue > 0 ? pageValue : 1;
  const limit = Math.min(100, Number.isFinite(limitValue) && limitValue > 0 ? limitValue : 20);

  const filter = {};
  if (status && ["pending", "under_review", "resolved", "dismissed"].includes(status)) {
    filter.status = status;
  }
  if (targetType && ["memory", "user", "experience"].includes(targetType)) {
    filter.targetType = targetType;
  }
  if (search) {
    const term = String(search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { details: { $regex: term, $options: "i" } },
      { reason: { $regex: term, $options: "i" } },
      { resolutionNotes: { $regex: term, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("reporter", "name email image")
      .populate("resolvedBy", "name email")
      .populate("targetId"),
    Report.countDocuments(filter),
  ]);

  res.status(200).json({
    status: "success",
    results: reports.length,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    data: { reports },
  });
});

// 3. Get Report by ID (Admin Only)
exports.getReportById = catchAsync(async (req, res, next) => {
  const report = await Report.findById(req.params.id)
    .populate("reporter", "name email image")
    .populate("resolvedBy", "name email")
    .populate("targetId");

  if (!report) {
    return next(new AppError("Report not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: { report },
  });
});

// 4. Update Report / Moderation Resolution (Admin Only)
exports.updateReport = catchAsync(async (req, res, next) => {
  const { status, resolutionAction, resolutionNotes } = req.body;

  const report = await Report.findById(req.params.id);
  if (!report) {
    return next(new AppError("Report not found", 404));
  }

  if (status && ["pending", "under_review", "resolved", "dismissed"].includes(status)) {
    report.status = status;
  }
  if (resolutionAction && [
    "none",
    "content_hidden",
    "content_restored",
    "content_deleted",
    "user_warned",
    "user_suspended",
  ].includes(resolutionAction)) {
    report.resolutionAction = resolutionAction;
  }
  if (resolutionNotes !== undefined) {
    report.resolutionNotes = resolutionNotes;
  }

  // If marked resolved or dismissed, record who resolved it
  if (status === "resolved" || status === "dismissed") {
    report.resolvedBy = req.user.id;
    report.resolvedAt = new Date();
  }

  await report.save();

  // Execute associated moderation side-effects on the target content
  if (report.targetType === "memory") {
    if (resolutionAction === "content_hidden") {
      await Memory.findByIdAndUpdate(report.targetId, {
        moderationStatus: "hidden",
        moderatedBy: req.user.id,
        moderatedAt: new Date(),
        moderationNotes: resolutionNotes || `Hidden via report #${report._id}`,
      });
    } else if (resolutionAction === "content_restored") {
      await Memory.findByIdAndUpdate(report.targetId, {
        moderationStatus: "approved",
        moderatedBy: req.user.id,
        moderatedAt: new Date(),
        moderationNotes: resolutionNotes || `Approved/Restored via report #${report._id}`,
      });
    } else if (resolutionAction === "content_deleted") {
      await Memory.findByIdAndUpdate(report.targetId, {
        isActive: false,
        moderationStatus: "hidden",
        moderatedBy: req.user.id,
        moderatedAt: new Date(),
      });
    }
  }

  const updatedReport = await Report.findById(report._id)
    .populate("reporter", "name email image")
    .populate("resolvedBy", "name email")
    .populate("targetId");

  res.status(200).json({
    status: "success",
    message: "Report updated successfully",
    data: { report: updatedReport },
  });
});

// 5. Delete Report (Admin Only)
exports.deleteReport = catchAsync(async (req, res, next) => {
  const report = await Report.findByIdAndDelete(req.params.id);
  if (!report) {
    return next(new AppError("Report not found", 404));
  }

  res.status(200).json({
    status: "success",
    message: "Report record removed successfully",
  });
});
