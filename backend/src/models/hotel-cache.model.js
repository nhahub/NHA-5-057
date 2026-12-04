const mongoose = require("mongoose");

const hotelItemSchema = new mongoose.Schema(
  {
    placeId: { type: String, required: true },
    name: { type: String, required: true },
    address: { type: String, default: "" },
    governorate: { type: String, default: "Egypt" },
    rating: { type: Number, default: 0 },
    userRatingCount: { type: Number, default: 0 },
    summary: { type: String, default: "" },
    priceLevel: { type: String, default: "" },
    websiteUri: { type: String, default: "" },
    googleMapsUri: { type: String, default: "" },
    photoName: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    provider: { type: String, default: "" },
    imageType: { type: String, default: "" },
    verified: { type: Boolean, default: false },
    photographer: { type: String, default: "" },
    attributionUrl: { type: String, default: "" },
    sourceUrl: { type: String, default: "" },
    lastCheckedAt: { type: Date },
    location: {
      lat: { type: Number },
      lng: { type: Number },
    },
  },
  { _id: false }
);

const hotelCacheSchema = new mongoose.Schema(
  {
    cacheKey: { type: String, required: true, unique: true, index: true },
    type: { type: String, default: "hotels" },
    governorate: { type: String, default: "All" },
    style: { type: String, default: "all" },
    hotels: { type: [hotelItemSchema], default: [] },
    fetchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("HotelCache", hotelCacheSchema);
