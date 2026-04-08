const express = require("express");
const router = express.Router();
const {
  createReview,
  getShopReviews,
  getBarberReviews,
  getCustomerReviews,
  updateReview,
  deleteReview,
  markHelpful,
} = require("../controllers/reviewController");
const { authenticateToken } = require("../middleware/auth");
const { authorize } = require("../middleware/authorize");
const {
  validateReviewCreate,
  handleValidationErrors,
} = require("../utils/validators");

// Public routes
router.get("/shop/:barberShopId", getShopReviews);
router.get("/barber/:barberId", getBarberReviews);
router.get(
  "/customer/my",
  authenticateToken,
  authorize("customer"),
  getCustomerReviews,
);

// Protected routes
router.post(
  "/",
  authenticateToken,
  authorize("customer"),
  validateReviewCreate,
  handleValidationErrors,
  createReview,
);
router.put("/:id", authenticateToken, authorize("customer"), updateReview);
router.delete("/:id", authenticateToken, deleteReview);
router.put("/:id/helpful", authenticateToken, markHelpful);

module.exports = router;
