import mongoose from "mongoose";
import User from "./src/models/User.model.js";
import StudentProfile from "./src/models/StudentProfile.model.js";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
dotenv.config();

async function inspectAndTest() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB:", process.env.MONGO_URI);

  const emails = ["admin@neetvault.com", "teststudent@gmail.com"];

  for (const email of emails) {
    console.log(`\n========================================`);
    console.log(`Inspecting: ${email}`);
    console.log(`========================================`);

    const users = await User.find({ email }).select("+password");
    console.log(`Duplicate check: Found ${users.length} record(s)`);

    for (const u of users) {
      console.log(`ID: ${u._id}`);
      console.log(`Full Name: ${u.fullName}`);
      console.log(`Role: ${u.role}`);
      console.log(`Status: ${u.status}`);
      console.log(`IsActive: ${u.isActive}`);
      console.log(`IsVerified: ${u.isVerified}`);
      console.log(`Has Password: ${!!u.password} (length: ${u.password?.length})`);

      if (u.role === "student") {
        const profile = await StudentProfile.findOne({ user: u._id });
        console.log(`StudentProfile exists: ${!!profile} (ID: ${profile?._id})`);
      }
    }
  }

  await mongoose.disconnect();
}

inspectAndTest();
