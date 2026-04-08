// Centralized error handling middleware
const errorHandler = (err, req, res, next) => {
  console.error("Error:", err);

  // Default error response
  let status = err.status || 500;
  let message = err.message || "Internal server error";
  let details = process.env.NODE_ENV === "development" ? err : {};

  // Mongoose validation error
  if (err.name === "ValidationError") {
    status = 400;
    message = "Validation error";
    details = Object.values(err.errors).map((e) => e.message);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    status = 409;
    message = `Duplicate value for ${Object.keys(err.keyValue)[0]}`;
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    status = 401;
    message = "Invalid token";
  }

  if (err.name === "TokenExpiredError") {
    status = 401;
    message = "Token expired";
  }

  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && { details }),
  });
};

module.exports = { errorHandler };
