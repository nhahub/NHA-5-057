
const mongoose = require("mongoose");

const memorySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    experience: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Experience",
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    images: {
        type: [String],
        required: true
    },
    // New uploads keep Cloudinary IDs without changing the existing image URL shape.
    imageAssets: {
        type: [{
            _id: false,
            url: { type: String, required: true },
            publicId: { type: String, required: true },
        }],
        default: [],
    },
    rating: {
        type: Number,
        min: 1,
        max: 5,
        required: true
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    likesCount: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    },
    // Hybrid Moderation Fields (Default 'approved' preserves immediate public visibility)
    moderationStatus: {
        type: String,
        enum: ["approved", "flagged", "hidden"],
        default: "approved",
        index: true
    },
    reportCount: {
        type: Number,
        default: 0,
        min: 0
    },
    moderationNotes: {
        type: String,
        default: "",
        trim: true
    },
    moderatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    moderatedAt: {
        type: Date
    }
}, {
    timestamps: true,
    versionKey: false
});

memorySchema.index({ user: 1, isActive: 1 });
memorySchema.index({ experience: 1, isActive: 1 });
memorySchema.index({ moderationStatus: 1, isActive: 1 });
memorySchema.index({ createdAt: -1 });

module.exports = mongoose.model("Memory", memorySchema);
