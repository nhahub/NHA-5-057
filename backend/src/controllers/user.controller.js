const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const { uploadToCloudinary, cloudinary } = require("../config/cloudinary");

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
    { new: true, runValidators: true }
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

  // 1. If a file was uploaded via multipart/form-data, upload to Cloudinary
  if (req.file) {
    const uploadRes = await uploadToCloudinary(req.file.buffer, "echo-egypt/users");
    imageUrl = uploadRes.url;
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

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { image: imageUrl },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    status: "success",
    data: { user },
  });
});

// --- 2. Admin Operations ---

exports.getAllUsers = catchAsync(async (req, res, next) => {
  const users = await User.find();
  res.status(200).json({
    status: "success",
    results: users.length,
    data: { users },
  });
});

exports.getUserById = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);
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
    new: true,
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
    { new: true, runValidators: true }
  );
  if (!user) {
    return next(new AppError("User not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: { user },
  });
});
