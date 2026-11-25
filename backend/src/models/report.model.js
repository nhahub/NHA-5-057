const mongoose = require("mongoose");
const { isWithinEgypt, EGYPT_BOUNDS } = require("../utils/egypt-bounds");

const placeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      maxlength: [120, "Place name cannot exceed 120 characters"],
      required: [true, "Place name is required for place reports"],
    },
    governorate: {
      type: String,
      trim: true,
      maxlength: [80, "Governorate cannot exceed 80 characters"],
    },
    experience: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Experience",
    },
    stopId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    coordinates: {
      type: {
        _id: false,
        lat: { type: Number },
        lng: { type: Number },
      },
      default: undefined,
      validate: {
        validator: function (coords) {
          if (!coords || coords.lat == null || coords.lng == null) return true;
          return isWithinEgypt(coords.lat, coords.lng);
        },
        message: `Place coordinates must fall within Egypt bounds [${EGYPT_BOUNDS.latMin.toFixed(1)}°-${EGYPT_BOUNDS.latMax.toFixed(1)}° N, ${EGYPT_BOUNDS.lngMin.toFixed(1)}°-${EGYPT_BOUNDS.lngMax.toFixed(1)}° E]`,
      },
    },
  },
  { _id: false }
);

const internalNoteSchema = new mongoose.Schema(
  {
    note: {
      type: String,
      required: [true, "Note text is required"],
      trim: true,
      maxlength: [1000, "Internal note cannot exceed 1000 characters"],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
      enum: ["pending", "under_review", "assigned", "in_progress", "resolved", "dismissed"],
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [300, "Status transition note cannot exceed 300 characters"],
    },
  },
  { _id: true }
);

const reportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Reporter user is required"],
    },
    targetType: {
      type: String,
      enum: ["memory", "user", "experience", "place"],
      required: [true, "Target type is required"],
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: function () {
        return this.targetType !== "place";
      },
      refPath: "targetModel",
    },
    targetModel: {
      type: String,
      required: function () {
        return this.targetType !== "place";
      },
      enum: ["Memory", "User", "Experience"],
    },
    place: {
      type: placeSchema,
      required: function () {
        return this.targetType === "place";
      },
    },
    category: {
      type: String,
      enum: [
        "cleanliness",
        "accessibility",
        "safety",
        "road",
        "signage",
        "facilities",
        "other",
      ],
      required: function () {
        return this.targetType === "place";
      },
    },
    photo: {
      type: {
        _id: false,
        url: { type: String, trim: true },
        publicId: { type: String, trim: true },
      },
      default: undefined,
    },
    reason: {
      type: String,
      enum: ["spam", "inappropriate", "harassment", "misinformation", "copyright", "other"],
      required: function () {
        return this.targetType !== "place";
      },
      default: function () {
        return this.targetType === "place" ? "other" : undefined;
      },
    },
    details: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "under_review",
        "assigned",
        "in_progress",
        "resolved",
        "dismissed",
      ],
      default: "pending",
      index: true,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    assignedAt: {
      type: Date,
      default: null,
    },
    publicReply: {
      type: String,
      default: "",
      trim: true,
      maxlength: [1000, "Public reply cannot exceed 1000 characters"],
    },
    internalNotes: {
      type: [internalNoteSchema],
      default: [],
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    resolutionAction: {
      type: String,
      enum: [
        "none",
        "content_hidden",
        "content_restored",
        "content_deleted",
        "user_warned",
        "user_suspended",
      ],
      default: "none",
    },
    resolutionNotes: {
      type: String,
      default: "",
      trim: true,
    },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    resolvedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

reportSchema.virtual("reportCode").get(function () {
  if (!this._id) return "";
  const idStr = this._id.toString();
  return "REP-" + idStr.slice(-6).toUpperCase();
});

reportSchema.index({ reporter: 1, targetType: 1, targetId: 1 });
reportSchema.index({ targetType: 1, targetId: 1, status: 1 });
reportSchema.index({ status: 1, priority: -1, createdAt: -1 });
reportSchema.index({ assignedTo: 1, status: 1 });
reportSchema.index({ createdAt: -1 });

const Report = mongoose.model("Report", reportSchema);
module.exports = Report;
