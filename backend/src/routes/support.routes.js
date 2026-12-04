const express = require("express");
const router = express.Router();
const supportController = require("../controllers/support.controller");
const { protect, optionalAuth, restrictTo } = require("../middleware/auth.middleware");
const { reportSubmissionLimiter } = require("../middleware/rate-limit.middleware");

// Public endpoint (attaches user if logged in)
router.post("/", reportSubmissionLimiter, optionalAuth, supportController.createSupportMessage);

// Staff routes (Admin + Reports Manager)
router.use(protect);
router.get("/", restrictTo("admin", "reports_manager"), supportController.getAllSupportMessages);
router.patch("/:id", restrictTo("admin", "reports_manager"), supportController.updateSupportMessage);

// Admin-only delete
router.delete("/:id", restrictTo("admin"), supportController.deleteSupportMessage);

module.exports = router;
