const express = require("express");
const router = express.Router();
const {
  createAppointment,
  getAvailableSlots,
  getCustomerAppointments,
  getShopAppointments,
  updateAppointmentStatus,
  cancelAppointment,
  rescheduleAppointment,
  findClosestAvailableSlot,
} = require("../controllers/appointmentController");
const { authenticateToken } = require("../middleware/auth");
const { authorize } = require("../middleware/authorize");
const {
  validateAppointmentCreate,
  handleValidationErrors,
} = require("../utils/validators");

// Public routes
router.get("/slots", getAvailableSlots);
// ALGORITHM DEMONSTRATION: Binary Search endpoint to find closest available time slot
router.get("/find-closest-slot", findClosestAvailableSlot);

// Protected routes
router.post(
  "/",
  authenticateToken,
  authorize("customer", "owner"), // Allow owners to create appointments too
  validateAppointmentCreate,
  handleValidationErrors,
  createAppointment,
);
router.get(
  "/customer/my-appointments",
  authenticateToken,
  authorize("customer"),
  getCustomerAppointments,
);
router.get(
  "/shop/:barberShopId",
  authenticateToken,
  authorize("owner", "barber"),
  getShopAppointments,
);
router.put("/:id/status", authenticateToken, updateAppointmentStatus);
router.put("/:id/cancel", authenticateToken, cancelAppointment);
router.put(
  "/:id/reschedule",
  authenticateToken,
  authorize("customer", "owner"), // Allow owners to reschedule their appointments too
  rescheduleAppointment,
);

module.exports = router;
