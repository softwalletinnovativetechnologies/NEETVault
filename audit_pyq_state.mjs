import mongoose from "mongoose";
import Question from "./backend/src/models/Question.model.js";
import Exam from "./backend/src/models/Exam.model.js";

const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/neetvault";

await mongoose.connect(uri);
console.log("Connected:", uri);

const exams = await Exam.find({}).lean();
console.log("\n=== EXAMS (" + exams.length + ") ===");
for (const e of exams) {
  console.log(JSON.stringify({ code: e.code, name: e.name, category: e.category, papers: e.papers, _id: String(e._id) }));
}

const total = await Question.countDocuments({});
console.log("\n=== TOTAL QUESTIONS:", total, "===");

const agg = await Question.aggregate([
  { $group: { _id: { ec: "$examCode", qt: "$questionType", pub: "$isPublished", act: "$isActive" }, n: { $sum: 1 } } },
  { $sort: { "_id.ec": 1, "_id.qt": 1 } },
]);
console.log("\n=== COUNTS by examCode/questionType/published/active ===");
for (const r of agg) console.log(JSON.stringify(r));

const byExamYear = await Question.aggregate([
  { $match: { questionType: "PYQ" } },
  { $group: { _id: { ec: "$examCode", yr: "$examYear", subj: "$subject" }, n: { $sum: 1 } } },
  { $sort: { "_id.ec": 1, "_id.yr": -1, "_id.subj": 1 } },
]);
console.log("\n=== PYQ by examCode/year/subject ===");
for (const r of byExamYear) console.log(`${r._id.ec} | ${r._id.yr} | ${r._id.subj} | ${r.n}`);

// Detect placeholders
const placeholders = await Question.countDocuments({
  $or: [
    { questionText: /Option A for/i },
    { questionText: /Option B for/i },
    { questionText: /NEET Unique Mock Question/i },
    { questionText: /Sample Question/i },
    { questionText: /Dummy Question/i },
    { options: { $elemMatch: { text: /Option [A-D] for/i } } },
  ],
});
console.log("\n=== PLACEHOLDER-LIKE QUESTIONS:", placeholders, "===");

// exam field population sanity
const examFieldTypes = await Question.aggregate([
  { $group: { _id: { t: { $type: "$exam" } }, n: { $sum: 1 } } },
]);
console.log("\n=== exam field types ===");
for (const r of examFieldTypes) console.log(JSON.stringify(r));

await mongoose.disconnect();
process.exit(0);
