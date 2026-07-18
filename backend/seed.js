require("dotenv").config();
const mongoose = require("mongoose");
const Employee = require("./models/Employee");

const seedSuperAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    const email = process.env.SEED_SUPER_ADMIN_EMAIL || "admin@ems.com";
    const existing = await Employee.findOne({ email });

    if (existing) {
      console.log("Super Admin already exists:", email);
      process.exit(0);
    }

    const admin = await Employee.create({
      employeeId: "EMP0001",
      name: "Super Admin",
      email,
      phone: "9999999999",
      password: process.env.SEED_SUPER_ADMIN_PASSWORD || "Admin@123",
      department: "Administration",
      designation: "Super Administrator",
      salary: 100000,
      joiningDate: new Date(),
      status: "active",
      role: "super_admin",
    });

    console.log("Super Admin created successfully:");
    console.log("  Email:", admin.email);
    console.log("  Password:", process.env.SEED_SUPER_ADMIN_PASSWORD || "Admin@123");
    process.exit(0);
  } catch (error) {
    console.error("Seeding error:", error.message);
    process.exit(1);
  }
};

seedSuperAdmin();
