const BarberShop = require("../models/BarberShop");
const Service = require("../models/Service");
const User = require("../models/User");
const Review = require("../models/Review");
const { sortShopsByCategoryRating } = require("../algorithms/mergeSort");

// Create Barber Shop (Owner only)
exports.createBarberShop = async (req, res, next) => {
  try {
    const { name, description, phone, email, location, openingHours } =
      req.body;

    // Check if owner already has a shop
    const existingShop = await BarberShop.findOne({ ownerId: req.user.id });
    if (existingShop) {
      return res.status(400).json({
        success: false,
        message: "You already have a barber shop",
      });
    }

    const barberShop = new BarberShop({
      name,
      description,
      phone,
      email,
      location,
      openingHours,
      ownerId: req.user.id,
    });

    await barberShop.save();

    res.status(201).json({
      success: true,
      message: "Barber shop created successfully",
      data: barberShop,
    });
  } catch (error) {
    next(error);
  }
};

// Get all barber shops (with filters)
exports.getAllBarberShops = async (req, res, next) => {
  try {
    const { city, rating, search, category, page = 1, limit = 10 } = req.query;

    let filter = { isActive: true };

    if (city) {
      filter["location.city"] = { $regex: city, $options: "i" };
    }

    if (rating) {
      filter.rating = { $gte: parseFloat(rating) };
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const baseQuery = BarberShop.find(filter)
      .populate("ownerId", "fullName email phone")
      .populate("services")
      .populate("barbers")
      .sort({ createdAt: -1 });

    const shops = category
      ? await baseQuery
      : await baseQuery.skip(skip).limit(parseInt(limit));

    if (category) {
      const shopIds = shops.map((shop) => shop._id);
      const reviews = await Review.find({
        barberShopId: { $in: shopIds },
        appointmentId: { $ne: null },
        isActive: true,
      })
        .populate({
          path: "appointmentId",
          select: "serviceId",
          populate: { path: "serviceId", select: "category" },
        })
        .lean();

      const normalizedCategory = category.trim().toLowerCase();
      const ratingsByShop = new Map();

      reviews.forEach((review) => {
        const reviewCategory = review.appointmentId?.serviceId?.category;
        if (!reviewCategory) return;
        if (reviewCategory.trim().toLowerCase() !== normalizedCategory) return;

        const shopKey = review.barberShopId.toString();
        const current = ratingsByShop.get(shopKey) || { total: 0, count: 0 };
        current.total += review.rating;
        current.count += 1;
        ratingsByShop.set(shopKey, current);
      });

      const enrichedShops = shops.map((shop) => {
        const key = shop._id.toString();
        const stats = ratingsByShop.get(key) || { total: 0, count: 0 };
        const categoryRating = stats.count ? stats.total / stats.count : 0;
        const categoryReviewCount = stats.count;

        return {
          ...shop.toObject(),
          categoryRating: Math.round(categoryRating * 10) / 10,
          categoryReviewCount,
        };
      });

      const sortedByCategory = sortShopsByCategoryRating(enrichedShops);
      const pagedShops = sortedByCategory.slice(skip, skip + parseInt(limit));

      return res.json({
        success: true,
        data: pagedShops,
        pagination: {
          total: sortedByCategory.length,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(sortedByCategory.length / limit),
        },
      });
    }

    const total = await BarberShop.countDocuments(filter);

    res.json({
      success: true,
      data: shops,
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

// Get barber shop by ID
exports.getBarberShopById = async (req, res, next) => {
  try {
    const shop = await BarberShop.findById(req.params.id)
      .populate("ownerId", "fullName email phone")
      .populate({
        path: "services",
        select: "name description duration price image",
      })
      .populate({
        path: "barbers",
        select: "userId specialization experience rating",
        populate: { path: "userId", select: "fullName profileImage rating" },
      });

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Barber shop not found",
      });
    }

    res.json({
      success: true,
      data: shop,
    });
  } catch (error) {
    next(error);
  }
};

// Update Barber Shop (Owner only)
exports.updateBarberShop = async (req, res, next) => {
  try {
    const { id } = req.params;
    const shop = await BarberShop.findById(id);

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Barber shop not found",
      });
    }

    // Check if user is the owner
    if (shop.ownerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this shop",
      });
    }

    const { name, description, phone, email, location, openingHours } =
      req.body;

    const updatedShop = await BarberShop.findByIdAndUpdate(
      id,
      {
        ...(name && { name }),
        ...(description && { description }),
        ...(phone && { phone }),
        ...(email && { email }),
        ...(location && { location }),
        ...(openingHours && { openingHours }),
      },
      { new: true, runValidators: true },
    );

    res.json({
      success: true,
      message: "Barber shop updated successfully",
      data: updatedShop,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Barber Shop (Owner/Admin)
exports.deleteBarberShop = async (req, res, next) => {
  try {
    const { id } = req.params;
    const shop = await BarberShop.findById(id);

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Barber shop not found",
      });
    }

    // Check if user is the owner or admin
    if (shop.ownerId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this shop",
      });
    }

    await BarberShop.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "Barber shop deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Get owner's barber shop
exports.getOwnerShop = async (req, res, next) => {
  try {
    const shop = await BarberShop.findOne({ ownerId: req.user.id })
      .populate("services")
      .populate("barbers");

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Barber shop not found",
      });
    }

    res.json({
      success: true,
      data: shop,
    });
  } catch (error) {
    next(error);
  }
};
