const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Reporter user is required"],
    },
    targetType: {
      type: String,
      enum: ["memory", "user", "experience"],
      required: [true, "Target type is required"],
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, "Target ID is required"],
      refPath: "targetModel",
    },
    targetModel: {
      type: String,
      required: true,
      enum: ["Memory", "User", "Experience"],
    },
    reason: {
      type: String,
      enum: ["spam", "inappropriate", "harassment", "misinformation", "copyright", "other"],
      required: [true, "Report reason is required"],
    },
    details: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ["pending", "under_review", "resolved", "dismissed"],
      default: "pending",
      index: true,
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
  }
);

reportSchema.index({ reporter: 1, targetType: 1, targetId: 1 });
reportSchema.index({ targetType: 1, targetId: 1, status: 1 });
reportSchema.index({ createdAt: -1 });

const Report = mongoose.model("Report", reportSchema);
module.exports = Report;
