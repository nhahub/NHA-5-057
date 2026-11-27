const Experience = require("../models/experience.model.js");
const User = require("../models/user.model.js");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const { logAudit } = require("../utils/audit");
const {
  uploadImagesToCloudinary,
  deleteUploadedImages,
} = require("../services/cloudinary.service");
const {
  getLocalityFeature,
  isPointInGovernorate,
  isPointInLocality,
} = require("../utils/egypt-governorates");
const {
  parseJsonField,
  normalizeCoordinates,
  mergeStops,
  toPublicExperience,
} = require("../utils/experience-stops");

const parseStrArr = (v) => {
  if (Array.isArray(v) || typeof v !== "string") return v;
  try {
    const p = JSON.parse(v);
    return Array.isArray(p) ? p : [v];
  } catch {
    return v
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
};
const parsePlaces = (v) => {
  if (v === undefined || v === null || v === "") return [];
  const arr =
    typeof v === "string"
      ? (() => {
          try {
            return JSON.parse(v);
          } catch {
            throw new AppError("Places must be a valid JSON array", 400);
          }
        })()
      : v;
  if (!Array.isArray(arr)) throw new AppError("Places must be an array", 400);
  return arr.map((p, i) => {
    if (
      !p ||
      typeof p !== "object" ||
      Array.isArray(p) ||
      typeof p.name !== "string" ||
      !p.name.trim()
    )
      throw new AppError(`Place at position ${i + 1} must have a name`, 400);
    return {
      name: p.name.trim(),
      photo: typeof p.photo === "string" ? p.photo.trim() : "",
      details: typeof p.details === "string" ? p.details.trim() : "",
      address: typeof p.address === "string" ? p.address.trim() : "",
      mapUrl: typeof p.mapUrl === "string" ? p.mapUrl.trim() : "",
    };
  });
};
const validUrls = (arr) =>
  arr.every((u) => {
    try {
      return ["http:", "https:"].includes(new URL(u).protocol);
    } catch {
      return false;
    }
  });
const esc = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const validateGeo = (coords, gov, city) => {
  if (!coords) return null;
  if (
    city &&
    getLocalityFeature(gov, city) &&
    !isPointInLocality(gov, city, coords.lat, coords.lng)
  )
    return `Experience coordinates must be inside ${city}`;
  if (gov && !isPointInGovernorate(gov, coords.lat, coords.lng))
    return `Experience coordinates must be inside ${gov}`;
  return null;
};
const validateStops = (stops, expGov, expCity) => {
  if (!Array.isArray(stops)) return null;
  for (let i = 0; i < stops.length; i += 1) {
    const s = stops[i];
    if (!s?.coordinates) continue;
    const gov = s.governorate || expGov,
      city = s.governorate ? s.city || "" : expCity;
    if (!gov) return `Stop #${i + 1}: Choose a governorate before setting coordinates`;
    const hasLoc = city && getLocalityFeature(gov, city);
    const ok = hasLoc
      ? isPointInLocality(gov, city, s.coordinates.lat, s.coordinates.lng)
      : isPointInGovernorate(gov, s.coordinates.lat, s.coordinates.lng);
    if (!ok) return `Stop #${i + 1}: Coordinates must be inside ${hasLoc ? city : gov}`;
  }
  return null;
};

exports.createExperience = catchAsync(async (req, res, next) => {
  let {
    name,
    description,
    images,
    price,
    duration,
    durationDays,
    durationUnit,
    location,
    governorate,
    city,
    moods,
    category,
    rating,
    mapLabel,
    coordinates,
    mapUrl,
    stops,
    places,
  } = req.body;
  images = parseStrArr(images);
  moods = parseStrArr(moods);
  const files = req.files || [];
  const dayBased = durationDays !== undefined && durationDays !== "";
  const reqDur = dayBased ? Number(durationDays) : Number(duration);
  const gov = typeof governorate === "string" ? governorate.trim() : "",
    cty = typeof city === "string" ? city.trim() : "";
  const resolvedLoc = gov
    ? cty && cty.toLocaleLowerCase() !== gov.toLocaleLowerCase()
      ? `${cty}, ${gov}`
      : gov
    : location;

  if (
    !name ||
    !description ||
    (!files.length && !images?.length) ||
    price === undefined ||
    !Number.isFinite(reqDur) ||
    reqDur < 1 ||
    (dayBased && !Number.isInteger(reqDur)) ||
    !resolvedLoc ||
    !moods?.length ||
    !category
  ) {
    return next(
      new AppError(
        "Please provide all required fields (name, description, images, price, trip duration in days, governorate/location, moods, category)",
        400,
      ),
    );
  }
  if (!files.length && !validUrls(images))
    return next(new AppError("Images must be valid HTTP or HTTPS URLs", 400));
  const coords = normalizeCoordinates(
    typeof coordinates === "string" ? parseJsonField(coordinates, "coordinates") : coordinates,
  );
  const geoErr = validateGeo(coords, gov, cty);
  if (geoErr) return next(new AppError(geoErr, 400));

  if (typeof stops === "string") stops = parseJsonField(stops, "stops");
  if (stops !== undefined && stops !== null) {
    if (!Array.isArray(stops)) return next(new AppError("Stops must be an array", 400));
    stops = mergeStops([], stops);
  }
  const stopErr = validateStops(stops, gov, cty);
  if (stopErr) return next(new AppError(stopErr, 400));

  places = parsePlaces(places);
  const uploaded = files.length
    ? await uploadImagesToCloudinary(files, "echo-egypt/experiences")
    : [];
  let experience;
  try {
    experience = await Experience.create({
      name,
      description,
      images: uploaded.length ? uploaded.map((i) => i.url) : images,
      imageAssets: uploaded.map(({ url, publicId }) => ({ url, publicId })),
      price: Number(price),
      duration: reqDur,
      ...(dayBased
        ? { durationDays: reqDur, durationUnit: "days" }
        : { durationUnit: durationUnit === "days" ? "days" : "hours" }),
      location: resolvedLoc,
      ...(gov && { governorate: gov, city: cty }),
      moods,
      category,
      ...(rating !== undefined && { rating: Number(rating) }),
      ...(typeof mapLabel === "string" && { mapLabel: mapLabel.trim() }),
      ...(coords !== undefined && { coordinates: coords }),
      ...(typeof mapUrl === "string" && { mapUrl: mapUrl.trim() }),
      ...(stops !== undefined && { stops }),
      places,
    });
  } catch (err) {
    await deleteUploadedImages(uploaded);
    throw err;
  }
  logAudit(req, {
    action: "experience.create",
    resourceType: "experience",
    resourceId: experience._id,
    resourceLabel: experience.name,
    summary: `Created experience "${experience.name}"`,
  });
  res.status(201).json({ status: "success", data: { experience } });
});

exports.getAll = catchAsync(async (req, res) => {
  const {
    category,
    location,
    city,
    mood,
    moods,
    budget,
    minPrice,
    maxPrice,
    duration,
    minDuration,
    maxDuration,
    durationDays,
    minDurationDays,
    maxDurationDays,
    governorate,
    search,
    sort,
    page = 1,
    limit = 10,
  } = req.query;
  const filter = { isActive: true };
  if (governorate) filter.governorate = { $regex: governorate, $options: "i" };
  else if (city)
    filter.$and = [
      {
        $or: [
          { city: { $regex: city, $options: "i" } },
          { location: { $regex: city, $options: "i" } },
        ],
      },
    ];
  else if (location) filter.location = { $regex: location, $options: "i" };
  if (category) filter.category = category;
  if (mood || moods) filter.moods = { $in: (mood || moods).split(",").map((m) => m.trim()) };
  if (budget !== undefined && budget !== "") filter.price = { $lte: Number(budget) };
  else if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (durationDays !== undefined && durationDays !== "") filter.durationDays = Number(durationDays);
  else if (minDurationDays || maxDurationDays) {
    filter.durationDays = {};
    if (minDurationDays) filter.durationDays.$gte = Number(minDurationDays);
    if (maxDurationDays) filter.durationDays.$lte = Number(maxDurationDays);
  } else if (duration !== undefined && duration !== "") filter.duration = Number(duration);
  else if (minDuration || maxDuration) {
    filter.duration = {};
    if (minDuration) filter.duration.$gte = Number(minDuration);
    if (maxDuration) filter.duration.$lte = Number(maxDuration);
  }
  if (search)
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { location: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } },
    ];

  const p = Math.max(1, parseInt(page, 10)),
    l = Math.max(1, parseInt(limit, 10));
  const [experiences, total] = await Promise.all([
    Experience.find(filter)
      .select("-stops")
      .sort(sort ? sort.split(",").join(" ") : "-createdAt")
      .skip((p - 1) * l)
      .limit(l),
    Experience.countDocuments(filter),
  ]);
  res
    .status(200)
    .json({
      status: "success",
      results: experiences.length,
      total,
      page: p,
      totalPages: Math.ceil(total / l),
      data: { experiences },
    });
});

exports.getAdminAll = catchAsync(async (req, res) => {
  const { category, location, city, mood, moods, search, sort, isActive, missingCoordinates } =
    req.query;
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1),
    limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  const filter = {};
  if (location || city)
    filter.location = { $regex: esc(String(location || city).slice(0, 100)), $options: "i" };
  if (category) filter.category = category;
  if (mood || moods)
    filter.moods = {
      $in: String(mood || moods)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
  if (isActive === "true" || isActive === "false") filter.isActive = isActive === "true";
  if (search) {
    const t = esc(String(search).slice(0, 100));
    filter.$or = [
      { name: { $regex: t, $options: "i" } },
      { description: { $regex: t, $options: "i" } },
      { location: { $regex: t, $options: "i" } },
      { category: { $regex: t, $options: "i" } },
    ];
  }
  if (missingCoordinates === "true") {
    const mc = {
      $or: [{ coordinates: null }, { "coordinates.lat": null }, { "coordinates.lng": null }],
    };
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, mc];
      delete filter.$or;
    } else filter.$or = mc.$or;
  }
  const sortBy =
    typeof sort === "string" && /^[+-]?(createdAt|name|price|rating|updatedAt)$/.test(sort)
      ? sort
      : "-createdAt";
  const [raw, total] = await Promise.all([
    Experience.find(filter)
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(limit),
    Experience.countDocuments(filter),
  ]);
  const experiences = raw.map((e) => {
    const o = e.toObject ? e.toObject({ virtuals: true }) : e;
    const stopsCount = Array.isArray(o.stops)
      ? o.stops.filter((s) => s && s.isActive !== false).length
      : 0;
    const hasCoordinates = Boolean(o.coordinates?.lat != null && o.coordinates?.lng != null);
    delete o.stops;
    return { ...o, stopsCount, hasCoordinates };
  });
  res
    .status(200)
    .json({
      status: "success",
      results: experiences.length,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      data: { experiences },
    });
});

exports.getAdminById = catchAsync(async (req, res, next) => {
  const experience = await Experience.findById(req.params.id);
  if (!experience) return next(new AppError("Experience not found", 404));
  res.status(200).json({ status: "success", data: { experience } });
});

exports.getExperienceById = catchAsync(async (req, res, next) => {
  const experience = await Experience.findOne({ _id: req.params.id, isActive: true }).populate(
    "reviews.user",
    "name image",
  );
  if (!experience) return next(new AppError("Experience not found", 404));
  res.status(200).json({ status: "success", data: { experience: toPublicExperience(experience) } });
});

exports.addExperienceReview = catchAsync(async (req, res, next) => {
  const { rating, review, whatDid, placeName } = req.body;
  const num = Number(rating);
  if (!Number.isFinite(num) || num < 1 || num > 5)
    return next(new AppError("Please provide a rating between 1 and 5", 400));
  const experience = await Experience.findOne({ _id: req.params.id, isActive: true });
  if (!experience) return next(new AppError("Experience not found", 404));

  const cleanPlace = typeof placeName === "string" ? placeName.trim() : "";
  const idx = (experience.reviews || []).findIndex(
    (r) => String(r.user) === String(req.user.id) && String(r.placeName || "") === cleanPlace,
  );
  const entry = {
    user: req.user.id,
    placeName: cleanPlace,
    rating: num,
    review: typeof review === "string" ? review.trim() : "",
    whatDid: typeof whatDid === "string" ? whatDid.trim() : "",
    createdAt: new Date(),
  };
  if (idx >= 0) experience.reviews[idx].set(entry);
  else experience.reviews.push(entry);
  experience.reviewsCount = experience.reviews.length;
  experience.rating =
    experience.reviewsCount > 0
      ? Number(
          (
            experience.reviews.reduce((s, r) => s + Number(r.rating || 0), 0) /
            experience.reviewsCount
          ).toFixed(1),
        )
      : experience.rating;
  await experience.save();
  await experience.populate("reviews.user", "name image");
  res.status(200).json({ status: "success", data: { experience: toPublicExperience(experience) } });
});

exports.updateExperience = catchAsync(async (req, res, next) => {
  let {
    name,
    description,
    images,
    price,
    duration,
    durationDays,
    durationUnit,
    location,
    governorate,
    city,
    moods,
    category,
    rating,
    reviewsCount,
    mapLabel,
    coordinates,
    mapUrl,
    stops,
    expectedUpdatedAt,
    places,
  } = req.body;
  const cur = await Experience.findById(req.params.id);
  if (!cur) return next(new AppError("Experience not found", 404));
  if (
    expectedUpdatedAt &&
    (Number.isNaN(new Date(expectedUpdatedAt).getTime()) ||
      new Date(expectedUpdatedAt).getTime() !== new Date(cur.updatedAt).getTime())
  ) {
    const err = new AppError(
      "Experience was modified by another user. Please refresh and try again.",
      409,
    );
    err.code = "STALE_EXPERIENCE";
    return next(err);
  }

  let hasUpdate = false;
  const prevStopsCount = cur.stops?.length || 0;
  [
    ["name", name],
    ["description", description],
    ["category", category],
  ].forEach(([k, v]) => {
    if (v !== undefined) {
      cur[k] = v;
      hasUpdate = true;
    }
  });
  if (price !== undefined) {
    cur.price = Number(price);
    hasUpdate = true;
  }
  if (rating !== undefined) {
    cur.rating = Number(rating);
    hasUpdate = true;
  }
  if (reviewsCount !== undefined) {
    cur.reviewsCount = Number(reviewsCount);
    hasUpdate = true;
  }
  if (durationDays !== undefined) {
    const d = Number(durationDays);
    if (!Number.isInteger(d) || d < 1)
      return next(new AppError("Trip duration must be a whole number of days (at least 1)", 400));
    Object.assign(cur, { duration: d, durationDays: d, durationUnit: "days" });
    hasUpdate = true;
  } else if (duration !== undefined) {
    cur.duration = Number(duration);
    cur.durationUnit = durationUnit === "days" ? "days" : "hours";
    if (durationUnit === "days") cur.durationDays = Number(duration);
    hasUpdate = true;
  }
  if (governorate !== undefined) {
    cur.governorate = String(governorate).trim();
    cur.city = typeof city === "string" ? city.trim() : "";
    cur.location =
      cur.city && cur.city.toLocaleLowerCase() !== cur.governorate.toLocaleLowerCase()
        ? `${cur.city}, ${cur.governorate}`
        : cur.governorate;
    hasUpdate = true;
  } else if (city !== undefined) {
    cur.city = String(city).trim();
    cur.location = [cur.city, cur.governorate || location].filter(Boolean).join(", ");
    hasUpdate = true;
  } else if (location !== undefined) {
    cur.location = location;
    hasUpdate = true;
  }
  if (moods !== undefined) {
    cur.moods = parseStrArr(moods);
    hasUpdate = true;
  }
  if (places !== undefined) {
    cur.places = parsePlaces(places);
    cur.markModified("places");
    hasUpdate = true;
  }
  if (mapLabel !== undefined) {
    cur.mapLabel = typeof mapLabel === "string" ? mapLabel.trim() : mapLabel;
    hasUpdate = true;
  }
  if (mapUrl !== undefined) {
    cur.mapUrl = typeof mapUrl === "string" ? mapUrl.trim() : "";
    hasUpdate = true;
  }
  if (coordinates !== undefined) {
    if (typeof coordinates === "string") coordinates = parseJsonField(coordinates, "coordinates");
    cur.coordinates =
      coordinates === null || coordinates === "" ? undefined : normalizeCoordinates(coordinates);
    cur.markModified("coordinates");
    hasUpdate = true;
  }
  if (stops !== undefined) {
    if (typeof stops === "string") stops = parseJsonField(stops, "stops");
    if (stops === null) cur.stops = [];
    else if (Array.isArray(stops)) cur.stops = mergeStops(cur.stops || [], stops);
    else return next(new AppError("Stops must be an array", 400));
    cur.markModified("stops");
    hasUpdate = true;
  }

  let uploaded = [];
  if (req.files?.length) {
    uploaded = await uploadImagesToCloudinary(req.files, "echo-egypt/experiences");
    cur.images = uploaded.map((i) => i.url);
    cur.imageAssets = uploaded.map(({ url, publicId }) => ({ url, publicId }));
    hasUpdate = true;
  } else if (images !== undefined) {
    const p = parseStrArr(images);
    if (!validUrls(p)) return next(new AppError("Images must be valid HTTP or HTTPS URLs", 400));
    cur.images = p;
    cur.imageAssets = [];
    hasUpdate = true;
  }
  if (coordinates !== undefined || governorate !== undefined || city !== undefined) {
    const e = validateGeo(cur.coordinates, cur.governorate, cur.city);
    if (e) return next(new AppError(e, 400));
  }
  if (stops !== undefined || governorate !== undefined || city !== undefined) {
    const e = validateStops(cur.stops, cur.governorate, cur.city);
    if (e) return next(new AppError(e, 400));
  }
  if (!hasUpdate) return next(new AppError("No data provided for update", 400));

  try {
    await cur.save();
  } catch (err) {
    await deleteUploadedImages(uploaded);
    throw err;
  }
  logAudit(req, {
    action: "experience.update",
    resourceType: "experience",
    resourceId: cur._id,
    resourceLabel: cur.name,
    summary: `Updated experience "${cur.name}"${stops !== undefined ? ` (stops: ${prevStopsCount} -> ${cur.stops?.length || 0})` : ""}`,
  });
  res.status(200).json({ status: "success", data: { experience: cur } });
});

exports.deleteExperience = catchAsync(async (req, res, next) => {
  const experience = await Experience.findOneAndUpdate(
    { _id: req.params.id, isActive: true },
    { isActive: false },
    { returnDocument: "after" },
  );
  if (!experience) return next(new AppError("Experience not found or already deleted", 404));
  logAudit(req, {
    action: "experience.delete",
    resourceType: "experience",
    resourceId: experience._id,
    resourceLabel: experience.name,
    summary: `Deactivated experience "${experience.name}"`,
  });
  res.status(200).json({ status: "success", message: "Experience deleted successfully" });
});

exports.toggleExperienceStatus = catchAsync(async (req, res, next) => {
  const experience = await Experience.findById(req.params.id);
  if (!experience) return next(new AppError("Experience not found", 404));
  experience.isActive = !experience.isActive;
  await experience.save();
  logAudit(req, {
    action: "experience.toggle_status",
    resourceType: "experience",
    resourceId: experience._id,
    resourceLabel: experience.name,
    summary: `${experience.isActive ? "Activated" : "Deactivated"} experience "${experience.name}"`,
  });
  res
    .status(200)
    .json({
      status: "success",
      message: `Experience is now ${experience.isActive ? "Active" : "Inactive"}`,
      data: { experience },
    });
});

exports.toggleSaveExperience = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  if (!(await Experience.findOne({ _id: id, isActive: true })))
    return next(new AppError("Experience not found", 404));
  const user = await User.findById(req.user.id);
  if (!user) return next(new AppError("User not found", 404));
  if (!user.savedExperiences) user.savedExperiences = [];
  const idx = user.savedExperiences.findIndex((expId) => String(expId) === String(id));
  const saved = idx === -1;
  if (saved) user.savedExperiences.push(id);
  else user.savedExperiences.splice(idx, 1);
  await user.save({ validateBeforeSave: false });
  res
    .status(200)
    .json({
      status: "success",
      saved,
      message: saved
        ? "Experience saved to your sanctuary archive"
        : "Experience removed from saved",
      data: { savedExperiences: user.savedExperiences },
    });
});

exports.getSavedExperiences = catchAsync(async (req, res) => {
  const user = await User.findById(req.user.id).populate({
    path: "savedExperiences",
    match: { isActive: true },
  });
  res
    .status(200)
    .json({
      status: "success",
      results: user?.savedExperiences?.length || 0,
      data: { experiences: user?.savedExperiences || [] },
    });
});
