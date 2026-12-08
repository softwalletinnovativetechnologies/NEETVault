import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/neetvault";

const PLACEHOLDER_PATTERNS = [
  /Option A for/i,
  /Option B for/i,
  /Option C for/i,
  /Option D for/i,
  /NEET Unique Mock Question/i,
  /Sample Question/i,
  /Dummy Question/i,
  /Question #\d+/i,
  /^JEE Advanced .* Question/i,
  /^UPSC CSE .* Question/i,
  /^NEET .* Question #/i,
  /^q\d+$/i,
];

async function go() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected:", MONGO_URI);
  const db = mongoose.connection.db;
  const Question = db.collection("questions");
  const Exam = db.collection("exams");
  const Subject = db.collection("subjects");

  const total = await Question.countDocuments({});
  console.log("\n=== TOTAL QUESTIONS ===", total);

  const exams = await Exam.find({}).toArray();
  console.log("\n=== EXAMS ===");
  for (const e of exams) {
    console.log(`${e.code} | ${e.name} | papers=${(e.papers||[]).map(p=>p.code).join(",")} | _id=${e._id}`);
  }

  console.log("\n=== QUESTION BREAKDOWN BY examCode / questionType ===");
  const bd = await Question.aggregate([
    { $group: { _id: { examCode: "$examCode", qt: "$questionType" }, n: { $sum: 1 } } },
    { $sort: { "_id.examCode": 1, "_id.qt": 1 } },
  ]).toArray();
  for (const b of bd) console.log(`${b._id.examCode} | ${b._id.qt} | ${b.n}`);

  console.log("\n=== PYQ BY examCode / subject / year ===");
  const pyq = await Question.aggregate([
    { $match: { questionType: "PYQ" } },
    { $group: { _id: { ec: "$examCode", s: "$subject", y: "$examYear" }, n: { $sum: 1 } } },
    { $sort: { "_id.ec": 1, "_id.s": 1, "_id.y": -1 } },
  ]).toArray();
  for (const b of pyq) console.log(`${b._id.ec} | ${b._id.s} | ${b._id.y} | ${b.n}`);

  console.log("\n=== PLACEHOLDER DETECTION ===");
  let totalPlaceholder = 0;
  for (const re of PLACEHOLDER_PATTERNS) {
    const cnt = await Question.countDocuments({ questionText: re });
    if (cnt) { console.log(`${re} => ${cnt}`); totalPlaceholder += cnt; }
  }
  // option-based placeholders
  const optCnt = await Question.countDocuments({
    $or: [
      { "options.text": /^Option [A-D]$/ },
      { "options.text": /^Option [A-D] for/ },
      { "options.text": /^1 only$/ },
    ],
  });
  console.log("Questions with placeholder-like options:", optCnt);
  console.log("Total placeholder text matches (may double count):", totalPlaceholder);

  console.log("\n=== DUPLICATES within exam/year/subject/number ===");
  const dups = await Question.aggregate([
    { $match: { questionType: "PYQ" } },
    { $group: {
        _id: { ec: "$examCode", y: "$examYear", s: "$subject", pc: "$paperCode", qn: "$questionNumber" },
        n: { $sum: 1 }, ids: { $push: "$_id" } } },
    { $match: { n: { $gt: 1 } } },
    { $sort: { n: -1 } },
  ]).toArray();
  console.log("Duplicate key groups:", dups.length);
  for (const d of dups.slice(0, 15)) console.log(JSON.stringify(d._id), "=>", d.n);

  console.log("\n=== SAMPLE PYQ (non-placeholder?) ===");
  const samples = await Question.find({ questionType: "PYQ" }).limit(6).toArray();
  for (const s of samples) {
    console.log(`--- ${s.examCode} ${s.examYear} ${s.subject} [${s.paperCode}]`);
    console.log((s.questionText||"").slice(0, 120));
    console.log((s.options||[]).map(o=>`${o.label}:${o.text}`).join(" | "));
  }

  await mongoose.disconnect();
}

go().catch((e) => { console.error(e); process.exit(1); });
