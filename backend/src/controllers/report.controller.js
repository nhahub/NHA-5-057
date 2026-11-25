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

const TARGET_MODEL_MAP = {
  memory: "Memory",
  user: "User",
  experience: "Experience",
};

// 1. Create Report (Authenticated User - supports memory, user, experience, and place)
exports.createReport = catchAsync(async (req, res, next) => {
  const { targetType, targetId, reason, details, description, place, category, photo, priority } = req.body;
  const reportDetails = description !== undefined ? description : details;

    if (!targetType) {
      return next(new AppError("Target type is required", 400));
    }

    const normalizedType = targetType.toLowerCase().trim();

    // A. Place / Facility Reports (Community Topography feedback)
    if (normalizedType === "place") {
      if (!place || !place.name || typeof place.name !== "string" || !place.name.trim()) {
        return next(new AppError("Place name is required for place reports", 400));
      }

      const validCategories = [
        "cleanliness",
        "accessibility",
        "safety",
        "road",
        "signage",
        "facilities",
        "other",
      ];
      if (!category || !validCategories.includes(category)) {
        return next(
          new AppError(
            `Category is required for place reports. Must be one of: ${validCategories.join(", ")}`,
            400
          )
        );
      }

      if (place.governorate !== undefined && (
        typeof place.governorate !== "string" || place.governorate.trim().length > 80
      )) {
        return next(new AppError("Governorate must be a string of at most 80 characters", 400));
      }

      const cleanCoords = place.coordinates
        ? validatePlaceCoordinates(place.coordinates)
        : undefined;

      const report = await Report.create({
        reporter: req.user.id,
        targetType: "place",
        place: {
          name: place.name.trim(),
          ...(place.governorate !== undefined && { governorate: String(place.governorate).trim() }),
          experience: place.experience || undefined,
          stopId: place.stopId || undefined,
          coordinates: cleanCoords,
        },
        category,
        photo: photo && photo.url ? { url: photo.url, publicId: photo.publicId } : undefined,
        reason: reason && ["spam", "inappropriate", "harassment", "misinformation", "copyright", "other"].includes(reason)
          ? reason
          : "other",
        details: reportDetails ? String(reportDetails).trim().slice(0, 1000) : "",
        priority: priority && ["low", "medium", "high", "urgent"].includes(priority) ? priority : "medium",
        statusHistory: [
          {
            status: "pending",
            changedBy: req.user.id,
            changedAt: new Date(),
            note: "Place report submitted",
          },
        ],
      });

      return res.status(201).json({
        status: "success",
        message: "Report submitted successfully. Our trust & safety team will review it.",
        data: { report: toPublicReportView(report) },
      });
    }

    // B. Standard Entity Reports (Memory, User, Experience)
    if (!targetId || !reason) {
      return next(new AppError("Target ID and reason are required", 400));
    }

    const targetModel = TARGET_MODEL_MAP[normalizedType];
    if (!targetModel) {
      return next(
        new AppError("Invalid target type. Must be 'memory', 'user', 'experience', or 'place'", 400)
      );
    }

    // Verify target entity exists
    let targetExists = false;
      if (normalizedType === "memory") {
        targetExists = await Memory.findOne({ _id: targetId, isActive: true });
      } else if (normalizedType === "user") {
        targetExists = await User.findOne({ _id: targetId, isActive: true });
      } else if (normalizedType === "experience") {
        targetExists = await Experience.findOne({ _id: targetId, isActive: true });
      }

      if (!targetExists) {
        return next(new AppError(`The reported ${normalizedType} was not found`, 404));
      }

      // Prevent duplicate pending reports by same reporter
      const existingPending = await Report.findOne({
        reporter: req.user.id,
        targetType: normalizedType,
        targetId,
        status: { $in: ["pending", "under_review", "assigned", "in_progress"] },
      });
      if (existingPending) {
        return next(new AppError("You already have an active report under review for this item", 400));
      }

      const report = await Report.create({
        reporter: req.user.id,
        targetType: normalizedType,
        targetId,
        targetModel,
        reason,
        details: reportDetails ? String(reportDetails).trim().slice(0, 1000) : "",
        priority: priority && ["low", "medium", "high", "urgent"].includes(priority) ? priority : "medium",
        statusHistory: [
          {
            status: "pending",
            changedBy: req.user.id,
            changedAt: new Date(),
            note: "Report submitted",
          },
        ],
      });

      // Hybrid Moderation: If reporting a memory, increment reportCount and mark flagged
        if (normalizedType === "memory") {
          await Memory.findByIdAndUpdate(targetId, {
            $inc: { reportCount: 1 },
            $set: {
              ...(targetExists.moderationStatus === "approved" ? { moderationStatus: "flagged" } : {}),
            },
          });
        }

        res.status(201).json({
          status: "success",
          message: "Report submitted successfully. Our trust & safety team will review it.",
          data: { report: toPublicReportView(report) },
        });
      });

// 2. Get the authenticated reporter's own reports (never expose staff-only fields)
exports.getMyReports = catchAsync(async (req, res, next) => {
  const validStatuses = ["pending", "under_review", "assigned", "in_progress", "resolved", "dismissed"];
  const { status } = req.query;
  if (status && !validStatuses.includes(status)) {
    return next(new AppError(`Invalid status. Must be one of: ${validStatuses.join(", ")}`, 400));
  }

  const requestedPage = Number.parseInt(req.query.page, 10);
  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const limit = Math.min(50, Number.isFinite(requestedLimit) && requestedLimit > 0 ? requestedLimit : 20);
  const filter = { reporter: req.user.id };
  if (status) filter.status = status;

  const [reports, total] = await Promise.all([
    Report.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Report.countDocuments(filter),
  ]);
  const publicReports = reports.map(toPublicReportView);

  res.status(200).json({
    status: "success",
    results: publicReports.length,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    data: { reports: publicReports },
  });
});

exports.getMyReportById = catchAsync(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError("Report not found", 404));
  }

  const report = await Report.findOne({ _id: req.params.id, reporter: req.user.id }).lean();
  if (!report) return next(new AppError("Report not found", 404));

  res.status(200).json({
    status: "success",
    data: { report: toPublicReportView(report) },
  });
});

// 3. Get All Reports (Staff: Admin + Reports Manager)
exports.getAllReports = catchAsync(async (req, res, next) => {
  const { status, targetType, priority, category, assignedTo, search, sort } = req.query;
  const pageValue = Number.parseInt(req.query.page, 10);
  const limitValue = Number.parseInt(req.query.limit, 10);
  const page = Number.isFinite(pageValue) && pageValue > 0 ? pageValue : 1;
  const limit = Math.min(100, Number.isFinite(limitValue) && limitValue > 0 ? limitValue : 20);

  const filter = {};

    if (status && ["pending", "under_review", "assigned", "in_progress", "resolved", "dismissed"].includes(status)) {
      filter.status = status;
    }
      if (targetType && ["memory", "user", "experience", "place"].includes(targetType)) {
        filter.targetType = targetType;
      }
      if (priority && ["low", "medium", "high", "urgent"].includes(priority)) {
        filter.priority = priority;
      }
      if (category) {
        filter.category = category;
      }

      // Reporter and Target filters (additive for deep-linking)
      if (req.query.reporter && req.query.reporter.match(/^[0-9a-fA-F]{24}$/)) {
        filter.reporter = req.query.reporter;
      }
      if (req.query.targetId && req.query.targetId.match(/^[0-9a-fA-F]{24}$/)) {
        filter.targetId = req.query.targetId;
      }

      // Assigned filter
      if (assignedTo === "me") {
        filter.assignedTo = req.user.id;
      } else if (assignedTo === "unassigned") {
        filter.assignedTo = null;
      } else if (assignedTo && assignedTo.match(/^[0-9a-fA-F]{24}$/)) {
        filter.assignedTo = assignedTo;
      }

      if (search) {
        const term = String(search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.$or = [
          { details: { $regex: term, $options: "i" } },
          { reason: { $regex: term, $options: "i" } },
          { resolutionNotes: { $regex: term, $options: "i" } },
          { publicReply: { $regex: term, $options: "i" } },
          { "place.name": { $regex: term, $options: "i" } },
        ];
      }

      // Sorting
      let sortCriteria = "-createdAt";
      if (sort === "priority") {
        sortCriteria = { priority: -1, createdAt: -1 };
      } else if (typeof sort === "string" && /^[+-]?(createdAt|priority|status|updatedAt)$/.test(sort)) {
        sortCriteria = sort;
      }

      const skip = (page - 1) * limit;

  // Data Minimization: reports_manager gets reporter without email
  const reporterFields = req.user.role === "reports_manager" ? "name image" : "name email image";

      const [rawReports, total] = await Promise.all([
        Report.find(filter)
          .sort(sortCriteria)
          .skip(skip)
          .limit(limit)
          .populate("reporter", reporterFields)
          .populate("assignedTo", "name role email image")
          .populate("resolvedBy", "name email role")
          .populate("internalNotes.author", "name role")
          .populate("statusHistory.changedBy", "name role")
          .populate("targetId"),
        Report.countDocuments(filter),
      ]);

      const reports = rawReports.map((r) => sanitizeReportForRole(r, req.user.role));

      res.status(200).json({
        status: "success",
        results: reports.length,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        data: { reports },
      });
    });

// 3. Get Report by ID (Staff: Admin + Reports Manager)
exports.getReportById = catchAsync(async (req, res, next) => {
  const reporterFields = req.user.role === "reports_manager" ? "name image" : "name email image";

  const report = await Report.findById(req.params.id)
    .populate("reporter", reporterFields)
    .populate("assignedTo", "name role email image")
    .populate("resolvedBy", "name email role")
    .populate("internalNotes.author", "name role")
    .populate("statusHistory.changedBy", "name role")
    .populate("targetId");

  if (!report) {
    return next(new AppError("Report not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: { report: sanitizeReportForRole(report, req.user.role) },
  });
});

// 4. Update Report / Moderation Resolution (Staff: Admin + Reports Manager)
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
  if (!report) {
    return next(new AppError("Report not found", 404));
  }

    // 1. Assignee update
    if (assignedTo !== undefined) {
      if (assignedTo === null || assignedTo === "" || assignedTo === "unassigned") {
        report.assignedTo = null;
        report.assignedAt = null;
      } else {
        const staffUser = await User.findOne({
          _id: assignedTo,
          role: { $in: ["admin", "reports_manager"] },
          isActive: true,
        });
        if (!staffUser) {
          return next(
            new AppError("Invalid assignee: user must be an active staff member (admin or reports_manager)", 400)
          );
        }
        report.assignedTo = staffUser._id;
        report.assignedAt = new Date();
      }
    }

      // 2. Priority update
      if (priority && ["low", "medium", "high", "urgent"].includes(priority)) {
        report.priority = priority;
      }

      // 3. Public reply to reporter
      if (publicReply !== undefined) {
        report.publicReply = String(publicReply).trim().slice(0, 1000);
      }

      // 4. Internal note append
      if (internalNote && typeof internalNote === "string" && internalNote.trim()) {
        report.internalNotes.push({
          note: internalNote.trim().slice(0, 1000),
          author: req.user.id,
          createdAt: new Date(),
        });
      }

      // 5. Legacy resolution notes
      if (resolutionNotes !== undefined) {
        report.resolutionNotes = String(resolutionNotes).trim();
      }

        // 6. Resolution Action with strict permission enforcement
        if (resolutionAction !== undefined && resolutionAction !== "none") {
          // Validate role permissions (throws 403 ACTION_REQUIRES_ADMIN if reports_manager attempts non-memory action)
          validateResolutionAction(resolutionAction, req.user.role, report.targetType);
          report.resolutionAction = resolutionAction;
        }

        // 7. Status transition and history tracking
        const validStatuses = ["pending", "under_review", "assigned", "in_progress", "resolved", "dismissed"];
        if (status && validStatuses.includes(status) && status !== report.status) {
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

        // Execute associated moderation side-effects on target content
        if (report.targetType === "memory") {
            if (report.resolutionAction === "content_hidden") {
              await Memory.findByIdAndUpdate(report.targetId, {
                moderationStatus: "hidden",
                moderatedBy: req.user.id,
                moderatedAt: new Date(),
                moderationNotes: resolutionNotes || `Hidden via report #${report._id}`,
              });
            } else if (report.resolutionAction === "content_restored") {
              await Memory.findByIdAndUpdate(report.targetId, {
                moderationStatus: "approved",
                moderatedBy: req.user.id,
                moderatedAt: new Date(),
                moderationNotes: resolutionNotes || `Approved/Restored via report #${report._id}`,
              });
            } else if (report.resolutionAction === "content_deleted") {
              // Allowed only for admin (checked by validateResolutionAction)
              await Memory.findByIdAndUpdate(report.targetId, {
                isActive: false,
                moderationStatus: "hidden",
                moderatedBy: req.user.id,
                moderatedAt: new Date(),
              });
            }
          }

          const reporterFields = req.user.role === "reports_manager" ? "name image" : "name email image";

          const updatedReport = await Report.findById(report._id)
            .populate("reporter", reporterFields)
            .populate("assignedTo", "name role email image")
            .populate("resolvedBy", "name email role")
            .populate("internalNotes.author", "name role")
            .populate("statusHistory.changedBy", "name role")
            .populate("targetId");

          // Audit logging for report mutations
          if (publicReply !== undefined && publicReply !== "") {
            logAudit(req, {
              action: "report.public_reply",
              resourceType: "report",
              resourceId: report._id,
              resourceLabel: report.reportCode,
              summary: `Sent public reply to reporter on report ${report.reportCode}`,
            });
          }
          if (internalNote && typeof internalNote === "string" && internalNote.trim()) {
            logAudit(req, {
              action: "report.internal_note",
              resourceType: "report",
              resourceId: report._id,
              resourceLabel: report.reportCode,
              summary: `Added internal staff note on report ${report.reportCode}`,
            });
          }
          if (status || priority || assignedTo !== undefined || resolutionAction) {
            logAudit(req, {
              action: "report.update",
              resourceType: "report",
              resourceId: report._id,
              resourceLabel: report.reportCode,
              summary: `Updated report ${report.reportCode} (status: ${report.status}, priority: ${report.priority})`,
              changes: [
                ...(status ? [{ field: "status", from: "", to: status }] : []),
                ...(priority ? [{ field: "priority", from: "", to: priority }] : []),
                ...(assignedTo !== undefined ? [{ field: "assignedTo", from: "", to: String(assignedTo) }] : []),
                ...(resolutionAction ? [{ field: "resolutionAction", from: "", to: resolutionAction }] : []),
              ],
            });
          }

          res.status(200).json({
            status: "success",
            message: "Report updated successfully",
            data: { report: sanitizeReportForRole(updatedReport, req.user.role) },
          });
        });

// 5. Delete Report (Strictly Admin Only)
exports.deleteReport = catchAsync(async (req, res, next) => {
  const report = await Report.findByIdAndDelete(req.params.id);
  if (!report) {
    return next(new AppError("Report not found", 404));
  }

  logAudit(req, {
    action: "report.delete",
    resourceType: "report",
    resourceId: report._id,
    resourceLabel: report.reportCode,
    summary: `Deleted report record ${report.reportCode}`,
  });

  res.status(200).json({
    status: "success",
    message: "Report record removed successfully",
  });
});

// 6. Get Report KPIs and System Statistics (Staff: Admin + Reports Manager)
exports.getReportStats = catchAsync(async (req, res, next) => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const openStatuses = ["pending", "under_review", "assigned", "in_progress"];

  const [
    statusAggregation,
    openTotal,
    unassignedOpen,
    assignedToMe,
    openHighUrgent,
    oldestOpenReport,
    createdLast7Days,
    resolvedLast7Days,
    flaggedMemoriesCount,
  ] = await Promise.all([
    Report.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),
    Report.countDocuments({ status: { $in: openStatuses } }),
    Report.countDocuments({ status: { $in: openStatuses }, assignedTo: null }),
    Report.countDocuments({ status: { $in: openStatuses }, assignedTo: req.user.id }),
    Report.countDocuments({ status: { $in: openStatuses }, priority: { $in: ["high", "urgent"] } }),
    Report.findOne({ status: { $in: openStatuses } }).sort({ createdAt: 1 }).select("createdAt"),
    Report.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    Report.countDocuments({ status: { $in: ["resolved", "dismissed"] }, resolvedAt: { $gte: sevenDaysAgo } }),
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

  statusAggregation.forEach((item) => {
    if (item._id && byStatus[item._id] !== undefined) {
      byStatus[item._id] = item.count;
    }
  });

  const oldestOpenAgeDays = oldestOpenReport?.createdAt
    ? Math.max(0, Math.floor((Date.now() - new Date(oldestOpenReport.createdAt).getTime()) / (1000 * 60 * 60 * 24)))
    : 0;

  res.status(200).json({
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
      },
    },
  });
});

// 7. Get Active Staff Assignees (Staff: Admin + Reports Manager)
exports.getAssignees = catchAsync(async (req, res, next) => {
  const assignees = await User.find({
    role: { $in: ["admin", "reports_manager"] },
    isActive: true,
  })
    .select("_id name role image")
    .sort("name");

  res.status(200).json({
    status: "success",
    results: assignees.length,
    data: { assignees },
  });
});
