const multer = require("multer");
const path = require("path");
const AppError = require("../utils/AppError");

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/heic",
  "image/heif",
]);

const IMAGE_TYPES_BY_EXTENSION = new Map([
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".png", "image/png"],
  [".webp", "image/webp"],
  [".gif", "image/gif"],
  [".avif", "image/avif"],
  [".heic", "image/heic"],
  [".heif", "image/heif"],
]);

const isAllowedImage = (file) => {
  const mimeType = String(file?.mimetype || "").toLowerCase();
  if (ALLOWED_IMAGE_TYPES.has(mimeType)) return true;
  if (mimeType && mimeType !== "application/octet-stream") return false;

  const extension = path.extname(String(file?.originalname || "")).toLowerCase();
  return ALLOWED_IMAGE_TYPES.has(IMAGE_TYPES_BY_EXTENSION.get(extension));
};

// Use memory storage so we can stream buffers directly to Cloudinary
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (isAllowedImage(file)) {
    cb(null, true);
  } else {
    cb(new AppError("Only JPEG, PNG, WebP, GIF, AVIF, HEIC, and HEIF image files are allowed", 400), false);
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
  isAllowedImage,
};

