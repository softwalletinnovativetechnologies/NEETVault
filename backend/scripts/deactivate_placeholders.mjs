import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import Question from "../src/models/Question.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/neetvault";

const PLACEHOLDER_PATTERNS = [
  { filter: { questionText: { $regex: "Option [A-D] for", $options: "i" } } },
  { filter: { questionText: { $regex: "NEET Unique Mock Question", $options: "i" } } },
  { filter: { questionText: { $regex: "Sample Question", $options: "i" } } },
  { filter: { questionText: { $regex: "Dummy Question", $options: "i" } } },
  { filter: { questionText: { $regex: "Which of the following is correct regarding", $options: "i" } } },
  { filter: { "options.text": { $regex: "^\\s*Option [A-D]\\s*$", $options: "i" } } },
  { filter: { "options.text": { $regex: "Option [A-D] for", $options: "i" } } },
];

async function main() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to database.");

  for (const p of PLACEHOLDER_PATTERNS) {
    const result = await Question.updateMany(
      { ...p.filter, questionType: "PYQ" },
      { $set: { isActive: false } }
    );
    console.log(`Deactivated ${result.modifiedCount} records for pattern: ${JSON.stringify(p.filter)}`);
  }

  await mongoose.disconnect();
  console.log("Deactivation complete.");
}

main().catch(console.error);
