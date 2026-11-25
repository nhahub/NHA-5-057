/**
 * Pure audit log formatting, redaction, and diffing helpers.
 * Zero database/Mongoose dependencies.
 */

const SENSITIVE_KEY_REGEX = /password|token|secret|hash|googleId|authorization|cookie/i;

/**
 * Recursively redacts sensitive keys and truncates long strings to at most 200 chars.
 */
function sanitizeValue(value, depth = 0) {
  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "string") {
    return value.length > 200 ? `${value.slice(0, 197)}...` : value;
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  // Prevent circular or excessively deep structures
  if (depth > 3) {
    return "[Object]";
  }

  if (Array.isArray(value)) {
    return JSON.stringify(
      value.slice(0, 10).map((item) => sanitizeValue(item, depth + 1))
    ).slice(0, 200);
  }

  if (typeof value === "object") {
    const safeObj = {};
    for (const [k, v] of Object.entries(value)) {
      if (SENSITIVE_KEY_REGEX.test(k)) {
        safeObj[k] = "[REDACTED]";
      } else {
        safeObj[k] = sanitizeValue(v, depth + 1);
      }
    }
    return JSON.stringify(safeObj).slice(0, 200);
  }

  return String(value).slice(0, 200);
}

/**
 * Computes changed fields between before and after representations.
 *
 * @param {Object} before
 * @param {Object} after
 * @param {Object} options
 * @param {string[]} [options.fields] Whitelisted field names to compare
 * @returns {Array<{ field: string, from: string, to: string }>} Max 30 changes
 */
function diffObjects(before = {}, after = {}, { fields } = {}) {
  const changes = [];
  const beforeObj = before?.toObject ? before.toObject() : before || {};
  const afterObj = after?.toObject ? after.toObject() : after || {};

  const keysToInspect = Array.isArray(fields) && fields.length > 0
    ? fields
    : Array.from(new Set([...Object.keys(beforeObj), ...Object.keys(afterObj)]));

  for (const field of keysToInspect) {
    // Redact or skip sensitive keys entirely
    if (SENSITIVE_KEY_REGEX.test(field)) {
      continue;
    }

    const valBefore = beforeObj[field];
    const valAfter = afterObj[field];

    const strBefore = sanitizeValue(valBefore);
    const strAfter = sanitizeValue(valAfter);

    if (strBefore !== strAfter) {
      changes.push({
        field: String(field).slice(0, 100),
        from: strBefore.slice(0, 200),
        to: strAfter.slice(0, 200),
      });

      if (changes.length >= 30) {
        break;
      }
    }
  }

  return changes;
}

/**
 * Extract safe IP address from request.
 */
function getClientIp(req) {
  if (!req) return "";
  const forwarded = req.headers?.["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim().slice(0, 80);
  }
  return String(req.ip || req.socket?.remoteAddress || "").slice(0, 80);
}

/**
 * Extract safe user agent from request.
 */
function getClientUserAgent(req) {
  const ua = req?.headers?.["user-agent"] || "";
  return typeof ua === "string" ? ua.slice(0, 200) : "";
}

/**
 * Constructs a sanitized audit log document payload.
 */
function buildAuditEntry({
  req,
  action,
  resourceType,
  resourceId = null,
  resourceLabel = "",
  summary,
  changes = [],
}) {
  const actor = req?.user?._id || req?.user?.id || null;
  const actorName = req?.user?.name || "System";
  const actorRole = req?.user?.role || "system";

  return {
    actor,
    actorName: String(actorName).slice(0, 100),
    actorRole: String(actorRole).slice(0, 50),
    action: String(action).slice(0, 100),
    resourceType: String(resourceType).slice(0, 100),
    resourceId: resourceId ? String(resourceId).slice(0, 100) : null,
    resourceLabel: String(resourceLabel || "").slice(0, 200),
    summary: String(summary).slice(0, 300),
    changes: Array.isArray(changes) ? changes.slice(0, 30) : [],
    ip: getClientIp(req),
    userAgent: getClientUserAgent(req),
  };
}

module.exports = {
  sanitizeValue,
  diffObjects,
  getClientIp,
  getClientUserAgent,
  buildAuditEntry,
};
