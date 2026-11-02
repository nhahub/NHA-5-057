const { uploadToCloudinary } = require("../config/cloudinary");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");

/**
 * 📤 Upload a single image to Cloudinary
 */
exports.uploadSingleImage = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError("Please provide an image file to upload", 400));
  }

  const folder = req.body.folder || "echo-egypt/general";
  const result = await uploadToCloudinary(req.file.buffer, folder);

  res.status(200).json({
    status: "success",
    message: "Image uploaded successfully to Cloudinary",
    data: {
      url: result.url,
      publicId: result.public_id,
    },
  });
});

/**
 * 📤 Upload multiple images to Cloudinary (up to 5 images)
 */
exports.uploadMultipleImages = catchAsync(async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next(new AppError("Please provide at least one image file", 400));
  }

  const folder = req.body.folder || "echo-egypt/gallery";
  const uploadPromises = req.files.map((file) => uploadToCloudinary(file.buffer, folder));
  const results = await Promise.all(uploadPromises);

  res.status(200).json({
    status: "success",
    message: `${results.length} images uploaded successfully to Cloudinary`,
    results: results.length,
    data: {
      images: results.map((r) => r.url),
      details: results,
    },
  });
});

