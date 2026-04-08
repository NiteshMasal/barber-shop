const mongoose = require("mongoose");

// Appointment Schema
const appointmentSchema = new mongoose.Schema(
  {
    barberShopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BarberShop",
      required: true,
    },
    barberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Barber",
      required: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    appointmentDate: {
      type: Date,
      required: [true, "Appointment date is required"],
    },
    startTime: {
      type: String,
      required: [true, "Start time is required"],
    },
    endTime: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled", "rescheduled"],
      default: "pending",
    },
    notes: String,
    cancellationReason: String,
    cancelledBy: {
      type: String,
      enum: ["customer", "barber", "shop"],
      // No default - only set when appointment is cancelled
    },
    // Payment details
    amount: {
      type: Number,
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      enum: ["cash", "card", "upi", "wallet"],
      default: "cash",
    },
  },
  { timestamps: true },
);

// Prevent overlapping appointments for same barber
appointmentSchema.index(
  { barberId: 1, appointmentDate: 1, startTime: 1 },
  { unique: false },
);

module.exports = mongoose.model("Appointment", appointmentSchema);
