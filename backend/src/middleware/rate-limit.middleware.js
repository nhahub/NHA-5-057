/**
 * In-memory Sliding Window Rate Limiter Factory (Zero external dependencies).
 */

function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 100,
  keyGenerator = (req) =>
    req.ip ||
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.socket?.remoteAddress ||
    "unknown",
  message = "Too many requests. Please try again later.",
  now = () => Date.now(),
  store = new Map(),
} = {}) {
  // Periodic in-memory store cleanup (unreferenced so Node process can exit cleanly)
  const cleanupInterval = Math.max(10000, Math.floor(windowMs / 2));
  const cleanupTimer = setInterval(() => {
    const currentTime = now();
    for (const [key, record] of store.entries()) {
      if (record.resetAt <= currentTime) {
        store.delete(key);
      }
    }
  }, cleanupInterval);

  if (typeof cleanupTimer?.unref === "function") {
    cleanupTimer.unref();
  }

  const limiterMiddleware = function (req, res, next) {
    if (process.env.RATE_LIMIT_DISABLED === "true") {
      return next();
    }

    const key = keyGenerator(req);
    const currentTime = now();

    let record = store.get(key);
    if (!record || record.resetAt <= currentTime) {
      record = {
        count: 0,
        resetAt: currentTime + windowMs,
      };
      store.set(key, record);
    }

    record.count += 1;

    const remaining = Math.max(0, max - record.count);
    const retryAfterSeconds = Math.max(1, Math.ceil((record.resetAt - currentTime) / 1000));

    res.setHeader("X-RateLimit-Limit", max);
    res.setHeader("X-RateLimit-Remaining", remaining);
    res.setHeader("X-RateLimit-Reset", Math.ceil(record.resetAt / 1000));

    if (record.count > max) {
      res.setHeader("Retry-After", String(retryAfterSeconds));
      return res.status(429).json({
        status: "fail",
        code: "RATE_LIMITED",
        message,
      });
    }

    next();
  };

  // Expose store and teardown for unit tests
  limiterMiddleware.store = store;
  limiterMiddleware.destroy = () => {
    clearInterval(cleanupTimer);
    store.clear();
  };

  return limiterMiddleware;
}

// Pre-configured rate limiters per specification
const authStandardLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 20,
  message: "Too many authentication attempts. Please try again in 15 minutes.",
});

const authOAuthLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 40,
  message: "Too many OAuth verification requests. Please try again in 15 minutes.",
});

const reportSubmissionLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30,
  message: "Too many reports submitted. Please wait before reporting again.",
});

module.exports = {
  createRateLimiter,
  authStandardLimiter,
  authOAuthLimiter,
  reportSubmissionLimiter,
};
