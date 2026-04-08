require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { connectDB } = require("./src/config/database");
const { errorHandler } = require("./src/middleware/errorHandler");
const { seedDefaultOwner } = require("./src/utils/seedData");

// Import routes
const authRoutes = require("./src/routes/authRoutes");
const barberShopRoutes = require("./src/routes/barberShopRoutes");
const barberRoutes = require("./src/routes/barberRoutes");
const serviceRoutes = require("./src/routes/serviceRoutes");
const appointmentRoutes = require("./src/routes/appointmentRoutes");
const reviewRoutes = require("./src/routes/reviewRoutes");

// Initialize Express
const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/barber-shops", barberShopRoutes);
app.use("/api/barbers", barberRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/reviews", reviewRoutes);

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Server is running" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Connect to database and start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    // Seed default shop owner on server start
    await seedDefaultOwner();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
