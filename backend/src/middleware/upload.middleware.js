const multer = require("multer");
const AppError = require("../utils/AppError");

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

// Use memory storage so we can stream buffers directly to Cloudinary
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (ALLOWED_IMAGE_TYPES.has(file.mimetype.toLowerCase())) {
    cb(null, true);
  } else {
    cb(new AppError("Only JPEG, PNG, WebP, and GIF image files are allowed", 400), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 25 * 1024 * 1024, // 25 Megabytes maximum
    files: 10,
  },
});

module.exports = {
  uploadSingle: (fieldName = "image") => upload.single(fieldName),
  uploadMultiple: (fieldName = "images", maxCount = 5) => upload.array(fieldName, maxCount),
};

