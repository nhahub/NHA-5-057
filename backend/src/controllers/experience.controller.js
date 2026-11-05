const Experience = require("../models/experience.model.js");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const { uploadToCloudinary } = require("../config/cloudinary");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getPagination = (query) => {
    const requestedPage = Number.parseInt(query.page, 10);
    const requestedLimit = Number.parseInt(query.limit, 10);
    const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const limit = Math.min(100, Number.isFinite(requestedLimit) && requestedLimit > 0 ? requestedLimit : 10);
    return { page, limit, skip: (page - 1) * limit };
};

// Create Experience (Admin / Guide)
exports.createExperience = catchAsync(async (req, res, next) => {
    let { name, description, images, price, duration, location, moods, category, rating } = req.body;

    // Handle Cloudinary file uploads if files are attached
    if (req.files && req.files.length > 0) {
        const uploadPromises = req.files.map((file) =>
            uploadToCloudinary(file.buffer, "echo-egypt/experiences")
        );
        const uploaded = await Promise.all(uploadPromises);
        images = uploaded.map((u) => u.url);
    } else if (typeof images === "string") {
        images = [images];
    }

    // If moods is sent as comma-separated string from FormData, parse it to array
    if (typeof moods === "string") {
        try {
            moods = JSON.parse(moods);
        } catch {
            moods = moods.split(",").map((m) => m.trim());
        }
    }

    if (!name || !description || !images?.length || price === undefined || duration === undefined || !location || !moods?.length || !category) {
        return next(new AppError("Please provide all required fields (name, description, images, price, duration, location, moods, category)", 400));
    }

    const experience = await Experience.create({
        name,
        description,
        images,
        price: Number(price),
        duration: Number(duration),
        location,
        moods,
        category,
        ...(rating !== undefined && { rating: Number(rating) })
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
    let { name, description, images, price, duration, location, moods, category, rating, reviewsCount } = req.body;

    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = Number(price);
    if (duration !== undefined) updateData.duration = Number(duration);
    if (location !== undefined) updateData.location = location;
    if (category !== undefined) updateData.category = category;
    if (rating !== undefined) updateData.rating = Number(rating);
    if (reviewsCount !== undefined) updateData.reviewsCount = Number(reviewsCount);

    if (moods !== undefined) {
        if (typeof moods === "string") {
            try {
                moods = JSON.parse(moods);
            } catch {
                moods = moods.split(",").map((m) => m.trim());
            }
        }
        updateData.moods = moods;
    }

    // Handle uploaded files if any
    if (req.files && req.files.length > 0) {
        const uploadPromises = req.files.map((file) =>
            uploadToCloudinary(file.buffer, "echo-egypt/experiences")
        );
        const uploaded = await Promise.all(uploadPromises);
        updateData.images = uploaded.map((u) => u.url);
    } else if (images !== undefined) {
        updateData.images = Array.isArray(images) ? images : [images];
    }

    if (Object.keys(updateData).length === 0) return next(new AppError("No data provided for update", 400));

    const experience = await Experience.findByIdAndUpdate(id, updateData, { returnDocument: "after", runValidators: true });

    if (!experience) return next(new AppError("Experience not found", 404));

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
