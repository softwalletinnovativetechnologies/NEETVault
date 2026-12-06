import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./src/models/User.model.js";

dotenv.config();

async function checkUsers() {
  await mongoose.connect(process.env.MONGO_URI);
  const users = await User.find({}).select("+password");
  console.log("Total users found:", users.length);
  users.forEach(u => {
    console.log(`- Email: ${u.email}, Role: ${u.role}, HasPassword: ${!!u.password}`);
  });
  await mongoose.disconnect();
}

checkUsers();
