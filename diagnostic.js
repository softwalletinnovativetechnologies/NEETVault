import mongoose from "mongoose";
import dotenv from "dotenv";
import MockTest from "./backend/src/models/MockTest.model.js";
import Question from "./backend/src/models/Question.model.js";
import { isValidMCQ } from "./backend/src/utils/mcqValidation.js";

dotenv.config({ path: "./backend/.env" });

async function diagnosticAndFix() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGO_URI is not defined in environment.");
    process.exit(1);
  }
  await mongoose.connect(uri);
  console.log("Connected to MongoDB.");

  const mockTests = await MockTest.find({}).populate("questions");
  
  for (const test of mockTests) {
    console.log(`\n----------------------------------------`);
    console.log(`Mock Test: "${test.title}" (ID: ${test._id})`);
    const assigned = test.questions || [];
    console.log(`Assigned questions count: ${assigned.length}`);
    
    const validAssigned = assigned.filter(q => q && isValidMCQ(q));
    const invalidAssigned = assigned.filter(q => !q || !isValidMCQ(q));
    
    console.log(`Valid assigned MCQs: ${validAssigned.length}`);
    console.log(`Invalid / missing assigned questions: ${invalidAssigned.length}`);
    
    if (invalidAssigned.length > 0) {
      invalidAssigned.forEach((q, idx) => {
        console.log(`  Invalid [${idx}]: ID=${q?._id || 'null'}, text=${(q?.questionText || q?.text || 'missing').substring(0, 50)}, options count=${q?.options?.length || 0}, correctAnswer=${q?.correctAnswer}`);
      });
    }
  }

  await mongoose.disconnect();
}

diagnosticAndFix().catch(err => {
  console.error("Error:", err);
  process.exit(1);
});
