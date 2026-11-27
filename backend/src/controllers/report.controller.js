const Report = require("../models/report.model");
const Memory = require("../models/memory.model");
const User = require("../models/user.model");
const Experience = require("../models/experience.model");
const mongoose = require("mongoose");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const {
  validateResolutionAction,
  sanitizeReportForRole,
  validatePlaceCoordinates,
  toPublicReportView,
} = require("../utils/report-helpers");
const { logAudit } = require("../utils/audit");

const TARGET_MODEL_MAP = { memory: "Memory", user: "User", experience: "Experience" };
const PLACE_CATS = [
  "cleanliness",
  "accessibility",
  "safety",
  "road",
  "signage",
  "facilities",
  "other",
];
const VALID_STATUSES = [
  "pending",
  "under_review",
  "assigned",
  "in_progress",
  "resolved",
  "dismissed",
];
const populateReport = (q, role) =>
  q
    .populate("reporter", role === "reports_manager" ? "name image" : "name email image")
    .populate("assignedTo", "name role email image")
    .populate("resolvedBy", "name email role")
    .populate("internalNotes.author", "name role")
    .populate("statusHistory.changedBy", "name role")
    .populate("targetId");

exports.createReport = catchAsync(async (req, res, next) => {
  const { targetType, targetId, reason, details, description, place, category, photo, priority } =
    req.body;
  if (!targetType) return next(new AppError("Target type is required", 400));
  const type = targetType.toLowerCase().trim();
  const cleanDetails =
    (description ?? details)
      ? String(description ?? details)
          .trim()
          .slice(0, 1000)
      : "";
  const cleanPriority = ["low", "medium", "high", "urgent"].includes(priority)
    ? priority
    : "medium";

  if (type === "place") {
    if (!place?.name || typeof place.name !== "string" || !place.name.trim())
      return next(new AppError("Place name is required for place reports", 400));
    if (!PLACE_CATS.includes(category))
      return next(
        new AppError(
          `Category is required for place reports. Must be one of: ${PLACE_CATS.join(", ")}`,
          400,
        ),
      );
    if (
      place.governorate !== undefined &&
      (typeof place.governorate !== "string" || place.governorate.trim().length > 80)
    ) {
      return next(new AppError("Governorate must be a string of at most 80 characters", 400));
    }
    const report = await Report.create({
      reporter: req.user.id,
      targetType: "place",
      category,
      priority: cleanPriority,
      details: cleanDetails,
      photo: photo?.url ? { url: photo.url, publicId: photo.publicId } : undefined,
      reason: [
        "spam",
        "inappropriate",
        "harassment",
        "misinformation",
        "copyright",
        "other",
      ].includes(reason)
        ? reason
        : "other",
      place: {
        name: place.name.trim(),
        ...(place.governorate !== undefined && { governorate: String(place.governorate).trim() }),
        experience: place.experience || undefined,
        stopId: place.stopId || undefined,
        coordinates: place.coordinates ? validatePlaceCoordinates(place.coordinates) : undefined,
      },
      statusHistory: [
        {
          status: "pending",
          changedBy: req.user.id,
          changedAt: new Date(),
          note: "Place report submitted",
        },
      ],
    });
    return res
      .status(201)
      .json({
        status: "success",
        message: "Report submitted successfully. Our trust & safety team will review it.",
        data: { report: toPublicReportView(report) },
      });
  }

  if (!targetId || !reason) return next(new AppError("Target ID and reason are required", 400));
  const targetModel = TARGET_MODEL_MAP[type];
  if (!targetModel)
    return next(
      new AppError("Invalid target type. Must be 'memory', 'user', 'experience', or 'place'", 400),
    );
  const targetExists = await { memory: Memory, user: User, experience: Experience }[type].findOne({
    _id: targetId,
    isActive: true,
  });
  if (!targetExists) return next(new AppError(`The reported ${type} was not found`, 404));
  if (
    await Report.findOne({
      reporter: req.user.id,
      targetType: type,
      targetId,
      status: { $in: ["pending", "under_review", "assigned", "in_progress"] },
    })
  ) {
    return next(new AppError("You already have an active report under review for this item", 400));
  }

  const report = await Report.create({
    reporter: req.user.id,
    targetType: type,
    targetId,
    targetModel,
    reason,
    details: cleanDetails,
    priority: cleanPriority,
    statusHistory: [
      {
        status: "pending",
        changedBy: req.user.id,
        changedAt: new Date(),
        note: "Report submitted",
      },
    ],
  });
  if (type === "memory") {
    await Memory.findByIdAndUpdate(targetId, {
      $inc: { reportCount: 1 },
      ...(targetExists.moderationStatus === "approved"
        ? { $set: { moderationStatus: "flagged" } }
        : {}),
    });
  }
  res
    .status(201)
    .json({
      status: "success",
      message: "Report submitted successfully. Our trust & safety team will review it.",
      data: { report: toPublicReportView(report) },
    });
});

exports.getMyReports = catchAsync(async (req, res, next) => {
  const { status } = req.query;
  if (status && !VALID_STATUSES.includes(status))
    return next(new AppError(`Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}`, 400));
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const filter = { reporter: req.user.id, ...(status ? { status } : {}) };
  const [reports, total] = await Promise.all([
    Report.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Report.countDocuments(filter),
  ]);
  const publicReports = reports.map(toPublicReportView);
  res
    .status(200)
    .json({
      status: "success",
      results: publicReports.length,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      data: { reports: publicReports },
    });
});

exports.getAllReports = catchAsync(async (req, res) => {
  const { status, targetType, priority, category, assignedTo, search, sort } = req.query;
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const filter = {};
  if (VALID_STATUSES.includes(status)) filter.status = status;
  if (["memory", "user", "experience", "place"].includes(targetType))
    filter.targetType = targetType;
  if (["low", "medium", "high", "urgent"].includes(priority)) filter.priority = priority;
  if (category) filter.category = category;
  if (req.query.reporter?.match(/^[0-9a-fA-F]{24}$/)) filter.reporter = req.query.reporter;
  if (req.query.targetId?.match(/^[0-9a-fA-F]{24}$/)) filter.targetId = req.query.targetId;
  if (assignedTo === "me") filter.assignedTo = req.user.id;
  else if (assignedTo === "unassigned") filter.assignedTo = null;
  else if (assignedTo?.match(/^[0-9a-fA-F]{24}$/)) filter.assignedTo = assignedTo;
  if (search) {
    const term = String(search)
      .slice(0, 100)
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { details: { $regex: term, $options: "i" } },
      { reason: { $regex: term, $options: "i" } },
      { resolutionNotes: { $regex: term, $options: "i" } },
      { publicReply: { $regex: term, $options: "i" } },
      { "place.name": { $regex: term, $options: "i" } },
    ];
  }

  let sortCriteria = "-createdAt";
  if (sort === "priority") sortCriteria = { priority: -1, createdAt: -1 };
  else if (typeof sort === "string" && /^[+-]?(createdAt|priority|status|updatedAt)$/.test(sort))
    sortCriteria = sort;

  const [rawReports, total] = await Promise.all([
    populateReport(
      Report.find(filter)
        .sort(sortCriteria)
        .skip((page - 1) * limit)
        .limit(limit),
      req.user.role,
    ),
    Report.countDocuments(filter),
  ]);
  const reports = rawReports.map((r) => sanitizeReportForRole(r, req.user.role));
  res
    .status(200)
    .json({
      status: "success",
      results: reports.length,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      data: { reports },
    });
});

exports.getReportById = catchAsync(async (req, res, next) => {
  const report = await populateReport(Report.findById(req.params.id), req.user.role);
  if (!report) return next(new AppError("Report not found", 404));
  res
    .status(200)
    .json({ status: "success", data: { report: sanitizeReportForRole(report, req.user.role) } });
});

exports.updateReport = catchAsync(async (req, res, next) => {
  const {
    status,
    priority,
    assignedTo,
    publicReply,
    statusNote,
    internalNote,
    resolutionAction,
    resolutionNotes,
  } = req.body;
  const report = await Report.findById(req.params.id);
  if (!report) return next(new AppError("Report not found", 404));

  if (assignedTo !== undefined) {
    if (!assignedTo || assignedTo === "unassigned") {
      report.assignedTo = null;
      report.assignedAt = null;
    } else {
      const staff = await User.findOne({
        _id: assignedTo,
        role: { $in: ["admin", "reports_manager"] },
        isActive: true,
      });
      if (!staff)
        return next(
          new AppError(
            "Invalid assignee: user must be an active staff member (admin or reports_manager)",
            400,
          ),
        );
      report.assignedTo = staff._id;
      report.assignedAt = new Date();
    }
  }
  if (["low", "medium", "high", "urgent"].includes(priority)) report.priority = priority;
  if (publicReply !== undefined) report.publicReply = String(publicReply).trim().slice(0, 1000);
  if (internalNote?.trim?.())
    report.internalNotes.push({
      note: internalNote.trim().slice(0, 1000),
      author: req.user.id,
      createdAt: new Date(),
    });
  if (resolutionNotes !== undefined) report.resolutionNotes = String(resolutionNotes).trim();
  if (resolutionAction !== undefined && resolutionAction !== "none") {
    validateResolutionAction(resolutionAction, req.user.role, report.targetType);
    report.resolutionAction = resolutionAction;
  }
  if (status && VALID_STATUSES.includes(status) && status !== report.status) {
    report.statusHistory.push({
      status,
      changedBy: req.user.id,
      changedAt: new Date(),
      note: statusNote ? String(statusNote).trim().slice(0, 300) : undefined,
    });
    report.status = status;
    if (status === "resolved" || status === "dismissed") {
      report.resolvedBy = req.user.id;
      report.resolvedAt = new Date();
    }
  }
  await report.save();

  if (report.targetType === "memory") {
    const memMap = {
      content_hidden: {
        moderationStatus: "hidden",
        moderatedBy: req.user.id,
        moderatedAt: new Date(),
        moderationNotes: resolutionNotes || `Hidden via report #${report._id}`,
      },
      content_restored: {
        moderationStatus: "approved",
        moderatedBy: req.user.id,
        moderatedAt: new Date(),
        moderationNotes: resolutionNotes || `Approved/Restored via report #${report._id}`,
      },
      content_deleted: {
        isActive: false,
        moderationStatus: "hidden",
        moderatedBy: req.user.id,
        moderatedAt: new Date(),
      },
    };
    if (memMap[report.resolutionAction])
      await Memory.findByIdAndUpdate(report.targetId, memMap[report.resolutionAction]);
  }

  const updatedReport = await populateReport(Report.findById(report._id), req.user.role);
  if (publicReply)
    logAudit(req, {
      action: "report.public_reply",
      resourceType: "report",
      resourceId: report._id,
      resourceLabel: report.reportCode,
      summary: `Sent public reply to reporter on report ${report.reportCode}`,
    });
  if (internalNote?.trim?.())
    logAudit(req, {
      action: "report.internal_note",
      resourceType: "report",
      resourceId: report._id,
      resourceLabel: report.reportCode,
      summary: `Added internal staff note on report ${report.reportCode}`,
    });
  if (status || priority || assignedTo !== undefined || resolutionAction) {
    logAudit(req, {
      action: "report.update",
      resourceType: "report",
      resourceId: report._id,
      resourceLabel: report.reportCode,
      summary: `Updated report ${report.reportCode} (status: ${report.status}, priority: ${report.priority})`,
    });
  }
  res
    .status(200)
    .json({
      status: "success",
      message: "Report updated successfully",
      data: { report: sanitizeReportForRole(updatedReport, req.user.role) },
    });
});

exports.deleteReport = catchAsync(async (req, res, next) => {
  const report = await Report.findByIdAndDelete(req.params.id);
  if (!report) return next(new AppError("Report not found", 404));
  logAudit(req, {
    action: "report.delete",
    resourceType: "report",
    resourceId: report._id,
    resourceLabel: report.reportCode,
    summary: `Deleted report record ${report.reportCode}`,
  });
  res.status(200).json({ status: "success", message: "Report record removed successfully" });
});

exports.getReportStats = catchAsync(async (req, res) => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const open = ["pending", "under_review", "assigned", "in_progress"];
  const [
    statusAgg,
    catAgg,
    openTotal,
    unassignedOpen,
    assignedToMe,
    openHighUrgent,
    oldest,
    createdLast7Days,
    resolvedLast7Days,
    flaggedMemoriesCount,
  ] = await Promise.all([
    Report.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Report.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
    Report.countDocuments({ status: { $in: open } }),
    Report.countDocuments({ status: { $in: open }, assignedTo: null }),
    Report.countDocuments({ status: { $in: open }, assignedTo: req.user.id }),
    Report.countDocuments({ status: { $in: open }, priority: { $in: ["high", "urgent"] } }),
    Report.findOne({ status: { $in: open } })
      .sort({ createdAt: 1 })
      .select("createdAt"),
    Report.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    Report.countDocuments({
      status: { $in: ["resolved", "dismissed"] },
      resolvedAt: { $gte: sevenDaysAgo },
    }),
    Memory.countDocuments({ moderationStatus: "flagged", isActive: true }),
  ]);
  const byStatus = {
    pending: 0,
    under_review: 0,
    assigned: 0,
    in_progress: 0,
    resolved: 0,
    dismissed: 0,
  };
  statusAgg.forEach((i) => {
    if (i._id && byStatus[i._id] !== undefined) byStatus[i._id] = i.count;
  });
  const byCategory = {};
  catAgg.forEach((i) => {
    if (i._id) byCategory[i._id] = i.count;
  });
  const oldestOpenAgeDays = oldest?.createdAt
    ? Math.max(0, Math.floor((Date.now() - new Date(oldest.createdAt).getTime()) / 86400000))
    : 0;
  res
    .status(200)
    .json({
      status: "success",
      data: {
        stats: {
          openTotal,
          unassignedOpen,
          assignedToMe,
          openHighUrgent,
          oldestOpenAgeDays,
          createdLast7Days,
          resolvedLast7Days,
          flaggedMemoriesCount,
          byStatus,
          byCategory,
        },
      },
    });
});

exports.getAssignees = catchAsync(async (req, res) => {
  const assignees = await User.find({ role: { $in: ["admin", "reports_manager"] }, isActive: true })
    .select("_id name role image")
    .sort("name");
  res.status(200).json({ status: "success", results: assignees.length, data: { assignees } });
});
