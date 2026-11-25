const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { promisify } = require("util");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// In-memory single-use exchange codes for OAuth callback handoff (60-second TTL)
const oauthExchangeCodes = new Map();

setInterval(() => {
  const now = Date.now();
  for (const [code, entry] of oauthExchangeCodes.entries()) {
    if (entry.expiresAt < now) {
      oauthExchangeCodes.delete(code);
    }
  }
}, 30000).unref();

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

  // Ensure deactivated users cannot authenticate
  if (user.isActive === false) {
    return next(new AppError("Your account has been deactivated. Please contact support.", 401));
  }

  const token = await signToken(user._id);
  user.password = undefined;

  // Best-effort update of lastLoginAt (does not block or fail login)
  try {
    User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } }).catch(() => { });
  } catch (_) { }

  res.status(200).json({
    status: "success",
    token,
    data: { user },
  });
});

/**
 * 🌐 Google OAuth Login & Account Linking
 */
exports.googleLogin = catchAsync(async (req, res, next) => {
  const googleToken = req.body.credential || req.body.token || req.body.idToken;

  if (!googleToken) {
    return next(new AppError("Please provide a valid Google credential or ID token", 400));
  }

  let googleId, email, name, picture;

  try {
    const ticket = await client.verifyIdToken({
      idToken: googleToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    googleId = payload.sub;
    email = payload.email;
    name = payload.name;
    picture = payload.picture;
  } catch (err) {
    return next(new AppError(`Invalid or unverified Google ID token: ${err.message}`, 401));
  }

  // 1. Check if user with this googleId already exists
  let user = await User.findOne({ googleId });

  if (!user) {
    // 2. Check if user already exists with this email (Link Google Account)
    user = await User.findOne({ email });

    if (user) {
      user.googleId = googleId;
      if (!user.image && picture) user.image = picture;
      await user.save({ validateBeforeSave: false });
    } else {
      // 3. Create brand new user via Google
      user = await User.create({
        name,
        email,
        googleId,
        image: picture,
      });
    }
  }

  // Ensure account is active
  if (user.isActive === false) {
    return next(new AppError("Your account has been deactivated. Please contact support.", 401));
  }

  // 4. Generate JWT Token
  const token = await signToken(user._id);
  user.password = undefined;

  // Best-effort update of lastLoginAt (does not block or fail login)
  try {
    User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } }).catch(() => { });
  } catch (_) { }

  res.status(200).json({
    status: "success",
    message: "Google login successful",
    token,
    data: { user },
  });
});


/**
 * Helper to get a stable, normalized Google OAuth redirect URI
 */
const getGoogleRedirectUri = (req) => {
  if (process.env.GOOGLE_CALLBACK_URL) {
    return process.env.GOOGLE_CALLBACK_URL;
  }
  const host = req.get('host') || 'localhost:5000';
  const normalizedHost = host.replace('127.0.0.1', 'localhost');
  return `${req.protocol}://${normalizedHost}/api/auth/google/callback`;
};

/**
 * 🌐 Google OAuth Redirect Flow (GET /api/auth/google)
 */
exports.getGoogleAuthUrl = (req, res) => {
  const redirectUri = getGoogleRedirectUri(req);
  const oauth2Client = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    redirectUri
  );

  const authorizeUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: [
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/userinfo.email',
    ],
    prompt: 'consent',
  });

  res.redirect(authorizeUrl);
};

/**
 * 🌐 Google OAuth Callback (GET /api/auth/google/callback)
 */
exports.googleCallback = catchAsync(async (req, res, next) => {
  const { code } = req.query;
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  if (!code) {
    return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent('Google authentication was cancelled or failed.')}`);
  }

  const redirectUri = getGoogleRedirectUri(req);
  const oauth2Client = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    redirectUri
  );

  const { tokens } = await oauth2Client.getToken(code);
  const ticket = await oauth2Client.verifyIdToken({
    idToken: tokens.id_token,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  const googleId = payload.sub;
  const email = payload.email;
  const name = payload.name || 'Google User';
  const picture = payload.picture || null;

  let user = await User.findOne({ googleId });
  if (!user) {
    user = await User.findOne({ email });
    if (user) {
      user.googleId = googleId;
      if (!user.image && picture) user.image = picture;
      await user.save({ validateBeforeSave: false });
    } else {
      user = await User.create({
        name,
        email,
        googleId,
        image: picture,
      });
    }
  } else if (!user.image && picture) {
    user.image = picture;
    await user.save({ validateBeforeSave: false });
  }

  // Ensure account is active
  if (user.isActive === false) {
    return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent("Your account has been deactivated. Please contact support.")}`);
  }

  const token = await signToken(user._id);
  user.password = undefined;

  // Generate cryptographically secure single-use exchange code (60-second TTL)
  // Prevents leaking JWT or user personal data in browser URL / server logs
  const exchangeCode = crypto.randomBytes(32).toString("hex");
  oauthExchangeCodes.set(exchangeCode, {
    token,
    user,
    expiresAt: Date.now() + 60 * 1000,
  });

  // Redirect with only the short-lived exchange code
  res.redirect(`${frontendUrl}/login?code=${exchangeCode}`);
});

/**
 * 🔑 Exchange OAuth Code for Token & User Session
 * POST /api/auth/exchange-code
 */
exports.exchangeOAuthCode = catchAsync(async (req, res, next) => {
  const { code } = req.body;
  if (!code || typeof code !== "string") {
    return next(new AppError("Exchange code is required", 400));
  }

  const entry = oauthExchangeCodes.get(code);
  if (!entry || entry.expiresAt < Date.now()) {
    if (entry) oauthExchangeCodes.delete(code);
    return next(new AppError("Invalid or expired OAuth exchange code", 400));
  }

  // Immediately consume single-use code
  oauthExchangeCodes.delete(code);

  // Ensure deactivated users cannot authenticate via exchange code
  if (entry.user && entry.user.isActive === false) {
    return next(new AppError("Your account has been deactivated. Please contact support.", 401));
  }

  // Best-effort update of lastLoginAt (does not block or fail login)
  if (entry.user?._id) {
    try {
      User.updateOne({ _id: entry.user._id }, { $set: { lastLoginAt: new Date() } }).catch(() => { });
    } catch (_) { }
  }

  res.status(200).json({
    status: "success",
    token: entry.token,
    data: { user: entry.user },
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
