const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const { uploadToCloudinary, deleteUploadedImages } = require("../services/cloudinary.service");

const emailRegex = /^\S+@\S+\.\S+$/;

// --- 1. User Profile Operations ---

exports.updateMe = catchAsync(async (req, res, next) => {
  // Prevent updating password or role via this route
  if (req.body.password || req.body.role) {
    return next(new AppError("This route is not for password or role updates", 400));
  }

  const { name, email } = req.body;

  if (name !== undefined && (typeof name !== "string" || name.trim().length < 2)) {
    return next(new AppError("Name must be at least 2 characters", 400));
  }
  if (email !== undefined && !emailRegex.test(email)) {
    return next(new AppError("Please provide a valid email address", 400));
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { name, email },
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
  let imageUrl = req.body.image;
  let uploaded = null;

  // If a file was uploaded via multipart/form-data, upload to Cloudinary
  if (req.file) {
    uploaded = await uploadToCloudinary(req.file.buffer, "echo-egypt/users");
    imageUrl = uploaded.url;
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

  if (req.query.role && ["user", "admin"].includes(req.query.role)) filter.role = req.query.role;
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
  const user = await User.findByIdAndUpdate(req.params.id, req.body, {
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
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    return next(new AppError("User not found", 404));
  }

  res.status(204).json({
    status: "success",
    data: null,
  });
});

exports.updateUserRole = catchAsync(async (req, res, next) => {
  const { role } = req.body;

  if (!role || !["user", "admin"].includes(role)) {
    return next(new AppError("Role must be either 'user' or 'admin'", 400));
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
