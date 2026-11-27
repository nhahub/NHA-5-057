const cloudinary = require("../config/cloudinary");
const AppError = require("../utils/AppError");

const CLOUDINARY_ENV_KEYS = [
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

const isCloudinaryConfigured = () =>
  CLOUDINARY_ENV_KEYS.every((key) => Boolean(process.env[key]?.trim()));

const getBrowserSafeImageUrl = (url) => {
  if (typeof url !== "string") return url;
  return url.replace(/\/image\/upload\/(?!f_auto\/)/, "/image/upload/f_auto/");
};

const assertCloudinaryConfigured = () => {
  const missing = CLOUDINARY_ENV_KEYS.filter((key) => !process.env[key]?.trim());
  if (missing.length) {
    throw new Error(`Missing required Cloudinary configuration: ${missing.join(", ")}`);
  }
};

const cloudinaryError = (error) => {
  const rejectedCredentials = [401, 403].includes(error?.http_code);
  return new AppError(
    rejectedCredentials
      ? "Cloudinary rejected the configured credentials. Check the Cloudinary environment variables."
      : "Cloudinary could not complete the image operation. Please try again.",
    502
  );
};

const uploadToCloudinary = (fileBuffer, folder = "echo-egypt") => {
  assertCloudinaryConfigured();
  if (!Buffer.isBuffer(fileBuffer) || fileBuffer.length === 0) {
    return Promise.reject(new AppError("A non-empty image file is required", 400));
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error) return reject(cloudinaryError(error));
        if (!result?.secure_url || !result?.public_id) {
          return reject(new AppError("Cloudinary returned an incomplete image reference", 502));
        }
        resolve({
          url: result.secure_url,
          secure_url: result.secure_url,
          publicId: result.public_id,
          public_id: result.public_id,
          bytes: result.bytes,
          format: result.format,
          width: result.width,
          height: result.height,
        });
      }
    );

    uploadStream.end(fileBuffer);
  });
};

const uploadImagesToCloudinary = async (files, folder) => {
  const outcomes = await Promise.allSettled(
    files.map((file) => uploadToCloudinary(file.buffer, folder))
  );
  const uploaded = outcomes
    .filter((outcome) => outcome.status === "fulfilled")
    .map((outcome) => outcome.value);
  const failed = outcomes.find((outcome) => outcome.status === "rejected");

  if (failed) {
    await deleteUploadedImages(uploaded);
    throw failed.reason;
  }

  return uploaded;
};

const deleteFromCloudinary = async (publicId) => {
  assertCloudinaryConfigured();
  if (!publicId || typeof publicId !== "string") {
    throw new AppError("A Cloudinary public ID is required", 400);
  }

  try {
    return await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      invalidate: true,
    });
  } catch (error) {
    throw cloudinaryError(error);
  }
};

const deleteUploadedImages = async (images = []) => {
  const publicIds = images.map((image) => image.publicId || image.public_id).filter(Boolean);
  const results = await Promise.allSettled(publicIds.map(deleteFromCloudinary));
  if (results.some((result) => result.status === "rejected")) {
    console.warn("Cloudinary cleanup was incomplete; one or more uploaded assets may need manual removal.");
  }
};

module.exports = {
  assertCloudinaryConfigured,
  isCloudinaryConfigured,
  getBrowserSafeImageUrl,
  uploadToCloudinary,
  uploadImagesToCloudinary,
  deleteFromCloudinary,
  deleteUploadedImages,
};
