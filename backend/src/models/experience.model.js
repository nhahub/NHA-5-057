const mongoose = require("mongoose");

const experienceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Experience name is required"],
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    images: {
      type: [String],
      required: true,
      validate: {
        validator: (images) => images.length > 0,
        message: "At least one image is required",
      },
    },
    // Kept alongside `images` so older clients and records remain compatible.
    imageAssets: {
      type: [{
        _id: false,
        url: { type: String, required: true },
        publicId: { type: String, required: true },
      }],
      default: [],
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    duration: {
      type: Number,
      required: true,
      min: 1,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    moods: {
      type: [String],
      required: true,
      enum: [
        "Beach",
        "Relaxation",
        "Adventure",
        "History",
        "Culture",
        "Food",
        "Photography",
        "Nature",
      ],
    },
    category: {
      type: String,
      required: true,
      enum: [
        "Adventure",
        "Historical",
        "Cultural",
        "Entertainment",
        "Food",
        "Nature",
        "Relaxation",
      ],
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 1,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const Experience = mongoose.model("Experience", experienceSchema);
module.exports = Experience;
