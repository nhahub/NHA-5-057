const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth.middleware");

// Public Authentication Routes
router.post("/signup", authController.signup);
router.post("/login", authController.login);
router.post("/google", authController.googleLogin);
router.get("/google", authController.getGoogleAuthUrl);
router.get("/google/callback", authController.googleCallback);
router.post("/exchange-code", authController.exchangeOAuthCode);

// Protected Authentication Routes
router.get("/me", protect, authController.getMe);
router.post("/logout", protect, authController.logout);

module.exports = router;
