const express = require("express");
const router = express.Router();
const {
  createService,
  getServicesByShop,
  getServiceById,
  updateService,
  deleteService,
} = require("../controllers/serviceController");
const { authenticateToken } = require("../middleware/auth");
const { authorize } = require("../middleware/authorize");
const {
  validateServiceCreate,
  handleValidationErrors,
} = require("../utils/validators");

// Public routes
router.get("/shop/:barberShopId", getServicesByShop);
router.get("/:id", getServiceById);

// Protected routes
router.post(
  "/",
  authenticateToken,
  authorize("owner"),
  validateServiceCreate,
  handleValidationErrors,
  createService,
);
router.put("/:id", authenticateToken, authorize("owner"), updateService);
router.delete("/:id", authenticateToken, authorize("owner"), deleteService);

module.exports = router;
