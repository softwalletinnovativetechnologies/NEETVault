import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./src/models/User.model.js";

dotenv.config();

async function resetPassword() {
  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOne({ email: "testadmin@neetvault.com" });
  if (user) {
    user.password = "password123";
    await user.save();
    console.log("Password reset successfully for testadmin@neetvault.com");
  } else {
    console.log("User not found");
  }
  await mongoose.disconnect();
}

resetPassword();
