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
  const folder = String(value || fallback)
    .trim()
    .replace(/\\/g, "/");
  if (
    !folder.startsWith("echo-egypt/") ||
    folder.split("/").some((p) => !p || p === "." || p === "..")
  ) {
    throw new AppError("Upload folder must be inside echo-egypt", 400);
  }
  return folder;
};

const toAssetDoc = (result, file, folder, userId, url = result.url) => ({
  name: file.originalname || result.publicId.split("/").pop(),
  url,
  publicId: result.publicId,
  format: result.format || "",
  bytes: result.bytes || file.size,
  width: result.width || 0,
  height: result.height || 0,
  folder,
  uploadedBy: userId,
});

exports.uploadSingleImage = catchAsync(async (req, res, next) => {
  if (!req.file) return next(new AppError("Please provide an image file to upload", 400));
  const folder = getUploadFolder(req.body.folder, "echo-egypt/general");
  const result = await uploadToCloudinary(req.file.buffer, folder);
  const imageUrl = new Set(["echo-egypt/hero", "echo-egypt/profile-covers"]).has(folder)
    ? getBrowserSafeImageUrl(result.url)
    : result.url;

  let asset;
  try {
    asset = await ImageAsset.create(toAssetDoc(result, req.file, folder, req.user.id, imageUrl));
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

exports.uploadMultipleImages = catchAsync(async (req, res, next) => {
  if (!req.files?.length) return next(new AppError("Please provide at least one image file", 400));
  const folder = getUploadFolder(req.body.folder, "echo-egypt/gallery");
  const results = await uploadImagesToCloudinary(req.files, folder);

  let assets;
  try {
    assets = await ImageAsset.insertMany(
      results.map((r, i) => toAssetDoc(r, req.files[i], folder, req.user.id)),
    );
  } catch (error) {
    await ImageAsset.deleteMany({ publicId: { $in: results.map((r) => r.publicId) } }).catch(
      () => {},
    );
    await deleteUploadedImages(results);
    throw error;
  }

  res.status(200).json({
    status: "success",
    message: `${results.length} images uploaded successfully to Cloudinary`,
    results: results.length,
    data: {
      images: results.map((r) => r.url),
      details: results.map(({ url, publicId, bytes, format, width, height }, i) => ({
        url,
        secureUrl: url,
        publicId,
        assetId: String(assets[i]._id),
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
  if (
    typeof publicId !== "string" ||
    !publicId.startsWith("echo-egypt/") ||
    publicId.split("/").some((p) => p === "." || p === "..")
  ) {
    return next(new AppError("A valid ECHO Cloudinary publicId is required", 400));
  }

  const asset = await ImageAsset.findOne({ publicId });
  const refs = await Promise.all([
    Experience.exists({ "imageAssets.publicId": publicId }),
    Experience.exists({ "stops.images.publicId": publicId }),
    Experience.exists({ "stops.services.image.publicId": publicId }),
    Memory.exists({ "imageAssets.publicId": publicId }),
    User.exists({ imagePublicId: publicId }),
    User.exists({ coverImagePublicId: publicId }),
    Report.exists({ "photo.publicId": publicId }),
    Setting.exists({ "hero.slides.publicId": publicId }),
    Setting.exists({ "profileCover.publicId": publicId }),
    ...(asset
      ? [
          Experience.exists({ images: asset.url }),
          Experience.exists({ "stops.images.url": asset.url }),
          Experience.exists({ "stops.services.image.url": asset.url }),
          Memory.exists({ images: asset.url }),
          User.exists({ image: asset.url }),
          User.exists({ coverImage: asset.url }),
          Setting.exists({ "hero.slides.image": asset.url }),
          Setting.exists({ "profileCover.image": asset.url }),
        ]
      : []),
  ]);
  if (refs.some(Boolean))
    return next(new AppError("This image is still referenced by a database record", 409));

  const result = await deleteFromCloudinary(publicId);
  if (result.result !== "ok" && result.result !== "not found")
    return next(new AppError("Cloudinary did not confirm image deletion", 502));
  if (asset) await ImageAsset.findByIdAndDelete(asset._id);

  logAudit(req, {
    action: "upload.delete",
    resourceType: "upload",
    resourceId: publicId,
    summary: `Deleted image asset ${publicId}`,
  });
  res
    .status(200)
    .json({
      status: "success",
      message: "Image deleted successfully",
      data: { publicId, result: result.result },
    });
});
