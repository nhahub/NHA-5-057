const express = require("express");
const router = express.Router();

const {
    createMemory,
    getAllMemories,
    getAdminAllMemories,
    getMemoryById,
    updateMemory,
    deleteMemory,
    getUserMemories,
    likeMemory,
    addComment,
    deleteComment,
    moderateMemory,
    restoreMemory,
} = require("../controllers/memory.controller");

const { protect, optionalAuth, restrictTo } = require("../middleware/auth.middleware");
const { uploadSingle } = require("../middleware/upload.middleware");

// Public Routes
router.get("/", optionalAuth, getAllMemories);
router.get("/admin", protect, restrictTo("admin", "reports_manager"), getAdminAllMemories);
router.get("/user/:userId", optionalAuth, getUserMemories);
router.get("/:id", optionalAuth, getMemoryById);

// Protected User Routes (Support multipart file upload or JSON)
router.post("/", protect, uploadSingle("image"), createMemory);
router.post("/:id/like", protect, likeMemory);
router.post("/:id/comments", protect, addComment);
router.delete("/:id/comments/:commentId", protect, deleteComment);
router.patch("/:id", protect, uploadSingle("image"), updateMemory);
router.delete("/:id", protect, deleteMemory);

// Staff Moderation Routes
router.patch("/:id/moderation", protect, restrictTo("admin", "reports_manager"), moderateMemory);
router.patch("/:id/restore", protect, restrictTo("admin", "reports_manager"), restoreMemory);

module.exports = router;
