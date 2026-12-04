const mongoose = require("mongoose");

const placeImageSchema = new mongoose.Schema(
  {
    placeId: { type: String, required: true, unique: true, index: true },
    placeName: { type: String, default: "" },
    category: {
      type: String,
      enum: ["hotels", "restaurants", "attractions"],
      default: "hotels",
    },
    governorate: { type: String, default: "Egypt" },
    // Stored for non-Google providers (official_website, pexels, wikipedia, placeholder).
    // Temporary Google Places media URLs are never persisted permanently.
    imageUrl: { type: String, default: "" },
    // Short-lived Google Places photo resource name (e.g. "places/.../photos/...")
    // used only for proxying through /api/hotels/photo within the short TTL window.
    photoName: { type: String, default: "" },
    provider: {
      type: String,
      enum: ["google_places", "official_website", "pexels", "wikipedia", "placeholder"],
      required: true,
    },
    imageType: {
      type: String,
      enum: ["real", "illustrative", "placeholder"],
      required: true,
    },
    verified: { type: Boolean, default: false },
    photographer: { type: String, default: "" },
    attributionUrl: { type: String, default: "" },
    sourceUrl: { type: String, default: "" },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    lastCheckedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model("PlaceImage", placeImageSchema);
