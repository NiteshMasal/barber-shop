const User = require("../models/User");
const BarberShop = require("../models/BarberShop");

/**
 * Seed default shop owner account and barbershop
 * Email: owner@barbershop.com
 * Password: Shop@123
 */
const seedDefaultOwner = async () => {
  try {
    const defaultEmail = "owner@barbershop.com";
    const defaultPassword = "Shop@123";

    // Check if default owner already exists
    let existingOwner = await User.findOne({ email: defaultEmail });

    if (!existingOwner) {
      // Create default shop owner
      existingOwner = await User.create({
        fullName: "Shop Owner",
        email: defaultEmail,
        password: defaultPassword,
        phone: "+977 9800000000",
        role: "owner",
        isVerified: true,
        isActive: true,
      });

      console.log("✓ Default shop owner created successfully");
      console.log(`  Email: ${defaultEmail}`);
      console.log(`  Password: ${defaultPassword}`);
    } else {
      console.log("✓ Default shop owner already exists");
    }

    // Check if barber shop already exists for this owner
    const existingShop = await BarberShop.findOne({
      ownerId: existingOwner._id,
    });

    if (!existingShop) {
      // Create default barbershop for the owner
      const defaultShop = await BarberShop.create({
        name: "Elite Barber Shop",
        description:
          "Nepal's premier barbershop offering world-class grooming services with traditional techniques and modern style.",
        location: {
          address: "Thamel, Kathmandu, Nepal",
          city: "Kathmandu",
          state: "Kathmandu",
          pincode: "44600",
          coordinates: {
            type: "Point",
            coordinates: [85.3100, 27.7172], // [longitude, latitude] for Thamel, Kathmandu
          },
        },
        phone: "+977 01-4123456",
        email: "contact@elitebarbershop.com",
        ownerId: existingOwner._id,
        openingHours: {
          monday: { open: "09:00", close: "19:00" },
          tuesday: { open: "09:00", close: "19:00" },
          wednesday: { open: "09:00", close: "19:00" },
          thursday: { open: "09:00", close: "19:00" },
          friday: { open: "09:00", close: "19:00" },
          saturday: { open: "09:00", close: "20:00" },
          sunday: { open: "10:00", close: "18:00" },
        },
        shopImage:
          "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80",
        services: [],
        rating: 4.9,
        isActive: true,
      });

      // Update owner's barberShopId
      existingOwner.barberShopId = defaultShop._id;
      await existingOwner.save();

      console.log("✓ Default barbershop created successfully");
      console.log(`  Shop Name: ${defaultShop.name}`);
      console.log(`  Location: ${defaultShop.city}`);
      console.log("\n========================================");
      console.log("DEFAULT SHOP OWNER CREDENTIALS:");
      console.log("========================================");
      console.log(`Email:    ${defaultEmail}`);
      console.log(`Password: ${defaultPassword}`);
      console.log("========================================\n");
    } else {
      console.log("✓ Default barbershop already exists");
    }
  } catch (error) {
    console.error("Error seeding default owner:", error.message);
  }
};

module.exports = { seedDefaultOwner };
