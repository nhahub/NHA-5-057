const User = require("../models/user.model");
const Experience = require("../models/experience.model");
const Trip = require("../models/trip.model");
const Memory = require("../models/memory.model");
const catchAsync = require("../utils/catchAsync");

/**
 * 📊 Admin Dashboard KPIs and summary statistics
 */
exports.getStats = catchAsync(async (req, res, next) => {
  const [totalUsers, totalExperiences, totalTrips, totalMemories, recentUsers, recentTrips] = await Promise.all([
    User.countDocuments({ isActive: true }),
    Experience.countDocuments({ isActive: true }),
    Trip.countDocuments({ isActive: true }),
    Memory.countDocuments({ isActive: true }),
    User.find({ isActive: true }).sort("-createdAt").limit(5).select("name email role createdAt"),
    Trip.find({ isActive: true }).sort("-createdAt").limit(5).populate("user", "name email")
  ]);

  res.status(200).json({
    status: "success",
    data: {
      stats: {
        totalUsers,
        totalExperiences,
        totalTrips,
        totalMemories,
      },
      recentUsers,
      recentTrips,
    },
  });
});

/**
 * 🏷️ Get available categories and moods
 */
exports.getCategories = catchAsync(async (req, res, next) => {
  const categories = Experience.schema.path("category").enumValues || [];
  // For array fields declared with `type: [String], enum: [...]`, Mongoose
  // stores enum values on the array path options (not on its caster).
  const moodsPath = Experience.schema.path("moods");
  const moods = moodsPath.caster?.enumValues?.length
    ? moodsPath.caster.enumValues
    : moodsPath.options.enum || [];

  res.status(200).json({
    status: "success",
    data: {
      categories,
      moods,
    },
  });
});

