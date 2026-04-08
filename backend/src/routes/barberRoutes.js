const express = require("express");
const router = express.Router();
const {
  addBarber,
  getBarbersByShop,
  getBarberById,
  updateBarberProfile,
  updateAvailability,
  removeBarber,
  getBarberAppointments,
  resetBarberPassword,
} = require("../controllers/barberController");
const { authenticateToken, optionalAuth } = require("../middleware/auth");
const { authorize } = require("../middleware/authorize");

// Public routes
router.get("/:id", getBarberById);
router.get(
  "/shop/:barberShopId",
  optionalAuth, // Allow both authenticated and unauthenticated users
  getBarbersByShop,
);

// Protected routes
router.post("/", authenticateToken, authorize("owner"), addBarber);
router.put(
  "/:id",
  authenticateToken,
  authorize("barber", "owner"),
  updateBarberProfile,
);
router.put(
  "/:id/availability",
  authenticateToken,
  authorize("barber"),
  updateAvailability,
);
router.delete("/:id", authenticateToken, authorize("owner"), removeBarber);
router.get(
  "/:id/appointments",
  authenticateToken,
  authorize("barber"),
  getBarberAppointments,
);
router.post(
  "/:id/reset-password",
  authenticateToken,
  authorize("owner"),
  resetBarberPassword,
);

module.exports = router;
