const express = require("express");
const router = express.Router();

const {
    createMemory,
    getAllMemories,
    getMemoryById,
    updateMemory,
    deleteMemory,
    getUserMemories,
    likeMemory,
    addComment,
    deleteComment
} = require("../controllers/memory.controller");

const { protect } = require("../middleware/auth.middleware");
const { uploadSingle } = require("../middleware/upload.middleware");

// Public Routes
router.get("/", getAllMemories);
router.get("/user/:userId", getUserMemories);
router.get("/:id", getMemoryById);

// Protected Routes (Support multipart file upload or JSON)
router.post("/", protect, uploadSingle("image"), createMemory);
router.post("/:id/like", protect, likeMemory);
router.post("/:id/comments", protect, addComment);
router.delete("/:id/comments/:commentId", protect, deleteComment);
router.patch("/:id", protect, uploadSingle("image"), updateMemory);
router.delete("/:id", protect, deleteMemory);

module.exports = router;
