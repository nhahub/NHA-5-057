const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth.middleware");
const { authStandardLimiter, authOAuthLimiter } = require("../middleware/rate-limit.middleware");

// Public Authentication Routes (Targeted Rate Limiting Applied)
router.post("/signup", authStandardLimiter, authController.signup);
router.post("/login", authStandardLimiter, authController.login);
router.post("/google", authOAuthLimiter, authController.googleLogin);
router.get("/google", authController.getGoogleAuthUrl);
router.get("/google/callback", authController.googleCallback);
router.post("/exchange-code", authOAuthLimiter, authController.exchangeOAuthCode);

// Protected Authentication Routes
router.get("/me", protect, authController.getMe);
router.post("/logout", protect, authController.logout);

module.exports = router;
