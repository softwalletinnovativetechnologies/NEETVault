import mongoose from "mongoose";
import User from "./src/models/User.model.js";
import bcrypt from "bcrypt";

async function verifyLogins() {
  const uri = "mongodb://127.0.0.1:27017/neetvault";
  await mongoose.connect(uri);
  console.log("Connected to:", uri);

  // Since we don't know the plain text passwords, let's check what service.login or User.isPasswordCorrect does.
  // Wait, let's check how AuthService.login works by reading backend/src/services/auth.service.js
  
  const users = await User.find({}).select("+password email role fullName");
  for (const u of users) {
    console.log(`User: ${u.email} (${u.role}), Hash: ${u.password.substring(0, 10)}...`);
  }

  await mongoose.disconnect();
}

verifyLogins();
