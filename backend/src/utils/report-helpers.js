const AppError = require("./AppError");
const { isWithinEgypt, EGYPT_BOUNDS } = require("./egypt-bounds");

const STAFF_ROLES = Object.freeze(["admin", "reports_manager"]);

function isStaffRole(role) {
  return STAFF_ROLES.includes(role);
}

function buildReportCode(id) {
  if (!id) return "";
  const str = String(id);
  return "REP-" + str.slice(-6).toUpperCase();
}

const REPORT_DISPLAY_STATUSES = Object.freeze({
  pending: "Received",
  under_review: "Under review",
  assigned: "Assigned",
  in_progress: "In progress",
  resolved: "Resolved",
  dismissed: "Dismissed",
});

function getDisplayStatus(status) {
  return REPORT_DISPLAY_STATUSES[status] || String(status || "");
}

function referenceId(value) {
  if (value == null) return undefined;
  if (typeof value === "object") return value._id ? String(value._id) : undefined;
  return String(value);
}

/** Public-facing allowlist for a reporter's own report; never return staff-only fields. */
function toPublicReportView(report) {
  if (!report) return null;
  const source = typeof report.toObject === "function"
    ? report.toObject({ virtuals: false })
    : { ...report };
  const id = source._id || source.id;
  const place = source.place && {
    ...(source.place.name !== undefined && { name: source.place.name }),
    ...(source.place.governorate !== undefined && { governorate: source.place.governorate }),
    ...(source.place.coordinates && {
      coordinates: {
        ...(source.place.coordinates.lat !== undefined && { lat: source.place.coordinates.lat }),
        ...(source.place.coordinates.lng !== undefined && { lng: source.place.coordinates.lng }),
      },
    }),
    ...(referenceId(source.place.experience) && { experience: referenceId(source.place.experience) }),
    ...(referenceId(source.place.stopId) && { stopId: referenceId(source.place.stopId) }),
  };
  const photo = source.photo && {
    ...(source.photo.url !== undefined && { url: source.photo.url }),
    ...(source.photo.publicId !== undefined && { publicId: source.photo.publicId }),
  };
  const timeline = Array.isArray(source.statusHistory)
    ? source.statusHistory.map(({ status, changedAt }) => ({
      status,
      displayStatus: getDisplayStatus(status),
      changedAt,
    }))
    : [];

  return {
    _id: id,
    reportCode: source.reportCode || buildReportCode(id),
    targetType: source.targetType,
    ...(source.category !== undefined && { category: source.category }),
    ...(source.reason !== undefined && { reason: source.reason }),
    description: source.description ?? source.details ?? "",
    ...(place && { place }),
    ...(photo && { photo }),
    status: source.status,
    displayStatus: getDisplayStatus(source.status),
    publicReply: source.publicReply || "",
    ...(source.publicReplyAt !== undefined && { publicReplyAt: source.publicReplyAt }),
    createdAt: source.createdAt,
    updatedAt: source.updatedAt,
    timeline,
  };
}

/**
 * Enforces permission rules for report resolution actions.
 * reports_manager may ONLY execute content-moderation actions on MEMORY targets (hide / restore).
 * Any action affecting users, experiences, or permanent deletion requires full administrator privileges.
 */
function validateResolutionAction(action, userRole, targetType) {
  if (!action || action === "none") return true;

  const validActions = [
    "none",
    "content_hidden",
    "content_restored",
    "content_deleted",
    "user_warned",
    "user_suspended",
  ];

  if (!validActions.includes(action)) {
    throw new AppError(`Invalid resolution action: ${action}`, 400);
  }

  if (userRole === "admin") {
    return true;
  }

  if (userRole === "reports_manager") {
    // Only memory moderation (hide / restore) allowed for reports_manager
    const allowedForReportsManager = ["content_hidden", "content_restored"];
    if (targetType === "memory" && allowedForReportsManager.includes(action)) {
      return true;
    }

    const error = new AppError(
      "This resolution action requires administrator privileges. Reports managers can only approve or hide reported memories.",
      403
    );
    error.code = "ACTION_REQUIRES_ADMIN";
    throw error;
  }

  const forbiddenError = new AppError("You do not have permission to execute this moderation action", 403);
  forbiddenError.code = "ACTION_REQUIRES_ADMIN";
  throw forbiddenError;
}

/**
 * Sanitizes report payload according to requester's staff role (Data Minimization).
 * reports_manager receives reporter name and image only, with email stripped.
 * Admin receives full reporter details.
 */
function sanitizeReportForRole(report, userRole) {
  if (!report) return null;
  const obj = typeof report.toObject === "function" ? report.toObject({ virtuals: true }) : { ...report };

  if (!obj.reportCode && (obj._id || obj.id)) {
    obj.reportCode = buildReportCode(obj._id || obj.id);
  }

  if (userRole === "reports_manager" && obj.reporter && typeof obj.reporter === "object") {
    // Strip email from reporter details
    const sanitizedReporter = {
      _id: obj.reporter._id || obj.reporter.id,
      name: obj.reporter.name,
      image: obj.reporter.image,
    };
    obj.reporter = sanitizedReporter;
  }

  return obj;
}

/**
 * Validates place report coordinates if provided.
 */
function validatePlaceCoordinates(coordinates) {
  if (!coordinates) return undefined;
  if (coordinates.lat == null && coordinates.lng == null) return undefined;

  const lat = Number(coordinates.lat);
  const lng = Number(coordinates.lng);

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    throw new AppError("Place coordinates must be valid numbers", 400);
  }

  if (!isWithinEgypt(lat, lng)) {
    throw new AppError(
      `Place coordinates (${lat}, ${lng}) fall outside Egypt bounds [${EGYPT_BOUNDS.latMin.toFixed(1)}°-${EGYPT_BOUNDS.latMax.toFixed(1)}° N, ${EGYPT_BOUNDS.lngMin.toFixed(1)}°-${EGYPT_BOUNDS.lngMax.toFixed(1)}° E]`,
      400
    );
  }

  return { lat, lng };
}

module.exports = {
  STAFF_ROLES,
  isStaffRole,
  buildReportCode,
  getDisplayStatus,
  toPublicReportView,
  validateResolutionAction,
  sanitizeReportForRole,
  validatePlaceCoordinates,
};
