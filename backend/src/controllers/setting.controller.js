const Setting = require("../models/setting.model");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");

// 1. Get Public Settings (Exposes only public-safe fields)
exports.getPublicSettings = catchAsync(async (req, res, next) => {
  const settings = await Setting.getSettings();
  res.status(200).json({
    status: "success",
    data: {
      platformName: settings.platformName,
      platformTagline: settings.platformTagline,
      supportEmail: settings.supportEmail,
      contactPhone: settings.contactPhone,
      address: settings.address,
      socialLinks: settings.socialLinks,
      announcementBanner: settings.announcementBanner,
      maintenanceMode: settings.platform.maintenanceMode,
      currency: settings.platform.currency,
      bookingEnabled: settings.platform.bookingEnabled,
      maxMemoryImages: settings.moderation.maxMemoryImages,
    },
  });
});

// 2. Get Admin Settings (Full administrative platform configuration)
exports.getAdminSettings = catchAsync(async (req, res, next) => {
  const settings = await Setting.getSettings();
  res.status(200).json({
    status: "success",
    data: { settings },
  });
});

// 3. Update Settings (Admin Only)
exports.updateSettings = catchAsync(async (req, res, next) => {
  const settings = await Setting.getSettings();
  const allowedRoots = [
    "platformName",
    "platformTagline",
    "supportEmail",
    "contactPhone",
    "address",
    "socialLinks",
    "announcementBanner",
    "moderation",
    "platform",
  ];

  for (const key of allowedRoots) {
    if (req.body[key] !== undefined) {
      if (typeof req.body[key] === "object" && !Array.isArray(req.body[key]) && req.body[key] !== null) {
        // Deep merge nested object fields
        const currentVal = settings[key]?.toObject ? settings[key].toObject() : settings[key] || {};
        settings[key] = { ...currentVal, ...req.body[key] };
      } else {
        settings[key] = req.body[key];
      }
    }
  }

  await settings.save();

  res.status(200).json({
    status: "success",
    message: "Platform settings updated successfully",
    data: { settings },
  });
});
