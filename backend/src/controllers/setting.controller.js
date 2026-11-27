const Setting = require("../models/setting.model");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const { validateMaintenanceSettings } = require("../utils/maintenance-helpers");
const { invalidateMaintenanceCache } = require("../middleware/maintenance.middleware");
const { logAudit } = require("../utils/audit");

// 1. Get Public Settings (Exposes only public-safe fields)
exports.getPublicSettings = catchAsync(async (req, res, next) => {
  res.set("Cache-Control", "no-store");
  const settings = await Setting.getSettings();

  const rawMM = settings.platform?.maintenanceMode || {};
  const maintenanceMode = {
    enabled: Boolean(rawMM.enabled),
    message:
      rawMM.message ||
      "ECHO Egypt is currently undergoing scheduled platform upgrades. We will be right back!",
    estimatedEndAt: rawMM.estimatedEndAt || null,
    allowedRoles:
      Array.isArray(rawMM.allowedRoles) && rawMM.allowedRoles.length > 0
        ? rawMM.allowedRoles
        : ["admin"],
  };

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
      hero: {
        eyebrow: settings.hero?.eyebrow,
        headline: settings.hero?.headline,
        accentHeadline: settings.hero?.accentHeadline,
        description: settings.hero?.description,
        slides: (settings.hero?.slides || []).map((slide) => ({
          id: slide.id,
          image: slide.image,
          title: slide.title,
          location: slide.location,
          alt: slide.alt,
        })),
      },
      profileCover: {
        image: settings.profileCover?.image || "",
      },
      maintenanceMode,
      currency: settings.platform.currency,
      bookingEnabled: settings.platform.bookingEnabled,
      maxMemoryImages: settings.moderation.maxMemoryImages,
    },
  });
});

// 2. Get Admin Settings (Full administrative platform configuration)
exports.getAdminSettings = catchAsync(async (req, res, next) => {
  const settings = await Setting.getSettings();
  if (settings.platform?.maintenanceMode?.enabledBy) {
    await settings.populate("platform.maintenanceMode.enabledBy", "name");
  }

  res.status(200).json({
    status: "success",
    data: { settings },
  });
});

// 3. Update Settings (Admin Only)
exports.updateSettings = catchAsync(async (req, res, next) => {
  const settings = await Setting.getSettings();

  // Validate maintenanceMode if present in update payload
  if (req.body.platform?.maintenanceMode !== undefined) {
    const actorId = req.user?._id || req.user?.id || null;
    const currentMM = settings.platform?.maintenanceMode?.toObject
      ? settings.platform.maintenanceMode.toObject()
      : settings.platform?.maintenanceMode || {};

    req.body.platform.maintenanceMode = validateMaintenanceSettings(
      req.body.platform.maintenanceMode,
      currentMM,
      actorId,
    );
  }

  const allowedRoots = [
    "platformName",
    "platformTagline",
    "supportEmail",
    "contactPhone",
    "address",
    "socialLinks",
    "announcementBanner",
    "hero",
    "profileCover",
    "moderation",
    "platform",
  ];

  for (const key of allowedRoots) {
    if (req.body[key] !== undefined) {
      if (
        typeof req.body[key] === "object" &&
        !Array.isArray(req.body[key]) &&
        req.body[key] !== null
      ) {
        // Deep merge nested object fields
        const currentVal = settings[key]?.toObject ? settings[key].toObject() : settings[key] || {};
        settings[key] = { ...currentVal, ...req.body[key] };
      } else {
        settings[key] = req.body[key];
      }
    }
  }

  await settings.save();
  invalidateMaintenanceCache();

  // Audit logging for platform settings / maintenance modifications
  if (req.body.platform?.maintenanceMode !== undefined) {
    const mm = settings.platform.maintenanceMode;
    logAudit(req, {
      action: "settings.maintenance",
      resourceType: "settings",
      resourceId: "platform.maintenanceMode",
      resourceLabel: "Maintenance Mode",
      summary: `Maintenance mode ${mm.enabled ? "enabled" : "disabled"}`,
      changes: [
        { field: "enabled", from: "", to: String(mm.enabled) },
        { field: "allowedRoles", from: "", to: (mm.allowedRoles || []).join(", ") },
        {
          field: "estimatedEndAt",
          from: "",
          to: mm.estimatedEndAt ? new Date(mm.estimatedEndAt).toISOString() : "none",
        },
      ],
    });
  } else {
    const updatedKeys = Object.keys(req.body).filter((k) => allowedRoots.includes(k));
    logAudit(req, {
      action: "settings.update",
      resourceType: "settings",
      resourceId: "platform",
      resourceLabel: "Platform Settings",
      summary: `Updated settings: ${updatedKeys.join(", ")}`,
      changes: updatedKeys.map((k) => ({
        field: k,
        from: "",
        to:
          typeof req.body[k] === "object"
            ? JSON.stringify(req.body[k]).slice(0, 200)
            : String(req.body[k]).slice(0, 200),
      })),
    });
  }

  if (settings.platform?.maintenanceMode?.enabledBy) {
    await settings.populate("platform.maintenanceMode.enabledBy", "name");
  }

  res.status(200).json({
    status: "success",
    message: "Platform settings updated successfully",
    data: { settings },
  });
});
