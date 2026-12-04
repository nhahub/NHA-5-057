const HotelCache = require("../models/hotel-cache.model");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const { resolvePlaceImages } = require("../services/image.service");

async function findPlaceHintFromCache(placeId) {
  const doc = await HotelCache.findOne(
    { "hotels.placeId": placeId },
    { type: 1, "hotels.$": 1 }
  ).lean();

  if (!doc || !Array.isArray(doc.hotels) || doc.hotels.length === 0) {
    return null;
  }

  const item = doc.hotels[0];
  return {
    placeId: item.placeId,
    name: item.name,
    governorate: item.governorate,
    websiteUri: item.websiteUri,
    category: doc.type || "hotels",
  };
}

function formatImageResponse(placeId, resolved) {
  const displayUrl =
    resolved.provider === "google_places" && resolved.photoName
      ? `/api/hotels/photo?name=${encodeURIComponent(resolved.photoName)}`
      : resolved.imageUrl || "";

  return {
    placeId,
    imageUrl: resolved.imageUrl || "",
    photoName: resolved.photoName || "",
    displayUrl,
    provider: resolved.provider,
    imageType: resolved.imageType,
    verified: Boolean(resolved.verified),
    photographer: resolved.photographer || "",
    attributionUrl: resolved.attributionUrl || "",
    sourceUrl: resolved.sourceUrl || "",
    lastCheckedAt: resolved.lastCheckedAt || new Date(),
  };
}

exports.getPlaceImages = catchAsync(async (req, res, next) => {
  const placeId = String(req.params.placeId || "").trim();
  if (!placeId || placeId.length > 200) {
    return next(new AppError("Valid placeId is required.", 400));
  }

  const cachedHint = await findPlaceHintFromCache(placeId);
  const place = {
    placeId,
    name: String(req.query.name || cachedHint?.name || "").trim(),
    governorate: String(req.query.governorate || cachedHint?.governorate || "Egypt").trim(),
    websiteUri: String(req.query.websiteUri || cachedHint?.websiteUri || "").trim(),
    category: String(req.query.category || cachedHint?.category || "hotels").trim().toLowerCase(),
  };

  const resolved = await resolvePlaceImages(place, {
    fetchDetailsIfMissing: true,
    forceRefresh: false,
  });

  res.status(200).json({
    status: "success",
    cached: Boolean(resolved.cached),
    data: {
      image: formatImageResponse(placeId, resolved),
    },
  });
});

exports.refreshPlaceImages = catchAsync(async (req, res, next) => {
  const placeId = String(req.params.placeId || "").trim();
  if (!placeId || placeId.length > 200) {
    return next(new AppError("Valid placeId is required.", 400));
  }

  const cachedHint = await findPlaceHintFromCache(placeId);
  const body = req.body || {};
  const place = {
    placeId,
    name: String(body.name || req.query.name || cachedHint?.name || "").trim(),
    governorate: String(body.governorate || req.query.governorate || cachedHint?.governorate || "Egypt").trim(),
    websiteUri: String(body.websiteUri || req.query.websiteUri || cachedHint?.websiteUri || "").trim(),
    category: String(body.category || req.query.category || cachedHint?.category || "hotels").trim().toLowerCase(),
  };

  const resolved = await resolvePlaceImages(place, {
    fetchDetailsIfMissing: true,
    forceRefresh: true,
  });

  res.status(200).json({
    status: "success",
    cached: false,
    data: {
      image: formatImageResponse(placeId, resolved),
    },
  });
});
