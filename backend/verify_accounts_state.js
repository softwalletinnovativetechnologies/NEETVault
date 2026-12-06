import mongoose from "mongoose";
import User from "./src/models/User.model.js";
import StudentProfile from "./src/models/StudentProfile.model.js";
import dotenv from "dotenv";
dotenv.config();

async function runCheck() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/neetvault");

  const emails = ["admin@neetvault.com", "teststudent@gmail.com"];
  for (const email of emails) {
    const user = await User.findOne({ email }).select("+password");
    console.log(`\nEmail: ${email}`);
    if (!user) {
      console.log("Status: NOT FOUND");
    } else {
      console.log(`Status: FOUND (ID: ${user._id})`);
      console.log(`- Role: ${user.role}`);
      console.log(`- Status field: ${user.status}`);
      console.log(`- isActive field: ${user.isActive}`);
      console.log(`- isVerified field: ${user.isVerified}`);
      console.log(`- Has Password Hash: ${!!user.password} (${user.password?.substring(0, 7)})`);
      if (user.role === "student") {
        const profile = await StudentProfile.findOne({ user: user._id });
        console.log(`- StudentProfile linked: ${!!profile} (Profile ID: ${profile?._id})`);
      }
    }
  }

  await mongoose.disconnect();
}

runCheck();
