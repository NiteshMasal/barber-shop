const { validationResult, body, param } = require("express-validator");

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation errors",
      errors: errors.array().map((err) => ({
        field: err.param,
        message: err.msg,
      })),
    });
  }
  next();
};

// User validation rules
const validateUserSignup = [
  body("fullName")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ min: 2 })
    .withMessage("Full name must be at least 2 characters"),
  body("email").notEmpty().withMessage("Email is required"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("phone")
    .notEmpty()
    .withMessage("Phone is required")
    .isMobilePhone()
    .withMessage("Invalid phone number"),
];

const validateUserLogin = [
  body("email").notEmpty().withMessage("Email is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

// Barber Shop validation rules
const validateBarberShopCreate = [
  body("name").trim().notEmpty().withMessage("Shop name is required"),
  body("phone")
    .notEmpty()
    .withMessage("Phone is required")
    .isMobilePhone()
    .withMessage("Invalid phone number"),
  body("location.address").trim().notEmpty().withMessage("Address is required"),
  body("location.city").trim().notEmpty().withMessage("City is required"),
];

// Service validation rules
const validateServiceCreate = [
  body("name").trim().notEmpty().withMessage("Service name is required"),
  body("category")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Category is required"),
  body("price")
    .isFloat({ min: 0 })
    .withMessage("Price must be a positive number"),
  body("duration")
    .isInt({ min: 15, max: 240 })
    .withMessage("Duration must be between 15 and 240 minutes"),
];

// Appointment validation rules
const validateAppointmentCreate = [
  body("barberId").isMongoId().withMessage("Invalid barber ID"),
  body("serviceId").isMongoId().withMessage("Invalid service ID"),
  body("appointmentDate").isISO8601().withMessage("Invalid appointment date"),
  body("startTime")
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage("Invalid start time format (HH:MM)"),
];

// Review validation rules
const validateReviewCreate = [
  body("appointmentId").isMongoId().withMessage("Appointment is required"),
  body("rating")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be between 1 and 5"),
  body("comment")
    .trim()
    .isLength({ min: 10 })
    .withMessage("Comment must be at least 10 characters"),
];

module.exports = {
  handleValidationErrors,
  validateUserSignup,
  validateUserLogin,
  validateBarberShopCreate,
  validateServiceCreate,
  validateAppointmentCreate,
  validateReviewCreate,
};
