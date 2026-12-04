const HotelCache = require("../models/hotel-cache.model");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const { resolvePlaceImages, runWithConcurrency } = require("../services/image.service");

const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const STYLE_QUERY_MAP = {
  hotels: {
    all: "best top rated hotels",
    luxury: "best luxury 5 star hotels",
    boutique: "best boutique heritage hotels",
    eco: "best eco lodge desert camp resort",
    nile: "best Nile view hotels and dahabiya",
  },
  restaurants: {
    all: "best top rated restaurants and cafes",
    fine: "best fine dining restaurants",
    traditional: "best authentic traditional Egyptian restaurants",
    nile: "best Nile view restaurants and rooftop dining",
    cafes: "best historic cafes and coffee houses",
  },
  attractions: {
    all: "best tourist attractions landmarks and historical places",
    historical: "best ancient temples pyramids and historical monuments",
    museums: "best museums and cultural heritage centers",
    nature: "best nature reserves oases lakes and parks",
    hidden: "best traditional souks bazaars and local markets",
  },
};

const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.location",
  "places.rating",
  "places.userRatingCount",
  "places.googleMapsUri",
  "places.websiteUri",
  "places.editorialSummary",
  "places.priceLevel",
  "places.photos",
].join(",");

function inferGovernorateFromAddress(address = "", fallback = "Egypt") {
  if (fallback && fallback !== "All") return fallback;
  const known = [
    "Cairo",
    "Giza",
    "Luxor",
    "Aswan",
    "Alexandria",
    "Red Sea",
    "Hurghada",
    "Sharm El-Sheikh",
    "Dahab",
    "South Sinai",
    "Siwa",
    "Matrouh",
    "Faiyum",
  ];
  const lower = address.toLowerCase();
  const match = known.find((g) => lower.includes(g.toLowerCase()));
  return match || "Egypt";
}

const GOVERNORATE_GEO = {
  Cairo: { lat: 30.0444, lng: 31.2357, radius: 35000, maxKm: 60, queryName: "Cairo", aliases: ["cairo", "القاهرة", "zamalek", "maadi", "heliopolis", "nasr city", "new cairo", "garden city"] },
  Giza: { lat: 30.0131, lng: 31.2089, radius: 40000, maxKm: 70, queryName: "Giza", aliases: ["giza", "الجيزة", "6th of october", "sheikh zayed", "dokki", "mohandessin", "haram", "pyramids"] },
  Luxor: { lat: 25.6872, lng: 32.6396, radius: 45000, maxKm: 80, queryName: "Luxor", aliases: ["luxor", "الأقصر", "karnak"] },
  Aswan: { lat: 24.0889, lng: 32.8998, radius: 50000, maxKm: 280, queryName: "Aswan", aliases: ["aswan", "أسوان", "abu simbel", "elephantine"] },
  Alexandria: { lat: 31.2001, lng: 29.9187, radius: 40000, maxKm: 80, queryName: "Alexandria", aliases: ["alexandria", "الإسكندرية", "montaza", "stanley", "borg el arab"] },
  "Red Sea": { lat: 27.2579, lng: 33.8116, radius: 50000, maxKm: 320, queryName: "Hurghada, Red Sea", aliases: ["red sea", "البحر الأحمر", "hurghada", "الغردقة", "el gouna", "marsa alam", "safaga", "makadi", "sahl hasheesh", "soma bay"] },
  "South Sinai": { lat: 28.2, lng: 34.1, radius: 50000, maxKm: 220, queryName: "Sharm El-Sheikh, South Sinai", aliases: ["south sinai", "جنوب سيناء", "sharm", "شرم الشيخ", "dahab", "دهب", "nuweiba", "taba", "saint catherine"] },
  Siwa: { lat: 29.2032, lng: 25.5195, radius: 50000, maxKm: 100, queryName: "Siwa Oasis", aliases: ["siwa", "سيوة", "matrouh", "مطروح"] },
  Faiyum: { lat: 29.3084, lng: 30.8428, radius: 50000, maxKm: 85, queryName: "Fayoum", aliases: ["faiyum", "fayoum", "fayum", "الفيوم", "tunis", "qarun"] },
};

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function matchesGovernorate(place, governorate) {
  if (!governorate || governorate === "All") return true;
  const geo = GOVERNORATE_GEO[governorate];
  if (!geo) return true;
  const addr = String(place.formattedAddress || "").toLowerCase();
  if (geo.aliases.some((a) => addr.includes(a))) return true;
  const lat = place.location?.latitude;
  const lng = place.location?.longitude;
  if (typeof lat === "number" && typeof lng === "number") {
    return haversineKm(geo.lat, geo.lng, lat, lng) <= geo.maxKm;
  }
  return false;
}

function buildTextQuery(type, governorate, style, search) {
  const cleanSearch = String(search || "").trim();
  const geoName = GOVERNORATE_GEO[governorate]?.queryName || governorate;
  if (cleanSearch) {
    const loc = governorate && governorate !== "All" ? ` in ${geoName}, Egypt` : " in Egypt";
    const noun = type === "restaurants" ? "restaurants" : type === "attractions" ? "places" : "hotels";
    return `${cleanSearch} ${noun}${loc}`;
  }
  const styles = STYLE_QUERY_MAP[type] || STYLE_QUERY_MAP.hotels;
  const stylePhrase = styles[style] || styles.all;
  if (governorate && governorate !== "All") {
    return `${stylePhrase} in ${geoName}, Egypt`;
  }
  return `${stylePhrase} in Egypt`;
}

async function resolveWikipediaLandmarkPhoto(name, governorate, usedUrls) {
  const cleanName = String(name || "").replace(/[,–()-].*$/, "").trim();
  const queries = [
    `${cleanName} ${governorate !== "Egypt" ? governorate : ""} Egypt`.trim(),
    `${cleanName} Egypt`,
  ];
  for (const q of queries) {
    try {
      const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        q
      )}&gsrlimit=2&prop=pageimages&pithumbsize=900&format=json`;
      const r = await fetch(url, {
        headers: { "User-Agent": "EchoEgypt/1.0 (https://echoegypt.com)" },
        signal: AbortSignal.timeout(3500),
      });
      if (!r.ok) continue;
      const d = await r.json();
      const pages = d?.query?.pages ? Object.values(d.query.pages) : [];
      for (const page of pages) {
        const src = page?.thumbnail?.source || "";
        if (!src || !src.startsWith("http")) continue;
        if (src.toLowerCase().includes(".svg") || usedUrls.has(src)) continue;
        usedUrls.add(src);
        return src;
      }
    } catch {
      // Ignore transient lookup errors
    }
  }
  return "";
}

exports.getHotels = catchAsync(async (req, res, next) => {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    return next(new AppError("Google Places API key is not configured on the server.", 500));
  }

  const rawType = String(req.query.type || "hotels").trim().toLowerCase();
  const type = ["hotels", "restaurants", "attractions"].includes(rawType) ? rawType : "hotels";
  const governorate = String(req.query.governorate || "All").trim();
  const style = String(req.query.style || "all").trim().toLowerCase();
  const search = String(req.query.search || "").trim();
  const forceRefresh = req.query.refresh === "true";

  const cacheKey = `v6|${type}|${governorate.toLowerCase()}|${style}|${search.toLowerCase()}`;

  if (!forceRefresh) {
    const cached = await HotelCache.findOne({ cacheKey }).lean();
    if (cached && Date.now() - new Date(cached.fetchedAt).getTime() < CACHE_TTL_MS) {
      return res.status(200).json({
        status: "success",
        source: "cache",
        results: cached.hotels.length,
        data: { hotels: cached.hotels },
      });
    }
  }

  const textQuery = buildTextQuery(type, governorate, style, search);
  const geo = GOVERNORATE_GEO[governorate];
  const requestBody = {
    textQuery,
    languageCode: "en",
    maxResultCount: 20,
    ...(geo
      ? {
          locationBias: {
            circle: {
              center: { latitude: geo.lat, longitude: geo.lng },
              radius: geo.radius,
            },
          },
        }
      : {}),
  };

  const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": FIELD_MASK,
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errBody = await response.text();
    return next(new AppError(`Google Places API error (${response.status}): ${errBody}`, 502));
  }

  const payload = await response.json();
  const rawPlaces = Array.isArray(payload.places) ? payload.places : [];
  const filteredPlaces =
    governorate && governorate !== "All"
      ? rawPlaces.filter((p) => matchesGovernorate(p, governorate))
      : rawPlaces;

  const baseHotels = filteredPlaces
    .map((p) => ({
      placeId: p.id,
      name: p.displayName?.text || "Egyptian Sanctuary Hotel",
      address: p.formattedAddress || "",
      governorate: inferGovernorateFromAddress(p.formattedAddress, governorate),
      rating: typeof p.rating === "number" ? p.rating : 0,
      userRatingCount: typeof p.userRatingCount === "number" ? p.userRatingCount : 0,
      summary: p.editorialSummary?.text || "",
      priceLevel: p.priceLevel || "",
      websiteUri: p.websiteUri || "",
      googleMapsUri: p.googleMapsUri || "",
      photoName: "",
      imageUrl: "",
      photos: Array.isArray(p.photos) ? p.photos : [],
      location: {
        lat: p.location?.latitude ?? null,
        lng: p.location?.longitude ?? null,
      },
    }))
    .sort((a, b) => b.rating - a.rating || b.userRatingCount - a.userRatingCount);

  const usedUrls = new Set();
  const hotels = await runWithConcurrency(baseHotels, 4, async (h) => {
    const { photos, ...cleanPlace } = h;
    const imgMeta = await resolvePlaceImages(
      { ...cleanPlace, photos, category: type, style },
      {
        forceRefresh,
        usedUrls,
        wikipediaResolver: type === "attractions" ? resolveWikipediaLandmarkPhoto : undefined,
      }
    );

    return {
      ...cleanPlace,
      photoName: imgMeta.photoName || "",
      imageUrl: imgMeta.imageUrl || "",
      provider: imgMeta.provider || "placeholder",
      imageType: imgMeta.imageType || "placeholder",
      verified: Boolean(imgMeta.verified),
      photographer: imgMeta.photographer || "",
      attributionUrl: imgMeta.attributionUrl || "",
      sourceUrl: imgMeta.sourceUrl || "",
      lastCheckedAt: imgMeta.lastCheckedAt || new Date(),
    };
  });

  await HotelCache.findOneAndUpdate(
    { cacheKey },
    { cacheKey, type, governorate, style, hotels, fetchedAt: new Date() },
    { upsert: true, returnDocument: "after" }
  );

  res.status(200).json({
    status: "success",
    source: "google_places",
    results: hotels.length,
    data: { hotels },
  });
});

exports.getHotelPhoto = catchAsync(async (req, res, next) => {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const photoName = String(req.query.name || "").trim();

  if (!apiKey) {
    return next(new AppError("Google Places API key is not configured.", 500));
  }
  if (!photoName || !/^places\/[^/]+\/photos\/[^/]+$/.test(photoName)) {
    return next(new AppError("Invalid Google Places photo resource name.", 400));
  }

  const mediaUrl = `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=900&key=${encodeURIComponent(apiKey)}`;
  const upstream = await fetch(mediaUrl, {
    signal: AbortSignal.timeout(8000),
  });

  if (!upstream.ok) {
    return next(new AppError("Unable to load hotel photo.", upstream.status));
  }

  const contentType = upstream.headers.get("content-type") || "image/jpeg";
  const buffer = Buffer.from(await upstream.arrayBuffer());

  res.setHeader("Content-Type", contentType);
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.status(200).send(buffer);
});
