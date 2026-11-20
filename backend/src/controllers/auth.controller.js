const jwt = require("jsonwebtoken");
const { promisify } = require("util");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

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

/**
 * 🌐 Google OAuth Login & Account Linking
 */
exports.googleLogin = catchAsync(async (req, res, next) => {
  const googleToken = req.body.credential || req.body.token || req.body.idToken;
  let googleId, email, name, picture;

  if (googleToken) {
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
      // In dev environment, if invalid token is passed or client ID not set, report clear error
      return next(new AppError(`Invalid Google ID token: ${err.message}`, 401));
    }
  } else if (process.env.NODE_ENV === "test" && req.body.googleId && req.body.email) {
    // Automated testing fallback restricted exclusively to test environment
    googleId = req.body.googleId;
    email = req.body.email;
    name = req.body.name || "Google User";
    picture = req.body.image || null;
  } else {
    return next(new AppError("Please provide a Google credential or ID token", 400));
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

  // 4. Generate JWT Token
  const token = await signToken(user._id);
  user.password = undefined;

  res.status(200).json({
    status: "success",
    message: "Google login successful",
    token,
    data: { user },
  });
});


/**
 * 🌐 Google OAuth Redirect Flow (GET /api/auth/google)
 */
exports.getGoogleAuthUrl = (req, res) => {
  const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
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

  const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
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
  }

  const token = await signToken(user._id);
  user.password = undefined;

  // Redirect directly to /profile so the user lands authenticated
  res.redirect(`${frontendUrl}/profile?token=${token}&user=${encodeURIComponent(JSON.stringify(user))}`);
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
