import mongoose from "mongoose";
import User from "./src/models/User.model.js";
import StudentProfile from "./src/models/StudentProfile.model.js";

async function deepInspect() {
  const uri = "mongodb://127.0.0.1:27017/neetvault";
  await mongoose.connect(uri);
  console.log("Connected to:", uri);

  const emails = ["admin@neetvault.com", "teststudent@gmail.com"];

  for (const email of emails) {
    console.log(`\n========================================`);
    console.log(`Deep Inspecting: ${email}`);
    console.log(`========================================`);

    const users = await User.find({ email }).select("+password +refreshToken");
    console.log(`Record count in User collection: ${users.length}`);

    if (users.length > 1) {
      console.log(`⚠️ DUPLICATE RECORDS FOUND (${users.length})`);
    }

    for (let i = 0; i < users.length; i++) {
      const u = users[i];
      console.log(`\n[User Record #${i + 1}] ID: ${u._id}`);
      console.log(`  - Full Name: ${u.fullName}`);
      console.log(`  - Email: ${u.email}`);
      console.log(`  - Role: ${u.role}`);
      console.log(`  - isActive: ${u.isActive}`);
      console.log(`  - isVerified: ${u.isVerified}`);
      console.log(`  - loginAttempts: ${u.loginAttempts}`);
      console.log(`  - lockUntil: ${u.lockUntil}`);
      console.log(`  - Password hash present: ${!!u.password} (Length: ${u.password ? u.password.length : 0})`);
      if (u.password) {
        console.log(`  - Password hash prefix: ${u.password.substring(0, 7)}`);
      }

      if (u.role === "student") {
        const profile = await StudentProfile.findOne({ user: u._id });
        console.log(`  - StudentProfile exists: ${!!profile}`);
        if (profile) {
          console.log(`    - Profile ID: ${profile._id}`);
          console.log(`    - Active Exam: ${profile.activeExam}`);
        } else {
          console.log(`    ⚠️ WARNING: Student user has NO StudentProfile!`);
        }
      }
    }
  }

  await mongoose.disconnect();
}

deepInspect();
