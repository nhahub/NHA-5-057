const dns = require("dns").promises;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const DISPOSABLE_DOMAINS = new Set([
  "10minutemail.com",
  "dispostable.com",
  "fakeinbox.com",
  "getnada.com",
  "guerrillamail.com",
  "maildrop.cc",
  "mailinator.com",
  "sharklasers.com",
  "temp-mail.org",
  "tempmail.com",
  "throwawaymail.com",
  "trashmail.com",
  "yopmail.com",
]);

// Verifies email format, blocks disposable domains, and checks DNS MX records (no OTP required).
async function verifyEmailWithoutOtp(rawEmail) {
  const email = String(rawEmail || "").trim().toLowerCase();
  if (!EMAIL_REGEX.test(email)) {
    return { valid: false, reason: "Please provide a valid email address" };
  }

  const domain = email.split("@")[1];
  if (!domain || DISPOSABLE_DOMAINS.has(domain)) {
    return { valid: false, reason: "Disposable or temporary email addresses are not allowed" };
  }

  try {
    const mxPromise = dns.resolveMx(domain);
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(Object.assign(new Error("DNS_TIMEOUT"), { code: "ETIMEOUT" })), 3000)
    );
    const records = await Promise.race([mxPromise, timeoutPromise]);
    if (!Array.isArray(records) || records.length === 0) {
      return { valid: false, reason: "Email domain cannot receive emails" };
    }
    return { valid: true, email };
  } catch (err) {
    if (err && (err.code === "ENOTFOUND" || err.code === "ENODATA" || err.code === "ESERVFAIL")) {
      return { valid: false, reason: "Email domain does not exist or cannot receive emails" };
    }
    // Fail open on transient network/timeout errors so real users aren't blocked
    return { valid: true, email };
  }
}

module.exports = { verifyEmailWithoutOtp, EMAIL_REGEX, DISPOSABLE_DOMAINS };
