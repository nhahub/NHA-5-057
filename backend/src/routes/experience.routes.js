const express = require("express");
const router = express.Router();

const {
    createExperience,
    getAll,
    getExperienceById,
    getAdminAll,
    getAdminById,
    updateExperience,
    deleteExperience,
    toggleExperienceStatus,
    toggleSaveExperience,
    getSavedExperiences,
    addExperienceReview,
} = require("../controllers/experience.controller");

const { protect, restrictTo } = require("../middleware/auth.middleware");
const { uploadMultiple } = require("../middleware/upload.middleware");

// Authenticated User Saved Experiences & Reviews Routes
router.get("/user/saved", protect, getSavedExperiences);
router.post("/:id/save", protect, toggleSaveExperience);
router.post("/:id/reviews", protect, addExperienceReview);

// Public Routes
router.get("/", getAll);
// Admin catalog includes inactive records for moderation and status management.
router.get("/admin", protect, restrictTo("admin"), getAdminAll);
router.get("/admin/:id", protect, restrictTo("admin"), getAdminById);
router.get("/:id", getExperienceById);

// Admin Routes (Supports multipart image uploads or JSON)
router.post("/", protect, restrictTo("admin"), uploadMultiple("images", 5), createExperience);
router.patch("/:id", protect, restrictTo("admin"), uploadMultiple("images", 5), updateExperience);
router.delete("/:id", protect, restrictTo("admin"), deleteExperience);
router.patch("/:id/status", protect, restrictTo("admin"), toggleExperienceStatus);

module.exports = router;
