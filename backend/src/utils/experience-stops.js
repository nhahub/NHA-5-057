const AppError = require("./AppError");

const EGYPT_BOUNDS = Object.freeze({
  latMin: 22.0,
  latMax: 31.7,
  lngMin: 24.7,
  lngMax: 36.9,
});

/**
 * Check if given latitude and longitude fall within Egypt bounding box.
 */
function isWithinEgypt(lat, lng) {
  if (typeof lat !== "number" || typeof lng !== "number" || Number.isNaN(lat) || Number.isNaN(lng)) {
    return false;
  }
  return (
    lat >= EGYPT_BOUNDS.latMin &&
    lat <= EGYPT_BOUNDS.latMax &&
    lng >= EGYPT_BOUNDS.lngMin &&
    lng <= EGYPT_BOUNDS.lngMax
  );
}

/**
 * Safely parse JSON from a string or return the value if already an object/array.
 * Handles "null", empty strings, and throws descriptive errors for malformed JSON.
 */
function parseJsonField(value, fieldName = "field") {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value === "object") return value;
  if (typeof value !== "string") return value;

  const trimmed = value.trim();
  if (trimmed === "" || trimmed === "null") return null;
  if (trimmed === "undefined") return undefined;

  try {
    return JSON.parse(trimmed);
  } catch (err) {
    throw new AppError(`Invalid JSON format for ${fieldName}: ${err.message}`, 400);
  }
}

/**
 * Normalize and validate coordinates object { lat, lng }.
 * Accepts numbers or numeric strings. Throws 400 if out of bounds or invalid.
 */
function normalizeCoordinates(input) {
  if (input === undefined) return undefined;
  if (input === null || input === "") return null;

  let lat;
  let lng;

  if (typeof input === "object" && !Array.isArray(input)) {
    lat = input.lat !== undefined ? Number(input.lat) : undefined;
    lng = input.lng !== undefined ? Number(input.lng) : undefined;
  } else {
    throw new AppError("Coordinates must be an object with lat and lng", 400);
  }

  if (lat === undefined && lng === undefined) {
    return null;
  }

  if (lat === undefined || lng === undefined || Number.isNaN(lat) || Number.isNaN(lng)) {
    throw new AppError("Both lat and lng must be valid numbers", 400);
  }

  if (!isWithinEgypt(lat, lng)) {
    throw new AppError(
      `Coordinates (${lat}, ${lng}) fall outside Egypt bounds [${EGYPT_BOUNDS.latMin}-${EGYPT_BOUNDS.latMax} N, ${EGYPT_BOUNDS.lngMin}-${EGYPT_BOUNDS.lngMax} E]`,
      400
    );
  }

  return { lat, lng };
}

/**
 * Get mapLabelDisplay: returns custom mapLabel if provided, otherwise first 2 words of name.
 */
function getMapLabelDisplay(name, mapLabel) {
  if (typeof mapLabel === "string" && mapLabel.trim().length > 0) {
    return mapLabel.trim();
  }
  if (typeof name === "string" && name.trim().length > 0) {
    return name.trim().split(/\s+/).slice(0, 2).join(" ");
  }
  return "";
}

/**
 * Build Google Maps URL for given lat/lng.
 */
function buildGoogleMapsUrl(lat, lng) {
  if (lat == null || lng == null || Number.isNaN(Number(lat)) || Number.isNaN(Number(lng))) {
    return null;
  }
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

/**
 * Validate and normalize service rules (pricing, options).
 */
function normalizeServiceRules(service) {
  if (!service || typeof service !== "object") return service;

  const options = Array.isArray(service.options) ? service.options : [];
  const activeOptions = options.filter((opt) => opt && opt.isActive !== false);

  const defaultOptions = activeOptions.filter((opt) => opt.isDefault === true);
  if (defaultOptions.length > 1) {
    throw new AppError(
      `Service "${service.name || "unnamed"}" cannot have more than one default option`,
      400
    );
  }

  // Price semantics: If active options exist, service base price is 0
  let price = Number(service.price) || 0;
  if (activeOptions.length > 0) {
    price = 0;
  }

  return {
    ...service,
    price,
    options,
  };
}

/**
 * Merge options array by _id:
 * - Existing options matching _id updated
 * - New options without _id appended
 * - Existing options missing from incoming set to isActive: false
 * - Unrecognized _id throws 400
 */
function mergeOptions(existingOptions = [], incomingOptions = []) {
  if (!Array.isArray(incomingOptions)) return existingOptions;

  const existingMap = new Map();
  for (const opt of existingOptions) {
    const idStr = String(opt._id || opt.id);
    existingMap.set(idStr, opt);
  }

  const incomingIds = new Set();
  const merged = [];

  for (const inc of incomingOptions) {
    const incId = inc._id || inc.id;
    if (incId) {
      const idStr = String(incId);
      if (!existingMap.has(idStr)) {
        throw new AppError(`Invalid option _id: ${idStr}`, 400);
      }
      incomingIds.add(idStr);
      const existing = existingMap.get(idStr);
      const updated = {
        ...(existing.toObject ? existing.toObject() : existing),
        ...inc,
        _id: existing._id,
        isActive: inc.isActive !== undefined ? inc.isActive : true,
      };
      merged.push(updated);
    } else {
      // New option
      merged.push({
        ...inc,
        isActive: inc.isActive !== undefined ? inc.isActive : true,
      });
    }
  }

  // Deactivate missing existing options
  for (const [idStr, existing] of existingMap.entries()) {
    if (!incomingIds.has(idStr)) {
      const raw = existing.toObject ? existing.toObject() : existing;
      merged.push({
        ...raw,
        isActive: false,
      });
    }
  }

  return merged;
}

/**
 * Merge services array by _id:
 * - Existing services matching _id updated (options merged)
 * - New services without _id appended
 * - Existing services missing from incoming set to isActive: false
 * - Unrecognized _id throws 400
 */
function mergeServices(existingServices = [], incomingServices = []) {
  if (!Array.isArray(incomingServices)) return existingServices;

  const existingMap = new Map();
  for (const srv of existingServices) {
    const idStr = String(srv._id || srv.id);
    existingMap.set(idStr, srv);
  }

  const incomingIds = new Set();
  const merged = [];

  for (const inc of incomingServices) {
    const incId = inc._id || inc.id;
    if (incId) {
      const idStr = String(incId);
      if (!existingMap.has(idStr)) {
        throw new AppError(`Invalid service _id: ${idStr}`, 400);
      }
      incomingIds.add(idStr);
      const existing = existingMap.get(idStr);
      const existingOpts = existing.options || [];
      const mergedOpts = inc.options !== undefined
        ? mergeOptions(existingOpts, inc.options)
        : existingOpts;

      const raw = existing.toObject ? existing.toObject() : existing;
      const updated = {
        ...raw,
        ...inc,
        _id: existing._id,
        options: mergedOpts,
        isActive: inc.isActive !== undefined ? inc.isActive : true,
      };
      merged.push(normalizeServiceRules(updated));
    } else {
      // New service
      const rawOpts = inc.options || [];
      const mergedOpts = rawOpts.map((opt) => ({
        ...opt,
        isActive: opt.isActive !== undefined ? opt.isActive : true,
      }));
      const newSrv = {
        ...inc,
        options: mergedOpts,
        isActive: inc.isActive !== undefined ? inc.isActive : true,
      };
      merged.push(normalizeServiceRules(newSrv));
    }
  }

  // Deactivate missing existing services
  for (const [idStr, existing] of existingMap.entries()) {
    if (!incomingIds.has(idStr)) {
      const raw = existing.toObject ? existing.toObject() : existing;
      merged.push({
        ...raw,
        isActive: false,
      });
    }
  }

  return merged;
}

/**
 * Merge stops array by _id:
 * - Existing stops matching _id updated (services merged)
 * - New stops without _id appended
 * - Existing stops missing from incoming set to isActive: false
 * - Unrecognized _id throws 400
 */
function mergeStops(existingStops = [], incomingStops = []) {
  if (!Array.isArray(incomingStops)) return existingStops;

  const existingMap = new Map();
  for (const stop of existingStops) {
    const idStr = String(stop._id || stop.id);
    existingMap.set(idStr, stop);
  }

  const incomingIds = new Set();
  const merged = [];

  for (const inc of incomingStops) {
    const incId = inc._id || inc.id;
    if (incId) {
      const idStr = String(incId);
      if (!existingMap.has(idStr)) {
        throw new AppError(`Invalid stop _id: ${idStr}`, 400);
      }
      incomingIds.add(idStr);
      const existing = existingMap.get(idStr);
      const existingSrvs = existing.services || [];
      const mergedSrvs = inc.services !== undefined
        ? mergeServices(existingSrvs, inc.services)
        : existingSrvs;

      const raw = existing.toObject ? existing.toObject() : existing;
      const updated = {
        ...raw,
        ...inc,
        _id: existing._id,
        services: mergedSrvs,
        isActive: inc.isActive !== undefined ? inc.isActive : true,
      };

      if (inc.coordinates !== undefined) {
        updated.coordinates = normalizeCoordinates(inc.coordinates);
      }

      merged.push(updated);
    } else {
      // New stop
      const rawSrvs = inc.services || [];
      const mergedSrvs = mergeServices([], rawSrvs);
      const newStop = {
        ...inc,
        services: mergedSrvs,
        isActive: inc.isActive !== undefined ? inc.isActive : true,
      };
      if (inc.coordinates !== undefined) {
        newStop.coordinates = normalizeCoordinates(inc.coordinates);
      }
      merged.push(newStop);
    }
  }

  // Deactivate missing existing stops
  for (const [idStr, existing] of existingMap.entries()) {
    if (!incomingIds.has(idStr)) {
      const raw = existing.toObject ? existing.toObject() : existing;
      merged.push({
        ...raw,
        isActive: false,
      });
    }
  }

  return merged;
}

/**
 * Transform an experience document or lean object for public consumption:
 * - Filters out inactive stops, services, options
 * - Sorts stops and services by order ascending
 * - Attaches mapLabelDisplay and googleMapsUrl
 */
function toPublicExperience(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === "function" ? doc.toObject({ virtuals: true }) : JSON.parse(JSON.stringify(doc));

  obj.mapLabelDisplay = getMapLabelDisplay(obj.name, obj.mapLabel);

  if (Array.isArray(obj.stops)) {
    obj.stops = obj.stops
      .filter((stop) => stop && stop.isActive !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((stop) => {
        const cleanStop = { ...stop };
        if (cleanStop.coordinates && cleanStop.coordinates.lat != null && cleanStop.coordinates.lng != null) {
          cleanStop.googleMapsUrl = buildGoogleMapsUrl(cleanStop.coordinates.lat, cleanStop.coordinates.lng);
        } else {
          cleanStop.googleMapsUrl = null;
        }

        if (Array.isArray(cleanStop.services)) {
          cleanStop.services = cleanStop.services
            .filter((srv) => srv && srv.isActive !== false)
            .sort((a, b) => (a.order || 0) - (b.order || 0))
            .map((srv) => {
              const cleanSrv = { ...srv };
              if (Array.isArray(cleanSrv.options)) {
                cleanSrv.options = cleanSrv.options.filter((opt) => opt && opt.isActive !== false);
              }
              return cleanSrv;
            });
        }
        return cleanStop;
      });
  }

  return obj;
}

module.exports = {
  EGYPT_BOUNDS,
  isWithinEgypt,
  parseJsonField,
  normalizeCoordinates,
  getMapLabelDisplay,
  buildGoogleMapsUrl,
  normalizeServiceRules,
  mergeOptions,
  mergeServices,
  mergeStops,
  toPublicExperience,
};
