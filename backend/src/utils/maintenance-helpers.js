const DEFAULT_MAINTENANCE_MESSAGE =
  "ECHO Egypt is currently undergoing scheduled platform upgrades. We will be right back!";

const VALID_MAINTENANCE_ROLES = ["admin", "reports_manager"];

/**
 * Validates and sanitizes maintenance mode settings payload.
 * Pure logic without database dependencies.
 */
function validateMaintenanceSettings(input, current = {}, actorId = null) {
  if (!input || typeof input !== "object") {
    return current;
  }

  const result = {
    ...current,
  };

  // 1. Enabled boolean & state-flip transitions
  if (input.enabled !== undefined) {
    const nextEnabled = Boolean(input.enabled);
    const prevEnabled = Boolean(current.enabled);

    result.enabled = nextEnabled;

    if (!prevEnabled && nextEnabled) {
      // Transition false -> true
      result.enabledAt = new Date();
      result.enabledBy = actorId || current.enabledBy || null;
    } else if (prevEnabled && !nextEnabled) {
      // Transition true -> false
      result.enabledAt = null;
      result.enabledBy = null;
    }
  }

  // 2. Custom Message (trimmed, max 500, fallback to default)
  if (input.message !== undefined) {
    if (typeof input.message !== "string") {
      const err = new Error("Maintenance message must be a string");
      err.statusCode = 400;
      throw err;
    }
    const trimmed = input.message.trim();
    if (trimmed.length > 500) {
      const err = new Error("Maintenance message cannot exceed 500 characters");
      err.statusCode = 400;
      throw err;
    }
    result.message = trimmed.length > 0 ? trimmed : DEFAULT_MAINTENANCE_MESSAGE;
  } else if (!result.message) {
    result.message = DEFAULT_MAINTENANCE_MESSAGE;
  }

  // 3. Allowed Roles (must be subset of ['admin', 'reports_manager']; 'admin' always included)
  if (input.allowedRoles !== undefined) {
    if (!Array.isArray(input.allowedRoles)) {
      const err = new Error("allowedRoles must be an array of role strings");
      err.statusCode = 400;
      throw err;
    }

    for (const r of input.allowedRoles) {
      if (typeof r !== "string" || !VALID_MAINTENANCE_ROLES.includes(r.trim())) {
        const err = new Error(
          `Invalid maintenance allowed role: '${r}'. Allowed roles are: ${VALID_MAINTENANCE_ROLES.join(", ")}`
        );
        err.statusCode = 400;
        throw err;
      }
    }

    const roleSet = new Set(input.allowedRoles.map((r) => r.trim()));
    // admin is ALWAYS included
    roleSet.add("admin");
    result.allowedRoles = Array.from(roleSet);
  } else if (!result.allowedRoles || !Array.isArray(result.allowedRoles)) {
    result.allowedRoles = ["admin"];
  } else if (!result.allowedRoles.includes("admin")) {
    result.allowedRoles.push("admin");
  }

  // 4. Estimated End Time (ISO Date or null)
  if (input.estimatedEndAt !== undefined) {
    if (input.estimatedEndAt === null || input.estimatedEndAt === "") {
      result.estimatedEndAt = null;
    } else {
      const parsedDate = new Date(input.estimatedEndAt);
      if (Number.isNaN(parsedDate.getTime())) {
        const err = new Error("estimatedEndAt must be a valid ISO date or null");
        err.statusCode = 400;
        throw err;
      }
      result.estimatedEndAt = parsedDate;
    }
  }

  return result;
}

/**
 * Calculates Retry-After seconds header.
 */
function computeRetryAfter(estimatedEndAt, nowFn = Date.now) {
  if (estimatedEndAt) {
    const endMs = new Date(estimatedEndAt).getTime();
    const currentMs = typeof nowFn === "function" ? nowFn() : Date.now();
    const diffSec = Math.ceil((endMs - currentMs) / 1000);
    if (diffSec > 0) {
      return Math.max(1, diffSec);
    }
  }
  return 300; // Default 5 minutes
}

const ALWAYS_PASS_ROUTES = [
  { method: "GET", path: "/api/settings/public" },
  { method: "POST", path: "/api/auth/login" },
  { method: "POST", path: "/api/auth/google" },
  { method: "GET", path: "/api/auth/google" },
  { method: "GET", path: "/api/auth/google/callback" },
  { method: "POST", path: "/api/auth/exchange-code" },
  { method: "GET", path: "/api/auth/me" },
  { method: "POST", path: "/api/auth/logout" },
];

/**
 * Checks if a request matches an always-pass endpoint.
 */
function isAlwaysPassRoute(method, rawPath) {
  if (method === "OPTIONS") return true;

  if (!rawPath || typeof rawPath !== "string") return false;

  // Clean trailing slash and query params
  const cleanPath = rawPath.split("?")[0].replace(/\/+$/, "") || "/";

  for (const entry of ALWAYS_PASS_ROUTES) {
    if (entry.method === method) {
      const entryClean = entry.path.replace(/\/+$/, "");
      if (cleanPath === entryClean) return true;
      // Also match when path is relative to mount /api
      if (entryClean.startsWith("/api") && cleanPath === entryClean.slice(4)) return true;
    }
  }

  return false;
}

module.exports = {
  DEFAULT_MAINTENANCE_MESSAGE,
  VALID_MAINTENANCE_ROLES,
  validateMaintenanceSettings,
  computeRetryAfter,
  isAlwaysPassRoute,
  ALWAYS_PASS_ROUTES,
};
