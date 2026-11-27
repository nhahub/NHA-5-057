const mongoose = require("mongoose");
const User = require("../models/user.model");
const Trip = require("../models/trip.model");
const Memory = require("../models/memory.model");
const Report = require("../models/report.model");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const {
  assertCanDeactivate,
  assertCanChangeRole,
  sanitizeUserUpdates,
  sanitizeAdminUser,
} = require("../utils/user-guards");
const { logAudit } = require("../utils/audit");
const {
  uploadToCloudinary,
  deleteUploadedImages,
  getBrowserSafeImageUrl,
} = require("../services/cloudinary.service");
const cloudinary = require("../config/cloudinary");

const emailRegex = /^\S+@\S+\.\S+$/;
const countActiveAdmins = () => User.countDocuments({ role: "admin", isActive: { $ne: false } });
const USER_FIELDS =
  "name email role isActive image bio location badge dossierNumber passportLevel savedExperiences createdAt updatedAt lastLoginAt deactivatedAt deactivatedBy deactivationReason";
const findTarget = async (id, next) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    next(new AppError("User not found", 404));
    return null;
  }
  const target = await User.findById(id);
  if (!target) {
    next(new AppError("User not found", 404));
    return null;
  }
  return target;
};

exports.updateMe = catchAsync(async (req, res, next) => {
  if (req.body.password || req.body.role)
    return next(new AppError("This route is not for password or role updates", 400));
  const { name, email, bio, location, image, removeImage } = req.body;
  const updates = {};
  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length < 2)
      return next(new AppError("Name must be at least 2 characters", 400));
    updates.name = name;
  }
  if (email !== undefined) {
    if (!emailRegex.test(email))
      return next(new AppError("Please provide a valid email address", 400));
    updates.email = email;
  }
  if (bio !== undefined) updates.bio = bio;
  if (location !== undefined) updates.location = location;
  if (removeImage === true || image === null) {
    updates.image = null;
    updates.imagePublicId = null;
  } else if (image !== undefined && !String(image).startsWith("blob:")) {
    updates.image =
      typeof image === "string" && image.startsWith("data:image/")
        ? (
            await cloudinary.uploader.upload(image, {
              folder: "echo-egypt/users",
              resource_type: "image",
            })
          ).secure_url
        : image;
  }
  const user = await User.findByIdAndUpdate(req.user.id, updates, {
    returnDocument: "after",
    runValidators: true,
  });
  res.status(200).json({ status: "success", data: { user } });
});

exports.changePassword = catchAsync(async (req, res, next) => {
  const { password, newPassword } = req.body;
  if (!password) return next(new AppError("Current password is required", 400));
  if (!newPassword || typeof newPassword !== "string" || newPassword.length < 8)
    return next(new AppError("New password must be at least 8 characters long", 400));
  if (password === newPassword)
    return next(new AppError("New password must be different from current password", 400));
  const user = await User.findById(req.user.id).select("+password");
  if (!user || !(await user.correctPassword(password, user.password)))
    return next(new AppError("Incorrect current password", 401));
  user.password = newPassword;
  await user.save();
  res.status(200).json({ status: "success", message: "Password changed successfully" });
});

exports.deleteMe = catchAsync(async (req, res, next) => {
  try {
    await assertCanDeactivate({
      actor: req.user,
      target: req.user,
      reason: "Self-deactivated",
      countActiveAdmins,
      isSelfDeactivation: true,
    });
  } catch (err) {
    return next(new AppError(err.message, err.statusCode || 400, err.code));
  }
  await User.findByIdAndUpdate(req.user.id, {
    isActive: false,
    deactivatedAt: new Date(),
    deactivatedBy: req.user.id,
    deactivationReason: "Self-deactivated",
  });
  res.status(204).json({ status: "success", data: null });
});

exports.updateMeImage = catchAsync(async (req, res, next) => {
  let imageUrl = req.body?.image;
  let uploaded = null;
  if (req.body?.removeImage === true || imageUrl === null || imageUrl === "") {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { image: null, imagePublicId: null },
      { returnDocument: "after", runValidators: true },
    );
    return res.status(200).json({ status: "success", data: { user } });
  }
  if (req.file) {
    uploaded = await uploadToCloudinary(req.file.buffer, "echo-egypt/users");
    imageUrl = uploaded.url;
  } else if (typeof imageUrl === "string" && imageUrl.startsWith("data:image/")) {
    imageUrl = (
      await cloudinary.uploader.upload(imageUrl, {
        folder: "echo-egypt/users",
        resource_type: "image",
      })
    ).secure_url;
  }
  if (!imageUrl) return next(new AppError("Please provide an image file or image URL", 400));
  if (!uploaded) {
    try {
      if (!["http:", "https:"].includes(new URL(imageUrl).protocol))
        return next(new AppError("Image URL must use HTTP or HTTPS", 400));
    } catch {
      return next(new AppError("Please provide a valid image URL", 400));
    }
  }
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { image: imageUrl, imagePublicId: uploaded?.publicId || null },
      { returnDocument: "after", runValidators: true },
    );
    if (!user) {
      await deleteUploadedImages(uploaded ? [uploaded] : []);
      return next(new AppError("User not found", 404));
    }
    res.status(200).json({ status: "success", data: { user } });
  } catch (err) {
    await deleteUploadedImages(uploaded ? [uploaded] : []);
    throw err;
  }
});

exports.updateMeCover = catchAsync(async (req, res, next) => {
  if (req.body?.removeCover === true || req.body?.removeCover === "true") {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { coverImage: "", coverImagePublicId: null },
      { returnDocument: "after", runValidators: true },
    );
    return user
      ? res.status(200).json({ status: "success", data: { user } })
      : next(new AppError("User not found", 404));
  }
  if (!req.file) return next(new AppError("Please choose a cover image to upload", 400));
  const uploaded = await uploadToCloudinary(req.file.buffer, "echo-egypt/profile-covers");
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { coverImage: getBrowserSafeImageUrl(uploaded.url), coverImagePublicId: uploaded.publicId },
      { returnDocument: "after", runValidators: true },
    );
    if (!user) {
      await deleteUploadedImages([uploaded]);
      return next(new AppError("User not found", 404));
    }
    res.status(200).json({ status: "success", data: { user } });
  } catch (err) {
    await deleteUploadedImages([uploaded]);
    throw err;
  }
});

exports.getAllUsers = catchAsync(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const filter = {};
  if (["user", "reports_manager", "admin"].includes(req.query.role)) filter.role = req.query.role;
  if (req.query.status === "active") filter.isActive = true;
  else if (["inactive", "deactivated"].includes(req.query.status)) filter.isActive = false;
  if (req.query.search) {
    const term = String(req.query.search)
      .slice(0, 100)
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: term, $options: "i" } },
      { email: { $regex: term, $options: "i" } },
    ];
  }
  const sort =
    req.query.sort &&
    ["createdAt", "name", "lastLoginAt"].includes(
      String(req.query.sort).trim().replace(/^[+-]/, ""),
    )
      ? String(req.query.sort).trim()
      : "-createdAt";
  const [users, total] = await Promise.all([
    User.find(filter)
      .select(
        "name email role isActive image createdAt updatedAt lastLoginAt deactivatedAt deactivatedBy deactivationReason",
      )
      .populate("deactivatedBy", "name email")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);
  res
    .status(200)
    .json({
      status: "success",
      results: users.length,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      data: { users: users.map(sanitizeAdminUser) },
    });
});

exports.getUserById = catchAsync(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id))
    return next(new AppError("User not found", 404));
  const user = await User.findById(req.params.id)
    .select(USER_FIELDS)
    .populate("deactivatedBy", "name email");
  if (!user) return next(new AppError("User not found", 404));
  res.status(200).json({ status: "success", data: { user: sanitizeAdminUser(user) } });
});

exports.getUserSummary = catchAsync(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id))
    return next(new AppError("User not found", 404));
  const target = await User.findById(req.params.id)
    .select(USER_FIELDS)
    .populate("deactivatedBy", "name email");
  if (!target) return next(new AppError("User not found", 404));
  const [
    tripTotal,
    tripActive,
    memoryTotal,
    memoryActive,
    memoryFlagged,
    memoryHidden,
    reportsFiled,
    reportsAgainst,
    recentTrips,
    recentMemories,
  ] = await Promise.all([
    Trip.countDocuments({ user: target._id }),
    Trip.countDocuments({ user: target._id, isActive: true }),
    Memory.countDocuments({ user: target._id }),
    Memory.countDocuments({ user: target._id, isActive: true }),
    Memory.countDocuments({ user: target._id, moderationStatus: "flagged" }),
    Memory.countDocuments({ user: target._id, moderationStatus: "hidden" }),
    Report.countDocuments({ reporter: target._id }),
    Report.countDocuments({ targetType: "user", targetId: target._id }),
    Trip.find({ user: target._id })
      .select("title destination createdAt isActive")
      .sort("-createdAt")
      .limit(5),
    Memory.find({ user: target._id })
      .select("title moderationStatus createdAt isActive")
      .sort("-createdAt")
      .limit(5),
  ]);
  res.status(200).json({
    status: "success",
    data: {
      user: sanitizeAdminUser(target),
      stats: {
        trips: { total: tripTotal, active: tripActive },
        memories: {
          total: memoryTotal,
          active: memoryActive,
          flagged: memoryFlagged,
          hidden: memoryHidden,
        },
        reportsFiled,
        reportsAgainst,
        savedExperiences: Array.isArray(target.savedExperiences)
          ? target.savedExperiences.length
          : 0,
      },
      recent: { trips: recentTrips, memories: recentMemories },
    },
  });
});

exports.deactivateUser = catchAsync(async (req, res, next) => {
  const target = await findTarget(req.params.id, next);
  if (!target) return;
  try {
    await assertCanDeactivate({
      actor: req.user,
      target,
      reason: req.body?.reason,
      countActiveAdmins,
    });
  } catch (err) {
    return next(new AppError(err.message, err.statusCode || 400, err.code));
  }
  Object.assign(target, {
    isActive: false,
    deactivatedAt: new Date(),
    deactivatedBy: req.user.id,
    deactivationReason: req.body.reason.trim(),
  });
  await target.save({ validateBeforeSave: false });
  await target.populate("deactivatedBy", "name email");
  logAudit(req, {
    action: "user.deactivate",
    resourceType: "user",
    resourceId: target._id,
    resourceLabel: target.name,
    summary: `Deactivated user "${target.name}"`,
  });
  res
    .status(200)
    .json({
      status: "success",
      message: "User account deactivated successfully",
      data: { user: sanitizeAdminUser(target) },
    });
});

exports.reactivateUser = catchAsync(async (req, res, next) => {
  const target = await findTarget(req.params.id, next);
  if (!target) return;
  Object.assign(target, {
    isActive: true,
    deactivatedAt: null,
    deactivatedBy: null,
    deactivationReason: null,
  });
  await target.save({ validateBeforeSave: false });
  logAudit(req, {
    action: "user.reactivate",
    resourceType: "user",
    resourceId: target._id,
    resourceLabel: target.name,
    summary: `Reactivated user "${target.name}"`,
  });
  res
    .status(200)
    .json({
      status: "success",
      message: "User account reactivated successfully",
      data: { user: sanitizeAdminUser(target) },
    });
});

exports.updateUser = catchAsync(async (req, res, next) => {
  const target = await findTarget(req.params.id, next);
  if (!target) return;
  if (req.body.isActive !== undefined) {
    if (!req.body.isActive) {
      try {
        await assertCanDeactivate({
          actor: req.user,
          target,
          reason: req.body.reason,
          countActiveAdmins,
        });
      } catch (err) {
        return next(new AppError(err.message, err.statusCode || 400, err.code));
      }
      Object.assign(target, {
        isActive: false,
        deactivatedAt: new Date(),
        deactivatedBy: req.user.id,
        deactivationReason:
          typeof req.body.reason === "string" ? req.body.reason.trim() : "Deactivated by admin",
      });
    } else
      Object.assign(target, {
        isActive: true,
        deactivatedAt: null,
        deactivatedBy: null,
        deactivationReason: null,
      });
  }
  const updates = sanitizeUserUpdates(req.body);
  if (updates.email && !emailRegex.test(updates.email))
    return next(new AppError("Please provide a valid email address", 400));
  Object.assign(target, updates);
  await target.save({ validateBeforeSave: false });
  await target.populate("deactivatedBy", "name email");
  logAudit(req, {
    action: "user.update",
    resourceType: "user",
    resourceId: target._id,
    resourceLabel: target.name,
    summary: `Updated profile for "${target.name}"`,
  });
  res.status(200).json({ status: "success", data: { user: sanitizeAdminUser(target) } });
});

exports.deleteUser = catchAsync(async (req, res, next) => {
  const target = await findTarget(req.params.id, next);
  if (!target) return;
  const reason = (req.body?.reason && String(req.body.reason).trim()) || "Removed by admin";
  try {
    await assertCanDeactivate({ actor: req.user, target, reason, countActiveAdmins });
  } catch (err) {
    return next(new AppError(err.message, err.statusCode || 400, err.code));
  }
  Object.assign(target, {
    isActive: false,
    deactivatedAt: new Date(),
    deactivatedBy: req.user.id,
    deactivationReason: reason,
  });
  await target.save({ validateBeforeSave: false });
  logAudit(req, {
    action: "user.delete",
    resourceType: "user",
    resourceId: target._id,
    resourceLabel: target.name,
    summary: `Soft-deleted user account "${target.name}"`,
  });
  res.status(204).json({ status: "success", data: null });
});

exports.updateUserRole = catchAsync(async (req, res, next) => {
  const target = await findTarget(req.params.id, next);
  if (!target) return;
  const { role } = req.body;
  try {
    await assertCanChangeRole({ actor: req.user, target, newRole: role, countActiveAdmins });
  } catch (err) {
    return next(new AppError(err.message, err.statusCode || 400, err.code));
  }
  const prev = target.role;
  target.role = role;
  await target.save({ validateBeforeSave: false });
  logAudit(req, {
    action: "user.role_change",
    resourceType: "user",
    resourceId: target._id,
    resourceLabel: target.name,
    summary: `Changed role for "${target.name}" to ${role}`,
    changes: [{ field: "role", from: prev, to: role }],
  });
  res
    .status(200)
    .json({
      status: "success",
      message: "User role updated successfully",
      data: { user: sanitizeAdminUser(target) },
    });
});
