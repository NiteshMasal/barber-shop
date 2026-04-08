const express = require("express");
const router = express.Router();
const {
  createBarberShop,
  getAllBarberShops,
  getBarberShopById,
  updateBarberShop,
  deleteBarberShop,
  getOwnerShop,
} = require("../controllers/barberShopController");
const { authenticateToken } = require("../middleware/auth");
const { authorize } = require("../middleware/authorize");
const {
  validateBarberShopCreate,
  handleValidationErrors,
} = require("../utils/validators");

// Public routes
router.get("/", getAllBarberShops);

// Protected routes
router.get(
  "/owner/my-shop",
  authenticateToken,
  authorize("owner"),
  getOwnerShop,
);
router.get("/:id", getBarberShopById);
router.post(
  "/",
  authenticateToken,
  authorize("owner"),
  validateBarberShopCreate,
  handleValidationErrors,
  createBarberShop,
);
router.put("/:id", authenticateToken, authorize("owner"), updateBarberShop);
router.delete(
  "/:id",
  authenticateToken,
  authorize("owner", "admin"),
  deleteBarberShop,
);

module.exports = router;
