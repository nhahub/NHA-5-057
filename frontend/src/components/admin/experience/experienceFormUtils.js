export const MAX_STOPS = 20;
export const MAX_STOP_IMAGES = 10;
export const MAX_SERVICES_PER_STOP = 15;
export const MAX_OPTIONS_PER_SERVICE = 10;

export const EGYPT_BOUNDS = Object.freeze({
  latMin: 22.0,
  latMax: 31.7,
  lngMin: 24.7,
  lngMax: 36.9,
});

export const EGYPT_CENTER = [26.85, 30.8];
export const MAP_PAN_BOUNDS = [
  [20.5, 23.5],
  [33.0, 38.5],
];

export function isWithinEgypt(lat, lng) {
  if (typeof lat !== 'number' || typeof lng !== 'number' || Number.isNaN(lat) || Number.isNaN(lng)) {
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
 * Checks if a string looks like a standard MongoDB 24-character hex ObjectId.
 */
export function isMongoId(value) {
  return typeof value === 'string' && /^[0-9a-fA-F]{24}$/.test(value);
}

let clientCounter = 0;
export function generateClientId(prefix = 'client') {
  clientCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${clientCounter}`;
}

export function createEmptyOption(isFirst = false) {
  return {
    clientId: generateClientId('opt'),
    name: '',
    price: 0,
    isDefault: isFirst,
    isActive: true,
  };
}

export function createEmptyService(order = 0) {
  return {
    clientId: generateClientId('srv'),
    name: '',
    category: 'General',
    description: '',
    image: null,
    isIncluded: true,
    pricingType: 'per_person',
    price: 0,
    currency: 'EGP',
    options: [],
    order,
    isActive: true,
    isExpanded: true,
  };
}

export function createEmptyStop(order = 0) {
  return {
    clientId: generateClientId('stop'),
    name: '',
    shortName: '',
    description: '',
    order,
    coordinates: null,
    images: [],
    services: [],
    allowCustomRequest: true,
    isActive: true,
    isExpanded: true,
  };
}

/**
 * Strips client-only keys (clientId, isExpanded, etc.) before sending to backend.
 * Keeps `_id` only if it is a real MongoDB ObjectId from the backend.
 */
export function cleanStopsForPayload(stops = []) {
  if (!Array.isArray(stops)) return [];

  return stops.map((stop, stopIndex) => {
    const cleanStop = {
      name: (stop.name || '').trim(),
      shortName: (stop.shortName || '').trim() || undefined,
      description: (stop.description || '').trim() || undefined,
      governorate: (stop.governorate || '').trim() || undefined,
      city: (stop.city || '').trim() || undefined,
      mapUrl: (stop.mapUrl || '').trim(),
      order: typeof stop.order === 'number' ? stop.order : stopIndex,
      allowCustomRequest: stop.allowCustomRequest !== false,
      isActive: stop.isActive !== false,
    };

    if (isMongoId(stop._id)) {
      cleanStop._id = stop._id;
    }

    if (
      stop.coordinates &&
      typeof stop.coordinates.lat === 'number' &&
      typeof stop.coordinates.lng === 'number' &&
      isWithinEgypt(stop.coordinates.lat, stop.coordinates.lng)
    ) {
      cleanStop.coordinates = {
        lat: Number(stop.coordinates.lat),
        lng: Number(stop.coordinates.lng),
      };
    } else {
      // Keep an explicit null so the API can clear a previously saved pin.
      cleanStop.coordinates = null;
    }

    if (Array.isArray(stop.images)) {
      cleanStop.images = stop.images
        .filter((img) => img && (img.url || img.secureUrl))
        .map((img) => ({
          url: (img.url || img.secureUrl || '').trim(),
          caption: (img.caption || '').trim() || undefined,
          publicId: (img.publicId || img.public_id || '').trim() || undefined,
        }));
    } else {
      cleanStop.images = [];
    }

    if (Array.isArray(stop.services)) {
      cleanStop.services = stop.services.map((srv, srvIndex) => {
        const cleanSrv = {
          name: (srv.name || '').trim(),
          category: (srv.category || 'General').trim() || 'General',
          description: (srv.description || '').trim() || undefined,
          isIncluded: srv.isIncluded !== false,
          pricingType: srv.pricingType === 'per_group' ? 'per_group' : 'per_person',
          currency: (srv.currency || 'EGP').trim() || 'EGP',
          order: typeof srv.order === 'number' ? srv.order : srvIndex,
          isActive: srv.isActive !== false,
        };

        if (isMongoId(srv._id)) {
          cleanSrv._id = srv._id;
        }

        if (srv.image && srv.image.url) {
          cleanSrv.image = {
            url: srv.image.url.trim(),
            publicId: srv.image.publicId ? srv.image.publicId.trim() : undefined,
          };
        }

        const rawOptions = Array.isArray(srv.options) ? srv.options : [];
        const cleanOptions = rawOptions.map((opt) => {
          const cleanOpt = {
            name: (opt.name || '').trim(),
            price: Math.max(0, Number(opt.price) || 0),
            isDefault: opt.isDefault === true,
            isActive: opt.isActive !== false,
          };
          if (isMongoId(opt._id)) {
            cleanOpt._id = opt._id;
          }
          return cleanOpt;
        });

        cleanSrv.options = cleanOptions;

        // Backend rule: if active options exist, service base price is stored as 0
        const activeOpts = cleanOptions.filter((o) => o.isActive !== false);
        if (activeOpts.length > 0) {
          cleanSrv.price = 0;
        } else {
          cleanSrv.price = Math.max(0, Number(srv.price) || 0);
        }

        return cleanSrv;
      });
    } else {
      cleanStop.services = [];
    }

    return cleanStop;
  });
}

/**
 * Validates stops hierarchy against backend business rules.
 */
export function validateExperienceStops(stops = []) {
  const errors = [];

  if (stops.length > MAX_STOPS) {
    errors.push(`An experience cannot have more than ${MAX_STOPS} stops (currently ${stops.length}).`);
  }

  stops.forEach((stop, sIdx) => {
    const stopNumber = sIdx + 1;
    const stopName = (stop.name || '').trim();

    if (!stopName) {
      errors.push(`Stop #${stopNumber}: Name is required.`);
    } else if (stopName.length < 2 || stopName.length > 100) {
      errors.push(`Stop #${stopNumber} ("${stopName}"): Name must be between 2 and 100 characters.`);
    }

    if (stop.shortName && stop.shortName.trim().length > 25) {
      errors.push(`Stop #${stopNumber}: Short name cannot exceed 25 characters.`);
    }

    if (stop.description && stop.description.trim().length > 2000) {
      errors.push(`Stop #${stopNumber}: Description cannot exceed 2000 characters.`);
    }

    if (stop.coordinates && (stop.coordinates.lat != null || stop.coordinates.lng != null)) {
      if (!isWithinEgypt(stop.coordinates.lat, stop.coordinates.lng)) {
        errors.push(`Stop #${stopNumber}: Coordinates must fall within Egypt bounds.`);
      }
    }

    if (Array.isArray(stop.images) && stop.images.length > MAX_STOP_IMAGES) {
      errors.push(`Stop #${stopNumber}: Maximum of ${MAX_STOP_IMAGES} images allowed.`);
    }

    const services = Array.isArray(stop.services) ? stop.services : [];
    if (services.length > MAX_SERVICES_PER_STOP) {
      errors.push(`Stop #${stopNumber}: Maximum of ${MAX_SERVICES_PER_STOP} services allowed.`);
    }

    services.forEach((srv, srvIdx) => {
      const srvNumber = srvIdx + 1;
      const srvName = (srv.name || '').trim();

      if (!srvName) {
        errors.push(`Stop #${stopNumber}, Service #${srvNumber}: Name is required.`);
      } else if (srvName.length < 2 || srvName.length > 100) {
        errors.push(`Stop #${stopNumber}, Service #${srvNumber}: Name must be between 2 and 100 characters.`);
      }

      if (srv.category && srv.category.trim().length > 50) {
        errors.push(`Stop #${stopNumber}, Service #${srvNumber}: Category cannot exceed 50 characters.`);
      }

      const options = Array.isArray(srv.options) ? srv.options : [];
      if (options.length > MAX_OPTIONS_PER_SERVICE) {
        errors.push(`Stop #${stopNumber}, Service #${srvNumber}: Maximum of ${MAX_OPTIONS_PER_SERVICE} options allowed.`);
      }

      const activeDefaults = options.filter((o) => o && o.isActive !== false && o.isDefault === true);
      if (activeDefaults.length > 1) {
        errors.push(`Stop #${stopNumber}, Service "${srvName || `#${srvNumber}`}": Only one default option is allowed.`);
      }

      options.forEach((opt, optIdx) => {
        const optNumber = optIdx + 1;
        const optName = (opt.name || '').trim();
        if (!optName) {
          errors.push(`Stop #${stopNumber}, Service "${srvName || `#${srvNumber}`}", Option #${optNumber}: Name is required.`);
        } else if (optName.length > 80) {
          errors.push(`Stop #${stopNumber}, Service "${srvName || `#${srvNumber}`}", Option #${optNumber}: Name cannot exceed 80 characters.`);
        }
        if (Number(opt.price) < 0) {
          errors.push(`Stop #${stopNumber}, Service "${srvName || `#${srvNumber}`}", Option "${optName}": Price cannot be negative.`);
        }
      });
    });
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
}
