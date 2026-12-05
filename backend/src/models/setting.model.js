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

const teamMemberSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true, maxlength: 60 },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, default: "", trim: true, maxlength: 120 },
    linkedinUrl: { type: String, default: "", trim: true, maxlength: 300 },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const DEFAULT_TEAM_MEMBERS = [
  { id: "member-1", name: "Abdulaziz Arafa Al-Saadani", role: "Full-Stack Architecture, Auth, Places & AI Curator", linkedinUrl: "", order: 1 },
  { id: "member-2", name: "Hassan Gamal Obaed", role: "Admin Portal, RBAC, Users, Settings & Audit Log", linkedinUrl: "", order: 2 },
  { id: "member-3", name: "Ibrahim Mohamed Fathallah", role: "Experiences, Memories & Support System", linkedinUrl: "", order: 3 },
  { id: "member-4", name: "Arwa Mohamed Salah", role: "Trips Planner, Progress, Saved & Reports Moderation", linkedinUrl: "", order: 4 },
];

const settingSchema = new mongoose.Schema(
  {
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
    teamLeaderboard: {
      type: [teamMemberSchema],
      default: () => DEFAULT_TEAM_MEMBERS.map((member) => ({ ...member })),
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
          type: [{ type: String, enum: ["admin", "reporter"] }],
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
