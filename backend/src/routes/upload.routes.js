const express = require("express");
const router = express.Router();
const uploadController = require("../controllers/upload.controller");
const { uploadSingle, uploadMultiple } = require("../middleware/upload.middleware");
const { protect } = require("../middleware/auth.middleware");

// Require authentication for uploads to prevent anonymous file spamming
router.use(protect);

router.post("/single", uploadSingle("image"), uploadController.uploadSingleImage);
router.post("/multiple", uploadMultiple("images", 5), uploadController.uploadMultipleImages);

module.exports = router;

