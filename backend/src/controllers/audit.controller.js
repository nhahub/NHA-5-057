const mongoose = require("mongoose");
const AuditLog = require("../models/audit-log.model");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");

// 📜 Get paginated audit logs with search and filters (Admin only)
// GET /api/admin/audit-logs
exports.getAuditLogs = catchAsync(async (req, res, next) => {
  const requestedPage = Number.parseInt(req.query.page, 10);
  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const limit = Math.min(
    100,
    Number.isFinite(requestedLimit) && requestedLimit > 0 ? requestedLimit : 20,
  );

  const filter = {};

  // 1. Filter by actor ID
  if (req.query.actor) {
    if (mongoose.Types.ObjectId.isValid(req.query.actor)) {
      filter.actor = req.query.actor;
    }
  }

  // 2. Filter by action (exact or prefix like "experience.")
  if (req.query.action && typeof req.query.action === "string") {
    const rawAction = req.query.action.trim().slice(0, 80);
    if (rawAction.endsWith(".")) {
      const escaped = rawAction.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.action = { $regex: new RegExp(`^${escaped}`, "i") };
    } else {
      filter.action = rawAction;
    }
  }

  // 3. Filter by resourceType and resourceId
  if (req.query.resourceType && typeof req.query.resourceType === "string") {
    filter.resourceType = req.query.resourceType.trim().slice(0, 80);
  }
  if (req.query.resourceId && typeof req.query.resourceId === "string") {
    filter.resourceId = req.query.resourceId.trim().slice(0, 80);
  }

  // 4. Date range filters
  if (req.query.from || req.query.to) {
    filter.createdAt = {};
    if (req.query.from) {
      const fromDate = new Date(req.query.from);
      if (!Number.isNaN(fromDate.getTime())) {
        filter.createdAt.$gte = fromDate;
      }
    }
    if (req.query.to) {
      const toDate = new Date(req.query.to);
      if (!Number.isNaN(toDate.getTime())) {
        filter.createdAt.$lte = toDate;
      }
    }
    if (Object.keys(filter.createdAt).length === 0) {
      delete filter.createdAt;
    }
  }

  // 5. Search by summary or resourceLabel
  if (req.query.search && typeof req.query.search === "string") {
    const cleanSearch = req.query.search
      .trim()
      .slice(0, 80)
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (cleanSearch) {
      filter.$or = [
        { summary: { $regex: cleanSearch, $options: "i" } },
        { resourceLabel: { $regex: cleanSearch, $options: "i" } },
        { actorName: { $regex: cleanSearch, $options: "i" } },
      ];
    }
  }

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("actor", "name email role image"),
    AuditLog.countDocuments(filter),
  ]);

  res.status(200).json({
    status: "success",
    results: logs.length,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    data: { logs },
  });
});

// 🏷️ Get distinct action list for audit dropdown filter
// GET /api/admin/audit-logs/actions
exports.getAuditActions = catchAsync(async (req, res, next) => {
  const actions = await AuditLog.distinct("action");
  actions.sort();

  res.status(200).json({
    status: "success",
    data: { actions },
  });
});
