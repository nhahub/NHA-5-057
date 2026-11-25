/**
 * CORS Configuration and Dynamic Origin Whitelist Validator.
 */

const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
];

let warnedProductionFallback = false;

function cleanOrigin(url) {
  if (typeof url !== "string") return "";
  return url.trim().replace(/\/+$/, "");
}

function getWhitelistedOrigins(env = process.env) {
  const origins = new Set(DEFAULT_ALLOWED_ORIGINS);

  if (env.FRONTEND_URL) {
    const cleaned = cleanOrigin(env.FRONTEND_URL);
    if (cleaned) origins.add(cleaned);
  }

  if (env.CORS_ORIGINS) {
    env.CORS_ORIGINS.split(",")
      .map(cleanOrigin)
      .filter(Boolean)
      .forEach((origin) => origins.add(origin));
  }

  return origins;
}

function createCorsOriginValidator(env = process.env) {
  return function corsOriginValidator(origin, callback) {
    // 1. Allow requests without an Origin header (curl, mobile apps, server-to-server)
    if (!origin) {
      return callback(null, true);
    }

    const cleanedOrigin = cleanOrigin(origin);
    const whitelisted = getWhitelistedOrigins(env);

    // 2. Direct match against allowed origins
    if (whitelisted.has(cleanedOrigin)) {
      return callback(null, true);
    }

    // 3. Safe production rollout fallback
    const hasConfiguredEnvOrigins = Boolean(env.FRONTEND_URL || env.CORS_ORIGINS);
    if (env.NODE_ENV === "production" && !hasConfiguredEnvOrigins) {
      if (!warnedProductionFallback) {
        console.warn(
          "⚠️ [CORS WARNING] No FRONTEND_URL or CORS_ORIGINS defined in production. Falling back to permissive origin."
        );
        warnedProductionFallback = true;
      }
      return callback(null, true);
    }

    // 4. Disallowed origin: pass false to omit CORS headers without throwing an HTTP 500 error
    return callback(null, false);
  };
}

function getCorsOptions(env = process.env) {
  return {
    origin: createCorsOriginValidator(env),
    credentials: true,
  };
}

module.exports = {
  DEFAULT_ALLOWED_ORIGINS,
  cleanOrigin,
  getWhitelistedOrigins,
  createCorsOriginValidator,
  getCorsOptions,
};
