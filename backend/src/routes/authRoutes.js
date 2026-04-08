const express = require("express");
const router = express.Router();
const {
  signup,
  login,
  logout,
  refreshToken,
  getCurrentUser,
  updateProfile,
} = require("../controllers/authController");
const { authenticateToken } = require("../middleware/auth");
const {
  validateUserSignup,
  validateUserLogin,
  handleValidationErrors,
} = require("../utils/validators");

// Public routes
router.post("/signup", validateUserSignup, handleValidationErrors, signup);
router.post("/login", validateUserLogin, handleValidationErrors, login);
router.post("/refresh-token", refreshToken);

// Protected routes
router.get("/me", authenticateToken, getCurrentUser);
router.put("/profile", authenticateToken, updateProfile);
router.post("/logout", authenticateToken, logout);

module.exports = router;
