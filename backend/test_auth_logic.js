import mongoose from "mongoose";
import User from "./src/models/User.model.js";
import AuthService from "./src/services/auth.service.js";
import dotenv from "dotenv";
dotenv.config();

async function testLoginLogic() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  const candidates = [
    { email: "admin@neetvault.com", pass: "Admin@12345" },
    { email: "admin@neetvault.com", pass: "password123" },
    { email: "teststudent@gmail.com", pass: "Password123" },
    { email: "teststudent@gmail.com", pass: "password123" },
    { email: "teststudent@gmail.com", pass: "Student@123" },
  ];

  for (const c of candidates) {
    try {
      console.log(`\nTesting AuthService.login for ${c.email} with password "${c.pass}"...`);
      const result = await AuthService.login(c.email, c.pass);
      console.log(`✅ SUCCESS! Logged in user: ${result.user.email}, role: ${result.user.role}`);
    } catch (err) {
      console.log(`❌ FAILED: ${err.message}`);
    }
  }

  await mongoose.disconnect();
}

testLoginLogic();
