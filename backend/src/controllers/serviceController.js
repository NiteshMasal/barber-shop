const Service = require("../models/Service");
const BarberShop = require("../models/BarberShop");

// Create Service (Owner only)
exports.createService = async (req, res, next) => {
  try {
    const {
      barberShopId,
      name,
      description,
      duration,
      price,
      image,
      category,
    } = req.body;

    const shop = await BarberShop.findById(barberShopId);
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
        message: "You are not authorized to add services to this shop",
      });
    }

    const service = new Service({
      barberShopId,
      name,
      description,
      category: category || "General",
      duration: duration || 30,
      price,
      image,
    });

    await service.save();

    // Add service to shop's services array
    shop.services.push(service._id);
    await shop.save();

    res.status(201).json({
      success: true,
      message: "Service created successfully",
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

// Get all services for a shop
exports.getServicesByShop = async (req, res, next) => {
  try {
    const { barberShopId } = req.params;

    const services = await Service.find({
      barberShopId,
      isActive: true,
    });

    res.json({
      success: true,
      data: services,
    });
  } catch (error) {
    next(error);
  }
};

// Get single service
exports.getServiceById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const service = await Service.findById(id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    res.json({
      success: true,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

// Update Service (Owner only)
exports.updateService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const service = await Service.findById(id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    // Verify ownership
    const shop = await BarberShop.findById(service.barberShopId);
    if (shop.ownerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this service",
      });
    }

    const { name, description, duration, price, image, isActive, category } =
      req.body;

    const updatedService = await Service.findByIdAndUpdate(
      id,
      {
        ...(name && { name }),
        ...(description && { description }),
        ...(category && { category }),
        ...(duration && { duration }),
        ...(price !== undefined && { price }),
        ...(image && { image }),
        ...(isActive !== undefined && { isActive }),
      },
      { new: true, runValidators: true },
    );

    res.json({
      success: true,
      message: "Service updated successfully",
      data: updatedService,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Service (Owner only)
exports.deleteService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const service = await Service.findById(id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    // Verify ownership
    const shop = await BarberShop.findById(service.barberShopId);
    if (shop.ownerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this service",
      });
    }

    await Service.findByIdAndDelete(id);

    // Remove from shop's services array
    shop.services.pull(id);
    await shop.save();

    res.json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
