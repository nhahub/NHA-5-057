const User = require("../models/user.model");
const Experience = require("../models/experience.model");
const Trip = require("../models/trip.model");
const Memory = require("../models/memory.model");
const Category = require("../models/category.model");
const Report = require("../models/report.model");
const Setting = require("../models/setting.model");
const AuditLog = require("../models/audit-log.model");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const { logAudit } = require("../utils/audit");
const { getRangeBoundaries, fillDailySeries } = require("../utils/dashboard-helpers");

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
 * 📊 Admin Dashboard KPIs, Summary Statistics, Trends & Attention Counters
 * GET /api/admin/stats?range=7|30|90
 */
exports.getStats = catchAsync(async (req, res, next) => {
  const { days, from, to, prevFrom, prevTo } = getRangeBoundaries(req.query.range);

  const openReportStatuses = ["pending", "under_review", "assigned", "in_progress"];

  const [
    // 1. Existing baseline totals & recent feeds (Strictly Preserved)
    totalUsers,
    totalExperiences,
    totalTrips,
    totalMemories,
    recentUsers,
    recentTrips,

    // 2. Attention counters
    openReports,
    unassignedReports,
    highPriorityReports,
    flaggedMemories,
    hiddenMemories,
    experiencesMissingCoordinates,
    experiencesInactive,
    deactivatedUsers,
    settingsDoc,

    // 3. Current period activity counts
    newUsers,
    newMemories,
    newTrips,
    newReports,
    resolvedReports,

    // 4. Previous period activity counts (for trend percentages)
    prevUsers,
    prevMemories,
    prevTrips,
    prevReports,
    prevResolvedReports,

    // 5. Daily series aggregations
    dailyUsersAgg,
    dailyMemoriesAgg,
    dailyTripsAgg,
    dailyReportsAgg,

    // 6. Top experiences in range
    topExpAgg,

    // 7. Recent audit logs
    recentAudit,
  ] = await Promise.all([
    User.countDocuments({ isActive: true }),
    Experience.countDocuments({ isActive: true }),
    Trip.countDocuments({ isActive: true }),
    Memory.countDocuments({ isActive: true }),
    User.find({ isActive: true }).sort("-createdAt").limit(5).select("name email role createdAt"),
    Trip.find({ isActive: true }).sort("-createdAt").limit(5).populate("user", "name email"),

    // Attention
    Report.countDocuments({ status: { $in: openReportStatuses } }),
    Report.countDocuments({ status: { $in: openReportStatuses }, assignedTo: null }),
    Report.countDocuments({
      status: { $in: openReportStatuses },
      priority: { $in: ["high", "urgent"] },
    }),
    Memory.countDocuments({ moderationStatus: "flagged" }),
    Memory.countDocuments({ moderationStatus: "hidden" }),
    Experience.countDocuments({
      isActive: true,
      $or: [
        { "coordinates.lat": null },
        { "coordinates.lng": null },
        { coordinates: { $exists: false } },
      ],
    }),
    Experience.countDocuments({ isActive: false }),
    User.countDocuments({ isActive: false }),
    Setting.getSettings().catch(() => null),

    // Current Activity
    User.countDocuments({ createdAt: { $gte: from, $lte: to } }),
    Memory.countDocuments({ createdAt: { $gte: from, $lte: to } }),
    Trip.countDocuments({ createdAt: { $gte: from, $lte: to } }),
    Report.countDocuments({ createdAt: { $gte: from, $lte: to } }),
    Report.countDocuments({ status: "resolved", updatedAt: { $gte: from, $lte: to } }),

    // Previous Activity
    User.countDocuments({ createdAt: { $gte: prevFrom, $lte: prevTo } }),
    Memory.countDocuments({ createdAt: { $gte: prevFrom, $lte: prevTo } }),
    Trip.countDocuments({ createdAt: { $gte: prevFrom, $lte: prevTo } }),
    Report.countDocuments({ createdAt: { $gte: prevFrom, $lte: prevTo } }),
    Report.countDocuments({ status: "resolved", updatedAt: { $gte: prevFrom, $lte: prevTo } }),

    // Daily aggregations
    User.aggregate([
      { $match: { createdAt: { $gte: from, $lte: to } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
    ]),
    Memory.aggregate([
      { $match: { createdAt: { $gte: from, $lte: to } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
    ]),
    Trip.aggregate([
      { $match: { createdAt: { $gte: from, $lte: to } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
    ]),
    Report.aggregate([
      { $match: { createdAt: { $gte: from, $lte: to } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
    ]),

    // Top experiences by active memories in range
    Memory.aggregate([
      {
        $match: {
          createdAt: { $gte: from, $lte: to },
          isActive: true,
          experience: { $ne: null },
        },
      },
      {
        $group: {
          _id: "$experience",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "experiences",
          localField: "_id",
          foreignField: "_id",
          as: "expDoc",
        },
      },
      {
        $unwind: {
          path: "$expDoc",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          id: "$_id",
          name: { $ifNull: ["$expDoc.name", "Unknown Experience"] },
          count: 1,
        },
      },
    ]),

    // Recent Audit Logs
    AuditLog.find()
      .sort("-createdAt")
      .limit(8)
      .select("actorName action summary createdAt resourceType resourceId resourceLabel"),
  ]);

  // Merge daily aggregation buckets
  const dailyCountsMap = {};
  const mergeDaily = (records, field) => {
    if (!Array.isArray(records)) return;
    for (const r of records) {
      if (r?._id) {
        if (!dailyCountsMap[r._id]) dailyCountsMap[r._id] = {};
        dailyCountsMap[r._id][field] = r.count;
      }
    }
  };

  mergeDaily(dailyUsersAgg, "users");
  mergeDaily(dailyMemoriesAgg, "memories");
  mergeDaily(dailyTripsAgg, "trips");
  mergeDaily(dailyReportsAgg, "reports");

  const daily = fillDailySeries(from, to, dailyCountsMap);

  const maintenanceEnabled = Boolean(
    settingsDoc?.platform?.maintenanceMode?.enabled
  );

  res.status(200).json({
    status: "success",
    data: {
      // Existing preserved keys
      stats: {
        totalUsers,
        totalExperiences,
        totalTrips,
        totalMemories,
      },
      recentUsers,
      recentTrips,

      // Additive Phase E fields
      range: {
        days,
        from: from.toISOString(),
        to: to.toISOString(),
      },
      attention: {
        openReports,
        unassignedReports,
        highPriorityReports,
        flaggedMemories,
        hiddenMemories,
        experiencesMissingCoordinates,
        experiencesInactive,
        deactivatedUsers,
        maintenanceEnabled,
      },
      activity: {
        newUsers,
        newMemories,
        newTrips,
        newReports,
        resolvedReports,
        previous: {
          newUsers: prevUsers,
          newMemories: prevMemories,
          newTrips: prevTrips,
          newReports: prevReports,
          resolvedReports: prevResolvedReports,
        },
        daily,
      },
      topExperiences: topExpAgg.map((item) => ({
        id: String(item.id || item._id),
        name: item.name,
        count: item.count,
      })),
      recentAudit: recentAudit.map((log) => ({
        id: String(log._id),
        actorName: log.actorName,
        action: log.action,
        summary: log.summary,
        createdAt: log.createdAt,
        resourceType: log.resourceType,
        resourceId: log.resourceId,
        resourceLabel: log.resourceLabel,
      })),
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

  logAudit(req, {
    action: "category.create",
    resourceType: "category",
    resourceId: created._id,
    resourceLabel: created.name,
    summary: `Created ${type} "${cleanName}"`,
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

  logAudit(req, {
    action: "category.update",
    resourceType: "category",
    resourceId: existing._id,
    resourceLabel: existing.name,
    summary: `Updated ${existing.type} "${existing.name}"`,
  });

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

  logAudit(req, {
    action: "category.delete",
    resourceType: "category",
    resourceId: item._id,
    resourceLabel: item.name,
    summary: `Deleted ${item.type} "${item.name}"`,
  });

  res.status(200).json({
    status: "success",
    message: "Item deleted successfully",
  });
});
