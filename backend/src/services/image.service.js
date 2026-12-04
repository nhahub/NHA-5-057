const dns = require("dns").promises;
const net = require("net");
const PlaceImage = require("../models/place-image.model");

const PHOTO_NAME_REGEX = /^places\/[^/]+\/photos\/[^/]+$/;

// Provider-specific cache TTLs (respecting Google's non-permanent photo policy)
const PROVIDER_TTL_MS = {
  google_places: 6 * 60 * 60 * 1000, // 6 hours
  official_website: 7 * 24 * 60 * 60 * 1000, // 7 days
  pexels: 7 * 24 * 60 * 60 * 1000, // 7 days
  wikipedia: 7 * 24 * 60 * 60 * 1000, // 7 days
  placeholder: 24 * 60 * 60 * 1000, // 24 hours
};

const FETCH_TIMEOUT_MS = 5000;
const MAX_REDIRECTS = 3;
const MAX_HTML_BYTES = 1.5 * 1024 * 1024; // 1.5 MB
const MAX_IMAGE_PROBE_BYTES = 64 * 1024; // 64 KB for header/dimension sniffing
const MIN_IMAGE_BYTES = 4096; // 4 KB (filters 1x1 pixels and tiny icons)
const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB
const MIN_IMAGE_WIDTH = 300;
const MIN_IMAGE_HEIGHT = 200;
const MAX_ASPECT_RATIO = 3.5;

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "metadata.google.internal",
  "metadata",
  "169.254.169.254",
]);

const BLOCKED_PAGE_PHRASES = [
  "domain is for sale",
  "buy this domain",
  "parked free",
  "just a moment...",
  "attention required! | cloudflare",
  "access denied",
  "403 forbidden",
  "404 not found",
  "account suspended",
];

const NON_VENUE_IMAGE_PATTERNS = [
  /favicon/i,
  /apple-touch-icon/i,
  /sprite/i,
  /placeholder/i,
  /blank\./i,
  /pixel\./i,
  /spacer\./i,
  /1x1/i,
  /badge/i,
  /payment/i,
  /visa|mastercard|paypal/i,
  /facebook|twitter|instagram|linkedin|youtube|tiktok/i,
  /whatsapp/i,
  /qr[-_]?code/i,
  /\.svg(\?|$)/i,
  /\.ico(\?|$)/i,
  /^data:/i,
];

// In-memory deduplication map for concurrent resolution of the same placeId
const inFlightResolutions = new Map();

/**
 * Checks whether an IPv4 or IPv6 address belongs to a private, loopback,
 * link-local, multicast, or otherwise non-public range.
 */
function isPrivateOrReservedIp(ip) {
  if (!ip || typeof ip !== "string") return true;

  // Strip IPv6 zone index if present
  const cleanIp = ip.split("%")[0].toLowerCase();

  // Handle IPv4-mapped IPv6 addresses like ::ffff:127.0.0.1
  if (cleanIp.startsWith("::ffff:")) {
    return isPrivateOrReservedIp(cleanIp.slice(7));
  }

  const version = net.isIP(cleanIp);
  if (version === 4) {
    const parts = cleanIp.split(".").map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT)
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 0 && parts[2] === 0) return true; // 192.0.0.0/24
    if (a === 192 && b === 0 && parts[2] === 2) return true; // 192.0.2.0/24 TEST-NET
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 benchmark
    if (a === 198 && b === 51 && parts[2] === 100) return true; // 198.51.100.0/24
    if (a === 203 && b === 0 && parts[2] === 113) return true; // 203.0.113.0/24
    if (a >= 224) return true; // multicast & reserved
    return false;
  }

  if (version === 6) {
    if (cleanIp === "::" || cleanIp === "::1") return true;
    if (cleanIp.startsWith("fc") || cleanIp.startsWith("fd")) return true; // fc00::/7 ULA
    if (cleanIp.startsWith("fe8") || cleanIp.startsWith("fe9") || cleanIp.startsWith("fea") || cleanIp.startsWith("feb")) {
      return true; // fe80::/10 link-local
    }
    if (cleanIp.startsWith("ff")) return true; // ff00::/8 multicast
    return false;
  }

  return true;
}

/**
 * Validates that a URL is a public http/https URL and does not resolve to an internal IP.
 */
async function assertSafeExternalUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || "").trim());
  } catch {
    throw new Error("Invalid URL format");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Unsupported URL protocol");
  }
  if (parsed.username || parsed.password) {
    throw new Error("URL credentials are not allowed");
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    !hostname ||
    BLOCKED_HOSTNAMES.has(hostname) ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".localhost")
  ) {
    throw new Error("Blocked internal hostname");
  }

  if (net.isIP(hostname)) {
    if (isPrivateOrReservedIp(hostname)) {
      throw new Error("Blocked private or reserved IP address");
    }
    return parsed;
  }

  const records = await dns.lookup(hostname, { all: true });
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error("DNS resolution returned no records");
  }
  for (const record of records) {
    if (isPrivateOrReservedIp(record.address)) {
      throw new Error("Hostname resolved to private or reserved IP");
    }
  }

  return parsed;
}

/**
 * Performs an SSRF-safe fetch with manual redirect validation and timeout.
 */
async function safeFetch(rawUrl, options = {}) {
  const timeoutMs = options.timeoutMs || FETCH_TIMEOUT_MS;
  let currentUrl = rawUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const safeUrl = await assertSafeExternalUrl(currentUrl);
    const response = await fetch(safeUrl.toString(), {
      method: options.method || "GET",
      headers: {
        "User-Agent": "EchoEgyptBot/1.0 (+https://echoegypt.com)",
        Accept: options.accept || "*/*",
        ...(options.headers || {}),
      },
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      // Drain body to free socket
      await response.body?.cancel().catch(() => {});
      if (!location) {
        throw new Error(`Redirect (${response.status}) missing Location header`);
      }
      currentUrl = new URL(location, safeUrl).toString();
      continue;
    }

    return { response, finalUrl: safeUrl.toString() };
  }

  throw new Error("Too many redirects");
}

/**
 * Reads a response body up to maxBytes, aborting early if oversized.
 */
async function readResponseBytes(response, maxBytes) {
  if (!response.body) return Buffer.alloc(0);

  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        const remaining = maxBytes - (total - value.byteLength);
        if (remaining > 0) {
          chunks.push(Buffer.from(value.subarray(0, remaining)));
        }
        await reader.cancel().catch(() => {});
        break;
      }
      chunks.push(Buffer.from(value));
    }
  } catch {
    await reader.cancel().catch(() => {});
  }

  return Buffer.concat(chunks);
}

/**
 * Parses width & height from PNG, JPEG, GIF, or WebP header bytes.
 * Returns { width, height } or null if unknown.
 */
function parseImageDimensions(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A, IHDR width/height at offsets 16..23
  if (
    buffer.length >= 24 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return {
      width: buffer.readUInt32BE(16),
      height: buffer.readUInt32BE(20),
    };
  }

  // GIF: "GIF87a" or "GIF89a", width/height at offsets 6..9 (LE)
  if (buffer.toString("ascii", 0, 3) === "GIF" && buffer.length >= 10) {
    return {
      width: buffer.readUInt16LE(6),
      height: buffer.readUInt16LE(8),
    };
  }

  // WebP: "RIFF"...."WEBP"
  if (
    buffer.length >= 30 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    const chunk = buffer.toString("ascii", 12, 16);
    if (chunk === "VP8 " && buffer.length >= 30) {
      return {
        width: buffer.readUInt16LE(26) & 0x3fff,
        height: buffer.readUInt16LE(28) & 0x3fff,
      };
    }
    if (chunk === "VP8L" && buffer.length >= 25) {
      const b0 = buffer[21];
      const b1 = buffer[22];
      const b2 = buffer[23];
      const b3 = buffer[24];
      return {
        width: 1 + (((b1 & 0x3f) << 8) | b0),
        height: 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)),
      };
    }
    if (chunk === "VP8X" && buffer.length >= 30) {
      return {
        width: 1 + (buffer[24] | (buffer[25] << 8) | (buffer[26] << 16)),
        height: 1 + (buffer[27] | (buffer[28] << 8) | (buffer[29] << 16)),
      };
    }
  }

  // JPEG: FF D8 ... SOF0 (C0) / SOF1 (C1) / SOF2 (C2)
  if (buffer[0] === 0xff && buffer[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buffer.length) {
      if (buffer[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = buffer[offset + 1];
      if (marker === 0xd9 || marker === 0xda) break; // EOI or SOS
      if (marker === 0x00 || (marker >= 0xd0 && marker <= 0xd8) || marker === 0x01) {
        offset += 2;
        continue;
      }
      const segmentLength = buffer.readUInt16BE(offset + 2);
      if (segmentLength < 2) break;
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        if (offset + 9 < buffer.length) {
          return {
            height: buffer.readUInt16BE(offset + 5),
            width: buffer.readUInt16BE(offset + 7),
          };
        }
        break;
      }
      offset += 2 + segmentLength;
    }
  }

  return null;
}

/**
 * Validates that an external image URL is reachable, SSRF-safe, an allowed
 * raster image format, within size bounds, and meets minimum dimensions.
 */
async function validateImageUrl(url, options = {}) {
  if (!url || typeof url !== "string") return { valid: false, reason: "Missing URL" };
  if (NON_VENUE_IMAGE_PATTERNS.some((pattern) => pattern.test(url))) {
    return { valid: false, reason: "Non-venue image URL pattern" };
  }

  const minWidth = options.minWidth || MIN_IMAGE_WIDTH;
  const minHeight = options.minHeight || MIN_IMAGE_HEIGHT;

  try {
    const { response, finalUrl } = await safeFetch(url, {
      method: "GET",
      timeoutMs: options.timeoutMs || FETCH_TIMEOUT_MS,
      accept: "image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8",
      headers: {
        Range: `bytes=0-${MAX_IMAGE_PROBE_BYTES - 1}`,
      },
    });

    if (!response.ok && response.status !== 206) {
      await response.body?.cancel().catch(() => {});
      return { valid: false, reason: `HTTP ${response.status}` };
    }

    const rawContentType = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (!ALLOWED_IMAGE_MIME_TYPES.has(rawContentType)) {
      await response.body?.cancel().catch(() => {});
      return { valid: false, reason: `Disallowed content-type: ${rawContentType || "unknown"}` };
    }

    const contentLengthHeader = response.headers.get("content-length");
    const contentRangeHeader = response.headers.get("content-range");
    let totalBytes = contentLengthHeader ? Number(contentLengthHeader) : 0;
    if (contentRangeHeader && contentRangeHeader.includes("/")) {
      const rangeTotal = Number(contentRangeHeader.split("/")[1]);
      if (Number.isFinite(rangeTotal) && rangeTotal > 0) {
        totalBytes = rangeTotal;
      }
    }

    if (totalBytes > MAX_IMAGE_BYTES) {
      await response.body?.cancel().catch(() => {});
      return { valid: false, reason: "Image exceeds max size limit" };
    }
    if (totalBytes > 0 && totalBytes < MIN_IMAGE_BYTES) {
      await response.body?.cancel().catch(() => {});
      return { valid: false, reason: "Image too small (likely icon/pixel)" };
    }

    const sampleBuffer = await readResponseBytes(response, MAX_IMAGE_PROBE_BYTES);
    if (sampleBuffer.length < 16) {
      return { valid: false, reason: "Empty image response" };
    }

    const dims = parseImageDimensions(sampleBuffer);
    if (dims) {
      if (dims.width < minWidth || dims.height < minHeight) {
        return { valid: false, reason: `Dimensions too small (${dims.width}x${dims.height})` };
      }
      const ratio = Math.max(dims.width / dims.height, dims.height / dims.width);
      if (ratio > MAX_ASPECT_RATIO) {
        return { valid: false, reason: `Extreme aspect ratio (${ratio.toFixed(2)})` };
      }
    }

    return {
      valid: true,
      url: finalUrl,
      contentType: rawContentType,
      width: dims?.width || 0,
      height: dims?.height || 0,
    };
  } catch (err) {
    return { valid: false, reason: err.message || "Validation failed" };
  }
}

/**
 * Priority 1: Resolve photo from Google Places API (New).
 * Uses `place.photos` if present, or fetches Place Details if `fetchDetailsIfMissing` is true.
 * Never returns or persists temporary Google media URLs; returns `photoName` for proxy serving.
 */
async function getGooglePlacePhotos(place, { fetchDetailsIfMissing = false } = {}) {
  let photos = Array.isArray(place?.photos) ? place.photos : [];
  let websiteUri = place?.websiteUri || "";

  if (photos.length === 0 && fetchDetailsIfMissing && place?.placeId && process.env.GOOGLE_PLACES_API_KEY) {
    try {
      const detailsUrl = `https://places.googleapis.com/v1/places/${encodeURIComponent(place.placeId)}`;
      const res = await fetch(detailsUrl, {
        headers: {
          "X-Goog-Api-Key": process.env.GOOGLE_PLACES_API_KEY,
          "X-Goog-FieldMask": "id,displayName,formattedAddress,websiteUri,photos",
        },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      if (res.ok) {
        const data = await res.json();
        photos = Array.isArray(data?.photos) ? data.photos : [];
        if (!websiteUri && data?.websiteUri) {
          websiteUri = data.websiteUri;
        }
      }
    } catch {
      // Ignore transient Google Place Details errors and fall through to next priority
    }
  }

  for (const photo of photos) {
    const name = String(photo?.name || "").trim();
    if (!PHOTO_NAME_REGEX.test(name)) continue;

    const attribution = Array.isArray(photo?.authorAttributions) ? photo.authorAttributions[0] : null;
    return {
      photoName: name,
      imageUrl: "",
      provider: "google_places",
      imageType: "real",
      verified: true,
      photographer: attribution?.displayName || "",
      attributionUrl: attribution?.uri || "",
      sourceUrl: "",
      width: photo?.widthPx || 0,
      height: photo?.heightPx || 0,
      websiteUri,
    };
  }

  // Also support legacy/cached photoName passed directly on place
  if (place?.photoName && PHOTO_NAME_REGEX.test(place.photoName)) {
    return {
      photoName: place.photoName,
      imageUrl: "",
      provider: "google_places",
      imageType: "real",
      verified: true,
      photographer: place.photographer || "",
      attributionUrl: place.attributionUrl || "",
      sourceUrl: "",
      width: 0,
      height: 0,
      websiteUri,
    };
  }

  return null;
}

function extractMetaAttribute(tag, attrName) {
  const regex = new RegExp(`${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const match = tag.match(regex);
  return (match?.[1] || match?.[2] || match?.[3] || "").trim();
}

function isRelevantWebsitePage(html, placeName = "") {
  const lowerHtml = html.slice(0, 12000).toLowerCase();
  if (BLOCKED_PAGE_PHRASES.some((phrase) => lowerHtml.includes(phrase))) {
    return false;
  }
  const titleMatch = lowerHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = (titleMatch?.[1] || "").trim();
  if (!title && !lowerHtml.includes("og:image") && !lowerHtml.includes("twitter:image")) {
    return false;
  }
  // Reject obvious login/auth walls
  if (title.includes("sign in") || title.includes("log in") || title.includes("captcha")) {
    return false;
  }
  // If placeName has distinct words, it's a bonus signal; otherwise hospitality/meta presence is acceptable
  void placeName;
  return true;
}

function extractCandidateImagesFromHtml(html, baseUrl, placeName = "") {
  const candidates = [];
  const seen = new Set();

  const addCandidate = (rawSrc, priority) => {
    if (!rawSrc || NON_VENUE_IMAGE_PATTERNS.some((p) => p.test(rawSrc))) return;
    try {
      const resolved = new URL(rawSrc, baseUrl).toString();
      if (!resolved.startsWith("http") || seen.has(resolved)) return;
      seen.add(resolved);
      candidates.push({ url: resolved, priority });
    } catch {
      // Ignore malformed relative URLs
    }
  };

  // 1. Open Graph & Twitter meta tags
  const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of metaTags) {
    const prop = (extractMetaAttribute(tag, "property") || extractMetaAttribute(tag, "name")).toLowerCase();
    const content = extractMetaAttribute(tag, "content");
    if (!content) continue;

    if (prop === "og:image:secure_url" || prop === "og:image" || prop === "og:image:url") {
      addCandidate(content, 100);
    } else if (prop === "twitter:image" || prop === "twitter:image:src") {
      addCandidate(content, 90);
    }
  }

  // 2. <link rel="image_src">
  const linkTags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of linkTags) {
    const rel = extractMetaAttribute(tag, "rel").toLowerCase();
    if (rel === "image_src") {
      addCandidate(extractMetaAttribute(tag, "href"), 80);
    }
  }

  // 3. Prominent <img> tags with venue/hospitality relevance
  const nameTokens = String(placeName || "")
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 4);
  const imgTags = html.match(/<img\b[^>]*>/gi) || [];
  for (const tag of imgTags.slice(0, 40)) {
    const src =
      extractMetaAttribute(tag, "src") ||
      extractMetaAttribute(tag, "data-src") ||
      extractMetaAttribute(tag, "data-lazy-src");
    if (!src) continue;
    const alt = extractMetaAttribute(tag, "alt").toLowerCase();
    const cls = extractMetaAttribute(tag, "class").toLowerCase();
    const lowerSrc = src.toLowerCase();

    if (lowerSrc.includes("logo") || alt.includes("logo") || cls.includes("logo")) continue;

    const hasNameMatch = nameTokens.some((tok) => alt.includes(tok) || lowerSrc.includes(tok));
    const hasHeroContext =
      cls.includes("hero") ||
      cls.includes("banner") ||
      cls.includes("gallery") ||
      cls.includes("cover") ||
      /hotel|resort|room|suite|dining|restaurant|interior|pool|nile|terrace/i.test(alt + " " + lowerSrc);

    if (hasNameMatch || hasHeroContext) {
      addCandidate(src, hasNameMatch ? 70 : 55);
    }
  }

  return candidates.sort((a, b) => b.priority - a.priority);
}

/**
 * Priority 2: Extract and validate an official website image from `place.websiteUri`.
 */
async function getOfficialWebsiteImage(place) {
  const websiteUri = String(place?.websiteUri || "").trim();
  if (!websiteUri) return null;

  try {
    const { response, finalUrl } = await safeFetch(websiteUri, {
      method: "GET",
      timeoutMs: FETCH_TIMEOUT_MS,
      accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
    });

    if (!response.ok) {
      await response.body?.cancel().catch(() => {});
      return null;
    }

    const contentType = (response.headers.get("content-type") || "").toLowerCase();
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
      await response.body?.cancel().catch(() => {});
      return null;
    }

    const htmlBuffer = await readResponseBytes(response, MAX_HTML_BYTES);
    const html = htmlBuffer.toString("utf8");

    if (!isRelevantWebsitePage(html, place?.name)) {
      return null;
    }

    const candidates = extractCandidateImagesFromHtml(html, finalUrl, place?.name);
    for (const candidate of candidates.slice(0, 4)) {
      const check = await validateImageUrl(candidate.url);
      if (check.valid) {
        return {
          photoName: "",
          imageUrl: check.url,
          provider: "official_website",
          imageType: "real",
          verified: true,
          photographer: "",
          attributionUrl: finalUrl,
          sourceUrl: finalUrl,
          width: check.width,
          height: check.height,
        };
      }
    }
  } catch {
    // Website unreachable, blocked, or failed SSRF check -> fall through
  }

  return null;
}

function buildPexelsQueries(place) {
  const category = String(place?.category || place?.type || "hotels").toLowerCase();
  const gov = place?.governorate && place.governorate !== "All" && place.governorate !== "Egypt"
    ? place.governorate
    : "";
  const locationPart = gov ? `${gov} Egypt` : "Egypt";
  const textBlob = `${place?.name || ""} ${place?.summary || ""} ${place?.style || ""}`.toLowerCase();

  if (category === "restaurants") {
    let styleWord = "";
    if (/cafe|coffee|bakery|patisserie/.test(textBlob)) styleWord = "cafe coffee";
    else if (/seafood|fish/.test(textBlob)) styleWord = "seafood restaurant";
    else if (/rooftop|nile|view|terrace/.test(textBlob)) styleWord = "rooftop restaurant dining";
    else if (/fine|bistro|grill|steak/.test(textBlob)) styleWord = "fine dining restaurant";
    else if (/traditional|egyptian|koshary|falafel|oriental/.test(textBlob)) styleWord = "middle eastern restaurant dining";

    return [
      styleWord ? `${styleWord} in ${locationPart}` : `restaurant dining in ${locationPart}`,
      `middle eastern restaurant interior`,
    ];
  }

  if (category === "attractions") {
    return [
      `${place?.name || ""} ${locationPart}`.trim(),
      `ancient egyptian landmark ${locationPart}`,
    ];
  }

  // Hotels
  let hotelStyle = "hotel";
  if (/luxury|5 star|five star|palace|ritz|four seasons|kempinski|marriott|hilton|st\. regis|fairmont/.test(textBlob)) {
    hotelStyle = "luxury hotel";
  } else if (/resort|beach|red sea|diving|aqua/.test(textBlob)) {
    hotelStyle = "beach resort hotel";
  } else if (/boutique|heritage|historic/.test(textBlob)) {
    hotelStyle = "boutique hotel";
  } else if (/eco|lodge|camp|desert|oasis/.test(textBlob)) {
    hotelStyle = "desert eco lodge";
  } else if (/nile|dahabiya/.test(textBlob)) {
    hotelStyle = "nile view hotel";
  }

  return [
    `${hotelStyle} in ${locationPart}`,
    `luxury resort hotel ${gov || "egypt"}`,
  ];
}

function scorePexelsPhoto(photo, category) {
  const alt = String(photo?.alt || "").toLowerCase();
  let score = 0;

  if (photo.width >= 1200) score += 2;
  if (photo.width > photo.height) score += 3; // Prefer landscape for cards

  if (category === "restaurants") {
    if (/restaurant|dining|food|cafe|coffee|table|dish|kitchen|bistro|plate/.test(alt)) score += 4;
    if (/bedroom|hotel room|bed|swimming pool|resort/.test(alt)) score -= 5;
  } else if (category === "hotels") {
    if (/hotel|resort|room|suite|lobby|pool|villa|terrace|interior|bed/.test(alt)) score += 4;
    if (/burger|pizza|pasta|salad|coffee cup|plate/.test(alt)) score -= 5;
  } else if (category === "attractions") {
    if (/temple|pyramid|museum|mosque|egypt|landmark|architecture|monument/.test(alt)) score += 4;
  }

  return score;
}

function stableHash(str = "") {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Priority 3: Search Pexels API for an illustrative, geographically & category-relevant image.
 * Always marks `imageType: "illustrative"` and `verified: false`.
 */
async function searchPexelsImages(place, options = {}) {
  const apiKey = process.env.PEXELS_API_KEY;
  if (!apiKey) return null;

  const category = String(place?.category || place?.type || "hotels").toLowerCase();
  const usedUrls = options.usedUrls instanceof Set ? options.usedUrls : null;
  const queries = buildPexelsQueries(place);

  for (const query of queries) {
    try {
      const apiUrl = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=15&orientation=landscape`;
      const res = await fetch(apiUrl, {
        headers: { Authorization: apiKey },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });

      if (!res.ok) continue;
      const data = await res.json();
      const photos = Array.isArray(data?.photos) ? data.photos : [];
      if (photos.length === 0) continue;

      const scored = photos
        .filter((p) => p?.src?.large && p.width >= 600 && p.height >= 400)
        .map((p) => ({
          photo: p,
          url: p.src.large2x || p.src.large,
          score: scorePexelsPhoto(p, category),
        }))
        .filter((item) => item.score >= 0 && (!usedUrls || !usedUrls.has(item.url)))
        .sort((a, b) => b.score - a.score);

      if (scored.length === 0) continue;

      // Pick deterministically among top matches so places in the same city vary
      const topPool = scored.slice(0, Math.min(5, scored.length));
      const pickIdx = place?.placeId ? stableHash(place.placeId) % topPool.length : 0;
      const chosen = topPool[pickIdx];

      if (usedUrls) usedUrls.add(chosen.url);

      return {
        photoName: "",
        imageUrl: chosen.url,
        provider: "pexels",
        imageType: "illustrative",
        verified: false,
        photographer: chosen.photo.photographer || "Pexels Contributor",
        attributionUrl: chosen.photo.photographer_url || chosen.photo.url || "https://www.pexels.com",
        sourceUrl: chosen.photo.url || "https://www.pexels.com",
        width: chosen.photo.width || 0,
        height: chosen.photo.height || 0,
      };
    } catch {
      // Ignore transient Pexels errors
    }
  }

  return null;
}

/**
 * Priority 4: Category-specific professional placeholder.
 */
function getFallbackImage() {
  return {
    photoName: "",
    imageUrl: "/echo-logo.svg",
    provider: "placeholder",
    imageType: "placeholder",
    verified: false,
    photographer: "",
    attributionUrl: "",
    sourceUrl: "",
    width: 0,
    height: 0,
  };
}

/**
 * Resolves the best available image for a place following Priority 1 -> 4,
 * using MongoDB cache (`PlaceImage`) and in-flight request deduplication.
 */
async function resolvePlaceImages(place, options = {}) {
  const placeId = String(place?.placeId || place?.id || "").trim();
  const category = String(place?.category || place?.type || "hotels").toLowerCase();
  const forceRefresh = Boolean(options.forceRefresh);
  const usedUrls = options.usedUrls instanceof Set ? options.usedUrls : null;

  if (!placeId) {
    return getFallbackImage(category);
  }

  // Deduplicate concurrent requests for the same placeId
  if (!forceRefresh && inFlightResolutions.has(placeId)) {
    return inFlightResolutions.get(placeId);
  }

  const runResolution = async () => {
    const now = new Date();

    // 1. Check MongoDB cache if not refreshing
    if (!forceRefresh) {
      try {
        const cached = await PlaceImage.findOne({ placeId }).lean();
        if (cached && cached.expiresAt && new Date(cached.expiresAt) > now) {
          const isDuplicateStock =
            cached.provider === "pexels" && usedUrls && cached.imageUrl && usedUrls.has(cached.imageUrl);

          if (!isDuplicateStock) {
            if (usedUrls && cached.imageUrl && cached.provider === "pexels") {
              usedUrls.add(cached.imageUrl);
            }
            return {
              photoName: cached.photoName || "",
              imageUrl: cached.imageUrl || "",
              provider: cached.provider,
              imageType: cached.imageType,
              verified: Boolean(cached.verified),
              photographer: cached.photographer || "",
              attributionUrl: cached.attributionUrl || "",
              sourceUrl: cached.sourceUrl || "",
              lastCheckedAt: cached.lastCheckedAt,
              cached: true,
            };
          }
        }
      } catch {
        // Proceed with live resolution if cache lookup fails
      }
    }

    let resolved = null;
    let effectivePlace = { ...place, placeId, category };

    // Priority 1: Google Places Photos
    const googleResult = await getGooglePlacePhotos(effectivePlace, {
      fetchDetailsIfMissing: Boolean(options.fetchDetailsIfMissing),
    });
    if (googleResult) {
      resolved = googleResult;
    }

    // Priority 2: Official Website Image
    if (!resolved) {
      resolved = await getOfficialWebsiteImage(effectivePlace);
    }

    // Optional Landmark Resolver (for attractions only, if provided)
    if (!resolved && category === "attractions" && typeof options.wikipediaResolver === "function") {
      const wikiUrl = await options.wikipediaResolver(
        effectivePlace.name,
        effectivePlace.governorate || "Egypt",
        usedUrls || new Set()
      );
      if (wikiUrl) {
        resolved = {
          photoName: "",
          imageUrl: wikiUrl,
          provider: "wikipedia",
          imageType: "real",
          verified: true,
          photographer: "",
          attributionUrl: "https://en.wikipedia.org",
          sourceUrl: wikiUrl,
          width: 0,
          height: 0,
        };
      }
    }

    // Priority 3: Pexels Stock Image (marked illustrative)
    if (!resolved) {
      resolved = await searchPexelsImages(effectivePlace, { usedUrls });
    }

    // Priority 4: Category-Specific Placeholder
    if (!resolved) {
      resolved = getFallbackImage(category);
    }

    const ttlMs = PROVIDER_TTL_MS[resolved.provider] || PROVIDER_TTL_MS.placeholder;
    const checkedAt = new Date();
    const expiresAt = new Date(checkedAt.getTime() + ttlMs);

    try {
      await PlaceImage.findOneAndUpdate(
        { placeId },
        {
          placeId,
          placeName: effectivePlace.name || "",
          category,
          governorate: effectivePlace.governorate || "Egypt",
          imageUrl: resolved.provider === "google_places" ? "" : resolved.imageUrl || "",
          photoName: resolved.provider === "google_places" ? resolved.photoName || "" : "",
          provider: resolved.provider,
          imageType: resolved.imageType,
          verified: Boolean(resolved.verified),
          photographer: resolved.photographer || "",
          attributionUrl: resolved.attributionUrl || "",
          sourceUrl: resolved.sourceUrl || "",
          width: resolved.width || 0,
          height: resolved.height || 0,
          lastCheckedAt: checkedAt,
          expiresAt,
        },
        { upsert: true, returnDocument: "after" }
      );
    } catch {
      // Cache persistence failure should not break image delivery
    }

    return {
      photoName: resolved.photoName || "",
      imageUrl: resolved.imageUrl || "",
      provider: resolved.provider,
      imageType: resolved.imageType,
      verified: Boolean(resolved.verified),
      photographer: resolved.photographer || "",
      attributionUrl: resolved.attributionUrl || "",
      sourceUrl: resolved.sourceUrl || "",
      lastCheckedAt: checkedAt,
      cached: false,
    };
  };

  const promise = runResolution().finally(() => {
    inFlightResolutions.delete(placeId);
  });

  if (!forceRefresh) {
    inFlightResolutions.set(placeId, promise);
  }

  return promise;
}

/**
 * Concurrency-controlled batch processor.
 */
async function runWithConcurrency(items, concurrency, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;
  const workerCount = Math.max(1, Math.min(concurrency, items.length));

  const workers = Array.from({ length: workerCount }, async () => {
    while (nextIndex < items.length) {
      const current = nextIndex;
      nextIndex += 1;
      results[current] = await worker(items[current], current);
    }
  });

  await Promise.all(workers);
  return results;
}

module.exports = {
  resolvePlaceImages,
  getGooglePlacePhotos,
  getOfficialWebsiteImage,
  searchPexelsImages,
  validateImageUrl,
  getFallbackImage,
  runWithConcurrency,
  isPrivateOrReservedIp,
  parseImageDimensions,
  assertSafeExternalUrl,
};
