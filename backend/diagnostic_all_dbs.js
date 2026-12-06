import mongoose from "mongoose";
import User from "./src/models/User.model.js";
import StudentProfile from "./src/models/StudentProfile.model.js";

async function diagnosticAll() {
  const uri = "mongodb://127.0.0.1:27017/neetvault";
  await mongoose.connect(uri);
  console.log("Connected to:", uri);

  const users = await User.find({}).select("+password");
  console.log(`Total users in ${uri}:`, users.length);
  for (const u of users) {
    console.log(`- ${u.email} | Role: ${u.role} | Active: ${u.isActive} | Verified: ${u.isVerified} | HasPass: ${!!u.password}`);
    if (u.role === "student") {
      const p = await StudentProfile.findOne({ user: u._id });
      console.log(`  StudentProfile: ${!!p}`);
    }
  }

  await mongoose.disconnect();
}

diagnosticAll();
