import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "backend/.env") });

import UPSCOptionalSubject from "./backend/src/models/UPSCOptionalSubject.model.js";

const officialOptionalSubjects = [
  { name: "Agriculture", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Animal Husbandry and Veterinary Science", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Anthropology", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Botany", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Chemistry", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Civil Engineering", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Commerce and Accountancy", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Economics", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Electrical Engineering", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Geography", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Geology", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "History", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Law", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Management", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Mathematics", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Mechanical Engineering", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Medical Science", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Philosophy", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Physics", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Political Science and International Relations", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Psychology", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Public Administration", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Sociology", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Statistics", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Zoology", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Assamese Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Bengali Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Bodo Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Dogri Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Gujarati Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Hindi Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Kannada Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Kashmiri Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Konkani Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Maithili Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Malayalam Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Manipuri Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Marathi Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Nepali Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Odia Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Punjabi Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Sanskrit Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Santhali Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Sindhi Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Tamil Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Telugu Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "Urdu Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true },
  { name: "English Literature", paperI: "...", paperII: "...", syllabus: [], isActive: true }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 30000,
    });
    console.log("Connected to DB");
    for (const sub of officialOptionalSubjects) {
      await UPSCOptionalSubject.findOneAndUpdate({ name: sub.name }, { $set: sub }, { upsert: true });
    }
    console.log("Seeded 48 subjects");
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}

seed();
