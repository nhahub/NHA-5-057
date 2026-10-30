const jwt = require("jsonwebtoken");
const { promisify } = require("util");
const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

const signToken = (id) =>
  promisify(jwt.sign)({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

const emailRegex = /^\S+@\S+\.\S+$/;

exports.signup = catchAsync(async (req, res, next) => {
  const { name, email, password } = req.body;

  // Validation
  if (!name || typeof name !== "string" || name.trim().length < 2) {
    return next(new AppError("Name is required and must be at least 2 characters", 400));
  }
  if (!email || !emailRegex.test(email)) {
    return next(new AppError("Please provide a valid email address", 400));
  }
  if (!password || typeof password !== "string" || password.length < 8) {
    return next(new AppError("Password is required and must be at least 8 characters", 400));
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new AppError("Email already in use", 400));
  }

  // Create user & sign token
  const user = await User.create({ name, email, password });
  const token = await signToken(user._id);

  user.password = undefined;

  res.status(201).json({
    status: "success",
    token,
    data: { user },
  });
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !emailRegex.test(email)) {
    return next(new AppError("Please provide a valid email address", 400));
  }
  if (!password || typeof password !== "string") {
    return next(new AppError("Please provide your password", 400));
  }

  // Find user and verify password
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.correctPassword(password, user.password))) {
    return next(new AppError("Invalid email or password", 401));
  }

  const token = await signToken(user._id);
  user.password = undefined;

  res.status(200).json({
    status: "success",
    token,
    data: { user },
  });
});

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

exports.logout = catchAsync(async (req, res, next) => {
  res.status(200).json({
    status: "success",
    data: null,
  });
});
