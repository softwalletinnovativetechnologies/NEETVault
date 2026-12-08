// READ-ONLY audit of PYQ/question state. No writes to the database.
import mongoose from "mongoose";
import Question from "./src/models/Question.model.js";
import Exam from "./src/models/Exam.model.js";

const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/neetvault";

await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
console.log("Connected:", uri, "| mongoose", mongoose.version);

const exams = await Exam.find({}).lean();
console.log("\n=== EXAMS (" + exams.length + ") ===");
for (const e of exams) {
  console.log(
    JSON.stringify({
      code: e.code,
      name: e.name,
      category: e.category,
      isActive: e.isActive,
      papers: (e.papers || []).map((p) => p.code),
      _id: String(e._id),
    })
  );
}

const total = await Question.countDocuments({});
console.log("\n=== TOTAL QUESTIONS:", total, "===");

const agg = await Question.aggregate([
  {
    $group: {
      _id: {
        ec: "$examCode",
        qt: "$questionType",
        pub: "$isPublished",
        act: "$isActive",
      },
      n: { $sum: 1 },
    },
  },
  { $sort: { "_id.ec": 1, "_id.qt": 1, "_id.pub": 1, "_id.act": 1 } },
]);
console.log("\n=== COUNTS by examCode/questionType/published/active ===");
for (const r of agg) console.log(JSON.stringify(r));

const byExamYear = await Question.aggregate([
  { $match: { questionType: "PYQ" } },
  {
    $group: {
      _id: { ec: "$examCode", yr: "$examYear", subj: "$subject" },
      n: { $sum: 1 },
      published: { $sum: { $cond: ["$isPublished", 1, 0] } },
      active: { $sum: { $cond: ["$isActive", 1, 0] } },
    },
  },
  { $sort: { "_id.ec": 1, "_id.yr": -1, "_id.subj": 1 } },
]);
console.log("\n=== PYQ by examCode | year | subject | total (published/active) ===");
for (const r of byExamYear)
  console.log(
    `${r._id.ec} | ${r._id.yr} | ${r._id.subj} | ${r.n} (${r.published}/${r.active})`
  );

// Placeholder detection (question text + option text)
const placeholderMatch = {
  $or: [
    { questionText: { $regex: "Option A for", $options: "i" } },
    { questionText: { $regex: "Option B for", $options: "i" } },
    { questionText: { $regex: "NEET Unique Mock Question", $options: "i" } },
    { questionText: { $regex: "Sample Question", $options: "i" } },
    { questionText: { $regex: "Dummy Question", $options: "i" } },
    { "options.text": { $regex: "Option [A-D] for", $options: "i" } },
  ],
};
const placeholders = await Question.countDocuments(placeholderMatch);
console.log("\n=== PLACEHOLDER-LIKE QUESTIONS:", placeholders, "===");

const placeholderByExam = await Question.aggregate([
  { $match: placeholderMatch },
  { $group: { _id: { ec: "$examCode", qt: "$questionType" }, n: { $sum: 1 } } },
  { $sort: { n: -1 } },
]);
for (const r of placeholderByExam) console.log(JSON.stringify(r));

// exam field storage sanity
const examFieldTypes = await Question.aggregate([
  { $group: { _id: { t: { $type: "$exam" } }, n: { $sum: 1 } } },
]);
console.log("\n=== exam field types (objectId/null/etc) ===");
for (const r of examFieldTypes) console.log(JSON.stringify(r));

// subject inventory for PYQ
const pyqSubjects = await Question.aggregate([
  { $match: { questionType: "PYQ", isActive: true } },
  { $group: { _id: { ec: "$examCode", subj: "$subject" }, n: { $sum: 1 } } },
  { $sort: { "_id.ec": 1, "_id.subj": 1 } },
]);
console.log("\n=== ACTIVE PYQ SUBJECT INVENTORY (examCode | subject | count) ===");
for (const r of pyqSubjects)
  console.log(`${r._id.ec} | ${r._id.subj} | ${r.n}`);

// duplicate question text within PYQ (potential dupes)
const dupes = await Question.aggregate([
  { $match: { questionType: "PYQ" } },
  {
    $group: {
      _id: {
        ec: "$examCode",
        yr: "$examYear",
        subj: "$subject",
        t: "$questionText",
      },
      n: { $sum: 1 },
    },
  },
  { $match: { n: { $gt: 1 } } },
  { $sort: { n: -1 } },
  { $limit: 40 },
]);
console.log("\n=== DUPLICATE PYQ TEXT GROUPS (top 40) ===", dupes.length);
for (const r of dupes) console.log(`${r.n}x | ${r._id.ec} | ${r._id.yr} | ${r._id.subj}`);

await mongoose.disconnect();
process.exit(0);
