const mongoose = require("mongoose");

const settingSchema = new mongoose.Schema(
  {
    platformName: {
      type: String,
      default: "ECHO Egypt",
      trim: true,
      maxlength: 100,
    },
    platformTagline: {
      type: String,
      default: "Experience Egypt Through Real Memories",
      trim: true,
      maxlength: 200,
    },
    supportEmail: {
      type: String,
      default: "support@echo-egypt.com",
      trim: true,
      lowercase: true,
    },
    contactPhone: {
      type: String,
      default: "+20 100 000 0000",
      trim: true,
    },
    address: {
      type: String,
      default: "Cairo, Egypt",
      trim: true,
    },
    socialLinks: {
      facebook: { type: String, default: "https://facebook.com/echoegypt", trim: true },
      instagram: { type: String, default: "https://instagram.com/echoegypt", trim: true },
      twitter: { type: String, default: "https://x.com/echoegypt", trim: true },
      youtube: { type: String, default: "", trim: true },
    },
    announcementBanner: {
      enabled: { type: Boolean, default: false },
      text: { type: String, default: "Welcome to ECHO Egypt – Discover authentic Egyptian experiences!", trim: true },
      type: {
        type: String,
        enum: ["info", "warning", "promotion"],
        default: "info",
      },
      link: { type: String, default: "", trim: true },
    },
    moderation: {
      hybridModerationEnabled: { type: Boolean, default: true },
      autoApproveMemories: { type: Boolean, default: true },
      maxMemoryImages: { type: Number, default: 5, min: 1, max: 10 },
      communityReviewsEnabled: { type: Boolean, default: true },
    },
    platform: {
      maintenanceMode: {
        enabled: { type: Boolean, default: false },
        message: {
          type: String,
          default: "ECHO Egypt is currently undergoing scheduled platform upgrades. We will be right back!",
          trim: true,
        },
        allowedIps: [{ type: String }],
        allowedRoles: {
          type: [{ type: String, enum: ["admin", "reports_manager"] }],
          default: ["admin"],
        },
        estimatedEndAt: { type: Date, default: null },
        enabledAt: { type: Date, default: null },
        enabledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
      },
      currency: {
        type: String,
        default: "EGP",
        trim: true,
        maxlength: 10,
      },
      bookingEnabled: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

settingSchema.statics.getSettings = async function () {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

const Setting = mongoose.model("Setting", settingSchema);
module.exports = Setting;
