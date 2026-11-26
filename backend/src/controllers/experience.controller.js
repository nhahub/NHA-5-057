const Experience = require("../models/experience.model.js");
const User = require("../models/user.model.js");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const { uploadImagesToCloudinary, deleteUploadedImages } = require("../services/cloudinary.service");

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
    if (!value) return [];
    let list = value;
    if (typeof value === "string") {
        try {
            list = JSON.parse(value);
        } catch {
            return [];
        }
    }
    if (!Array.isArray(list)) return [];
    return list
        .filter((item) => item && typeof item === "object" && item.name && String(item.name).trim())
        .map((item) => ({
            name: String(item.name).trim(),
            photo: item.photo ? String(item.photo).trim() : "",
            details: item.details ? String(item.details).trim() : "",
            address: item.address ? String(item.address).trim() : "",
            mapUrl: item.mapUrl ? String(item.mapUrl).trim() : "",
        }));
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

// Create Experience (Admin / Guide)
exports.createExperience = catchAsync(async (req, res, next) => {
    let { name, description, images, price, duration, location, moods, category, rating, places } = req.body;

    images = parseStringArray(images);
    moods = parseStringArray(moods);
    const files = req.files || [];

    if (!name || !description || (!files.length && !images?.length) || price === undefined || duration === undefined || !location || !moods?.length || !category) {
        return next(new AppError("Please provide all required fields (name, description, images, price, duration, location, moods, category)", 400));
    }
    if (!files.length && !hasValidImageUrls(images)) {
        return next(new AppError("Images must be valid HTTP or HTTPS URLs", 400));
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
            duration: Number(duration),
            location,
            moods,
            category,
            places: parsePlacesArray(places),
            ...(rating !== undefined && { rating: Number(rating) })
        });
    } catch (error) {
        await deleteUploadedImages(uploaded);
        throw error;
    }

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
        search,
        sort,
        page = 1,
        limit = 10
    } = req.query;

    const filter = { isActive: true };

    // 1. Location / City
    const targetLocation = location || city;
    if (targetLocation) {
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
    if (duration !== undefined && duration !== "") {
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

    let query = Experience.find(filter);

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
    const { category, location, city, mood, moods, search, sort, isActive } = req.query;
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

    const sortBy = typeof sort === "string" && /^[+-]?(createdAt|name|price|rating|updatedAt)$/.test(sort)
        ? sort
        : "-createdAt";
    const [experiences, total] = await Promise.all([
        Experience.find(filter).sort(sortBy).skip(skip).limit(limit),
        Experience.countDocuments(filter),
    ]);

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

// Get Experience By ID
exports.getExperienceById = catchAsync(async (req, res, next) => {
    const { id } = req.params;

    const experience = await Experience.findOne({ _id: id, isActive: true });

    if (!experience) return next(new AppError("Experience not found", 404));

    res.status(200).json({
        status: "success",
        data: { experience }
    });
});

// Update Experience
exports.updateExperience = catchAsync(async (req, res, next) => {
    const { id } = req.params;
    let { name, description, images, price, duration, location, moods, category, rating, reviewsCount, places } = req.body;

    const updateData = {};

    const currentExperience = await Experience.findById(id);
    if (!currentExperience) return next(new AppError("Experience not found", 404));

    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = Number(price);
    if (duration !== undefined) updateData.duration = Number(duration);
    if (location !== undefined) updateData.location = location;
    if (category !== undefined) updateData.category = category;
    if (rating !== undefined) updateData.rating = Number(rating);
    if (reviewsCount !== undefined) updateData.reviewsCount = Number(reviewsCount);

    if (moods !== undefined) {
        updateData.moods = parseStringArray(moods);
    }

    if (places !== undefined) {
        updateData.places = parsePlacesArray(places);
    }

    let uploaded = [];
    if (req.files?.length) {
        uploaded = await uploadImagesToCloudinary(req.files, "echo-egypt/experiences");
        updateData.images = uploaded.map((image) => image.url);
        updateData.imageAssets = uploaded.map(({ url, publicId }) => ({ url, publicId }));
    } else if (images !== undefined) {
        updateData.images = parseStringArray(images);
        if (!hasValidImageUrls(updateData.images)) {
            return next(new AppError("Images must be valid HTTP or HTTPS URLs", 400));
        }
        updateData.imageAssets = [];
    }

    if (Object.keys(updateData).length === 0) return next(new AppError("No data provided for update", 400));

    let experience;
    try {
        experience = await Experience.findByIdAndUpdate(id, updateData, { returnDocument: "after", runValidators: true });
        if (!experience) {
            await deleteUploadedImages(uploaded);
            return next(new AppError("Experience not found", 404));
        }
    } catch (error) {
        await deleteUploadedImages(uploaded);
        throw error;
    }

    res.status(200).json({
        status: "success",
        data: { experience }
    });
});

// Delete Experience
exports.deleteExperience = catchAsync(async (req, res, next) => {
    const { id } = req.params;

    const experience = await Experience.findOneAndUpdate({ _id: id, isActive: true }, { isActive: false }, { returnDocument: "after" });

    if (!experience) return next(new AppError("Experience not found or already deleted", 404));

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

