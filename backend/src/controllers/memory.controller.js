const Memory = require("../models/memory.model.js");
const Experience = require("../models/experience.model.js");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const { uploadToCloudinary } = require("../config/cloudinary");

// 1. Create Memory (Supports file upload to Cloudinary OR image URL)
exports.createMemory = catchAsync(async (req, res, next) => {
    let { experience, title, description, images, image, rating } = req.body;

    // Handle Cloudinary upload if file is attached
    if (req.file) {
        const uploadRes = await uploadToCloudinary(req.file.buffer, "echo-egypt/memories");
        images = [uploadRes.url];
    } else if (req.files && req.files.length > 0) {
        const uploadPromises = req.files.map((file) => uploadToCloudinary(file.buffer, "echo-egypt/memories"));
        const uploaded = await Promise.all(uploadPromises);
        images = uploaded.map((u) => u.url);
    } else if (image && !images) {
        images = [image];
    } else if (typeof images === "string") {
        images = [images];
    }

    if (!experience || !title || !description || !images?.length || rating === undefined) {
        return next(new AppError("Please provide all required fields (experience, title, description, image, rating)", 400));
    }

    const experienceExists = await Experience.findOne({ _id: experience, isActive: true });
    if (!experienceExists) return next(new AppError("Experience not found", 404));

    const memory = await Memory.create({
        user: req.user.id,
        experience,
        title,
        description,
        images,
        rating
    });

    res.status(201).json({
        status: "success",
        data: { memory }
    });
});

// 2. Get All Memories (with sorting, optional experience filter, and pagination)
exports.getAllMemories = catchAsync(async (req, res, next) => {
    const { experience, search } = req.query;
    const pageValue = Number.parseInt(req.query.page, 10);
    const limitValue = Number.parseInt(req.query.limit, 10);
    const page = Number.isFinite(pageValue) && pageValue > 0 ? pageValue : 1;
    const limit = Math.min(100, Number.isFinite(limitValue) && limitValue > 0 ? limitValue : 20);

    const filter = { isActive: true };
    if (experience) filter.experience = experience;
    if (search) {
        const term = String(search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.$or = [
            { title: { $regex: term, $options: "i" } },
            { description: { $regex: term, $options: "i" } },
        ];
    }
    const skip = (page - 1) * limit;

    const [memories, total] = await Promise.all([
        Memory.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate("user", "name image")
            .populate("experience", "name location"),
        Memory.countDocuments(filter)
    ]);

    res.status(200).json({
        status: "success",
        results: memories.length,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        data: { memories }
    });
});

// 3. Get Memory By ID
exports.getMemoryById = catchAsync(async (req, res, next) => {
    const { id } = req.params;

    const memory = await Memory.findOne({ _id: id, isActive: true })
        .populate("user", "name image")
        .populate("experience", "name location");

    if (!memory) return next(new AppError("Memory not found", 404));

    res.status(200).json({
        status: "success",
        data: { memory }
    });
});

// 4. Update Memory (Only owner can update)
exports.updateMemory = catchAsync(async (req, res, next) => {
    const { id } = req.params;
    const { title, description, images, rating } = req.body;

    const updateData = {};

    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (images !== undefined) updateData.images = images;
    if (rating !== undefined) updateData.rating = rating;

    if (req.file) {
        const uploadRes = await uploadToCloudinary(req.file.buffer, "echo-egypt/memories");
        updateData.images = [uploadRes.url];
    }

    if (Object.keys(updateData).length === 0) return next(new AppError("No data provided for update", 400));

    // Data protection: verify ownership (user: req.user.id)
    const memory = await Memory.findOneAndUpdate(
        { _id: id, user: req.user.id, isActive: true },
        updateData,
        { returnDocument: "after", runValidators: true }
    );

    if (!memory) return next(new AppError("Memory not found or you are not authorized to edit it", 404));

    res.status(200).json({
        status: "success",
        data: { memory }
    });
});

// 5. Delete Memory (Owner OR Admin can delete)
exports.deleteMemory = catchAsync(async (req, res, next) => {
    const { id } = req.params;

    // Check ownership or admin status
    const query = { _id: id, isActive: true };
    if (req.user.role !== "admin") {
        query.user = req.user.id;
    }

    const memory = await Memory.findOneAndUpdate(
        query,
        { isActive: false },
        { returnDocument: "after" }
    );

    if (!memory) return next(new AppError("Memory not found or you do not have permission to delete it", 404));

    res.status(200).json({
        status: "success",
        message: "Memory deleted successfully"
    });
});

// 6. Get User Memories
exports.getUserMemories = catchAsync(async (req, res, next) => {
    const { userId } = req.params;

    const memories = await Memory.find({ user: userId, isActive: true })
        .sort({ createdAt: -1 })
        .populate("user", "name image")
        .populate("experience", "name location");

    res.status(200).json({
        status: "success",
        results: memories.length,
        data: { memories }
    });
});
