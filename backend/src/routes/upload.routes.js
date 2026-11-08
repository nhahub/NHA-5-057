const express = require("express");
const router = express.Router();
const uploadController = require("../controllers/upload.controller");
const { uploadSingle, uploadMultiple } = require("../middleware/upload.middleware");
const { protect, restrictTo } = require("../middleware/auth.middleware");

// Require authentication for uploads to prevent anonymous file spamming
router.use(protect);

router.post("/single", uploadSingle("image"), uploadController.uploadSingleImage);
router.post("/multiple", uploadMultiple("images", 5), uploadController.uploadMultipleImages);
router.delete("/", restrictTo("admin"), uploadController.deleteImage);

module.exports = router;

