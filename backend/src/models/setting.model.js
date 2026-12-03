const mongoose = require("mongoose");

const DEFAULT_HERO_SLIDES = [
  { id: "nile-felucca", image: "/hero-nile.jpg", title: "Nile Felucca at Sunset", location: "Aswan & Nile Valley", alt: "Nile Felucca under golden Egyptian sunset" },
  { id: "giza-pyramids", image: "/hero-pyramids.jpg", title: "The Great Pyramids of Giza", location: "Giza Plateau, Cairo", alt: "Great Pyramids under warm sunlight" },
  { id: "karnak-temple", image: "/hero-karnak.jpg", title: "Grand Columns of Karnak Temple", location: "Thebes & Karnak, Luxor", alt: "Columns of Karnak Temple" },
  { id: "abu-simbel", image: "/hero-abusimbel.jpg", title: "Colossal Temple of Abu Simbel", location: "Nubia, Lake Nasser", alt: "Abu Simbel rock-cut temple" },
];

const heroSlideSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    publicId: { type: String, default: "", trim: true },
    title: { type: String, default: "", trim: true, maxlength: 120 },
    location: { type: String, default: "", trim: true, maxlength: 120 },
    alt: { type: String, default: "", trim: true, maxlength: 240 },
  },
  { _id: false }
);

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
    hero: {
      eyebrow: {
        type: String,
        default: "Authentic Egypt Travel Journal",
        trim: true,
        maxlength: 120,
      },
      headline: {
        type: String,
        default: "Don’t Just Visit Egypt.",
        trim: true,
        maxlength: 120,
      },
      accentHeadline: {
        type: String,
        default: "Live a Story.",
        trim: true,
        maxlength: 120,
      },
      description: {
        type: String,
        default: "Discover real memories, find experiences that match you, and turn someone else’s story into your own.",
        trim: true,
        maxlength: 500,
      },
      slides: {
        type: [heroSlideSchema],
        default: () => DEFAULT_HERO_SLIDES.map((slide) => ({ ...slide })),
        validate: {
          validator: (slides) =>
            slides.length >= 1 &&
            slides.length <= 10 &&
            new Set(slides.map((slide) => slide.id)).size === slides.length,
          message: "The homepage hero must contain 1 to 10 slides with unique identifiers.",
        },
      },
    },
    profileCover: {
      image: { type: String, default: "", trim: true },
      publicId: { type: String, default: "", trim: true },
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
