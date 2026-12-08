/**
 * NEETVault - PYQ authentic data audit (READ ONLY)
 *
 * Loads the real connection string from backend/.env and produces a
 * deterministic snapshot of the database so that cleanup / import work
 * is based on facts, not on ad-hoc terminal commands.
 *
 * Usage:  node backend/scripts/pyq_audit.mjs
 */

import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import mongoose from "mongoose";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Always resolve backend/.env regardless of the caller's cwd.
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import Question from "../src/models/Question.model.js";
import Exam from "../src/models/Exam.model.js";
import Subject from "../src/models/Subject.model.js";
import Chapter from "../src/models/Chapter.model.js";

const MONGO_URI =
  process.env.MONGO_URI ||
  process.env.MONGODB_URI ||
  "mongodb://127.0.0.1:27017/neetvault";

const PLACEHOLDER_PATTERNS = [
  { key: "questionText:Option A for", filter: { questionText: { $regex: "Option [A-D] for", $options: "i" } } },
  { key: "questionText:NEET Unique Mock Question", filter: { questionText: { $regex: "NEET Unique Mock Question", $options: "i" } } },
  { key: "questionText:Sample Question", filter: { questionText: { $regex: "Sample Question", $options: "i" } } },
  { key: "questionText:Dummy Question", filter: { questionText: { $regex: "Dummy Question", $options: "i" } } },
  { key: "questionText:Which of the following is correct regarding", filter: { questionText: { $regex: "Which of the following is correct regarding", $options: "i" } } },
  { key: "options.text:Option A-D", filter: { "options.text": { $regex: "^\\s*Option [A-D]\\s*$", $options: "i" } } },
  { key: "options.text:Option A-D for", filter: { "options.text": { $regex: "Option [A-D] for", $options: "i" } } },
  { key: "source:NEETVault UPSC Practice Module", filter: { source: { $regex: "NEETVault UPSC Practice Module", $options: "i" } } },
];

const line = (char = "-", len = 78) => char.repeat(len);
const head = (title) => {
  console.log("\n" + line("="));
  console.log(title);
  console.log(line("="));
};

async function main() {
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 8000 });

  const dbName = mongoose.connection.name;
  const host = mongoose.connection.host;

  head("PYQ AUDIT");
  console.log(`Connected to : ${host}/${dbName}`);

  const totalQuestions = await Question.countDocuments({});
  const totalExams = await Exam.countDocuments({});
  const totalSubjects = await Subject.countDocuments({});
  const totalChapters = await Chapter.countDocuments({});
  console.log(`Questions    : ${totalQuestions}`);
  console.log(`Exams        : ${totalExams}`);
  console.log(`Subjects     : ${totalSubjects}`);
  console.log(`Chapters     : ${totalChapters}`);

  head("EXAMS");
  const exams = await Exam.find({}).select("code name category isActive papers").lean();
  for (const exam of exams) {
    console.log(
      `${(exam.code || "(no code)").padEnd(16)} | ${String(exam.name).padEnd(34)} | ${String(exam.category).padEnd(12)} | active=${exam.isActive} | papers=${(exam.papers || []).length}`
    );
    for (const p of exam.papers || []) {
      console.log(`    - paper ${String(p.code).padEnd(28)} type=${p.type}`);
    }
  }

  head("NORMALISED SUBJECT / CHAPTER COUNTS PER EXAM");
  for (const exam of exams) {
    const subjectCount = await Subject.countDocuments({ exam: exam._id });
    const chapterCount = await Chapter.countDocuments({ exam: exam._id });
    console.log(`${(exam.code || "(no code)").padEnd(16)} subjects=${String(subjectCount).padEnd(4)} chapters=${chapterCount}`);
  }

  head("QUESTIONS BY examCode / questionType");
  const byExamCode = await Question.aggregate([
    {
      $group: {
        _id: {
          examCode: { $ifNull: ["$examCode", "(null)"] },
          questionType: { $ifNull: ["$questionType", "(null)"] },
          isActive: "$isActive",
          isPublished: "$isPublished",
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.examCode": 1, "_id.questionType": 1 } },
  ]);
  if (!byExamCode.length) console.log("(no questions)");
  for (const row of byExamCode) {
    console.log(
      `${String(row._id.examCode).padEnd(14)} | ${String(row._id.questionType).padEnd(9)} | active=${String(row._id.isActive).padEnd(5)} | published=${String(row._id.isPublished).padEnd(5)} | ${row.count}`
    );
  }

  head("QUESTIONS THAT HAVE exam ObjectId BUT NO examCode");
  const missingCode = await Question.countDocuments({
    $or: [{ examCode: { $exists: false } }, { examCode: null }, { examCode: "" }],
  });
  console.log(`count = ${missingCode}`);
  if (missingCode) {
    const rows = await Question.find({
      $or: [{ examCode: { $exists: false } }, { examCode: null }, { examCode: "" }],
    })
      .select("exam questionType subject examYear isActive isPublished questionNumber")
      .lean();
    for (const r of rows) {
      console.log(
        `  exam=${r.exam} type=${r.questionType} subject=${r.subject} year=${r.examYear} active=${r.isActive} published=${r.isPublished} qno=${r.questionNumber}`
      );
    }
  }

  head("PYQ COUNTS BY EXAM / SUBJECT / YEAR");
  const pyqMatrix = await Question.aggregate([
    { $match: { questionType: "PYQ" } },
    {
      $group: {
        _id: {
          examCode: { $ifNull: ["$examCode", "(null)"] },
          subject: { $ifNull: ["$subject", "(null)"] },
          examYear: { $ifNull: ["$examYear", "(null)"] },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.examCode": 1, "_id.subject": 1, "_id.examYear": -1 } },
  ]);
  if (!pyqMatrix.length) console.log("(no PYQ records)");
  for (const row of pyqMatrix) {
    console.log(
      `${String(row._id.examCode).padEnd(14)} | ${String(row._id.subject).padEnd(24)} | ${String(row._id.examYear).padEnd(6)} | ${row.count}`
    );
  }

  head("PLACEHOLDER SIGNATURES");
  for (const p of PLACEHOLDER_PATTERNS) {
    const count = await Question.countDocuments(p.filter);
    const pyqCount = await Question.countDocuments({ ...p.filter, questionType: "PYQ" });
    console.log(`${p.key.padEnd(52)} total=${String(count).padEnd(5)} PYQ=${pyqCount}`);
  }

  head("NON-PYQ / UNTYPED QUESTIONS THAT LOOK LIKE PLACEHOLDERS");
  const untyped = await Question.aggregate([
    {
      $match: {
        $or: [
          { questionType: { $exists: false } },
          { questionType: null },
          { questionType: { $nin: ["PYQ", "PRACTICE", "MAINS_PRACTICE"] } },
        ],
      },
    },
    {
      $group: {
        _id: { examCode: { $ifNull: ["$examCode", "(null)"] }, subject: { $ifNull: ["$subject", "(null)"] }, examYear: "$examYear" },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);
  if (!untyped.length) console.log("(none)");
  for (const row of untyped) {
    console.log(`${String(row._id.examCode).padEnd(14)} | ${String(row._id.subject).padEnd(26)} | year=${String(row._id.examYear).padEnd(6)} | ${row.count}`);
  }

  head("DUPLICATE PYQ KEYS (examCode+paperCode+questionNumber+examYear)");
  const dupes = await Question.aggregate([
    { $match: { questionType: "PYQ" } },
    {
      $group: {
        _id: {
          examCode: { $ifNull: ["$examCode", "(null)"] },
          paperCode: { $ifNull: ["$paperCode", "(null)"] },
          examYear: { $ifNull: ["$examYear", "(null)"] },
          questionNumber: { $ifNull: ["$questionNumber", "(null)"] },
        },
        count: { $sum: 1 },
        ids: { $push: "$_id" },
      },
    },
    { $match: { count: { $gt: 1 } } },
    { $sort: { count: -1 } },
  ]);
  if (!dupes.length) console.log("(none)");
  for (const d of dupes) {
    console.log(`${JSON.stringify(d._id)} -> ${d.count} records`);
  }

  head("QUESTIONS WITH INVALID / INCOMPLETE STRUCTURE");
  const mcqMissingOptions = await Question.countDocuments({
    questionType: { $in: ["PYQ", "PRACTICE"] },
    $or: [{ options: { $exists: false } }, { "options.3": { $exists: false } }],
  });
  const mcqMissingAnswer = await Question.countDocuments({
    questionType: { $in: ["PYQ", "PRACTICE"] },
    $or: [{ correctAnswer: { $exists: false } }, { correctAnswer: null }, { correctAnswer: "" }],
  });
  const missingSource = await Question.countDocuments({
    questionType: "PYQ",
    $or: [{ source: { $exists: false } }, { source: null }, { source: "" }],
  });
  const missingYear = await Question.countDocuments({ questionType: "PYQ", examYear: null });
  console.log(`MCQ without 4 options      : ${mcqMissingOptions}`);
  console.log(`MCQ without correctAnswer  : ${mcqMissingAnswer}`);
  console.log(`PYQ without source         : ${missingSource}`);
  console.log(`PYQ without examYear       : ${missingYear}`);

  head("FULL PAPER COMPLETENESS (PYQ active, per examCode/year)");
  const papers = await Question.aggregate([
    { $match: { questionType: "PYQ", isActive: true } },
    {
      $group: {
        _id: { examCode: { $ifNull: ["$examCode", "(null)"] }, examYear: "$examYear" },
        total: { $sum: 1 },
        subjects: { $addToSet: "$subject" },
      },
    },
    { $sort: { "_id.examCode": 1, "_id.examYear": -1 } },
  ]);
  if (!papers.length) console.log("(none)");
  for (const p of papers) {
    console.log(
      `${String(p._id.examCode).padEnd(14)} | year=${String(p._id.examYear).padEnd(6)} | total=${String(p.total).padEnd(5)} | subjects=${p.subjects.join(", ")}`
    );
  }

  console.log("\n" + line("="));
  console.log("AUDIT COMPLETE");
  console.log(line("="));

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error("AUDIT FAILED:", err);
  try {
    await mongoose.disconnect();
  } catch {
    /* ignore */
  }
  process.exit(1);
});
