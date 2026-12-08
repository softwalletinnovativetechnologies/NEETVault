import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

const MONGO_URI =
  process.env.MONGO_URI ||
  process.env.MONGODB_URI ||
  "mongodb://127.0.0.1:27017/neetvault";

const PHYSICAL_CHAPTERS = [
  "some basic concepts of chemistry",
  "some basic concepts",
  "structure of atom",
  "atomic structure",
  "classification of elements",
  "periodic table",
  "periodic classification",
  "chemical bonding",
  "states of matter",
  "thermodynamics",
  "equilibrium",
  "redox",
  "solutions",
  "electrochemistry",
  "chemical kinetics",
  "surface chemistry",
  "solid state",
];

const INORGANIC_CHAPTERS = [
  "isolation of elements",
  "general principles and processes of isolation",
  "hydrogen",
  "s-block",
  "p-block",
  "d-block",
  "f-block",
  "coordination compounds",
  "metallurgy",
  "environmental chemistry",
];

const ORGANIC_CHAPTERS = [
  "organic chemistry",
  "hydrocarbons",
  "haloalkanes",
  "haloarenes",
  "alcohols",
  "phenols",
  "ethers",
  "aldehydes",
  "ketones",
  "carboxylic acids",
  "amines",
  "biomolecules",
  "polymers",
  "chemistry in everyday life",
  "practical organic chemistry",
  "some basic principles of organic chemistry",
];

function classify(chapter = "") {
  const c = String(chapter).toLowerCase();
  if (PHYSICAL_CHAPTERS.some((x) => c.includes(x))) return "Physical";
  if (INORGANIC_CHAPTERS.some((x) => c.includes(x))) return "Inorganic";
  if (ORGANIC_CHAPTERS.some((x) => c.includes(x))) return "Organic";
  return "UNMAPPED";
}

async function run() {
  await mongoose.connect(MONGO_URI);
  const db = mongoose.connection.db;
  const col = db.collection("questions");

  const chemPyq = await col
    .find({
      subject: "Chemistry",
      questionType: "PYQ",
    })
    .toArray();

  console.log(`TOTAL Chemistry PYQ records (any status): ${chemPyq.length}`);

  const active = chemPyq.filter((q) => q.isActive === true);
  const inactive = chemPyq.filter((q) => q.isActive !== true);
  const published = chemPyq.filter((q) => q.isPublished === true);

  console.log(`  Active: ${active.length} | Inactive: ${inactive.length} | isPublished:true: ${published.length}`);

  const byExam = {};
  chemPyq.forEach((q) => {
    const k = q.examCode || "NO_EXAM_CODE";
    byExam[k] = (byExam[k] || 0) + 1;
  });
  console.log("  By examCode:", JSON.stringify(byExam));

  const classes = { Physical: 0, Organic: 0, Inorganic: 0, UNMAPPED: 0 };
  const isComplete = (q) =>
    Array.isArray(q.options) &&
    q.options.length === 4 &&
    q.options.every((o) => o && typeof o.text === "string" && o.text.trim().length > 0) &&
    ["A", "B", "C", "D"].includes(q.correctAnswer);

  const PLACEHOLDER = (t) =>
    !t ||
    /Option [A-D] for/i.test(t) ||
    /Question #/i.test(t) ||
    /standard NCERT curriculum/i.test(t) ||
    /NEET Unique Mock Question/i.test(t) ||
    /Sample Question/i.test(t) ||
    /Dummy Question/i.test(t) ||
    /^q\d+$/i.test(String(t).trim()) ||
    String(t).trim().length < 15;

  let ph = 0, invalid = 0, dupes = 0, valid = 0;
  const seen = new Map();
  const rows = { Physical: [], Organic: [], Inorganic: [], UNMAPPED: [] };

  for (const q of active) {
    const cat = classify(q.chapter);
    classes[cat]++;
    const t = (q.questionText || "").trim();
    if (PLACEHOLDER(t)) { ph++; continue; }
    if (!isComplete(q) || !q.examYear) { invalid++; continue; }
    const norm = t.toLowerCase().replace(/\s+/g, " ");
    if (seen.has(norm)) { dupes++; continue; }
    seen.set(norm, q._id.toString());
    valid++;
    rows[cat].push(q);
  }

  console.log(`\nACTIVE Chemistry PYQ classification (before validity filter):`);
  console.log(`  ${JSON.stringify(classes)}`);
  console.log(`  Placeholder/fabricated: ${ph}`);
  console.log(`  Invalid/incomplete (opts/answer/year): ${invalid}`);
  console.log(`  Duplicates: ${dupes}`);
  console.log(`  VALID unique active PYQs: ${valid}`);

  console.log(`\nVALID by category:`);
  ["Physical", "Organic", "Inorganic", "UNMAPPED"].forEach((cat) => {
    console.log(`\n===== ${cat} (${rows[cat].length}) =====`);
    rows[cat].forEach((q) => {
      console.log(
        `[${q._id}] Y:${q.examYear} | Ch:${q.chapter} | pub:${q.isPublished}`,
      );
      console.log(`  Q: ${q.questionText}`);
      console.log(
        `  O: ${q.options.map((o) => `${o.label})${o.text}`).join(" || ")}`,
      );
      console.log(`  Ans:${q.correctAnswer}`);
    });
  });

  // list active but invalid/placeholder/dupe ids for cleanup insight
  console.log(`\n--- ACTIVE PYQ IDs deemed invalid/placeholder/dupe ---`);
  const seen2 = new Map();
  for (const q of active) {
    const t = (q.questionText || "").trim();
    const norm = t.toLowerCase().replace(/\s+/g, " ");
    let reason = "";
    if (PLACEHOLDER(t)) reason = "PLACEHOLDER";
    else if (!isComplete(q) || !q.examYear) reason = "INCOMPLETE";
    else if (seen2.has(norm)) reason = "DUPLICATE";
    else seen2.set(norm, q._id.toString());
    if (reason) console.log(`${q._id} | ${reason} | "${t.slice(0, 70)}"`);
  }

  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
