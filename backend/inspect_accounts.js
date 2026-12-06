import mongoose from "mongoose";
import User from "./src/models/User.model.js";
import StudentProfile from "./src/models/StudentProfile.model.js";
import dotenv from "dotenv";
dotenv.config();

async function inspectAccounts() {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/production_backend";
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB:", mongoUri);

    const emails = ["admin@neetvault.com", "teststudent@gmail.com"];

    for (const email of emails) {
      console.log(`\n============================`);
      console.log(`Inspecting account: ${email}`);
      console.log(`============================`);

      const users = await User.find({ email }).select("+password +refreshToken");
      console.log(`Total records found in User collection for ${email}: ${users.length}`);

      if (users.length > 1) {
        console.log("WARNING: Duplicate records found!");
      }

      for (let i = 0; i < users.length; i++) {
        const u = users[i];
        console.log(`\nRecord [${i + 1}]:`);
        console.log(`ID: ${u._id}`);
        console.log(`Full Name: ${u.fullName}`);
        console.log(`Email: ${u.email}`);
        console.log(`Role: ${u.role}`);
        console.log(`Is Active: ${u.isActive}`);
        console.log(`Is Verified: ${u.isVerified}`);
        console.log(`Has Password: ${!!u.password}`);
        console.log(`Password length/format: ${u.password ? u.password.length : "N/A"}`);
        console.log(`Login Attempts: ${u.loginAttempts}`);
        console.log(`Lock Until: ${u.lockUntil}`);

        if (u.role === "student") {
          const profile = await StudentProfile.findOne({ user: u._id });
          console.log(`StudentProfile exists: ${!!profile}`);
          if (profile) {
            console.log(`StudentProfile ID: ${profile._id}, activeExam: ${profile.activeExam}`);
          } else {
            console.log(`WARNING: Student role user without StudentProfile!`);
          }
        }
      }
    }

    await mongoose.disconnect();
  } catch (err) {
    console.error("Error inspecting accounts:", err);
  }
}

inspectAccounts();
