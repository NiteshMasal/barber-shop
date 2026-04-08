const mongoose = require("mongoose");

// Barber Schema
const barberSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    barberShopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BarberShop",
      required: true,
    },
    specialization: [String], // e.g., ['Haircut', 'Beard Trim', 'Shaving']
    experience: Number, // in years
    profileImage: String,
    bio: String,
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    availability: {
      monday: [{ startTime: String, endTime: String }],
      tuesday: [{ startTime: String, endTime: String }],
      wednesday: [{ startTime: String, endTime: String }],
      thursday: [{ startTime: String, endTime: String }],
      friday: [{ startTime: String, endTime: String }],
      saturday: [{ startTime: String, endTime: String }],
      sunday: [{ startTime: String, endTime: String }],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    totalAppointments: {
      type: Number,
      default: 0,
    },
    // Temporary password storage (for owner to share with worker)
    // This should be cleared after worker changes password
    temporaryPassword: {
      type: String,
      default: null,
      select: false, // Don't return by default for security
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Barber", barberSchema);
