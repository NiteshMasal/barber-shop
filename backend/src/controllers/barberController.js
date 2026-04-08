const Barber = require("../models/Barber");
const BarberShop = require("../models/BarberShop");
const User = require("../models/User");

// Add Barber to Shop (Owner only)
exports.addBarber = async (req, res, next) => {
  try {
    const { userId, email, fullName, phone, barberShopId, specialization, experience } = req.body;

    // Verify shop ownership
    const shop = await BarberShop.findById(barberShopId);
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Barber shop not found",
      });
    }

    if (shop.ownerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to add barbers to this shop",
      });
    }

    let user;
    let generatedPassword = null;
    
    // If userId is provided, use it; otherwise, find or create user by email
    if (userId) {
      user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }
    } else if (email) {
      // Find existing user by email
      user = await User.findOne({ email: email.toLowerCase() });
      
      // If user doesn't exist and we have required fields, create new user
      if (!user) {
        if (!fullName || !phone) {
          return res.status(400).json({
            success: false,
            message: "Full name and phone are required to create a new user",
          });
        }
        
        // Generate a temporary password (user should reset it)
        // Generate a more secure random password
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        generatedPassword = Array.from({ length: 12 }, () => 
          chars.charAt(Math.floor(Math.random() * chars.length))
        ).join("");
        
        // Don't hash the password here - let the User model's pre-save hook handle it
        user = new User({
          fullName,
          email: email.toLowerCase(),
          phone,
          password: generatedPassword, // Pass plain password - will be hashed by pre-save hook
          role: "barber",
        });
        await user.save();
      }
    } else {
      return res.status(400).json({
        success: false,
        message: "Either userId or email must be provided",
      });
    }

    // Check if barber already exists in shop
    const existingBarber = await Barber.findOne({ userId: user._id, barberShopId });
    if (existingBarber) {
      return res.status(400).json({
        success: false,
        message: "This user is already a barber in your shop",
      });
    }

    const barber = new Barber({
      userId: user._id, // Use the user._id from the found/created user
      barberShopId,
      specialization: specialization || [],
      experience: experience || 0,
      temporaryPassword: generatedPassword, // Store password temporarily
      availability: {
        monday: [],
        tuesday: [],
        wednesday: [],
        thursday: [],
        friday: [],
        saturday: [],
        sunday: [],
      },
    });

    await barber.save();

    // Add barber to shop's barbers array
    shop.barbers.push(barber._id);
    await shop.save();

    // Update user's barberShopId
    user.barberShopId = barberShopId;
    await user.save();

    // Populate the barber data for response
    const populatedBarber = await Barber.findById(barber._id)
      .populate("userId", "fullName email phone profileImage");

    res.status(201).json({
      success: true,
      message: "Barber added to shop successfully",
      data: {
        barber: populatedBarber,
        password: generatedPassword, // Return password only if user was created
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get all barbers for a shop
exports.getBarbersByShop = async (req, res, next) => {
  try {
    const { barberShopId } = req.params;

    // Verify shop exists
    const shop = await BarberShop.findById(barberShopId);
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Barber shop not found",
      });
    }

    // Check if user is the owner (to return passwords)
    const isOwner = req.user && shop.ownerId.toString() === req.user.id;

    // Build query
    let query = Barber.find({ barberShopId, isActive: true });
    
    // Include password only for owner
    if (isOwner) {
      query = query.select("+temporaryPassword");
    }

    const barbers = await query
      .populate("userId", "fullName email phone profileImage")
      .populate("barberShopId", "name");

    res.json({
      success: true,
      data: barbers,
    });
  } catch (error) {
    next(error);
  }
};

// Get single barber
exports.getBarberById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const barber = await Barber.findById(id)
      .populate("userId", "fullName email phone profileImage rating")
      .populate("barberShopId", "name address city");

    if (!barber) {
      return res.status(404).json({
        success: false,
        message: "Barber not found",
      });
    }

    res.json({
      success: true,
      data: barber,
    });
  } catch (error) {
    next(error);
  }
};

// Update Barber Profile (Barber or Owner)
exports.updateBarberProfile = async (req, res, next) => {
  try {
    const { id } = req.params;
    const barber = await Barber.findById(id);

    if (!barber) {
      return res.status(404).json({
        success: false,
        message: "Barber not found",
      });
    }

    // Check authorization (barber themselves or shop owner)
    if (
      barber.userId.toString() !== req.user.id &&
      barber.barberShopId.ownerId?.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this profile",
      });
    }

    const { specialization, experience, availability } = req.body;

    const updatedBarber = await Barber.findByIdAndUpdate(
      id,
      {
        ...(specialization && { specialization }),
        ...(experience !== undefined && { experience }),
        ...(availability && { availability }),
      },
      { new: true, runValidators: true },
    );

    res.json({
      success: true,
      message: "Barber profile updated successfully",
      data: updatedBarber,
    });
  } catch (error) {
    next(error);
  }
};

// Update Barber Availability
exports.updateAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { day, slots } = req.body; // slots: [{ startTime, endTime }, ...]

    const barber = await Barber.findById(id);
    if (!barber) {
      return res.status(404).json({
        success: false,
        message: "Barber not found",
      });
    }

    // Check authorization
    if (barber.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this availability",
      });
    }

    const validDays = [
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
      "sunday",
    ];
    if (!validDays.includes(day)) {
      return res.status(400).json({
        success: false,
        message: "Invalid day",
      });
    }

    barber.availability[day] = slots;
    await barber.save();

    res.json({
      success: true,
      message: "Availability updated successfully",
      data: barber,
    });
  } catch (error) {
    next(error);
  }
};

// Remove Barber from Shop (Owner only)
exports.removeBarber = async (req, res, next) => {
  try {
    const { id } = req.params;
    const barber = await Barber.findById(id);

    if (!barber) {
      return res.status(404).json({
        success: false,
        message: "Barber not found",
      });
    }

    // Verify shop ownership
    const shop = await BarberShop.findById(barber.barberShopId);
    if (shop.ownerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to remove this barber",
      });
    }

    await Barber.findByIdAndDelete(id);

    // Remove from shop's barbers array
    shop.barbers.pull(id);
    await shop.save();

    res.json({
      success: true,
      message: "Barber removed successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Reset Barber Password (Owner only)
exports.resetBarberPassword = async (req, res, next) => {
  try {
    const { id } = req.params;
    const barber = await Barber.findById(id);

    if (!barber) {
      return res.status(404).json({
        success: false,
        message: "Barber not found",
      });
    }

    // Verify shop ownership
    const shop = await BarberShop.findById(barber.barberShopId);
    if (shop.ownerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to reset this barber's password",
      });
    }

    // Get user
    const user = await User.findById(barber.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Generate new password
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const newPassword = Array.from({ length: 12 }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length))
    ).join("");

    // Update user password (let User model's pre-save hook handle hashing)
    user.password = newPassword;
    await user.save();

    // Store temporary password in barber record
    barber.temporaryPassword = newPassword;
    await barber.save();

    res.json({
      success: true,
      message: "Password reset successfully",
      data: {
        password: newPassword,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get barber's upcoming appointments
exports.getBarberAppointments = async (req, res, next) => {
  try {
    const { id } = req.params;
    const barber = await Barber.findById(id);

    if (!barber) {
      return res.status(404).json({
        success: false,
        message: "Barber not found",
      });
    }

    const Appointment = require("../models/Appointment");
    const appointments = await Appointment.find({
      barberId: id,
      appointmentDate: { $gte: new Date() },
    })
      .populate("customerId", "fullName email phone")
      .populate("serviceId", "name duration price")
      .sort({ appointmentDate: 1 });

    res.json({
      success: true,
      data: appointments,
    });
  } catch (error) {
    next(error);
  }
};
