const {
  getBrowserSafeImageUrl,
  uploadToCloudinary,
  uploadImagesToCloudinary,
  deleteFromCloudinary,
  deleteUploadedImages,
} = require("../services/cloudinary.service");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const { logAudit } = require("../utils/audit");
const Experience = require("../models/experience.model");
const Memory = require("../models/memory.model");
const User = require("../models/user.model");
const ImageAsset = require("../models/image-asset.model");
const Report = require("../models/report.model");
const Setting = require("../models/setting.model");

const getUploadFolder = (value, fallback) => {
  const folder = String(value || fallback).trim().replace(/\\/g, "/");
  if (!folder.startsWith("echo-egypt/") || folder.split("/").some((part) => !part || part === "." || part === "..")) {
    throw new AppError("Upload folder must be inside echo-egypt", 400);
  }
  return folder;
};

// 📤 Upload a single image to Cloudinary
exports.uploadSingleImage = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError("Please provide an image file to upload", 400));
  }

  const folder = getUploadFolder(req.body.folder, "echo-egypt/general");
  const result = await uploadToCloudinary(req.file.buffer, folder);
  const browserOptimizedFolders = new Set(["echo-egypt/hero", "echo-egypt/profile-covers"]);
  const imageUrl = browserOptimizedFolders.has(folder)
    ? getBrowserSafeImageUrl(result.url)
    : result.url;
  let asset;
  try {
    asset = await ImageAsset.create({
      name: req.file.originalname || result.publicId.split("/").pop(),
      url: imageUrl,
      publicId: result.publicId,
      format: result.format || "",
      bytes: result.bytes || req.file.size,
      width: result.width || 0,
      height: result.height || 0,
      folder,
      uploadedBy: req.user.id,
    });
  } catch (error) {
    await deleteUploadedImages([result]);
    throw error;
  }

  res.status(200).json({
    status: "success",
    message: "Image uploaded successfully to Cloudinary",
    data: {
      url: imageUrl,
      secureUrl: imageUrl,
      publicId: result.public_id,
      public_id: result.public_id,
      assetId: asset._id,
    },
  });
});

// 📤 Upload multiple images to Cloudinary (up to 5 images)
exports.uploadMultipleImages = catchAsync(async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next(new AppError("Please provide at least one image file", 400));
  }

  const folder = getUploadFolder(req.body.folder, "echo-egypt/gallery");
  const results = await uploadImagesToCloudinary(req.files, folder);
  let assets;
  try {
    assets = await ImageAsset.insertMany(results.map((result, index) => ({
      name: req.files[index].originalname || result.publicId.split("/").pop(),
      url: result.url,
      publicId: result.publicId,
      format: result.format || "",
      bytes: result.bytes || req.files[index].size,
      width: result.width || 0,
      height: result.height || 0,
      folder,
      uploadedBy: req.user.id,
    })));
  } catch (error) {
    try {
      await ImageAsset.deleteMany({ publicId: { $in: results.map((result) => result.publicId) } });
    } catch {
      console.warn("MongoDB image asset cleanup was incomplete after a failed multi-image save.");
    }
    await deleteUploadedImages(results);
    throw error;
  }

  res.status(200).json({
    status: "success",
    message: `${results.length} images uploaded successfully to Cloudinary`,
    results: results.length,
    data: {
      images: results.map((result) => result.url),
      details: results.map(({ url, publicId, bytes, format, width, height }, index) => ({
        url,
        secureUrl: url,
        publicId,
        assetId: String(assets[index]._id),
        bytes,
        format,
        width,
        height,
      })),
    },
  });
});

exports.deleteImage = catchAsync(async (req, res, next) => {
  const { publicId } = req.query;
  if (typeof publicId !== "string" || !publicId.startsWith("echo-egypt/") || publicId.split("/").some((part) => part === "." || part === "..")) {
    return next(new AppError("A valid ECHO Cloudinary publicId is required", 400));
  }

  const asset = await ImageAsset.findOne({ publicId });
  const [
    experienceUsesImage,
    experienceUsesUrl,
    experienceUsesStopImage,
    experienceUsesStopUrl,
    experienceUsesServiceImage,
    experienceUsesServiceUrl,
    memoryUsesImage,
    memoryUsesUrl,
    userUsesImage,
    userUsesUrl,
    userUsesCover,
    userUsesCoverUrl,
    reportUsesImage,
    heroUsesImage,
    heroUsesUrl,
    profileCoverUsesImage,
    profileCoverUsesUrl,
  ] = await Promise.all([
    Experience.exists({ "imageAssets.publicId": publicId }),
    asset ? Experience.exists({ images: asset.url }) : null,
    Experience.exists({ "stops.images.publicId": publicId }),
    asset ? Experience.exists({ "stops.images.url": asset.url }) : null,
    Experience.exists({ "stops.services.image.publicId": publicId }),
    asset ? Experience.exists({ "stops.services.image.url": asset.url }) : null,
    Memory.exists({ "imageAssets.publicId": publicId }),
    asset ? Memory.exists({ images: asset.url }) : null,
    User.exists({ imagePublicId: publicId }),
    asset ? User.exists({ image: asset.url }) : null,
    User.exists({ coverImagePublicId: publicId }),
    asset ? User.exists({ coverImage: asset.url }) : null,
    Report.exists({ "photo.publicId": publicId }),
    Setting.exists({ "hero.slides.publicId": publicId }),
    asset ? Setting.exists({ "hero.slides.image": asset.url }) : null,
    Setting.exists({ "profileCover.publicId": publicId }),
    asset ? Setting.exists({ "profileCover.image": asset.url }) : null,
  ]);
    if (
      experienceUsesImage ||
      experienceUsesUrl ||
      experienceUsesStopImage ||
      experienceUsesStopUrl ||
      experienceUsesServiceImage ||
      experienceUsesServiceUrl ||
      memoryUsesImage ||
      memoryUsesUrl ||
      userUsesImage ||
      userUsesUrl ||
      userUsesCover ||
      userUsesCoverUrl ||
      reportUsesImage ||
      heroUsesImage ||
      heroUsesUrl ||
      profileCoverUsesImage ||
      profileCoverUsesUrl
    ) {
      return next(new AppError("This image is still referenced by a database record", 409));
    }

    const result = await deleteFromCloudinary(publicId);
    if (result.result !== "ok" && result.result !== "not found") {
      return next(new AppError("Cloudinary did not confirm image deletion", 502));
    }
    if (asset) await ImageAsset.findByIdAndDelete(asset._id);

    logAudit(req, {
      action: "upload.delete",
      resourceType: "upload",
      resourceId: publicId,
      summary: `Deleted image asset ${publicId}`,
    });

    res.status(200).json({
      status: "success",
      message: "Image deleted successfully",
      data: { publicId, result: result.result },
    });
  });

