const AppError = require("../utils/AppError");

// Handle invalid MongoDB ObjectId (CastError)
const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return new AppError(message, 400);
};

// Handle duplicate key error in MongoDB (E11000)
const handleDuplicateFieldsDB = (err) => {
  const field = Object.keys(err.keyValue || {})[0] || "field";
  const value = err.keyValue ? err.keyValue[field] : "";
  const message = `Duplicate value for field '${field}': "${value}". Please use another value!`;
  return new AppError(message, 400);
};

// Handle Mongoose validation errors
const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message);
  const message = `Invalid input data: ${errors.join(". ")}`;
  return new AppError(message, 400);
};

// Handle JWT invalid signature
const handleJWTError = () =>
  new AppError("Invalid authentication token. Please log in again!", 401);

// Handle JWT expired token
const handleJWTExpiredError = () =>
  new AppError("Your session has expired. Please log in again!", 401);

// Handle Multer upload limits
const handleMulterError = (err) => {
  if (err.code === "LIMIT_FILE_SIZE") {
    return new AppError("File size exceeds the 25MB limit!", 400);
  }
  return new AppError(err.message, 400);
};

// Send detailed error stack in Development
const sendErrorDev = (err, req, res) => {
  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack,
  });
};

// Send clean user-friendly error in Production
const sendErrorProd = (err, req, res) => {
  if (err.isOperational) {
    const response = {
      status: err.status,
      message: err.message,
    };
    if (err.code && typeof err.code === "string") {
      response.code = err.code;
    }
    res.status(err.statusCode).json(response);
  } else {
    // 1) Log unknown programming error
    console.error("💥 UNEXPECTED ERROR:", err);

    // 2) Send generic response
    res.status(500).json({
      status: "error",
      message: "Something went wrong on the server!",
    });
  }
};

module.exports = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.name = err.name;
  if (err.code) error.code = err.code;

  if (error.name === "CastError") error = handleCastErrorDB(error);
  if (error.code === 11000) error = handleDuplicateFieldsDB(error);
  if (error.name === "ValidationError") error = handleValidationErrorDB(error);
  if (error.name === "JsonWebTokenError") error = handleJWTError();
  if (error.name === "TokenExpiredError") error = handleJWTExpiredError();
  if (error.name === "MulterError") error = handleMulterError(error);

  error.statusCode = error.statusCode || 500;
  error.status = error.status || "error";

  if (process.env.NODE_ENV === "development") {
    sendErrorDev(error, req, res);
  } else {
    sendErrorProd(error, req, res);
  }
};

