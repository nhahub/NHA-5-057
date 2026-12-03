const Trip = require("../models/trip.model.js");
const Experience = require("../models/experience.model.js");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");

const POPULATE_MEMORIES = (req) => ({
  path: "memories",
  match:
    req.user.role === "admin" ? { isActive: true } : { isActive: true, moderationStatus: { $ne: "hidden" }, user: req.user.id },
  select: "title images rating experience trip createdAt moderationStatus",
  populate: { path: "experience", select: "name location" },
  options: { sort: { createdAt: -1 } },
});

exports.createTrip = catchAsync(async (req, res, next) => {
  const {
    title,
    destination,
    startDate,
    endDate,
    experiences,
    budget,
    notes,
    coverImage,
    startTime,
    endTime,
    duration,
    travelers,
    travelType,
  } = req.body;
  if (!title || !destination || !startDate || !endDate || budget === undefined || budget === null) {
    return next(new AppError("Please provide all required fields (title, destination, startDate, endDate, budget)", 400));
  }
  if (new Date(endDate) < new Date(startDate)) return next(new AppError("End date must be after start date", 400));
  if (
    experiences?.length &&
    (await Experience.countDocuments({ _id: { $in: experiences }, isActive: true })) !== experiences.length
  ) {
    return next(new AppError("One or more experiences are invalid or inactive", 400));
  }

  const trip = await Trip.create({
    user: req.user.id,
    title,
    destination,
    startDate,
    endDate,
    experiences: experiences || [],
    budget: Number(budget),
    notes,
    coverImage: typeof coverImage === "string" ? coverImage.trim() : "",
    startTime,
    endTime,
    duration,
    travelers,
    travelType,
  });
  res.status(201).json({ status: "success", data: { trip } });
});

exports.getMyTrips = catchAsync(async (req, res) => {
  const filter = { isActive: true };
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));

  if (req.user.role !== "admin" || !req.query.all) filter.user = req.user.id;
  else if (req.query.user?.match(/^[0-9a-fA-F]{24}$/)) filter.user = req.query.user;
  if (req.query.destination)
    filter.destination = {
      $regex: String(req.query.destination)
        .slice(0, 100)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      $options: "i",
    };
  if (req.query.maxBudget) filter.budget = { $lte: Number(req.query.maxBudget) };

  const [trips, total] = await Promise.all([
    Trip.find(filter)
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "name email image")
      .populate(
        "experiences",
        "name description images location governorate city price duration durationDays durationUnit category moods mapLabel coordinates stops isActive",
      )
      .populate(POPULATE_MEMORIES(req)),
    Trip.countDocuments(filter),
  ]);

  res.status(200).json({
    status: "success",
    results: trips.length,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    data: { trips },
  });
});

exports.getTripById = catchAsync(async (req, res, next) => {
  const query = {
    _id: req.params.id,
    isActive: true,
    ...(req.user.role !== "admin" ? { user: req.user.id } : {}),
  };
  const trip = await Trip.findOne(query)
    .populate("user", "name email image")
    .populate(
      "experiences",
      "name description images imageAssets location governorate city price duration durationDays durationUnit category moods mapLabel mapLabelDisplay coordinates stops isActive",
    )
    .populate(POPULATE_MEMORIES(req));

  if (!trip) return next(new AppError("Trip not found or you are not authorized to view it", 404));
  res.status(200).json({ status: "success", data: { trip } });
});

// 4. Update Trip (Strict: User can ONLY update their own trip)
exports.updateTrip = catchAsync(async (req, res, next) => {
    const { id } = req.params;
    const { title, destination, startDate, endDate, experiences, budget, notes, startTime, endTime, duration, travelers, travelType, selectedServicesByStop } = req.body;

    // Strict ownership verification: user must equal req.user.id
    const trip = await Trip.findOne({ _id: id, user: req.user.id, isActive: true });

    if (!trip) {
        return next(new AppError("Trip not found or you are not authorized to edit it", 404));
    }

    const updateData = {};

    if (title !== undefined) updateData.title = title;
    if (destination !== undefined) updateData.destination = destination;
    if (startDate !== undefined) updateData.startDate = startDate;
    if (endDate !== undefined) updateData.endDate = endDate;
    if (budget !== undefined) updateData.budget = Number(budget);
    if (notes !== undefined) updateData.notes = notes;
    if (startTime !== undefined) updateData.startTime = startTime;
    if (endTime !== undefined) updateData.endTime = endTime;
    if (duration !== undefined) updateData.duration = duration;
    if (travelers !== undefined) updateData.travelers = travelers;
    if (travelType !== undefined) updateData.travelType = travelType;
    if (selectedServicesByStop !== undefined) {
        if (!selectedServicesByStop || typeof selectedServicesByStop !== "object" || Array.isArray(selectedServicesByStop)) {
            return next(new AppError("Selected stop services must be an object", 400));
        }
        const selections = Object.entries(selectedServicesByStop).slice(0, 100).map(([key, services]) => {
            if (!Array.isArray(services)) return [key, []];
            return [key, services.slice(0, 15)];
        });
        updateData.selectedServicesByStop = new Map(selections);
    }

    if (experiences !== undefined) {
        const foundExperiences = await Experience.countDocuments({ _id: { $in: experiences }, isActive: true });
        if (foundExperiences !== experiences.length) {
            return next(new AppError("One or more experiences are invalid or inactive", 400));
        }
        updateData.experiences = experiences;
    }

    const newStartDate = updateData.startDate || trip.startDate;
    const newEndDate = updateData.endDate || trip.endDate;

    if (new Date(newEndDate) < new Date(newStartDate)) {
        return next(new AppError("End date must be after start date", 400));
    }

    if (Object.keys(updateData).length === 0) {
        return next(new AppError("No data provided for update", 400));
    }

    Object.assign(trip, updateData);
    await trip.save();

    res.status(200).json({
        status: "success",
        data: { trip }
    });
});

// 5. Delete Trip (Owner OR Admin can delete)
exports.deleteTrip = catchAsync(async (req, res, next) => {
  const query = {
    _id: req.params.id,
    isActive: true,
    ...(req.user.role !== "admin" ? { user: req.user.id } : {}),
  };
  const trip = await Trip.findOneAndUpdate(query, { isActive: false }, { returnDocument: "after" });
  if (!trip) return next(new AppError("Trip not found or you are not authorized to delete it", 404));
  res.status(200).json({ status: "success", message: "Trip deleted successfully" });
});

exports.addExperienceToTrip = catchAsync(async (req, res, next) => {
  const { experienceId } = req.body;
  if (!experienceId) return next(new AppError("Please provide experience ID", 400));
  if (!(await Experience.findOne({ _id: experienceId, isActive: true }))) return next(new AppError("Experience not found", 404));

  const trip = await Trip.findOne({ _id: req.params.id, user: req.user.id, isActive: true });
  if (!trip) return next(new AppError("Trip not found or you are not authorized to edit it", 404));
  if (trip.experiences.some((item) => item.toString() === experienceId))
    return next(new AppError("Experience already added to this trip", 400));

  trip.experiences.push(experienceId);
  await trip.save();
  res.status(200).json({ status: "success", message: "Experience added to trip successfully", data: { trip } });
});
