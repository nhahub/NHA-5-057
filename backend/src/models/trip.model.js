
const mongoose = require("mongoose");

const tripSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    destination: {
        type: String,
        required: true
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    startTime: { type: String, trim: true, default: "" },
    endTime: { type: String, trim: true, default: "" },
    duration: { type: String, trim: true, default: "" },
    travelers: { type: String, trim: true, default: "" },
    travelType: { type: String, trim: true, default: "" },
    experiences: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Experience"
    }],
    selectedServicesByStop: {
        type: Map,
        of: [mongoose.Schema.Types.Mixed],
        default: () => new Map()
    },
    budget: {
        type: Number,
        required: true,
        min: 0
    },
    notes: {
        type: String,
        default: ""
    },
    coverImage: {
        type: String,
        default: ""
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    versionKey: false
});

tripSchema.index({ user: 1, isActive: 1 });
tripSchema.index({ startDate: -1 });
tripSchema.index({ createdAt: -1 });

tripSchema.virtual("memories", {
    ref: "Memory",
    localField: "_id",
    foreignField: "trip",
    justOne: false,
});

tripSchema.set("toJSON", { virtuals: true });
tripSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Trip", tripSchema);
