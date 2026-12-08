// READ-ONLY deep inspection of placeholder-like records. No writes.
import mongoose from "mongoose";
import Question from "./src/models/Question.model.js";

const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/neetvault";
await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
console.log("Connected | mongoose", mongoose.version);

const placeholderQuery = {
  $or: [
    { questionText: { $regex: "Option A for", $options: "i" } },
    { questionText: { $regex: "Option B for", $options: "i" } },
    { questionText: { $regex: "NEET Unique Mock Question", $options: "i" } },
    { questionText: { $regex: "Sample Question", $options: "i" } },
    { questionText: { $regex: "Dummy Question", $options: "i" } },
    { "options.text": { $regex: "Option [A-D] for", $options: "i" } },
  ],
};

console.log("\n=== PLACEHOLDER GROUPS: examCode | questionType | year | subject | published | active | n ===");
const groups = await Question.aggregate([
  { $match: placeholderQuery },
  {
    $group: {
      _id: {
        ec: "$examCode",
        qt: { $ifNull: ["$questionType", "(none)"] },
        yr: "$examYear",
        subj: "$subject",
        pub: "$isPublished",
        act: "$isActive",
      },
      n: { $sum: 1 },
    },
  },
  { $sort: { n: -1 } },
]);
for (const g of groups) console.log(JSON.stringify(g));

console.log("\n=== SAMPLE PLACEHOLDER RECORDS (up to 12) ===");
const samples = await Question.find(placeholderQuery)
  .select("examCode questionType examYear subject chapter paperCode questionNumber questionText options.text correctAnswer source isPublished isActive")
  .limit(12)
  .lean();
for (const s of samples) {
  console.log(JSON.stringify({
    id: String(s._id),
    ec: s.examCode, qt: s.questionType, yr: s.examYear, subj: s.subject,
    ch: s.chapter, paper: s.paperCode, qn: s.questionNumber,
    pub: s.isPublished, act: s.isActive, src: s.source,
    text: (s.questionText || "").slice(0, 120),
    opts: (s.options || []).map((o) => o.text),
    ans: s.correctAnswer,
  }));
}

console.log("\n=== NEET_UG questions with NO questionType (60) ===");
const noType = await Question.find({ examCode: "NEET_UG", questionType: { $in: [null, undefined] } })
  .select("examCode questionType examYear subject chapter questionText options.text correctAnswer source isPublished isActive exam")
  .limit(15)
  .lean();
console.log("count:", await Question.countDocuments({ examCode: "NEET_UG", questionType: { $in: [null, undefined] } }));
for (const s of noType) {
  console.log(JSON.stringify({
    id: String(s._id), ec: s.examCode, qt: s.questionType, yr: s.examYear, subj: s.subject,
    ch: s.chapter, pub: s.isPublished, act: s.isActive, exam: String(s.exam), src: s.source,
    text: (s.questionText || "").slice(0, 100),
    opts: (s.options || []).map((o) => o.text),
    ans: s.correctAnswer,
  }));
}

console.log("\n=== NEET_UG PYQ by published/active (detail) ===");
const neetPyq = await Question.aggregate([
  { $match: { examCode: "NEET_UG", questionType: "PYQ" } },
  { $group: { _id: { pub: "$isPublished", act: "$isActive", yr: "$examYear", subj: "$subject" }, n: { $sum: 1 } } },
  { $sort: { n: -1 } },
]);
for (const g of neetPyq) console.log(JSON.stringify(g));

console.log("\n=== NEET_UG PYQ records that are PUBLISHED but INACTIVE (250) sample ===");
const pubInactive = await Question.find({ examCode: "NEET_UG", questionType: "PYQ", isPublished: true, isActive: false })
  .select("examYear subject chapter questionText options.text correctAnswer source paperCode questionNumber")
  .limit(8)
  .lean();
for (const s of pubInactive) {
  console.log(JSON.stringify({
    yr: s.examYear, subj: s.subject, ch: s.chapter, paper: s.paperCode, qn: s.questionNumber,
    src: s.source, text: (s.questionText || "").slice(0, 110),
    opts: (s.options || []).map((o) => o.text), ans: s.correctAnswer,
  }));
}

console.log("\n=== NEET_UG PYQ records PUBLISHED & ACTIVE sample (131) ===");
const pubActive = await Question.find({ examCode: "NEET_UG", questionType: "PYQ", isPublished: true, isActive: true })
  .select("examYear subject chapter questionText options.text correctAnswer source")
  .limit(6)
  .lean();
for (const s of pubActive) {
  console.log(JSON.stringify({
    yr: s.examYear, subj: s.subject, ch: s.chapter, src: s.source,
    text: (s.questionText || "").slice(0, 110),
    opts: (s.options || []).map((o) => o.text), ans: s.correctAnswer,
  }));
}

console.log("\n=== JEE_ADVANCED PRACTICE placeholders (20) sample ===");
const jeeAdv = await Question.find({ examCode: "JEE_ADVANCED", questionType: "PRACTICE", ...placeholderQuery })
  .select("examYear subject chapter questionText options.text correctAnswer source isFreePractice practiceOrder")
  .limit(8)
  .lean();
for (const s of jeeAdv) {
  console.log(JSON.stringify({
    yr: s.examYear, subj: s.subject, ch: s.chapter, src: s.source, free: s.isFreePractice, order: s.practiceOrder,
    text: (s.questionText || "").slice(0, 110),
    opts: (s.options || []).map((o) => o.text), ans: s.correctAnswer,
  }));
}

console.log("\n=== DISTINCT SOURCE VALUES (PYQ only) ===");
const srcs = await Question.aggregate([
  { $match: { questionType: "PYQ" } },
  { $group: { _id: "$source", n: { $sum: 1 } } },
  { $sort: { n: -1 } },
  { $limit: 60 },
]);
for (const s of srcs) console.log(JSON.stringify(s));

console.log("\n=== DISTINCT SUBJECT VALUES (all) ===");
const subjs = await Question.aggregate([
  { $group: { _id: { ec: "$examCode", subj: "$subject" }, n: { $sum: 1 } } },
  { $sort: { "_id.ec": 1, "_id.subj": 1 } },
]);
for (const s of subjs) console.log(JSON.stringify(s));

console.log("\n=== DISTINCT paperCode VALUES (PYQ) ===");
const papers = await Question.aggregate([
  { $match: { questionType: "PYQ" } },
  { $group: { _id: { ec: "$examCode", pc: "$paperCode" }, n: { $sum: 1 } } },
  { $sort: { n: -1 } },
]);
for (const s of papers) console.log(JSON.stringify(s));

await mongoose.disconnect();
process.exit(0);
