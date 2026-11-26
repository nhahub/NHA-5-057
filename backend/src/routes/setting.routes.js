const express = require("express");
const router = express.Router();
const settingController = require("../controllers/setting.controller");
const { protect, restrictTo } = require("../middleware/auth.middleware");

// Public route for public website controls (banner, currency, maintenance status)
router.get("/public", settingController.getPublicSettings);

// Admin routes (Protected and restricted to admin)
router.get("/", protect, restrictTo("admin"), settingController.getAdminSettings);
router.patch("/", protect, restrictTo("admin"), settingController.updateSettings);

module.exports = router;
