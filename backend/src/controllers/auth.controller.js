const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { promisify } = require("util");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const { verifyEmailWithoutOtp } = require("../utils/email-verify");

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const oauthExchangeCodes = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [code, entry] of oauthExchangeCodes.entries())
    if (entry.expiresAt < now) oauthExchangeCodes.delete(code);
}, 30000).unref();

const signToken = (id) =>
  promisify(jwt.sign)({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
const emailRegex = /^\S+@\S+\.\S+$/;
const getGoogleRedirectUri = (req) =>
  process.env.GOOGLE_CALLBACK_URL ||
  `${req.protocol}://${(req.get("host") || "localhost:5000").replace("127.0.0.1", "localhost")}/api/auth/google/callback`;

async function findOrCreateGoogleUser({ googleId, email, name, picture }) {
  let user = await User.findOne({ googleId });
  if (!user) {
    user = await User.findOne({ email });
    if (user) {
      user.googleId = googleId;
      if (!user.image && picture) user.image = picture;
      await user.save({ validateBeforeSave: false });
    } else {
      user = await User.create({
        name: name || "Google User",
        email,
        googleId,
        image: picture || null,
      });
    }
  } else if (!user.image && picture) {
    user.image = picture;
    await user.save({ validateBeforeSave: false });
  }
  return user;
}

exports.signup = catchAsync(async (req, res, next) => {
  const { name, email, password } = req.body;
  if (!name || typeof name !== "string" || name.trim().length < 2)
    return next(new AppError("Name is required and must be at least 2 characters", 400));
  const emailCheck = await verifyEmailWithoutOtp(email);
  if (!emailCheck.valid) return next(new AppError(emailCheck.reason, 400));
  if (!password || typeof password !== "string" || password.length < 8)
    return next(new AppError("Password is required and must be at least 8 characters", 400));
  if (await User.findOne({ email: emailCheck.email }))
    return next(new AppError("Email already in use", 400));

  const user = await User.create({ name: name.trim(), email: emailCheck.email, password });
  const token = await signToken(user._id);
  user.password = undefined;
  res.status(201).json({ status: "success", token, data: { user } });
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !emailRegex.test(email))
    return next(new AppError("Please provide a valid email address", 400));
  if (!password || typeof password !== "string")
    return next(new AppError("Please provide your password", 400));

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.correctPassword(password, user.password)))
    return next(new AppError("Invalid email or password", 401));
  if (user.isActive === false)
    return next(new AppError("Your account has been deactivated. Please contact support.", 401));

  const token = await signToken(user._id);
  user.password = undefined;
  User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } }).catch(() => {});
  res.status(200).json({ status: "success", token, data: { user } });
});

exports.googleLogin = catchAsync(async (req, res, next) => {
  const googleToken = req.body.credential || req.body.token || req.body.idToken;
  if (!googleToken)
    return next(new AppError("Please provide a valid Google credential or ID token", 400));

  let payload;
  try {
    const ticket = await client.verifyIdToken({
      idToken: googleToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch (err) {
    return next(new AppError(`Invalid or unverified Google ID token: ${err.message}`, 401));
  }

  const user = await findOrCreateGoogleUser({
    googleId: payload.sub,
    email: payload.email,
    name: payload.name,
    picture: payload.picture,
  });
  if (user.isActive === false)
    return next(new AppError("Your account has been deactivated. Please contact support.", 401));

  const token = await signToken(user._id);
  user.password = undefined;
  User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } }).catch(() => {});
  res
    .status(200)
    .json({ status: "success", message: "Google login successful", token, data: { user } });
});

exports.getGoogleAuthUrl = (req, res) => {
  const oauth2Client = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    getGoogleRedirectUri(req),
  );
  res.redirect(
    oauth2Client.generateAuthUrl({
      access_type: "offline",
      scope: [
        "https://www.googleapis.com/auth/userinfo.profile",
        "https://www.googleapis.com/auth/userinfo.email",
      ],
      prompt: "consent",
    }),
  );
};

exports.googleCallback = catchAsync(async (req, res) => {
  const { code } = req.query;
  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
  if (!code)
    return res.redirect(
      `${frontendUrl}/login?error=${encodeURIComponent("Google authentication was cancelled or failed.")}`,
    );

  const oauth2Client = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    getGoogleRedirectUri(req),
  );
  const { tokens } = await oauth2Client.getToken(code);
  const ticket = await oauth2Client.verifyIdToken({
    idToken: tokens.id_token,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();

  const user = await findOrCreateGoogleUser({
    googleId: payload.sub,
    email: payload.email,
    name: payload.name || "Google User",
    picture: payload.picture || null,
  });
  if (user.isActive === false)
    return res.redirect(
      `${frontendUrl}/login?error=${encodeURIComponent("Your account has been deactivated. Please contact support.")}`,
    );

  const token = await signToken(user._id);
  user.password = undefined;
  const exchangeCode = crypto.randomBytes(32).toString("hex");
  oauthExchangeCodes.set(exchangeCode, { token, user, expiresAt: Date.now() + 60 * 1000 });
  res.redirect(`${frontendUrl}/login?code=${exchangeCode}`);
});

exports.exchangeOAuthCode = catchAsync(async (req, res, next) => {
  const { code } = req.body;
  if (!code || typeof code !== "string")
    return next(new AppError("Exchange code is required", 400));

  const entry = oauthExchangeCodes.get(code);
  if (!entry || entry.expiresAt < Date.now()) {
    if (entry) oauthExchangeCodes.delete(code);
    return next(new AppError("Invalid or expired OAuth exchange code", 400));
  }
  oauthExchangeCodes.delete(code);

  if (entry.user?.isActive === false)
    return next(new AppError("Your account has been deactivated. Please contact support.", 401));
  if (entry.user?._id)
    User.updateOne({ _id: entry.user._id }, { $set: { lastLoginAt: new Date() } }).catch(() => {});
  res.status(200).json({ status: "success", token: entry.token, data: { user: entry.user } });
});

exports.getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  if (!user) return next(new AppError("User not found", 404));
  res.status(200).json({ status: "success", data: { user } });
});
