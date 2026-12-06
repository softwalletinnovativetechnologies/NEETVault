import mongoose from "mongoose";
import User from "./src/models/User.model.js";
import dotenv from "dotenv";
dotenv.config();

async function listAllUsers() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/production_backend");
  const users = await User.find({}).select("email role fullName isActive");
  console.log("All users in DB:", users);
  await mongoose.disconnect();
}
listAllUsers();
