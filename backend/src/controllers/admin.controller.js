const User = require("../models/user.model");
const Experience = require("../models/experience.model");
const Trip = require("../models/trip.model");
const Memory = require("../models/memory.model");
const Category = require("../models/category.model");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");

const DEFAULT_CATEGORIES = [
  "Adventure", "Historical", "Cultural", "Entertainment", "Food", "Nature", "Relaxation"
];
const DEFAULT_MOODS = [
  "Beach", "Relaxation", "Adventure", "History", "Culture", "Food", "Photography", "Nature"
];

async function seedDefaultCategoriesIfEmpty() {
  const count = await Category.countDocuments();
  if (count === 0) {
    const items = [
      ...DEFAULT_CATEGORIES.map(name => ({ name, type: "category" })),
      ...DEFAULT_MOODS.map(name => ({ name, type: "mood" })),
    ];
    await Category.insertMany(items, { ordered: false }).catch(() => {});
  }
}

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
  await seedDefaultCategoriesIfEmpty();
  const all = await Category.find().sort({ name: 1 });
  const categoryDocs = all.filter(c => c.type === "category");
  const moodDocs = all.filter(c => c.type === "mood");

  res.status(200).json({
    status: "success",
    data: {
      categories: categoryDocs.map(c => c.name),
      moods: moodDocs.map(c => c.name),
      categoryItems: categoryDocs,
      moodItems: moodDocs,
    },
  });
});

/**
 * ➕ Create a new category or mood
 */
exports.createCategory = catchAsync(async (req, res, next) => {
  const { name, type = "category", description = "" } = req.body;
  if (!name || typeof name !== "string" || !name.trim()) {
    return next(new AppError("Name is required", 400));
  }
  const cleanName = name.trim();
  const existing = await Category.findOne({
    name: { $regex: new RegExp(`^${cleanName}$`, "i") },
    type,
  });
  if (existing) {
    return next(new AppError(`A ${type} with this name already exists`, 400));
  }

  const created = await Category.create({
    name: cleanName,
    type,
    description: description.trim(),
  });

  res.status(201).json({
    status: "success",
    data: { item: created },
  });
});

/**
 * ✏️ Update a category or mood
 */
exports.updateCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { name, description, isActive } = req.body;

  const existing = await Category.findById(id);
  if (!existing) {
    return next(new AppError("Item not found", 404));
  }

  const oldName = existing.name;
  const oldType = existing.type;

  if (name && typeof name === "string" && name.trim()) {
    const cleanName = name.trim();
    if (cleanName.toLowerCase() !== oldName.toLowerCase()) {
      const duplicate = await Category.findOne({
        _id: { $ne: id },
        name: { $regex: new RegExp(`^${cleanName}$`, "i") },
        type: oldType,
      });
      if (duplicate) {
        return next(new AppError(`A ${oldType} with name "${cleanName}" already exists`, 400));
      }
      existing.name = cleanName;

      // Cascade rename in Experience documents
      if (oldType === "category") {
        await Experience.updateMany({ category: oldName }, { category: cleanName });
      } else if (oldType === "mood") {
        await Experience.updateMany({ moods: oldName }, { $set: { "moods.$": cleanName } });
      }
    }
  }

  if (description !== undefined) existing.description = String(description).trim();
  if (isActive !== undefined) existing.isActive = Boolean(isActive);

  await existing.save();

  res.status(200).json({
    status: "success",
    data: { item: existing },
  });
});

/**
 * 🗑️ Delete a category or mood
 */
exports.deleteCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const item = await Category.findByIdAndDelete(id);
  if (!item) {
    return next(new AppError("Item not found", 404));
  }

  res.status(200).json({
    status: "success",
    message: "Item deleted successfully",
  });
});
