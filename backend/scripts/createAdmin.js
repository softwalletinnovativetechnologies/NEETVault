import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../src/models/User.model.js";

dotenv.config();

const createAdmin = async () => {
  try {
    // Connect MongoDB
    await mongoose.connect(process.env.MONGO_URI);

    console.log("✅ MongoDB Connected");

    const adminEmail = "admin@neetvault.com";

    // Check if admin already exists
    const existingAdmin = await User.findOne({
      email: adminEmail,
    });

    if (existingAdmin) {
      console.log("❌ User with this email already exists.");

      await mongoose.connection.close();
      process.exit(1);
    }

    // Create Admin
    const admin = await User.create({
      fullName: "NEETVault Admin",
      email: adminEmail,
      phone: "9999999999",
      password: "Admin@12345",
      role: "admin",
      isVerified: true,
      status: "active",
    });

    console.log("\n=================================");
    console.log("🎉 ADMIN CREATED SUCCESSFULLY");
    console.log("=================================");
    console.log("Email    :", admin.email);
    console.log("Password : Admin@12345");
    console.log("Role     :", admin.role);
    console.log("=================================\n");

    await mongoose.connection.close();

    process.exit(0);
  } catch (error) {
    console.error("\n❌ ADMIN CREATION FAILED");
    console.error(error);

    await mongoose.connection.close();

    process.exit(1);
  }
};

createAdmin();
