const Appointment = require("../models/Appointment");
const Barber = require("../models/Barber");
const Service = require("../models/Service");
const BarberShop = require("../models/BarberShop");

// Import custom algorithms for efficient data processing
const { sortAppointmentsByDateTime } = require("../algorithms/mergeSort");
const { sortTimeSlots } = require("../algorithms/mergeSort");
const { isTimeSlotAvailable, findClosestTimeSlot } = require("../algorithms/binarySearch");

// Check if time slot is available (Helper function)
const checkAvailability = async (
  barberId,
  appointmentDate,
  startTime,
  endTime,
) => {
  const dateStr = new Date(appointmentDate).toDateString();

  // Check for conflicts with existing appointments
  const conflict = await Appointment.findOne({
    barberId,
    appointmentDate: {
      $gte: new Date(dateStr),
      $lt: new Date(new Date(dateStr).getTime() + 24 * 60 * 60 * 1000),
    },
    status: { $in: ["confirmed", "completed"] },
  });

  if (conflict) {
    // Check if times overlap
    const existingStart = parseInt(conflict.startTime.replace(":", ""));
    const existingEnd = parseInt(conflict.endTime.replace(":", ""));
    const newStart = parseInt(startTime.replace(":", ""));
    const newEnd = parseInt(endTime.replace(":", ""));

    if (
      (newStart >= existingStart && newStart < existingEnd) ||
      (newEnd > existingStart && newEnd <= existingEnd) ||
      (newStart <= existingStart && newEnd >= existingEnd)
    ) {
      return false;
    }
  }

  return true;
};

// Create Appointment
exports.createAppointment = async (req, res, next) => {
  try {
    const {
      barberShopId,
      barberId,
      serviceId,
      appointmentDate,
      startTime,
      notes,
    } = req.body;

    // Validate barber shop exists
    const shop = await BarberShop.findById(barberShopId);
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Barber shop not found",
      });
    }

    // Validate barber exists and belongs to shop
    const barber = await Barber.findById(barberId);
    if (!barber || barber.barberShopId.toString() !== barberShopId) {
      return res.status(404).json({
        success: false,
        message: "Barber not found in this shop",
      });
    }

    // Validate service exists and belongs to shop
    const service = await Service.findById(serviceId);
    if (!service || service.barberShopId.toString() !== barberShopId) {
      return res.status(404).json({
        success: false,
        message: "Service not found in this shop",
      });
    }

    // Calculate end time based on service duration
    const [hours, minutes] = startTime.split(":").map(Number);
    const endDate = new Date(`${appointmentDate} ${startTime}`);
    endDate.setMinutes(endDate.getMinutes() + service.duration);
    const endTime = `${String(endDate.getHours()).padStart(2, "0")}:${String(endDate.getMinutes()).padStart(2, "0")}`;

    // Check availability
    const isAvailable = await checkAvailability(
      barberId,
      appointmentDate,
      startTime,
      endTime,
    );
    if (!isAvailable) {
      return res.status(400).json({
        success: false,
        message: "This time slot is not available",
      });
    }

    const appointment = new Appointment({
      barberShopId,
      barberId,
      customerId: req.user.id,
      serviceId,
      appointmentDate: new Date(appointmentDate),
      startTime,
      endTime,
      notes,
      amount: service.price,
      status: "pending",
      paymentStatus: "pending",
    });

    await appointment.save();

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

// Get available time slots for a barber
exports.getAvailableSlots = async (req, res, next) => {
  try {
    const { barberId, appointmentDate } = req.query;

    const barber = await Barber.findById(barberId);
    if (!barber) {
      return res.status(404).json({
        success: false,
        message: "Barber not found",
      });
    }

    const date = new Date(appointmentDate);
    const dayName = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ][date.getDay()];

    const dayAvailability = barber.availability[dayName];
    if (!dayAvailability || dayAvailability.length === 0) {
      return res.json({
        success: true,
        data: [],
        message: "Barber not available on this day",
      });
    }

    // Get all appointments for this day
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const appointments = await Appointment.find({
      barberId,
      appointmentDate: { $gte: dayStart, $lte: dayEnd },
      status: { $in: ["confirmed", "completed"] },
    });

    // Generate available slots (assuming 30-minute slots)
    const slots = [];
    dayAvailability.forEach((slot) => {
      const [startHour, startMin] = slot.startTime.split(":").map(Number);
      const [endHour, endMin] = slot.endTime.split(":").map(Number);

      let currentTime = startHour * 60 + startMin;
      const endTime = endHour * 60 + endMin;

      while (currentTime + 30 <= endTime) {
        const slotStart = `${String(Math.floor(currentTime / 60)).padStart(2, "0")}:${String(currentTime % 60).padStart(2, "0")}`;
        const slotEnd = `${String(Math.floor((currentTime + 30) / 60)).padStart(2, "0")}:${String((currentTime + 30) % 60).padStart(2, "0")}`;

        // Check if slot is booked
        const isBooked = appointments.some((apt) => {
          const aptStart = parseInt(apt.startTime.replace(":", ""));
          const aptEnd = parseInt(apt.endTime.replace(":", ""));
          const slotStartNum = parseInt(slotStart.replace(":", ""));
          return slotStartNum >= aptStart && slotStartNum < aptEnd;
        });

        if (!isBooked) {
          slots.push({ startTime: slotStart, endTime: slotEnd });
        }

        currentTime += 30;
      }
    });

    // ALGORITHM IMPLEMENTATION: Use Merge Sort to arrange time slots in chronological order
    // This ensures O(n log n) performance instead of O(n²) for large datasets
    const sortedSlots = sortTimeSlots(slots);

    res.json({
      success: true,
      data: sortedSlots,
      message: `Found ${sortedSlots.length} available slots (sorted using Merge Sort algorithm)`,
    });
  } catch (error) {
    next(error);
  }
};

// Get customer's appointments
exports.getCustomerAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ customerId: req.user.id })
      .populate("barberShopId", "name address")
      .populate("barberId", "userId")
      .populate({
        path: "barberId",
        select: "userId",
        populate: { path: "userId", select: "fullName" },
      })
      .populate("serviceId", "name duration price");

    // ALGORITHM IMPLEMENTATION: Use Merge Sort to efficiently sort appointments by date and time
    // Merge Sort provides O(n log n) performance and is stable (maintains order of equal elements)
    const sortedAppointments = sortAppointmentsByDateTime(appointments);

    res.json({
      success: true,
      data: sortedAppointments,
      message: `Retrieved ${sortedAppointments.length} appointments (sorted using Merge Sort algorithm)`,
    });
  } catch (error) {
    next(error);
  }
};

// Get shop's appointments (Owner view)
exports.getShopAppointments = async (req, res, next) => {
  try {
    const { barberShopId } = req.params;

    // Verify shop ownership
    const shop = await BarberShop.findById(barberShopId);
    if (!shop || shop.ownerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this shop's appointments",
      });
    }

    const appointments = await Appointment.find({ barberShopId })
      .populate("customerId", "fullName email phone")
      .populate("barberId", "userId")
      .populate({
        path: "barberId",
        select: "userId",
        populate: { path: "userId", select: "fullName" },
      })
      .populate("serviceId", "name duration price");

    // ALGORITHM IMPLEMENTATION: Use Merge Sort for efficient appointment sorting
    // This is especially important for shops with hundreds of appointments
    const sortedAppointments = sortAppointmentsByDateTime(appointments);

    res.json({
      success: true,
      data: sortedAppointments,
      message: `Retrieved ${sortedAppointments.length} shop appointments (sorted using Merge Sort algorithm)`,
    });
  } catch (error) {
    next(error);
  }
};

// Update Appointment Status
exports.updateAppointmentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    const barber = await Barber.findById(appointment.barberId);
    const shop = await BarberShop.findById(barber.barberShopId);

    // Authorization check
    if (
      shop.ownerId.toString() !== req.user.id &&
      barber.userId.toString() !== req.user.id &&
      appointment.customerId.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this appointment",
      });
    }

    // Validate status transition
    const validStatuses = [
      "confirmed",
      "completed",
      "cancelled",
      "rescheduled",
    ];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    appointment.status = status;
    if (status === "cancelled") {
      // Map user role to cancelledBy enum value
      // cancelledBy enum: ["customer", "barber", "shop"]
      // user.role can be: "customer", "barber", "owner"
      const roleMap = {
        customer: "customer",
        barber: "barber",
        owner: "shop", // Owner represents the shop
      };
      appointment.cancelledBy = roleMap[req.user.role] || "customer";
    }
    await appointment.save();

    res.json({
      success: true,
      message: "Appointment updated successfully",
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

// Cancel Appointment
exports.cancelAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Check authorization (customer, barber, or shop owner)
    const barber = await Barber.findById(appointment.barberId);
    const shop = await BarberShop.findById(barber.barberShopId);

    if (
      appointment.customerId.toString() !== req.user.id &&
      barber.userId.toString() !== req.user.id &&
      shop.ownerId.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to cancel this appointment",
      });
    }

    appointment.status = "cancelled";
    appointment.cancellationReason = reason;
    // Map user role to cancelledBy enum value
    // cancelledBy enum: ["customer", "barber", "shop"]
    // user.role can be: "customer", "barber", "owner"
    const roleMap = {
      customer: "customer",
      barber: "barber",
      owner: "shop", // Owner represents the shop
    };
    appointment.cancelledBy = roleMap[req.user.role] || "customer";
    await appointment.save();

    res.json({
      success: true,
      message: "Appointment cancelled successfully",
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

// Reschedule Appointment
exports.rescheduleAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { newAppointmentDate, newStartTime } = req.body;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Authorization check
    if (appointment.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to reschedule this appointment",
      });
    }

    // Get service to calculate end time
    const service = await Service.findById(appointment.serviceId);
    const [hours, minutes] = newStartTime.split(":").map(Number);
    const endDate = new Date(`${newAppointmentDate} ${newStartTime}`);
    endDate.setMinutes(endDate.getMinutes() + service.duration);
    const newEndTime = `${String(endDate.getHours()).padStart(2, "0")}:${String(endDate.getMinutes()).padStart(2, "0")}`;

    // Check availability
    const isAvailable = await checkAvailability(
      appointment.barberId,
      newAppointmentDate,
      newStartTime,
      newEndTime,
    );
    if (!isAvailable) {
      return res.status(400).json({
        success: false,
        message: "This time slot is not available",
      });
    }

    appointment.appointmentDate = new Date(newAppointmentDate);
    appointment.startTime = newStartTime;
    appointment.endTime = newEndTime;
    appointment.status = "rescheduled";
    await appointment.save();

    res.json({
      success: true,
      message: "Appointment rescheduled successfully",
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

// Find closest available time slot using Binary Search Algorithm
// ALGORITHM DEMONSTRATION: This endpoint showcases the Binary Search algorithm
exports.findClosestAvailableSlot = async (req, res, next) => {
  try {
    const { barberId, appointmentDate, desiredTime } = req.query;

    if (!barberId || !appointmentDate || !desiredTime) {
      return res.status(400).json({
        success: false,
        message: "Please provide barberId, appointmentDate, and desiredTime",
      });
    }

    const barber = await Barber.findById(barberId);
    if (!barber) {
      return res.status(404).json({
        success: false,
        message: "Barber not found",
      });
    }

    const date = new Date(appointmentDate);
    const dayName = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ][date.getDay()];

    const dayAvailability = barber.availability[dayName];
    if (!dayAvailability || dayAvailability.length === 0) {
      return res.json({
        success: true,
        data: null,
        message: "Barber not available on this day",
      });
    }

    // Get all appointments for this day
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const appointments = await Appointment.find({
      barberId,
      appointmentDate: { $gte: dayStart, $lte: dayEnd },
      status: { $in: ["confirmed", "completed"] },
    });

    // Generate available slots
    const slots = [];
    dayAvailability.forEach((slot) => {
      const [startHour, startMin] = slot.startTime.split(":").map(Number);
      const [endHour, endMin] = slot.endTime.split(":").map(Number);

      let currentTime = startHour * 60 + startMin;
      const endTime = endHour * 60 + endMin;

      while (currentTime + 30 <= endTime) {
        const slotStart = `${String(Math.floor(currentTime / 60)).padStart(2, "0")}:${String(currentTime % 60).padStart(2, "0")}`;
        const slotEnd = `${String(Math.floor((currentTime + 30) / 60)).padStart(2, "0")}:${String((currentTime + 30) % 60).padStart(2, "0")}`;

        const isBooked = appointments.some((apt) => {
          const aptStart = parseInt(apt.startTime.replace(":", ""));
          const aptEnd = parseInt(apt.endTime.replace(":", ""));
          const slotStartNum = parseInt(slotStart.replace(":", ""));
          return slotStartNum >= aptStart && slotStartNum < aptEnd;
        });

        if (!isBooked) {
          slots.push({ startTime: slotStart, endTime: slotEnd });
        }

        currentTime += 30;
      }
    });

    // ALGORITHM IMPLEMENTATION: First, sort slots using Merge Sort
    const sortedSlots = sortTimeSlots(slots);

    // ALGORITHM IMPLEMENTATION: Then use Binary Search to find closest slot
    // Binary Search is O(log n) - much faster than linear search O(n)
    const exactSlotAvailable = isTimeSlotAvailable(sortedSlots, desiredTime);
    
    if (exactSlotAvailable) {
      const exactSlot = sortedSlots.find(s => s.startTime === desiredTime);
      return res.json({
        success: true,
        data: {
          requestedTime: desiredTime,
          exactMatch: true,
          availableSlot: exactSlot,
          allSlots: sortedSlots,
        },
        message: `Exact time slot found using Binary Search algorithm (O(log n) complexity)`,
      });
    }

    // If exact time not available, find closest using modified Binary Search
    const closestSlot = findClosestTimeSlot(sortedSlots, desiredTime);

    res.json({
      success: true,
      data: {
        requestedTime: desiredTime,
        exactMatch: false,
        closestSlot: closestSlot,
        allSlots: sortedSlots,
      },
      message: `Closest time slot found using Binary Search algorithm (O(log n) complexity)`,
    });
  } catch (error) {
    next(error);
  }
};
