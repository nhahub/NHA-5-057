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
  "Adventure",
  "Historical",
  "Cultural",
  "Entertainment",
  "Food",
  "Nature",
  "Relaxation",
];
const DEFAULT_MOODS = [
  "Beach",
  "Relaxation",
  "Adventure",
  "History",
  "Culture",
  "Food",
  "Photography",
  "Nature",
];
const dailyBucket = (Model, from, to) =>
  Model.aggregate([
    { $match: { createdAt: { $gte: from, $lte: to } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        count: { $sum: 1 },
      },
    },
  ]);

exports.getStats = catchAsync(async (req, res) => {
  const { days, from, to, prevFrom, prevTo } = getRangeBoundaries(req.query.range);
  const openStatuses = ["pending", "under_review", "assigned", "in_progress"];

  const [
    totalUsers,
    totalExperiences,
    totalTrips,
    totalMemories,
    recentUsers,
    recentTrips,
    openReports,
    unassignedReports,
    highPriorityReports,
    flaggedMemories,
    hiddenMemories,
    experiencesMissingCoordinates,
    experiencesInactive,
    deactivatedUsers,
    settingsDoc,
    newUsers,
    newMemories,
    newTrips,
    newReports,
    resolvedReports,
    prevUsers,
    prevMemories,
    prevTrips,
    prevReports,
    prevResolvedReports,
    dailyUsersAgg,
    dailyMemoriesAgg,
    dailyTripsAgg,
    dailyReportsAgg,
    topExpAgg,
    recentAudit,
  ] = await Promise.all([
    User.countDocuments({ isActive: true }),
    Experience.countDocuments({ isActive: true }),
    Trip.countDocuments({ isActive: true }),
    Memory.countDocuments({ isActive: true }),
    User.find({ isActive: true }).sort("-createdAt").limit(5).select("name email role createdAt"),
    Trip.find({ isActive: true }).sort("-createdAt").limit(5).populate("user", "name email"),
    Report.countDocuments({ status: { $in: openStatuses } }),
    Report.countDocuments({ status: { $in: openStatuses }, assignedTo: null }),
    Report.countDocuments({ status: { $in: openStatuses }, priority: { $in: ["high", "urgent"] } }),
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
    User.countDocuments({ createdAt: { $gte: from, $lte: to } }),
    Memory.countDocuments({ createdAt: { $gte: from, $lte: to } }),
    Trip.countDocuments({ createdAt: { $gte: from, $lte: to } }),
    Report.countDocuments({ createdAt: { $gte: from, $lte: to } }),
    Report.countDocuments({ status: "resolved", updatedAt: { $gte: from, $lte: to } }),
    User.countDocuments({ createdAt: { $gte: prevFrom, $lte: prevTo } }),
    Memory.countDocuments({ createdAt: { $gte: prevFrom, $lte: prevTo } }),
    Trip.countDocuments({ createdAt: { $gte: prevFrom, $lte: prevTo } }),
    Report.countDocuments({ createdAt: { $gte: prevFrom, $lte: prevTo } }),
    Report.countDocuments({ status: "resolved", updatedAt: { $gte: prevFrom, $lte: prevTo } }),
    dailyBucket(User, from, to),
    dailyBucket(Memory, from, to),
    dailyBucket(Trip, from, to),
    dailyBucket(Report, from, to),
    Memory.aggregate([
      {
        $match: { createdAt: { $gte: from, $lte: to }, isActive: true, experience: { $ne: null } },
      },
      { $group: { _id: "$experience", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: "experiences", localField: "_id", foreignField: "_id", as: "expDoc" } },
      { $unwind: { path: "$expDoc", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          id: "$_id",
          name: { $ifNull: ["$expDoc.name", "Unknown Experience"] },
          count: 1,
        },
      },
    ]),
    AuditLog.find()
      .sort("-createdAt")
      .limit(8)
      .select("actorName action summary createdAt resourceType resourceId resourceLabel"),
  ]);

  const dailyCountsMap = {};
  [
    ["users", dailyUsersAgg],
    ["memories", dailyMemoriesAgg],
    ["trips", dailyTripsAgg],
    ["reports", dailyReportsAgg],
  ].forEach(([field, rows]) => {
    for (const r of rows || [])
      if (r?._id) {
        dailyCountsMap[r._id] = dailyCountsMap[r._id] || {};
        dailyCountsMap[r._id][field] = r.count;
      }
  });

  res.status(200).json({
    status: "success",
    data: {
      stats: { totalUsers, totalExperiences, totalTrips, totalMemories },
      recentUsers,
      recentTrips,
      range: { days, from: from.toISOString(), to: to.toISOString() },
      attention: {
        openReports,
        unassignedReports,
        highPriorityReports,
        flaggedMemories,
        hiddenMemories,
        experiencesMissingCoordinates,
        experiencesInactive,
        deactivatedUsers,
        maintenanceEnabled: Boolean(settingsDoc?.platform?.maintenanceMode?.enabled),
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
        daily: fillDailySeries(from, to, dailyCountsMap),
      },
      topExperiences: topExpAgg.map((i) => ({
        id: String(i.id || i._id),
        name: i.name,
        count: i.count,
      })),
      recentAudit: recentAudit.map((l) => ({
        id: String(l._id),
        actorName: l.actorName,
        action: l.action,
        summary: l.summary,
        createdAt: l.createdAt,
        resourceType: l.resourceType,
        resourceId: l.resourceId,
        resourceLabel: l.resourceLabel,
      })),
    },
  });
});

exports.getCategories = catchAsync(async (req, res) => {
  if ((await Category.countDocuments()) === 0) {
    await Category.insertMany(
      [
        ...DEFAULT_CATEGORIES.map((name) => ({ name, type: "category" })),
        ...DEFAULT_MOODS.map((name) => ({ name, type: "mood" })),
      ],
      { ordered: false },
    ).catch(() => {});
  }
  const all = await Category.find().sort({ name: 1 });
  const categoryDocs = all.filter((c) => c.type === "category");
  const moodDocs = all.filter((c) => c.type === "mood");
  res
    .status(200)
    .json({
      status: "success",
      data: {
        categories: categoryDocs.map((c) => c.name),
        moods: moodDocs.map((c) => c.name),
        categoryItems: categoryDocs,
        moodItems: moodDocs,
      },
    });
});

exports.createCategory = catchAsync(async (req, res, next) => {
  const { name, type = "category", description = "" } = req.body;
  if (!name || typeof name !== "string" || !name.trim())
    return next(new AppError("Name is required", 400));
  const cleanName = name.trim();
  if (await Category.findOne({ name: { $regex: new RegExp(`^${cleanName}$`, "i") }, type }))
    return next(new AppError(`A ${type} with this name already exists`, 400));

  const created = await Category.create({ name: cleanName, type, description: description.trim() });
  logAudit(req, {
    action: "category.create",
    resourceType: "category",
    resourceId: created._id,
    resourceLabel: created.name,
    summary: `Created ${type} "${cleanName}"`,
  });
  res.status(201).json({ status: "success", data: { item: created } });
});

exports.updateCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { name, description, isActive } = req.body;
  const existing = await Category.findById(id);
  if (!existing) return next(new AppError("Item not found", 404));

  const oldName = existing.name;
  const oldType = existing.type;
  if (name && typeof name === "string" && name.trim()) {
    const cleanName = name.trim();
    if (cleanName.toLowerCase() !== oldName.toLowerCase()) {
      if (
        await Category.findOne({
          _id: { $ne: id },
          name: { $regex: new RegExp(`^${cleanName}$`, "i") },
          type: oldType,
        })
      ) {
        return next(new AppError(`A ${oldType} with name "${cleanName}" already exists`, 400));
      }
      existing.name = cleanName;
      if (oldType === "category")
        await Experience.updateMany({ category: oldName }, { category: cleanName });
      else if (oldType === "mood")
        await Experience.updateMany({ moods: oldName }, { $set: { "moods.$": cleanName } });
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
  res.status(200).json({ status: "success", data: { item: existing } });
});

exports.deleteCategory = catchAsync(async (req, res, next) => {
  const item = await Category.findByIdAndDelete(req.params.id);
  if (!item) return next(new AppError("Item not found", 404));
  logAudit(req, {
    action: "category.delete",
    resourceType: "category",
    resourceId: item._id,
    resourceLabel: item.name,
    summary: `Deleted ${item.type} "${item.name}"`,
  });
  res.status(200).json({ status: "success", message: "Item deleted successfully" });
});
