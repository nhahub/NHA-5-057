const multer = require("multer");
const AppError = require("../utils/AppError");

// Use memory storage so we can stream buffers directly to Cloudinary
const storage = multer.memoryStorage();

// File filter: accept only image formats
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new AppError("Only image files are allowed (JPEG, PNG, WEBP, JPG)!", 400), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 25 * 1024 * 1024, // 25 Megabytes maximum
  },
});

module.exports = {
  uploadSingle: (fieldName = "image") => upload.single(fieldName),
  uploadMultiple: (fieldName = "images", maxCount = 5) => upload.array(fieldName, maxCount),
};

