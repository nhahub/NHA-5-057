const Memory = require("../models/memory.model.js");
const Experience = require("../models/experience.model.js");
const Trip = require("../models/trip.model.js");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const { logAudit } = require("../utils/audit");
const { uploadToCloudinary, deleteUploadedImages } = require("../services/cloudinary.service");
const { isMemoryStaff, buildMemoryListFilter, canViewMemory } = require("../utils/memory-visibility");

const parseImages = (images) => {
    if (Array.isArray(images)) return images;
    if (typeof images !== "string") return images;
    try {
        const parsed = JSON.parse(images);
        return Array.isArray(parsed) ? parsed : [images];
    } catch {
        return [images];
    }
};

const hasValidImageUrls = (images) => images.every((image) => {
    try {
        return ["http:", "https:"].includes(new URL(image).protocol);
    } catch {
        return false;
    }
});

// 1. Create Memory (Supports file upload to Cloudinary OR image URL)
exports.createMemory = catchAsync(async (req, res, next) => {
    let { experience, tripId, title, description, images, image, rating } = req.body;
    images = parseImages(images);
    const uploaded = [];

    if (!images?.length && !image && !req.file) {
        return next(new AppError("Please provide an image file or image URL", 400));
    }
    const providedUrls = images?.length ? images : image ? [image] : [];
    if (!req.file && !req.files?.length && !hasValidImageUrls(providedUrls)) {
        return next(new AppError("Images must be valid HTTP or HTTPS URLs", 400));
    }
    if (!experience || !title || !description) {
        return next(new AppError("Please provide all required fields (experience, title, description, image, rating)", 400));
    }

    const numericRating = rating !== undefined && rating !== null && rating !== "" ? Number(rating) : 5;
    if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
        return next(new AppError("Rating must be a number between 1 and 5", 400));
    }
    rating = numericRating;

    const experienceExists = await Experience.findOne({ _id: experience, isActive: true });
    if (!experienceExists) return next(new AppError("Experience not found", 404));

    let linkedTrip = null;
    if (tripId) {
        linkedTrip = await Trip.findOne({ _id: tripId, user: req.user.id, isActive: true });
        if (!linkedTrip) return next(new AppError("Trip not found or you are not authorized to link it", 404));
        const tripExperienceIds = linkedTrip.experiences.map((id) => String(id));
        if (!tripExperienceIds.includes(String(experience))) {
            return next(new AppError("The selected experience is not part of this trip", 400));
        }
    }

    if (req.file) {
        uploaded.push(await uploadToCloudinary(req.file.buffer, "echo-egypt/memories"));
        images = uploaded.map((asset) => asset.url);
    } else if (req.files && req.files.length > 0) {
        const results = await Promise.allSettled(req.files.map((file) => uploadToCloudinary(file.buffer, "echo-egypt/memories")));
        uploaded.push(...results.filter((result) => result.status === "fulfilled").map((result) => result.value));
        const failed = results.find((result) => result.status === "rejected");
        if (failed) {
            await deleteUploadedImages(uploaded);
            throw failed.reason;
        }
        images = uploaded.map((asset) => asset.url);
    } else if (image && !images?.length) {
        images = [image];
    }

    let memory;
    try {
        memory = await Memory.create({
            user: req.user.id,
            experience,
            ...(linkedTrip && { trip: linkedTrip._id }),
            title,
            description,
            images,
            imageAssets: uploaded.map(({ url, publicId }) => ({ url, publicId })),
            rating
        });
    } catch (error) {
        await deleteUploadedImages(uploaded);
        throw error;
    }

    res.status(201).json({
        status: "success",
        data: { memory }
    });
});

// 2. Get All Memories (with sorting, optional experience filter, and pagination)
async function listMemories(req, res, next, { staffModerationView = false } = {}) {
    const { experience, user, search, moderationStatus, all } = req.query;
    const pageValue = Number.parseInt(req.query.page, 10);
    const limitValue = Number.parseInt(req.query.limit, 10);
    const page = Number.isFinite(pageValue) && pageValue > 0 ? pageValue : 1;
    const limit = Math.min(100, Number.isFinite(limitValue) && limitValue > 0 ? limitValue : 20);

    const staffAll = (staffModerationView || Boolean(all)) && isMemoryStaff(req.user?.role);
    const filter = buildMemoryListFilter(req.user?.role, staffAll, staffModerationView);

    // Hybrid moderation filter:
    if (staffAll && moderationStatus && ["approved", "flagged", "hidden"].includes(moderationStatus)) {
        filter.moderationStatus = moderationStatus;
    }

    if (experience) filter.experience = experience;
    if (user) filter.user = user;
    if (search) {
        const term = String(search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.$or = [
            { title: { $regex: term, $options: "i" } },
            { description: { $regex: term, $options: "i" } },
        ];
    }
    const skip = (page - 1) * limit;

    const tripMatch = req.user?.role === "admin"
        ? {}
        : { user: req.user?.id || null };

    const [memories, total] = await Promise.all([
        Memory.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate("user", "name image")
            .populate("experience", "name location governorate city images price duration durationDays durationUnit category moods places")
            .populate({ path: "trip", select: "title destination startDate endDate", match: tripMatch }),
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
}

exports.getAllMemories = catchAsync(async (req, res, next) => {
    // Public GETs never return soft-deactivated records, regardless of `all=true`.
    await listMemories(req, res, next);
});

exports.getAdminAllMemories = catchAsync(async (req, res, next) => {
    // Preserve the staff moderation view behind authentication and role checks.
    await listMemories(req, res, next, { staffModerationView: true });
});

// 3. Get Memory By ID
exports.getMemoryById = catchAsync(async (req, res, next) => {
    const { id } = req.params;

    const memory = await Memory.findOne({ _id: id, isActive: true })
        .populate("user", "name image badge role")
        .populate("experience", "name location governorate city images price category duration durationDays durationUnit places stops")
        .populate({
            path: "trip",
            select: "title destination startDate endDate",
            match: req.user?.role === "admin" ? {} : { user: req.user?.id || null },
        })
        .populate("comments.user", "name image badge role");

    if (!canViewMemory(memory, req.user?.role)) return next(new AppError("Memory not found", 404));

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
    if (images !== undefined) {
        updateData.images = parseImages(images);
        if (!hasValidImageUrls(updateData.images)) {
            return next(new AppError("Images must be valid HTTP or HTTPS URLs", 400));
        }
        updateData.imageAssets = [];
    }
    if (rating !== undefined) updateData.rating = rating;

    const existingMemory = await Memory.findOne({ _id: id, user: req.user.id, isActive: true });
    if (!existingMemory) return next(new AppError("Memory not found or you are not authorized to edit it", 404));

    let uploaded = [];
    if (req.file) {
        uploaded = [await uploadToCloudinary(req.file.buffer, "echo-egypt/memories")];
        updateData.images = uploaded.map((asset) => asset.url);
        updateData.imageAssets = uploaded.map(({ url, publicId }) => ({ url, publicId }));
    }

    if (Object.keys(updateData).length === 0) return next(new AppError("No data provided for update", 400));

    // Data protection: verify ownership (user: req.user.id)
    let memory;
    try {
        memory = await Memory.findOneAndUpdate(
            { _id: id, user: req.user.id, isActive: true },
            updateData,
            { returnDocument: "after", runValidators: true }
        );
        if (!memory) {
            await deleteUploadedImages(uploaded);
            return next(new AppError("Memory not found or you are not authorized to edit it", 404));
        }
    } catch (error) {
        await deleteUploadedImages(uploaded);
        throw error;
    }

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

    if (req.user?.role === "admin") {
        logAudit(req, {
            action: "memory.delete",
            resourceType: "memory",
            resourceId: memory._id,
            resourceLabel: memory.title,
            summary: `Admin deleted memory "${memory.title}"`,
        });
    }

    res.status(200).json({
        status: "success",
        message: "Memory deleted successfully"
    });
});

// 6. Get User Memories
exports.getUserMemories = catchAsync(async (req, res, next) => {
    const { userId } = req.params;

    const memories = await Memory.find({
        user: userId,
        ...buildMemoryListFilter(req.user?.role, false),
    })
        .sort({ createdAt: -1 })
        .populate("user", "name image badge")
        .populate("experience", "name location governorate city images price category duration durationDays durationUnit places stops")
        .populate({ path: "trip", select: "title destination startDate endDate", match: { user: userId } });

    res.status(200).json({
        status: "success",
        results: memories.length,
        data: { memories }
    });
});

// 7. Like / Unlike Memory
exports.likeMemory = catchAsync(async (req, res, next) => {
    const { id } = req.params;
    const userId = req.user.id;

    const memory = await Memory.findOne({ _id: id, isActive: true });
    if (!canViewMemory(memory, req.user?.role)) {
        return next(new AppError("Memory not found", 404));
    }

    if (!Array.isArray(memory.likes)) {
        memory.likes = [];
    }

    const alreadyLikedIndex = memory.likes.findIndex((uid) => String(uid) === String(userId));
    let isLiked = false;

    if (alreadyLikedIndex > -1) {
        memory.likes.splice(alreadyLikedIndex, 1);
        isLiked = false;
    } else {
        memory.likes.push(userId);
        isLiked = true;
    }

    memory.likesCount = memory.likes.length;
    await memory.save({ validateBeforeSave: false });

    res.status(200).json({
        status: "success",
        data: {
            liked: isLiked,
            likesCount: memory.likesCount,
            memory
        }
    });
});

// Add Real Comment to Memory
exports.addComment = catchAsync(async (req, res, next) => {
    const { id } = req.params;
    const { text } = req.body;

    if (!text || typeof text !== "string" || !text.trim()) {
        return next(new AppError("Please provide comment text", 400));
    }

    const cleanText = text.trim();
    if (cleanText.length > 500) {
        return next(new AppError("Comment cannot exceed 500 characters", 400));
    }

    const memory = await Memory.findOne({ _id: id, isActive: true });
    if (!canViewMemory(memory, req.user?.role)) {
        return next(new AppError("Memory not found", 404));
    }

    if (!Array.isArray(memory.comments)) {
        memory.comments = [];
    }

    const newComment = {
        user: req.user.id,
        text: cleanText,
        createdAt: new Date(),
    };

    memory.comments.unshift(newComment);
    await memory.save({ validateBeforeSave: false });

    await memory.populate("comments.user", "name image badge role");

    const createdComment = memory.comments[0];

    res.status(201).json({
        status: "success",
        data: {
            comment: createdComment,
            comments: memory.comments,
        },
    });
});

// Delete Comment from Memory
exports.deleteComment = catchAsync(async (req, res, next) => {
    const { id, commentId } = req.params;

    const memory = await Memory.findOne({ _id: id, isActive: true });
    if (!canViewMemory(memory, req.user?.role)) {
        return next(new AppError("Memory not found", 404));
    }

    const commentIndex = memory.comments.findIndex(
        (c) => String(c._id) === String(commentId)
    );

    if (commentIndex === -1) {
        return next(new AppError("Comment not found", 404));
    }

    const comment = memory.comments[commentIndex];
    const isOwner = String(comment.user?._id || comment.user) === String(req.user.id);
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
        return next(new AppError("You do not have permission to delete this comment", 403));
    }

    memory.comments.splice(commentIndex, 1);
    await memory.save({ validateBeforeSave: false });

    await memory.populate("comments.user", "name image badge role");

    res.status(200).json({
        status: "success",
        message: "Comment deleted successfully",
        data: {
            comments: memory.comments,
        },
    });
});

// 8. Moderate Memory (Admin Only: approve, flag, or hide)
exports.moderateMemory = catchAsync(async (req, res, next) => {
    const { moderationStatus, notes } = req.body;

    if (!moderationStatus || !["approved", "flagged", "hidden"].includes(moderationStatus)) {
        return next(new AppError("Invalid moderation status. Must be 'approved', 'flagged', or 'hidden'", 400));
    }

    const memory = await Memory.findByIdAndUpdate(
        req.params.id,
        {
            moderationStatus,
            moderationNotes: notes !== undefined ? notes : "",
            moderatedBy: req.user.id,
            moderatedAt: new Date()
        },
        { returnDocument: "after", runValidators: true }
    )
        .populate("user", "name image")
        .populate("experience", "name location");

    if (!memory) return next(new AppError("Memory not found", 404));

    logAudit(req, {
        action: "memory.moderate",
        resourceType: "memory",
        resourceId: memory._id,
        resourceLabel: memory.title,
        summary: `Moderated memory status to '${moderationStatus}'`,
        changes: [{ field: "moderationStatus", from: "", to: moderationStatus }],
    });

    res.status(200).json({
        status: "success",
        message: `Memory moderation status updated to '${moderationStatus}'`,
        data: { memory }
    });
});

// 9. Restore Memory (Admin Only: reactivate soft-deleted or hidden memory)
exports.restoreMemory = catchAsync(async (req, res, next) => {
    const memory = await Memory.findByIdAndUpdate(
        req.params.id,
        {
            isActive: true,
            moderationStatus: "approved",
            moderatedBy: req.user.id,
            moderatedAt: new Date()
        },
        { returnDocument: "after" }
    )
        .populate("user", "name image")
        .populate("experience", "name location");

    if (!memory) return next(new AppError("Memory not found", 404));

    logAudit(req, {
        action: "memory.restore",
        resourceType: "memory",
        resourceId: memory._id,
        resourceLabel: memory.title,
        summary: `Restored memory "${memory.title}"`,
    });

    res.status(200).json({
        status: "success",
        message: "Memory restored successfully",
        data: { memory }
    });
});
