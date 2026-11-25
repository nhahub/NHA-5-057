const jwt = require("jsonwebtoken");
const { promisify } = require("util");
const jwtVerify = promisify(jwt.verify);
const {
  isAlwaysPassRoute,
  computeRetryAfter,
  DEFAULT_MAINTENANCE_MESSAGE,
} = require("../utils/maintenance-helpers");

// Global memory cache for maintenance settings
let cachedSettings = null;
let cacheExpiry = 0;
let lastFailureLogTime = 0;

function invalidateMaintenanceCache() {
  cachedSettings = null;
  cacheExpiry = 0;
}

/**
 * Default resolver: loads user's current role and active state directly from DB
 */
async function defaultGetStaffRole(userId) {
  try {
    const User = require("../models/user.model");
    const user = await User.findById(userId).select("role isActive").lean();
    if (!user || user.isActive === false) {
      return null;
    }
    return user.role || "user";
  } catch {
    return null;
  }
}

/**
 * Default resolver: retrieves platform settings from Mongoose model
 */
async function defaultGetSettings() {
  const Setting = require("../models/setting.model");
  return await Setting.getSettings();
}

/**
 * Factory for creating the maintenance guard middleware.
 * Supports dependency injection for testing without a database or server.
 */
function createMaintenanceGuard(options = {}) {
  const {
    getSettings = defaultGetSettings,
    getStaffRole = defaultGetStaffRole,
    now = Date.now,
    ttlMs = 10000,
    logger = console,
  } = options;

  let localCache = null;
  let localExpiry = 0;
  let localLastWarnTime = 0;

  return async function maintenanceGuard(req, res, next) {
    // 1. Always pass OPTIONS preflight requests
    if (req.method === "OPTIONS") {
      return next();
    }

    // 2. Fast check: is this path always allowed during maintenance?
    const requestPath = req.originalUrl || req.url || "";
    if (isAlwaysPassRoute(req.method, requestPath)) {
      return next();
    }

    // 3. Read maintenance settings from cache or source
    const currentTime = typeof now === "function" ? now() : Date.now();
    let settings = null;

    // Check module-level invalidation if using default
    if (cachedSettings === null) {
      localCache = null;
    }

    if (localCache && currentTime < localExpiry) {
      settings = localCache;
    } else {
      try {
        const rawSettings = await getSettings();
        settings = rawSettings?.platform?.maintenanceMode ||
          rawSettings?.maintenanceMode || { enabled: false };

        localCache = settings;
        localExpiry = currentTime + ttlMs;

        // Also sync module-level cache if default
        cachedSettings = settings;
        cacheExpiry = currentTime + ttlMs;
      } catch (err) {
        // FAIL OPEN: do not block users if settings cannot be read
        if (currentTime - localLastWarnTime > 60000) {
          logger.warn(
            `[MaintenanceGuard] Failed to fetch maintenance settings (failing open): ${err.message}`
          );
          localLastWarnTime = currentTime;
          lastFailureLogTime = currentTime;
        }
        return next();
      }
    }

    // 4. If maintenance mode is OFF -> proceed immediately
    if (!settings?.enabled) {
      return next();
    }

    // 5. Maintenance mode is ON: Resolve caller identity & role
    let callerRole = null;
    let token = null;

    if (req.headers?.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.slice(7).trim();
    }

    if (token) {
      try {
        const secret = process.env.JWT_SECRET || "fallback-secret-for-tests";
        const decoded = await jwtVerify(token, secret);
        if (decoded?.id) {
          callerRole = await getStaffRole(decoded.id);
        }
      } catch {
        // Invalid or expired token is treated as anonymous (blocked with 503, NOT 401)
        callerRole = null;
      }
    }

    // 6. Check if caller role is allowed
    // Admin is ALWAYS allowed. Other staff roles are allowed if in allowedRoles.
    const allowedRoles = Array.isArray(settings.allowedRoles)
      ? settings.allowedRoles
      : ["admin"];

    const isRoleAllowed =
      callerRole === "admin" || (callerRole && allowedRoles.includes(callerRole));

    if (isRoleAllowed) {
      return next();
    }

    // 7. Reject with 503 MAINTENANCE_MODE
    const estimatedEndAt = settings.estimatedEndAt || null;
    const retryAfter = computeRetryAfter(estimatedEndAt, now);
    const message = settings.message || DEFAULT_MAINTENANCE_MESSAGE;

    res.set("Retry-After", String(retryAfter));
    res.set("Cache-Control", "no-store, no-cache, must-revalidate");

    return res.status(503).json({
      status: "fail",
      code: "MAINTENANCE_MODE",
      message,
      estimatedEndAt,
    });
  };
}

// Default guard instance wired to real app defaults
const defaultGuard = createMaintenanceGuard();

module.exports = {
  createMaintenanceGuard,
  invalidateMaintenanceCache,
  defaultGuard,
};
