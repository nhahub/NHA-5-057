const Experience = require("../models/experience.model.js");
const User = require("../models/user.model.js");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const { logAudit } = require("../utils/audit");
const { uploadImagesToCloudinary, deleteUploadedImages } = require("../services/cloudinary.service");
const { getLocalityFeature, isPointInGovernorate, isPointInLocality } = require("../utils/egypt-governorates");
const {
    parseJsonField,
    normalizeCoordinates,
    mergeStops,
    toPublicExperience,
} = require("../utils/experience-stops");

const parseStringArray = (value) => {
    if (Array.isArray(value)) return value;
    if (typeof value !== "string") return value;
    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [value];
    } catch {
        return value.split(",").map((item) => item.trim()).filter(Boolean);
    }
};

const parsePlacesArray = (value) => {
    if (value === undefined || value === null || value === "") return [];
    let places = value;
    if (typeof places === "string") {
        try {
            places = JSON.parse(places);
        } catch {
            throw new AppError("Places must be a valid JSON array", 400);
        }
    }
    if (!Array.isArray(places)) {
        throw new AppError("Places must be an array", 400);
    }
    return places.map((place, index) => {
        if (!place || typeof place !== "object" || Array.isArray(place) || typeof place.name !== "string" || !place.name.trim()) {
            throw new AppError(`Place at position ${index + 1} must have a name`, 400);
        }
        return {
            name: place.name.trim(),
            photo: typeof place.photo === "string" ? place.photo.trim() : "",
            details: typeof place.details === "string" ? place.details.trim() : "",
            address: typeof place.address === "string" ? place.address.trim() : "",
            mapUrl: typeof place.mapUrl === "string" ? place.mapUrl.trim() : "",
        };
    });
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getPagination = (query) => {
    const requestedPage = Number.parseInt(query.page, 10);
    const requestedLimit = Number.parseInt(query.limit, 10);
    const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const limit = Math.min(100, Number.isFinite(requestedLimit) && requestedLimit > 0 ? requestedLimit : 10);
    return { page, limit, skip: (page - 1) * limit };
};

const hasValidImageUrls = (images) => images.every((image) => {
    try {
        return ["http:", "https:"].includes(new URL(image).protocol);
    } catch {
        return false;
    }
});

const validateStopLocations = (stops, experienceGovernorate, experienceCity) => {
    if (!Array.isArray(stops)) return null;
    for (let index = 0; index < stops.length; index += 1) {
        const stop = stops[index];
        if (!stop?.coordinates) continue;
        const governorate = stop.governorate || experienceGovernorate;
        const city = stop.governorate ? (stop.city || "") : experienceCity;
        if (!governorate) return `Stop #${index + 1}: Choose a governorate before setting coordinates`;
        const hasLocalityBoundary = city && getLocalityFeature(governorate, city);
        const isInside = hasLocalityBoundary
            ? isPointInLocality(governorate, city, stop.coordinates.lat, stop.coordinates.lng)
            : isPointInGovernorate(governorate, stop.coordinates.lat, stop.coordinates.lng);
        if (!isInside) return `Stop #${index + 1}: Coordinates must be inside ${hasLocalityBoundary ? city : governorate}`;
    }
    return null;
};

// Create Experience (Admin / Guide)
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

    images = parseStringArray(images);
    moods = parseStringArray(moods);
    const files = req.files || [];

    const dayBased = durationDays !== undefined && durationDays !== "";
    const requestedDuration = dayBased ? Number(durationDays) : Number(duration);
    const cleanGovernorate = typeof governorate === "string" ? governorate.trim() : "";
    const cleanCity = typeof city === "string" ? city.trim() : "";
    const resolvedLocation = cleanGovernorate
        ? (cleanCity && cleanCity.toLocaleLowerCase() !== cleanGovernorate.toLocaleLowerCase() ? `${cleanCity}, ${cleanGovernorate}` : cleanGovernorate)
        : location;

    if (!name || !description || (!files.length && !images?.length) || price === undefined || !Number.isFinite(requestedDuration) || requestedDuration < 1 || (dayBased && !Number.isInteger(requestedDuration)) || !resolvedLocation || !moods?.length || !category) {
        return next(new AppError("Please provide all required fields (name, description, images, price, trip duration in days, governorate/location, moods, category)", 400));
    }
    if (!files.length && !hasValidImageUrls(images)) {
        return next(new AppError("Images must be valid HTTP or HTTPS URLs", 400));
    }

    if (typeof coordinates === "string") {
        coordinates = parseJsonField(coordinates, "coordinates");
    }
    const normalizedCoords = normalizeCoordinates(coordinates);
    if (normalizedCoords && cleanCity && getLocalityFeature(cleanGovernorate, cleanCity) && !isPointInLocality(cleanGovernorate, cleanCity, normalizedCoords.lat, normalizedCoords.lng)) {
        return next(new AppError(`Experience coordinates must be inside ${cleanCity}`, 400));
    }
    if (normalizedCoords && cleanGovernorate && !isPointInGovernorate(cleanGovernorate, normalizedCoords.lat, normalizedCoords.lng)) {
        return next(new AppError(`Experience coordinates must be inside ${cleanGovernorate}`, 400));
    }

    if (typeof stops === "string") {
        stops = parseJsonField(stops, "stops");
    }
    if (stops !== undefined && stops !== null) {
        if (!Array.isArray(stops)) {
            return next(new AppError("Stops must be an array", 400));
        }
        stops = mergeStops([], stops);
    }
    const stopLocationError = validateStopLocations(stops, cleanGovernorate, cleanCity);
    if (stopLocationError) return next(new AppError(stopLocationError, 400));

    places = parsePlacesArray(places);

    if (mapLabel !== undefined && typeof mapLabel === "string") {
        mapLabel = mapLabel.trim();
    }

    const uploaded = files.length
        ? await uploadImagesToCloudinary(files, "echo-egypt/experiences")
        : [];
    const imageUrls = uploaded.length ? uploaded.map((image) => image.url) : images;

    let experience;
    try {
        experience = await Experience.create({
            name,
            description,
            images: imageUrls,
            imageAssets: uploaded.map(({ url, publicId }) => ({ url, publicId })),
            price: Number(price),
            duration: requestedDuration,
            ...(durationDays !== undefined && durationDays !== "" ? { durationDays: requestedDuration, durationUnit: "days" } : { durationUnit: durationUnit === "days" ? "days" : "hours" }),
            location: resolvedLocation,
        ...(cleanGovernorate && { governorate: cleanGovernorate, city: cleanCity }),
            moods,
            category,
            ...(rating !== undefined && { rating: Number(rating) }),
            ...(mapLabel !== undefined && { mapLabel }),
            ...(normalizedCoords !== undefined && { coordinates: normalizedCoords }),
            ...(typeof mapUrl === "string" && { mapUrl: mapUrl.trim() }),
            ...(stops !== undefined && { stops }),
            places,
        });
    } catch (error) {
        await deleteUploadedImages(uploaded);
        throw error;
    }

    logAudit(req, {
      action: "experience.create",
      resourceType: "experience",
      resourceId: experience._id,
      resourceLabel: experience.name,
      summary: `Created experience "${experience.name}"`,
    });

    res.status(201).json({
        status: "success",
        data: { experience }
    });
});

// Get All Experiences with Advanced Filtering, Search, and Pagination
exports.getAll = catchAsync(async (req, res, next) => {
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
        limit = 10
    } = req.query;

    const filter = { isActive: true };

    // 1. Location / City
    const targetLocation = location || city;
    if (governorate) {
        filter.governorate = { $regex: governorate, $options: "i" };
    } else if (city) {
        filter.$and = [...(filter.$and || []), { $or: [{ city: { $regex: city, $options: "i" } }, { location: { $regex: city, $options: "i" } }] }];
    } else if (targetLocation) {
        filter.location = { $regex: targetLocation, $options: "i" };
    }

    // 2. Category
    if (category) {
        filter.category = category;
    }

    // 3. Mood / Moods (single mood or comma-separated list)
    const moodQuery = mood || moods;
    if (moodQuery) {
        const moodList = moodQuery.split(",").map((m) => m.trim());
        filter.moods = { $in: moodList };
    }

    // 4. Budget / Price Range
    if (budget !== undefined && budget !== "") {
        filter.price = { $lte: Number(budget) };
    } else if (minPrice !== undefined || maxPrice !== undefined) {
        filter.price = {};
        if (minPrice !== undefined && minPrice !== "") filter.price.$gte = Number(minPrice);
        if (maxPrice !== undefined && maxPrice !== "") filter.price.$lte = Number(maxPrice);
    }

    // 5. Duration (Hours or Days)
    if (durationDays !== undefined && durationDays !== "") {
        filter.durationDays = Number(durationDays);
    } else if (minDurationDays !== undefined || maxDurationDays !== undefined) {
        filter.durationDays = {};
        if (minDurationDays !== undefined && minDurationDays !== "") filter.durationDays.$gte = Number(minDurationDays);
        if (maxDurationDays !== undefined && maxDurationDays !== "") filter.durationDays.$lte = Number(maxDurationDays);
    } else if (duration !== undefined && duration !== "") {
        filter.duration = Number(duration);
    } else if (minDuration !== undefined || maxDuration !== undefined) {
        filter.duration = {};
        if (minDuration !== undefined && minDuration !== "") filter.duration.$gte = Number(minDuration);
        if (maxDuration !== undefined && maxDuration !== "") filter.duration.$lte = Number(maxDuration);
    }

    // 6. Search keyword
    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } },
            { location: { $regex: search, $options: "i" } },
            { category: { $regex: search, $options: "i" } }
        ];
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    // Public list excludes stops to keep payload lightweight, but includes mapLabel and coordinates
    let query = Experience.find(filter).select("-stops");

    if (sort) {
        query = query.sort(sort.split(",").join(" "));
    } else {
        query = query.sort("-createdAt");
    }

    const [experiences, total] = await Promise.all([
        query.skip(skip).limit(limitNum),
        Experience.countDocuments(filter)
    ]);

    res.status(200).json({
        status: "success",
        results: experiences.length,
        total,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum),
        data: { experiences }
    });
});

// Admin catalog: includes active and inactive experiences with bounded pagination.
exports.getAdminAll = catchAsync(async (req, res, next) => {
    const { category, location, city, mood, moods, search, sort, isActive, missingCoordinates } = req.query;
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};

    const targetLocation = location || city;
    if (targetLocation) filter.location = { $regex: escapeRegex(String(targetLocation).slice(0, 100)), $options: "i" };
    if (category) filter.category = category;
    const moodQuery = mood || moods;
    if (moodQuery) filter.moods = { $in: String(moodQuery).split(",").map((item) => item.trim()).filter(Boolean) };
    if (isActive === "true" || isActive === "false") filter.isActive = isActive === "true";
    if (search) {
        const term = escapeRegex(String(search).slice(0, 100));
        filter.$or = [
            { name: { $regex: term, $options: "i" } },
            { description: { $regex: term, $options: "i" } },
            { location: { $regex: term, $options: "i" } },
            { category: { $regex: term, $options: "i" } },
        ];
    }

    // Filter experiences missing coordinates (null, or either lat/lng missing)
    if (missingCoordinates === "true") {
        const missingCoordsCondition = {
            $or: [
                { coordinates: null },
                { "coordinates.lat": null },
                { "coordinates.lng": null },
            ],
        };
        if (filter.$or) {
            filter.$and = [{ $or: filter.$or }, missingCoordsCondition];
            delete filter.$or;
        } else {
            filter.$or = missingCoordsCondition.$or;
        }
    }

    const sortBy = typeof sort === "string" && /^[+-]?(createdAt|name|price|rating|updatedAt)$/.test(sort)
        ? sort
        : "-createdAt";
    const [rawExperiences, total] = await Promise.all([
        Experience.find(filter).sort(sortBy).skip(skip).limit(limit),
        Experience.countDocuments(filter),
    ]);

    // Shape lightweight items for admin table: omit heavy stops array, include stopsCount and hasCoordinates
    const experiences = rawExperiences.map((exp) => {
        const obj = exp.toObject ? exp.toObject({ virtuals: true }) : exp;
        const activeStops = Array.isArray(obj.stops)
            ? obj.stops.filter((s) => s && s.isActive !== false)
            : [];
        const stopsCount = activeStops.length;
        const hasCoordinates = !!(
            obj.coordinates &&
            obj.coordinates.lat != null &&
            obj.coordinates.lng != null
        );
        delete obj.stops;
        return {
            ...obj,
            stopsCount,
            hasCoordinates,
        };
    });

    res.status(200).json({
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

// Get Experience By ID (Public view: transforms stops, services, options, excludes inactive)
exports.getExperienceById = catchAsync(async (req, res, next) => {
    const { id } = req.params;

    const experience = await Experience.findOne({ _id: id, isActive: true });

    if (!experience) return next(new AppError("Experience not found", 404));

    res.status(200).json({
        status: "success",
        data: { experience: toPublicExperience(experience) }
    });
});

// Update Experience
exports.updateExperience = catchAsync(async (req, res, next) => {
    const { id } = req.params;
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

    const currentExperience = await Experience.findById(id);
    if (!currentExperience) return next(new AppError("Experience not found", 404));

    // Concurrency check
    if (expectedUpdatedAt) {
        const clientTime = new Date(expectedUpdatedAt).getTime();
        const serverTime = new Date(currentExperience.updatedAt).getTime();
        if (Number.isNaN(clientTime) || clientTime !== serverTime) {
            const conflictError = new AppError("Experience was modified by another user. Please refresh and try again.", 409);
            conflictError.code = "STALE_EXPERIENCE";
            return next(conflictError);
        }
    }

    let hasUpdate = false;
    const prevStopsCount = currentExperience.stops?.length || 0;

    if (name !== undefined) { currentExperience.name = name; hasUpdate = true; }
    if (description !== undefined) { currentExperience.description = description; hasUpdate = true; }
    if (price !== undefined) { currentExperience.price = Number(price); hasUpdate = true; }
    if (durationDays !== undefined) {
        const days = Number(durationDays);
        if (!Number.isInteger(days) || days < 1) return next(new AppError("Trip duration must be a whole number of days (at least 1)", 400));
        currentExperience.duration = days;
        currentExperience.durationDays = days;
        currentExperience.durationUnit = "days";
        hasUpdate = true;
    } else if (duration !== undefined) {
        currentExperience.duration = Number(duration);
        currentExperience.durationUnit = durationUnit === "days" ? "days" : "hours";
        if (durationUnit === "days") currentExperience.durationDays = Number(duration);
        hasUpdate = true;
    }
    if (governorate !== undefined) {
        currentExperience.governorate = String(governorate).trim();
        currentExperience.city = typeof city === "string" ? city.trim() : "";
        currentExperience.location = currentExperience.city && currentExperience.city.toLocaleLowerCase() !== currentExperience.governorate.toLocaleLowerCase()
            ? `${currentExperience.city}, ${currentExperience.governorate}`
            : currentExperience.governorate;
        hasUpdate = true;
    } else if (city !== undefined) {
        currentExperience.city = String(city).trim();
        currentExperience.location = [currentExperience.city, currentExperience.governorate || location].filter(Boolean).join(", ");
        hasUpdate = true;
    } else if (location !== undefined) {
        currentExperience.location = location;
        hasUpdate = true;
    }
    if (category !== undefined) { currentExperience.category = category; hasUpdate = true; }
    if (rating !== undefined) { currentExperience.rating = Number(rating); hasUpdate = true; }
    if (reviewsCount !== undefined) { currentExperience.reviewsCount = Number(reviewsCount); hasUpdate = true; }

    if (moods !== undefined) {
        currentExperience.moods = parseStringArray(moods);
        hasUpdate = true;
    }

    if (places !== undefined) {
        currentExperience.places = parsePlacesArray(places);
        currentExperience.markModified("places");
        hasUpdate = true;
    }

    if (mapLabel !== undefined) {
        currentExperience.mapLabel = typeof mapLabel === "string" ? mapLabel.trim() : mapLabel;
        hasUpdate = true;
    }

    if (mapUrl !== undefined) {
        currentExperience.mapUrl = typeof mapUrl === "string" ? mapUrl.trim() : "";
        hasUpdate = true;
    }

    if (coordinates !== undefined) {
        if (typeof coordinates === "string") {
            coordinates = parseJsonField(coordinates, "coordinates");
        }
        if (coordinates === null || coordinates === "") {
            currentExperience.coordinates = undefined;
        } else {
            currentExperience.coordinates = normalizeCoordinates(coordinates);
        }
        currentExperience.markModified("coordinates");
        hasUpdate = true;
    }

    if (stops !== undefined) {
        if (typeof stops === "string") {
            stops = parseJsonField(stops, "stops");
        }
        if (stops === null) {
            currentExperience.stops = [];
        } else if (Array.isArray(stops)) {
            currentExperience.stops = mergeStops(currentExperience.stops || [], stops);
        } else {
            return next(new AppError("Stops must be an array", 400));
        }
        currentExperience.markModified("stops");
        hasUpdate = true;
    }

    let uploaded = [];
    if (req.files?.length) {
        uploaded = await uploadImagesToCloudinary(req.files, "echo-egypt/experiences");
        currentExperience.images = uploaded.map((image) => image.url);
        currentExperience.imageAssets = uploaded.map(({ url, publicId }) => ({ url, publicId }));
        hasUpdate = true;
    } else if (images !== undefined) {
            const parsedImages = parseStringArray(images);
            if (!hasValidImageUrls(parsedImages)) {
                return next(new AppError("Images must be valid HTTP or HTTPS URLs", 400));
            }
            currentExperience.images = parsedImages;
            currentExperience.imageAssets = [];
            hasUpdate = true;
        }

        if (coordinates !== undefined || governorate !== undefined || city !== undefined) {
            const hasExperienceLocalityBoundary = currentExperience.city && getLocalityFeature(currentExperience.governorate, currentExperience.city);
            if (currentExperience.coordinates && hasExperienceLocalityBoundary && !isPointInLocality(currentExperience.governorate, currentExperience.city, currentExperience.coordinates.lat, currentExperience.coordinates.lng)) {
                return next(new AppError(`Experience coordinates must be inside ${currentExperience.city}`, 400));
            }
            if (currentExperience.coordinates && currentExperience.governorate && !isPointInGovernorate(currentExperience.governorate, currentExperience.coordinates.lat, currentExperience.coordinates.lng)) {
                return next(new AppError(`Experience coordinates must be inside ${currentExperience.governorate}`, 400));
            }
        }
        if (stops !== undefined || governorate !== undefined || city !== undefined) {
            const stopLocationError = validateStopLocations(
                currentExperience.stops,
                currentExperience.governorate,
                currentExperience.city
            );
            if (stopLocationError) return next(new AppError(stopLocationError, 400));
        }

        if (!hasUpdate) return next(new AppError("No data provided for update", 400));

        try {
            await currentExperience.save();
        } catch (error) {
            await deleteUploadedImages(uploaded);
            throw error;
        }

        const newStopsCount = currentExperience.stops?.length || 0;
        const stopsSummary = stops !== undefined ? ` (stops: ${prevStopsCount} -> ${newStopsCount})` : "";
        logAudit(req, {
          action: "experience.update",
          resourceType: "experience",
          resourceId: currentExperience._id,
          resourceLabel: currentExperience.name,
          summary: `Updated experience "${currentExperience.name}"${stopsSummary}`,
        });

        res.status(200).json({
            status: "success",
        data: { experience: currentExperience }
        });
    });

// Delete Experience
exports.deleteExperience = catchAsync(async (req, res, next) => {
    const { id } = req.params;

    const experience = await Experience.findOneAndUpdate({ _id: id, isActive: true }, { isActive: false }, { returnDocument: "after" });

    if (!experience) return next(new AppError("Experience not found or already deleted", 404));

    logAudit(req, {
      action: "experience.delete",
      resourceType: "experience",
      resourceId: experience._id,
      resourceLabel: experience.name,
      summary: `Deactivated experience "${experience.name}"`,
    });

    res.status(200).json({
        status: "success",
        message: "Experience deleted successfully"
    });
});

// Toggle Experience Status
exports.toggleExperienceStatus = catchAsync(async (req, res, next) => {
    const { id } = req.params;

    const experience = await Experience.findById(id);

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

    res.status(200).json({
        status: "success",
        message: `Experience is now ${experience.isActive ? "Active" : "Inactive"}`,
        data: { experience }
    });
});

// Toggle Save / Bookmark Experience
exports.toggleSaveExperience = catchAsync(async (req, res, next) => {
    const { id } = req.params;
    const experience = await Experience.findOne({ _id: id, isActive: true });
    if (!experience) {
        return next(new AppError("Experience not found", 404));
    }

    const user = await User.findById(req.user.id);
    if (!user) {
        return next(new AppError("User not found", 404));
    }

    if (!user.savedExperiences) {
        user.savedExperiences = [];
    }

    const index = user.savedExperiences.findIndex((expId) => String(expId) === String(id));
    let saved = false;
    if (index > -1) {
        user.savedExperiences.splice(index, 1);
        saved = false;
    } else {
        user.savedExperiences.push(id);
        saved = true;
    }

    await user.save({ validateBeforeSave: false });

    res.status(200).json({
        status: "success",
        saved,
        message: saved ? "Experience saved to your sanctuary archive" : "Experience removed from saved",
        data: { savedExperiences: user.savedExperiences }
    });
});

// Get User's Saved Experiences
exports.getSavedExperiences = catchAsync(async (req, res, next) => {
    const user = await User.findById(req.user.id).populate({
        path: "savedExperiences",
        match: { isActive: true },
    });

    res.status(200).json({
        status: "success",
        results: user?.savedExperiences?.length || 0,
        data: {
            experiences: user?.savedExperiences || [],
        }
    });
});
