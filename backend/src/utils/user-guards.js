/**
 * Pure safety guards for User Management operations.
 * Zero database/Mongoose dependencies for testability.
 */

/**
 * Asserts whether a user can be deactivated.
 * Throws errors with appropriate HTTP status codes and machine-readable error codes.
 *
 * @param {Object} params
 * @param {Object} params.actor - The user initiating the deactivation (from req.user)
 * @param {Object} params.target - The user document/object being deactivated
 * @param {string} [params.reason] - Explanation for deactivation
 * @param {Function} params.countActiveAdmins - Async or sync function returning active admin count
 * @param {boolean} [params.isSelfDeactivation=false] - True if called from self-deletion endpoint (/delete-me)
 */
async function assertCanDeactivate({
  actor,
  target,
  reason,
  countActiveAdmins,
  isSelfDeactivation = false,
}) {
  if (!target) {
    const err = new Error("Target user not found");
    err.statusCode = 404;
    throw err;
  }

  const actorId = actor?._id?.toString() || actor?.id?.toString() || "";
  const targetId = target?._id?.toString() || target?.id?.toString() || "";
  const isSelf = actorId && targetId && actorId === targetId;

  // 1. Prevent self-deactivation via admin management endpoints
  if (isSelf && !isSelfDeactivation) {
    const err = new Error("Administrators cannot deactivate their own account from admin management.");
    err.statusCode = 400;
    err.code = "SELF_DEACTIVATION";
    throw err;
  }

  // 2. Validate deactivation reason (required for admin deactivations, optional for self-deletion)
  const trimmedReason = typeof reason === "string" ? reason.trim() : "";
  if (!isSelfDeactivation) {
    if (!trimmedReason || trimmedReason.length < 5 || trimmedReason.length > 300) {
      const err = new Error("A deactivation reason between 5 and 300 characters is required.");
      err.statusCode = 400;
      err.code = "REASON_REQUIRED";
      throw err;
    }
  }

  // 3. Last Active Administrator Protection
  // If target is an active administrator, check whether other active administrators exist
  const isTargetActiveAdmin = target.role === "admin" && target.isActive !== false;

  if (isTargetActiveAdmin && typeof countActiveAdmins === "function") {
    // Narrow race window accepted on standalone MongoDB without replica-set transactions
    const activeAdminCount = await countActiveAdmins();
    if (activeAdminCount <= 1) {
      const err = new Error(
        "Cannot deactivate the last active administrator. Another active administrator must exist."
      );
      err.statusCode = 409;
      err.code = "LAST_ADMIN";
      throw err;
    }
  }

  return true;
}

/**
 * Asserts whether a user's role can be modified.
 *
 * @param {Object} params
 * @param {Object} params.actor - The user initiating role change (from req.user)
 * @param {Object} params.target - The user document/object whose role is being changed
 * @param {string} params.newRole - The target role ('user' | 'reports_manager' | 'admin')
 * @param {Function} params.countActiveAdmins - Async or sync function returning active admin count
 */
async function assertCanChangeRole({ actor, target, newRole, countActiveAdmins }) {
  if (!target) {
    const err = new Error("Target user not found");
    err.statusCode = 404;
    throw err;
  }

  const actorId = actor?._id?.toString() || actor?.id?.toString() || "";
  const targetId = target?._id?.toString() || target?.id?.toString() || "";

  // 1. Administrators cannot modify their own role
  if (actorId && targetId && actorId === targetId) {
    const err = new Error("Administrators cannot change their own role.");
    err.statusCode = 400;
    err.code = "SELF_ROLE_CHANGE";
    throw err;
  }

  // 2. Validate role enum
  const validRoles = ["user", "reports_manager", "admin"];
  if (!newRole || !validRoles.includes(newRole)) {
    const err = new Error(`Role must be one of: ${validRoles.join(", ")}`);
    err.statusCode = 400;
    err.code = "INVALID_ROLE";
    throw err;
  }

  // If role is unchanged, no-op
  if (target.role === newRole) {
    return true;
  }

  // 3. Last Active Administrator Protection on role demotion
  const isTargetActiveAdmin = target.role === "admin" && target.isActive !== false;
  if (isTargetActiveAdmin && newRole !== "admin" && typeof countActiveAdmins === "function") {
    // Narrow race window accepted on standalone MongoDB without replica-set transactions
    const activeAdminCount = await countActiveAdmins();
    if (activeAdminCount <= 1) {
      const err = new Error(
        "Cannot change role of the last active administrator. Another active administrator must exist."
      );
      err.statusCode = 409;
      err.code = "LAST_ADMIN";
      throw err;
    }
  }

  return true;
}

/**
 * Filter updates for PATCH /api/users/:id to prevent mass assignment / privilege escalation.
 */
const ALLOWED_USER_UPDATE_FIELDS = [
  "name",
  "email",
  "bio",
  "location",
  "badge",
  "dossierNumber",
  "passportLevel",
];

function sanitizeUserUpdates(body = {}) {
  const updates = {};
  for (const field of ALLOWED_USER_UPDATE_FIELDS) {
    if (body[field] !== undefined) {
      updates[field] = body[field];
    }
  }
  return updates;
}

/**
 * Safe presentation helper for user objects in admin responses.
 */
function sanitizeAdminUser(userDoc) {
  if (!userDoc) return null;
  const user = userDoc.toObject ? userDoc.toObject() : { ...userDoc };

  delete user.password;
  delete user.googleId;
  delete user.__v;

  return user;
}

module.exports = {
  assertCanDeactivate,
  assertCanChangeRole,
  sanitizeUserUpdates,
  sanitizeAdminUser,
  ALLOWED_USER_UPDATE_FIELDS,
};
