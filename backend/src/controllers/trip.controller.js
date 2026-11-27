const Trip = require("../models/trip.model.js");
const Experience = require("../models/experience.model.js");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");

const POPULATE_MEMORIES = (req) => ({
  path: "memories",
  match:
    req.user.role === "admin"
      ? { isActive: true }
      : { isActive: true, moderationStatus: { $ne: "hidden" }, user: req.user.id },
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
    startTime,
    endTime,
    duration,
    travelers,
    travelType,
  } = req.body;
  if (!title || !destination || !startDate || !endDate || budget === undefined || budget === null) {
    return next(
      new AppError(
        "Please provide all required fields (title, destination, startDate, endDate, budget)",
        400,
      ),
    );
  }
  if (new Date(endDate) < new Date(startDate))
    return next(new AppError("End date must be after start date", 400));
  if (
    experiences?.length &&
    (await Experience.countDocuments({ _id: { $in: experiences }, isActive: true })) !==
      experiences.length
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
        "name description images location governorate city price duration durationDays durationUnit category moods mapLabel coordinates places stops isActive",
      )
      .populate(POPULATE_MEMORIES(req)),
    Trip.countDocuments(filter),
  ]);

  res
    .status(200)
    .json({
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
      "name description images imageAssets location governorate city price duration durationDays durationUnit category moods mapLabel mapLabelDisplay coordinates places stops isActive",
    )
    .populate(POPULATE_MEMORIES(req));

  if (!trip) return next(new AppError("Trip not found or you are not authorized to view it", 404));
  res.status(200).json({ status: "success", data: { trip } });
});

exports.updateTrip = catchAsync(async (req, res, next) => {
  const trip = await Trip.findOne({ _id: req.params.id, user: req.user.id, isActive: true });
  if (!trip) return next(new AppError("Trip not found or you are not authorized to edit it", 404));

  const fields = [
    "title",
    "destination",
    "startDate",
    "endDate",
    "notes",
    "startTime",
    "endTime",
    "duration",
    "travelers",
    "travelType",
  ];
  const updateData = {};
  fields.forEach((f) => {
    if (req.body[f] !== undefined) updateData[f] = req.body[f];
  });
  if (req.body.budget !== undefined) updateData.budget = Number(req.body.budget);
  if (req.body.experiences !== undefined) {
    if (
      (await Experience.countDocuments({ _id: { $in: req.body.experiences }, isActive: true })) !==
      req.body.experiences.length
    ) {
      return next(new AppError("One or more experiences are invalid or inactive", 400));
    }
    updateData.experiences = req.body.experiences;
  }

  if (
    new Date(updateData.endDate || trip.endDate) < new Date(updateData.startDate || trip.startDate)
  ) {
    return next(new AppError("End date must be after start date", 400));
  }
  if (!Object.keys(updateData).length)
    return next(new AppError("No data provided for update", 400));

  Object.assign(trip, updateData);
  await trip.save();
  res.status(200).json({ status: "success", data: { trip } });
});

exports.deleteTrip = catchAsync(async (req, res, next) => {
  const query = {
    _id: req.params.id,
    isActive: true,
    ...(req.user.role !== "admin" ? { user: req.user.id } : {}),
  };
  const trip = await Trip.findOneAndUpdate(query, { isActive: false }, { returnDocument: "after" });
  if (!trip)
    return next(new AppError("Trip not found or you are not authorized to delete it", 404));
  res.status(200).json({ status: "success", message: "Trip deleted successfully" });
});

exports.addExperienceToTrip = catchAsync(async (req, res, next) => {
  const { experienceId } = req.body;
  if (!experienceId) return next(new AppError("Please provide experience ID", 400));
  if (!(await Experience.findOne({ _id: experienceId, isActive: true })))
    return next(new AppError("Experience not found", 404));

  const trip = await Trip.findOne({ _id: req.params.id, user: req.user.id, isActive: true });
  if (!trip) return next(new AppError("Trip not found or you are not authorized to edit it", 404));
  if (trip.experiences.some((item) => item.toString() === experienceId))
    return next(new AppError("Experience already added to this trip", 400));

  trip.experiences.push(experienceId);
  await trip.save();
  res
    .status(200)
    .json({ status: "success", message: "Experience added to trip successfully", data: { trip } });
});
