const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { getCorsOptions } = require("./config/cors");
const connectDB = require("./config/database");

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const experienceRoutes = require("./routes/experience.routes");
const memoryRoutes = require("./routes/memory.routes");
const tripRoutes = require("./routes/trip.routes");
const adminRoutes = require("./routes/admin.routes");
const uploadRoutes = require("./routes/upload.routes");
const weatherRoutes = require("./routes/weather.routes");
const settingRoutes = require("./routes/setting.routes");
const reportRoutes = require("./routes/report.routes");
const aiRoutes = require("./routes/ai.routes");
const hotelRoutes = require("./routes/hotel.routes");
const placeRoutes = require("./routes/place.routes");
const supportRoutes = require("./routes/support.routes");

const AppError = require("./utils/AppError");
const globalErrorHandler = require("./middleware/error.middleware");

const app = express();
app.set("trust proxy", 1);

// Global Middlewares
app.use(cors(getCorsOptions()));
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Ensure MongoDB is connected in serverless environments (e.g. Vercel)
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

// Maintenance Mode Enforcement Guard (Mounted before all API routes)
const { defaultGuard: maintenanceGuard } = require("./middleware/maintenance.middleware");
app.use("/api", maintenanceGuard);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/experiences", experienceRoutes);
app.use("/api/memories", memoryRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/settings", settingRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/hotels", hotelRoutes);
app.use("/api/places", placeRoutes);
app.use("/api/support", supportRoutes);

// Not Found Handler
app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Centralized Global Error Handler
app.use(globalErrorHandler);

module.exports = app;
