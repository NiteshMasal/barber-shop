const mongoose = require("mongoose");

// Service Schema
const serviceSchema = new mongoose.Schema(
  {
    barberShopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BarberShop",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Service name is required"],
    },
    description: String,
    category: {
      type: String,
      default: "General",
      trim: true,
    },
    duration: {
      type: Number,
      required: true,
      default: 30, // in minutes
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: 0,
    },
    image: String,
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Service", serviceSchema);
