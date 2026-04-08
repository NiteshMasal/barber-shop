const Review = require("../models/Review");
const Appointment = require("../models/Appointment");
const BarberShop = require("../models/BarberShop");
const Barber = require("../models/Barber");

// Create Review
exports.createReview = async (req, res, next) => {
  try {
    const { barberShopId, barberId, appointmentId, rating, comment, photos } =
      req.body;

    if (!appointmentId) {
      return res.status(400).json({
        success: false,
        message: "Appointment is required to submit a review",
      });
    }

    // Verify that appointment exists and belongs to customer
    let isVerifiedPurchase = false;
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }
    if (appointment.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only review appointments you booked",
      });
    }
    if (appointment.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "You can only review completed appointments",
      });
    }

    if (barberShopId && appointment.barberShopId.toString() !== barberShopId) {
      return res.status(400).json({
        success: false,
        message: "Appointment does not match the selected shop",
      });
    }

    if (barberId && appointment.barberId.toString() !== barberId) {
      return res.status(400).json({
        success: false,
        message: "Appointment does not match the selected barber",
      });
    }

    isVerifiedPurchase = true;

    // Check if already reviewed this appointment
    const existingReview = await Review.findOne({
      customerId: req.user.id,
      appointmentId,
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this",
      });
    }

    const review = new Review({
      barberShopId: appointment.barberShopId,
      barberId: appointment.barberId || null,
      customerId: req.user.id,
      appointmentId,
      rating,
      comment,
      photos: photos || [],
      isVerifiedPurchase,
    });

    await review.save();

    // Update shop/barber rating
    const allReviews = await Review.find({ barberShopId });
    const avgRating =
      allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await BarberShop.findByIdAndUpdate(appointment.barberShopId, {
      rating: Math.round(avgRating * 10) / 10,
      reviewCount: allReviews.length,
    });

    if (appointment.barberId) {
      const barberReviews = await Review.find({
        barberId: appointment.barberId,
      });
      const barberAvgRating =
        barberReviews.reduce((sum, r) => sum + r.rating, 0) /
        barberReviews.length;

      await Barber.findByIdAndUpdate(appointment.barberId, {
        rating: Math.round(barberAvgRating * 10) / 10,
        reviewCount: barberReviews.length,
      });
    }

    res.status(201).json({
      success: true,
      message: "Review posted successfully",
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

// Get reviews for a shop
exports.getShopReviews = async (req, res, next) => {
  try {
    const { barberShopId } = req.params;
    const { page = 1, limit = 10, sortBy = "recent" } = req.query;

    const skip = (page - 1) * limit;

    let sortOption = { createdAt: -1 };
    if (sortBy === "rating-high") sortOption = { rating: -1 };
    if (sortBy === "rating-low") sortOption = { rating: 1 };

    const reviews = await Review.find({
      barberShopId,
      barberId: null, // Shop reviews only
      isActive: true,
    })
      .populate("customerId", "fullName profileImage")
      .skip(skip)
      .limit(parseInt(limit))
      .sort(sortOption);

    const total = await Review.countDocuments({
      barberShopId,
      barberId: null,
      isActive: true,
    });

    res.json({
      success: true,
      data: reviews,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get reviews for a barber
exports.getBarberReviews = async (req, res, next) => {
  try {
    const { barberId } = req.params;
    const { page = 1, limit = 10, sortBy = "recent" } = req.query;

    const skip = (page - 1) * limit;

    let sortOption = { createdAt: -1 };
    if (sortBy === "rating-high") sortOption = { rating: -1 };
    if (sortBy === "rating-low") sortOption = { rating: 1 };

    const reviews = await Review.find({
      barberId,
      isActive: true,
    })
      .populate("customerId", "fullName profileImage")
      .skip(skip)
      .limit(parseInt(limit))
      .sort(sortOption);

    const total = await Review.countDocuments({
      barberId,
      isActive: true,
    });

    res.json({
      success: true,
      data: reviews,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get current customer's reviews
exports.getCustomerReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ customerId: req.user.id })
      .select("appointmentId barberId barberShopId rating comment createdAt")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

// Update Review
exports.updateReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rating, comment, photos } = req.body;

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    // Check authorization
    if (review.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only edit your own reviews",
      });
    }

    review.rating = rating || review.rating;
    review.comment = comment || review.comment;
    review.photos = photos || review.photos;
    await review.save();

    // Recalculate shop/barber rating
    const allReviews = await Review.find({ barberShopId: review.barberShopId });
    const avgRating =
      allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await BarberShop.findByIdAndUpdate(review.barberShopId, {
      rating: Math.round(avgRating * 10) / 10,
    });

    if (review.barberId) {
      const barberReviews = await Review.find({ barberId: review.barberId });
      const barberAvgRating =
        barberReviews.reduce((sum, r) => sum + r.rating, 0) /
        barberReviews.length;

      await Barber.findByIdAndUpdate(review.barberId, {
        rating: Math.round(barberAvgRating * 10) / 10,
        reviewCount: barberReviews.length,
      });
    }

    res.json({
      success: true,
      message: "Review updated successfully",
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Review
exports.deleteReview = async (req, res, next) => {
  try {
    const { id } = req.params;

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    // Check authorization
    if (
      review.customerId.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this review",
      });
    }

    await Review.findByIdAndDelete(id);

    // Recalculate shop rating
    const allReviews = await Review.find({ barberShopId: review.barberShopId });
    if (allReviews.length > 0) {
      const avgRating =
        allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
      await BarberShop.findByIdAndUpdate(review.barberShopId, {
        rating: Math.round(avgRating * 10) / 10,
        reviewCount: allReviews.length,
      });
    } else {
      await BarberShop.findByIdAndUpdate(review.barberShopId, {
        rating: 0,
        reviewCount: 0,
      });
    }

    if (review.barberId) {
      const barberReviews = await Review.find({ barberId: review.barberId });
      if (barberReviews.length > 0) {
        const barberAvgRating =
          barberReviews.reduce((sum, r) => sum + r.rating, 0) /
          barberReviews.length;
        await Barber.findByIdAndUpdate(review.barberId, {
          rating: Math.round(barberAvgRating * 10) / 10,
          reviewCount: barberReviews.length,
        });
      } else {
        await Barber.findByIdAndUpdate(review.barberId, {
          rating: 0,
          reviewCount: 0,
        });
      }
    }

    res.json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Mark review as helpful
exports.markHelpful = async (req, res, next) => {
  try {
    const { id } = req.params;

    const review = await Review.findByIdAndUpdate(
      id,
      { $inc: { helpful: 1 } },
      { new: true },
    );

    res.json({
      success: true,
      message: "Review marked as helpful",
      data: review,
    });
  } catch (error) {
    next(error);
  }
};
