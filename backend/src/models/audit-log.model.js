const mongoose = require("mongoose");

const changeSchema = new mongoose.Schema(
  {
    field: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    from: {
      type: String,
      default: "",
      maxlength: 200,
    },
    to: {
      type: String,
      default: "",
      maxlength: 200,
    },
  },
  { _id: false }
);

const auditLogSchema = new mongoose.Schema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    actorName: {
      type: String,
      default: "System",
      trim: true,
      maxlength: 100,
    },
    actorRole: {
      type: String,
      default: "system",
      trim: true,
      maxlength: 50,
    },
    action: {
      type: String,
      required: [true, "Action code is required"],
      trim: true,
      maxlength: 100,
    },
    resourceType: {
      type: String,
      required: [true, "Resource type is required"],
      trim: true,
      maxlength: 100,
    },
    resourceId: {
      type: String,
      default: null,
      trim: true,
      maxlength: 100,
    },
    resourceLabel: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
    summary: {
      type: String,
      required: [true, "Summary is required"],
      trim: true,
      maxlength: 300,
    },
    changes: {
      type: [changeSchema],
      default: [],
      validate: [
        (val) => Array.isArray(val) && val.length <= 30,
        "Changes array cannot exceed 30 items",
      ],
    },
    ip: {
      type: String,
      default: "",
      trim: true,
      maxlength: 80,
    },
    userAgent: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // Append-only
    versionKey: false,
  }
);

// High performance audit querying indexes
auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ actor: 1, createdAt: -1 });
auditLogSchema.index({ resourceType: 1, resourceId: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });

const AuditLog = mongoose.model("AuditLog", auditLogSchema);

module.exports = AuditLog;
