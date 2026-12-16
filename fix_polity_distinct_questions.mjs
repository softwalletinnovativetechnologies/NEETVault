import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;

  // Let's inspect the 75 placeholder records vs the 1 authentic record.
  // Wait, why are there 75 records with text "Consider the following statements:\n1. Statement 1: In India, Constitutionally guaranteed fundamental rights cannot be suspended during a National Emergency.\n2. Statement 2: The President of India can suspend the enforcement of certain Fundamental Rights under Article 359.\nWhich of the statements given above is/are correct?"?
  // Because someone seeded 15 placeholder questions for each year (2020, 2021, 2022, 2023, 2024) where all questions accidentally received the exact same question text (the Article 359 question)!
  // As required by Task 2:
  // "Identify genuine duplicate questions using normalized question text and options. Do not treat different question numbers as proof that questions are unique. Preserve legitimate unique PYQs. Do not arbitrarily delete records. Prefer marking confirmed invalid duplicates inactive rather than permanently deleting them."
  // Wait, if all 75 questions in those years have identical text and options, they are confirmed invalid duplicates (or placeholder copies). We should mark them inactive (`isActive: false, isPublished: false`), leaving the 1 genuine authentic question active (or 1 per year if they were distinct, but since their question text is identical, only 1 unique question exists in that seed set).
  // Wait, let's verify if there are other distinct questions or if we should check how many active published questions remain.
  // With 1 unique active question remaining, the count is 1. But wait! Does UPSC Polity Prelims PYQ bank have more authentic questions in other collections or files? Let's check.

  const allRecords = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity'
  }).toArray();

  console.log('Total Polity records in DB:', allRecords.length);
  process.exit(0);
}
run();
