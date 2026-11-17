const express = require("express");
const router = express.Router();

const {
    createMemory,
    getAllMemories,
    getMemoryById,
    updateMemory,
    deleteMemory,
    getUserMemories
} = require("../controllers/memory.controller");

const { protect } = require("../middleware/auth.middleware");
const { uploadSingle } = require("../middleware/upload.middleware");

// Public Routes
router.get("/", getAllMemories);
router.get("/user/:userId", getUserMemories);
router.get("/:id", getMemoryById);

// Protected Routes (Support multipart file upload or JSON)
router.post("/", protect, uploadSingle("image"), createMemory);
router.patch("/:id", protect, uploadSingle("image"), updateMemory);
router.delete("/:id", protect, deleteMemory);

module.exports = router;
