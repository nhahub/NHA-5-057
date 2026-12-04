const SupportMessage = require("../models/supportMessage.model");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const AuditLog = require("../models/audit-log.model");

const VALID_TOPICS = ["general", "trip_help", "account", "partnership", "feedback", "bug"];
const VALID_STATUSES = ["new", "in_progress", "resolved"];

exports.createSupportMessage = catchAsync(async (req, res, next) => {
  const { name, email, topic, subject, message } = req.body;

  if (!name || !String(name).trim()) {
    return next(new AppError("Please provide your name", 400));
  }
  if (!email || !/^\S+@\S+\.\S+$/.test(String(email).trim())) {
    return next(new AppError("Please provide a valid email address", 400));
  }
  if (!subject || String(subject).trim().length < 3) {
    return next(new AppError("Subject must be at least 3 characters", 400));
  }
  if (!message || String(message).trim().length < 10) {
    return next(new AppError("Message must be at least 10 characters", 400));
  }

  const created = await SupportMessage.create({
    user: req.user?._id || null,
    name: String(name).trim().slice(0, 100),
    email: String(email).trim().toLowerCase(),
    topic: VALID_TOPICS.includes(topic) ? topic : "general",
    subject: String(subject).trim().slice(0, 160),
    message: String(message).trim().slice(0, 2000),
  });

  res.status(201).json({
    status: "success",
    message: "Your message has been received. Our team will respond shortly.",
    data: {
      ticketCode: `SUP-${String(created._id).slice(-6).toUpperCase()}`,
      supportMessage: created,
    },
  });
});

exports.getAllSupportMessages = catchAsync(async (req, res) => {
  const { status, topic, search } = req.query;
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));

  const filter = {};
  if (VALID_STATUSES.includes(status)) filter.status = status;
  if (VALID_TOPICS.includes(topic)) filter.topic = topic;
  if (search) {
    const term = String(search)
      .slice(0, 100)
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: term, $options: "i" } },
      { email: { $regex: term, $options: "i" } },
      { subject: { $regex: term, $options: "i" } },
      { message: { $regex: term, $options: "i" } },
    ];
  }

  const [messages, total, newCount, inProgressCount, resolvedCount] = await Promise.all([
    SupportMessage.find(filter)
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "name email image")
      .populate("repliedBy", "name role"),
    SupportMessage.countDocuments(filter),
    SupportMessage.countDocuments({ status: "new" }),
    SupportMessage.countDocuments({ status: "in_progress" }),
    SupportMessage.countDocuments({ status: "resolved" }),
  ]);

  res.status(200).json({
    status: "success",
    results: messages.length,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
    counts: {
      new: newCount,
      in_progress: inProgressCount,
      resolved: resolvedCount,
      all: newCount + inProgressCount + resolvedCount,
    },
    data: { messages },
  });
});

exports.updateSupportMessage = catchAsync(async (req, res, next) => {
  const { status, adminReply } = req.body;
  const doc = await SupportMessage.findById(req.params.id);
  if (!doc) {
    return next(new AppError("Support message not found", 404));
  }

  if (status && VALID_STATUSES.includes(status)) {
    doc.status = status;
  }
  if (adminReply !== undefined) {
    doc.adminReply = String(adminReply).trim().slice(0, 2000);
    if (doc.adminReply) {
      doc.repliedBy = req.user.id;
      doc.repliedAt = new Date();
    }
  }

  await doc.save();

  await AuditLog.create({
    actor: req.user.id,
    action: "SUPPORT_MESSAGE_UPDATED",
    targetType: "SupportMessage",
    targetId: doc._id,
    details: { status: doc.status, hasReply: Boolean(doc.adminReply) },
  }).catch(() => {});

  const populated = await SupportMessage.findById(doc._id)
    .populate("user", "name email image")
    .populate("repliedBy", "name role");

  res.status(200).json({
    status: "success",
    data: { message: populated },
  });
});

exports.deleteSupportMessage = catchAsync(async (req, res, next) => {
  const doc = await SupportMessage.findByIdAndDelete(req.params.id);
  if (!doc) {
    return next(new AppError("Support message not found", 404));
  }

  await AuditLog.create({
    actor: req.user.id,
    action: "SUPPORT_MESSAGE_DELETED",
    targetType: "SupportMessage",
    targetId: doc._id,
  }).catch(() => {});

  res.status(200).json({
    status: "success",
    message: "Support message deleted",
  });
});
