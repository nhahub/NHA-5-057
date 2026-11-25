const User = require("../models/user.model");
const Trip = require("../models/trip.model");
const Memory = require("../models/memory.model");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const { uploadToCloudinary, deleteUploadedImages } = require("../services/cloudinary.service");
const cloudinary = require("../config/cloudinary");

const emailRegex = /^\S+@\S+\.\S+$/;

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

  const { name, email, bio, location, image } = req.body;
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
  if (image !== undefined && !String(image).startsWith("blob:")) {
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
  await User.findByIdAndUpdate(req.user.id, { isActive: false });

  res.status(204).json({
    status: "success",
    data: null,
  });
});

exports.updateMeImage = catchAsync(async (req, res, next) => {
  let imageUrl = req.body?.image;
  let uploaded = null;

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

// --- 2. Admin Operations ---

exports.getAllUsers = catchAsync(async (req, res, next) => {
  const requestedPage = Number.parseInt(req.query.page, 10);
  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const limit = Math.min(100, Number.isFinite(requestedLimit) && requestedLimit > 0 ? requestedLimit : 20);
  const filter = {};

  if (req.query.role && ["user", "reports_manager", "admin"].includes(req.query.role)) filter.role = req.query.role;
  if (req.query.status === "active") filter.isActive = true;
  if (req.query.status === "inactive") filter.isActive = false;
  if (req.query.search) {
    const term = String(req.query.search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: term, $options: "i" } },
      { email: { $regex: term, $options: "i" } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("name email role isActive image createdAt updatedAt")
      .sort("-createdAt")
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
    data: { users },
  });
});

exports.getUserById = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id)
    .select("name email role isActive image createdAt updatedAt");
  if (!user) {
    return next(new AppError("User not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: { user },
  });
});

exports.updateUser = catchAsync(async (req, res, next) => {
  // Prevent self-deactivation by admin
  if (req.user.id.toString() === req.params.id.toString() && req.body.isActive === false) {
    return next(new AppError("You cannot deactivate your own admin account.", 400));
  }

  // Explicit field whitelisting to prevent mass assignment / privilege escalation
  const allowedFields = ["name", "email", "bio", "location", "badge", "dossierNumber", "passportLevel", "isActive"];
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (updates.email && !emailRegex.test(updates.email)) {
    return next(new AppError("Please provide a valid email address", 400));
  }

  const user = await User.findByIdAndUpdate(req.params.id, updates, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!user) {
    return next(new AppError("User not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: { user },
  });
});

exports.deleteUser = catchAsync(async (req, res, next) => {
  // Prevent self-deletion by current admin
  if (req.user.id.toString() === req.params.id.toString()) {
    return next(new AppError("You cannot delete your own account from the admin dashboard.", 400));
  }

  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    return next(new AppError("User not found", 404));
  }

  // Safeguard against orphaned references
  await Promise.allSettled([
    Trip.updateMany({ user: req.params.id }, { isActive: false }),
    Memory.updateMany({ user: req.params.id }, { isActive: false })
  ]);

  res.status(204).json({
    status: "success",
    data: null,
  });
});

exports.updateUserRole = catchAsync(async (req, res, next) => {
  const { role } = req.body;

    if (!role || !["user", "reports_manager", "admin"].includes(role)) {
      return next(new AppError("Role must be 'user', 'reports_manager', or 'admin'", 400));
    }

    // Prevent self-demotion by current admin
    if (req.user.id.toString() === req.params.id.toString() && role !== "admin") {
      return next(new AppError("You cannot remove your own admin privileges.", 400));
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { returnDocument: "after", runValidators: true }
    );
    if (!user) {
      return next(new AppError("User not found", 404));
    }

    res.status(200).json({
      status: "success",
      data: { user },
    });
  });
