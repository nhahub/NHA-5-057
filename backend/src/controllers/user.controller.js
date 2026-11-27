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

// Helper to count active administrators (narrow race window accepted on standalone MongoDB)
const countActiveAdmins = () => User.countDocuments({ role: "admin", isActive: { $ne: false } });

// --- 1. User Profile Operations ---

exports.getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return next(new AppError("User not found", 404));
  }
  res.status(200).json({
    status: "success",
    data: { user },
  });
});

exports.updateMe = catchAsync(async (req, res, next) => {
  // Prevent updating password or role via this route
  if (req.body.password || req.body.role) {
    return next(new AppError("This route is not for password or role updates", 400));
  }

  const { name, email, bio, location, image, removeImage } = req.body;
  const updates = {};

  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length < 2) {
      return next(new AppError("Name must be at least 2 characters", 400));
    }
    updates.name = name;
  }

  if (email !== undefined) {
    if (!emailRegex.test(email)) {
      return next(new AppError("Please provide a valid email address", 400));
    }
    updates.email = email;
  }

  if (bio !== undefined) updates.bio = bio;
  if (location !== undefined) updates.location = location;
    if (removeImage === true || image === null) {
      updates.image = null;
      updates.imagePublicId = null;
    } else if (image !== undefined && !String(image).startsWith("blob:")) {
      if (typeof image === "string" && image.startsWith("data:image/")) {
        const uploadRes = await cloudinary.uploader.upload(image, {
          folder: "echo-egypt/users",
          resource_type: "image",
        });
        updates.image = uploadRes.secure_url;
      } else {
        updates.image = image;
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updates,
      { returnDocument: "after", runValidators: true }
    );

    res.status(200).json({
      status: "success",
      data: { user },
    });
  });

exports.changePassword = catchAsync(async (req, res, next) => {
  const { password, newPassword } = req.body;

  if (!password) {
    return next(new AppError("Current password is required", 400));
  }
  if (!newPassword || typeof newPassword !== "string" || newPassword.length < 8) {
    return next(new AppError("New password must be at least 8 characters long", 400));
  }
  if (password === newPassword) {
    return next(new AppError("New password must be different from current password", 400));
  }

  const user = await User.findById(req.user.id).select("+password");
  if (!user || !(await user.correctPassword(password, user.password))) {
    return next(new AppError("Incorrect current password", 401));
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    status: "success",
    message: "Password changed successfully",
  });
});

exports.deleteMe = catchAsync(async (req, res, next) => {
  const target = req.user;

  try {
    await assertCanDeactivate({
      actor: req.user,
      target,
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

  res.status(204).json({
    status: "success",
    data: null,
  });
});

exports.updateMeImage = catchAsync(async (req, res, next) => {
  let imageUrl = req.body?.image;
  let uploaded = null;

  // Handle removing profile portrait image
  if (req.body?.removeImage === true || imageUrl === null || imageUrl === "") {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { image: null, imagePublicId: null },
      { returnDocument: "after", runValidators: true }
    );
    return res.status(200).json({
      status: "success",
      data: { user },
    });
  }

  // 1. If a file was uploaded via multipart/form-data, upload to Cloudinary
  if (req.file) {
    uploaded = await uploadToCloudinary(req.file.buffer, "echo-egypt/users");
    imageUrl = uploaded.url;
  } else if (imageUrl && typeof imageUrl === "string" && imageUrl.startsWith("data:image/")) {
    // 2. If uploaded as a base64 Data URL, upload directly to Cloudinary
    const uploadRes = await cloudinary.uploader.upload(imageUrl, {
      folder: "echo-egypt/users",
      resource_type: "image",
    });
    imageUrl = uploadRes.secure_url;
  }

  if (!imageUrl) {
    return next(new AppError("Please provide an image file or image URL", 400));
  }
  if (!uploaded) {
    try {
      if (!["http:", "https:"].includes(new URL(imageUrl).protocol)) {
        return next(new AppError("Image URL must use HTTP or HTTPS", 400));
      }
    } catch {
      return next(new AppError("Please provide a valid image URL", 400));
    }
  }

  let user;
  try {
    user = await User.findByIdAndUpdate(
      req.user.id,
      { image: imageUrl, imagePublicId: uploaded?.publicId || null },
      { returnDocument: "after", runValidators: true }
    );
    if (!user) {
      await deleteUploadedImages(uploaded ? [uploaded] : []);
      return next(new AppError("User not found", 404));
    }
  } catch (error) {
    await deleteUploadedImages(uploaded ? [uploaded] : []);
    throw error;
  }

  res.status(200).json({
    status: "success",
    data: { user },
  });
});

exports.updateMeCover = catchAsync(async (req, res, next) => {
  if (req.body?.removeCover === true || req.body?.removeCover === "true") {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { coverImage: "", coverImagePublicId: null },
      { returnDocument: "after", runValidators: true }
    );
    if (!user) return next(new AppError("User not found", 404));
    return res.status(200).json({ status: "success", data: { user } });
  }

  if (!req.file) {
    return next(new AppError("Please choose a cover image to upload", 400));
  }

  const uploaded = await uploadToCloudinary(req.file.buffer, "echo-egypt/profile-covers");
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        coverImage: getBrowserSafeImageUrl(uploaded.url),
        coverImagePublicId: uploaded.publicId,
      },
      { returnDocument: "after", runValidators: true }
    );
    if (!user) {
      await deleteUploadedImages([uploaded]);
      return next(new AppError("User not found", 404));
    }
    return res.status(200).json({ status: "success", data: { user } });
  } catch (error) {
    await deleteUploadedImages([uploaded]);
    throw error;
  }
});

// --- 2. Admin Operations ---

exports.getAllUsers = catchAsync(async (req, res, next) => {
  const requestedPage = Number.parseInt(req.query.page, 10);
  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const limit = Math.min(100, Number.isFinite(requestedLimit) && requestedLimit > 0 ? requestedLimit : 20);
  const filter = {};

  if (req.query.role && ["user", "reports_manager", "admin"].includes(req.query.role)) {
    filter.role = req.query.role;
  }

  if (req.query.status === "active") {
    filter.isActive = true;
  } else if (req.query.status === "inactive" || req.query.status === "deactivated") {
    filter.isActive = false;
  }

  if (req.query.search) {
    const term = String(req.query.search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: term, $options: "i" } },
      { email: { $regex: term, $options: "i" } },
    ];
  }

  // Support sort=createdAt|name|lastLoginAt with direction (+ or -)
  let sortCriteria = "-createdAt";
  if (req.query.sort) {
    const rawSort = String(req.query.sort).trim();
    const cleanField = rawSort.replace(/^[+-]/, "");
    if (["createdAt", "name", "lastLoginAt"].includes(cleanField)) {
      sortCriteria = rawSort;
    }
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("name email role isActive image createdAt updatedAt lastLoginAt deactivatedAt deactivatedBy deactivationReason")
      .populate("deactivatedBy", "name email")
      .sort(sortCriteria)
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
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
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError("User not found", 404));
  }

  const user = await User.findById(req.params.id)
    .select("name email role isActive image bio location badge dossierNumber passportLevel savedExperiences createdAt updatedAt lastLoginAt deactivatedAt deactivatedBy deactivationReason")
    .populate("deactivatedBy", "name email");

  if (!user) {
    return next(new AppError("User not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: { user: sanitizeAdminUser(user) },
  });
});

/**
 * GET /api/users/:id/summary
 * Detailed user activity statistics, deep links & recent records
 */
exports.getUserSummary = catchAsync(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError("User not found", 404));
  }

  const target = await User.findById(req.params.id)
    .select("name email role isActive image bio location badge dossierNumber passportLevel savedExperiences createdAt updatedAt lastLoginAt deactivatedAt deactivatedBy deactivationReason")
    .populate("deactivatedBy", "name email");

  if (!target) {
    return next(new AppError("User not found", 404));
  }

  const targetId = target._id;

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
    Trip.countDocuments({ user: targetId }),
    Trip.countDocuments({ user: targetId, isActive: true }),
    Memory.countDocuments({ user: targetId }),
    Memory.countDocuments({ user: targetId, isActive: true }),
    Memory.countDocuments({ user: targetId, moderationStatus: "flagged" }),
    Memory.countDocuments({ user: targetId, moderationStatus: "hidden" }),
    Report.countDocuments({ reporter: targetId }),
    Report.countDocuments({ targetType: "user", targetId }),
    Trip.find({ user: targetId })
      .select("title destination createdAt isActive")
      .sort("-createdAt")
      .limit(5),
    Memory.find({ user: targetId })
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
        savedExperiences: Array.isArray(target.savedExperiences) ? target.savedExperiences.length : 0,
      },
      recent: {
        trips: recentTrips,
        memories: recentMemories,
      },
    },
  });
});

/**
 * PATCH /api/users/:id/deactivate
 * Soft-deactivates user with required reason (5-300 chars)
 */
exports.deactivateUser = catchAsync(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError("User not found", 404));
  }

  const target = await User.findById(req.params.id);
  if (!target) {
    return next(new AppError("User not found", 404));
  }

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

  target.isActive = false;
  target.deactivatedAt = new Date();
  target.deactivatedBy = req.user.id;
  target.deactivationReason = req.body.reason.trim();
  await target.save({ validateBeforeSave: false });
  await target.populate("deactivatedBy", "name email");

  logAudit(req, {
    action: "user.deactivate",
    resourceType: "user",
    resourceId: target._id,
    resourceLabel: target.name,
    summary: `Deactivated user "${target.name}"`,
  });

  res.status(200).json({
    status: "success",
    message: "User account deactivated successfully",
    data: { user: sanitizeAdminUser(target) },
  });
});

/**
 * PATCH /api/users/:id/reactivate
 * Reactivates a deactivated user and clears deactivation records
 */
exports.reactivateUser = catchAsync(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError("User not found", 404));
  }

  const target = await User.findById(req.params.id);
  if (!target) {
    return next(new AppError("User not found", 404));
  }

  target.isActive = true;
  target.deactivatedAt = null;
  target.deactivatedBy = null;
  target.deactivationReason = null;
  await target.save({ validateBeforeSave: false });

  logAudit(req, {
    action: "user.reactivate",
    resourceType: "user",
    resourceId: target._id,
    resourceLabel: target.name,
    summary: `Reactivated user "${target.name}"`,
  });

  res.status(200).json({
    status: "success",
    message: "User account reactivated successfully",
    data: { user: sanitizeAdminUser(target) },
  });
});

/**
 * PATCH /api/users/:id
 * Admin updates user profile; routes isActive through safety guards
 */
exports.updateUser = catchAsync(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError("User not found", 404));
  }

  const target = await User.findById(req.params.id);
  if (!target) {
    return next(new AppError("User not found", 404));
  }

  // Handle isActive state changes if present in payload
  if (req.body.isActive !== undefined) {
    const isActivating = Boolean(req.body.isActive);
    if (!isActivating) {
      // Deactivating requires valid reason & last-admin protection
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
      target.isActive = false;
      target.deactivatedAt = new Date();
      target.deactivatedBy = req.user.id;
      target.deactivationReason = typeof req.body.reason === "string" ? req.body.reason.trim() : "Deactivated by admin";
    } else {
      target.isActive = true;
      target.deactivatedAt = null;
      target.deactivatedBy = null;
      target.deactivationReason = null;
    }
  }

  // Apply sanitized profile fields (role and password are strictly excluded)
  const updates = sanitizeUserUpdates(req.body);
  if (updates.email && !emailRegex.test(updates.email)) {
    return next(new AppError("Please provide a valid email address", 400));
  }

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

  res.status(200).json({
    status: "success",
    data: { user: sanitizeAdminUser(target) },
  });
});

/**
 * DELETE /api/users/:id
 * CHANGED: No longer hard-deletes. Performs soft-deactivation guarded by assertCanDeactivate.
 * Responds with 204 No Content.
 */
exports.deleteUser = catchAsync(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError("User not found", 404));
  }

  const target = await User.findById(req.params.id);
  if (!target) {
    return next(new AppError("User not found", 404));
  }

  const reason = (req.body?.reason && String(req.body.reason).trim()) || "Removed by admin";

  try {
    await assertCanDeactivate({
      actor: req.user,
      target,
      reason,
      countActiveAdmins,
    });
  } catch (err) {
    return next(new AppError(err.message, err.statusCode || 400, err.code));
  }

  target.isActive = false;
  target.deactivatedAt = new Date();
  target.deactivatedBy = req.user.id;
  target.deactivationReason = reason;
  await target.save({ validateBeforeSave: false });

  logAudit(req, {
    action: "user.delete",
    resourceType: "user",
    resourceId: target._id,
    resourceLabel: target.name,
    summary: `Soft-deleted user account "${target.name}"`,
  });

  res.status(204).json({
    status: "success",
    data: null,
  });
});

/**
 * PATCH /api/users/role/:id
 * Modifies user role, protected against self-demotion and last active admin demotion
 */
exports.updateUserRole = catchAsync(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError("User not found", 404));
  }

  const target = await User.findById(req.params.id);
  if (!target) {
    return next(new AppError("User not found", 404));
  }

  const { role } = req.body;

  try {
    await assertCanChangeRole({
      actor: req.user,
      target,
      newRole: role,
      countActiveAdmins,
    });
  } catch (err) {
    return next(new AppError(err.message, err.statusCode || 400, err.code));
  }

  const previousRole = target.role;
  target.role = role;
  await target.save({ validateBeforeSave: false });

  logAudit(req, {
    action: "user.role_change",
    resourceType: "user",
    resourceId: target._id,
    resourceLabel: target.name,
    summary: `Changed role for "${target.name}" to ${role}`,
    changes: [{ field: "role", from: previousRole, to: role }],
  });

  res.status(200).json({
    status: "success",
    message: "User role updated successfully",
    data: { user: sanitizeAdminUser(target) },
  });
});
