const mongoose = require("mongoose");

// Payment Schema (Optional - for tracking payments)
const paymentSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "INR",
    },
    method: {
      type: String,
      enum: ["cash", "card", "upi", "wallet"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "processing", "success", "failed", "refunded"],
      default: "pending",
    },
    transactionId: String,
    paymentGateway: {
      type: String,
      enum: ["stripe", "razorpay", "paypal", "manual"],
      default: "manual",
    },
    metadata: mongoose.Schema.Types.Mixed, // Store gateway-specific response
    failureReason: String,
  },
  { timestamps: true },
);

module.exports = mongoose.model("Payment", paymentSchema);
