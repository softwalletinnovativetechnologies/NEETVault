import mongoose from "mongoose";

async function audit() {
  await mongoose.connect("mongodb://127.0.0.1:27017/neetvault", { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB for Audit & Verification.\n");

  const db = mongoose.connection.db;
  const exams = await db.collection("exams").find({}).toArray();
  console.log("Exams in database:");
  exams.forEach(e => console.log(`- ID: ${e._id}, Name: ${e.name}, Code: ${e.code}`));

  const questions = await db.collection("questions").find({ isActive: true }).toArray();
  console.log(`\nTotal active questions in DB: ${questions.length}`);

  const auditMap = {
    "NEET_UG": { valid: 0, duplicates: 0, invalid: 0, texts: new Set() },
    "JEE_MAIN": { valid: 0, duplicates: 0, invalid: 0, texts: new Set() },
    "JEE_ADVANCED": { valid: 0, duplicates: 0, invalid: 0, texts: new Set() },
    "UPSC_CSE": { valid: 0, duplicates: 0, invalid: 0, texts: new Set() },
    "OTHER": { valid: 0, duplicates: 0, invalid: 0, texts: new Set() }
  };

  for (const q of questions) {
    let code = q.examCode;
    if (!code && q.exam) {
      const foundExam = exams.find(e => e._id.toString() === q.exam.toString());
      if (foundExam) code = foundExam.code;
    }
    if (!code) code = "OTHER";

    if (!auditMap[code]) {
      auditMap[code] = { valid: 0, duplicates: 0, invalid: 0, texts: new Set() };
    }

    const normalizedText = (q.questionText || "").trim().toLowerCase().replace(/\s+/g, " ");
    const isDummy = ["ssss", "asasas", "ssdss", "q8", "q9", "q10"].includes(normalizedText) || /^q\d+$/.test(normalizedText);

    let validSubject = true;
    if (code === "NEET_UG") {
      validSubject = ["Physics", "Chemistry", "Biology"].includes(q.subject);
    } else if (code === "JEE_MAIN" || code === "JEE_ADVANCED") {
      validSubject = ["Physics", "Chemistry", "Mathematics"].includes(q.subject);
    }

    if (isDummy || !validSubject || !q.correctAnswer || !q.options || q.options.length < 4) {
      auditMap[code].invalid++;
      continue;
    }

    if (auditMap[code].texts.has(normalizedText)) {
      auditMap[code].duplicates++;
    } else {
      auditMap[code].texts.add(normalizedText);
      auditMap[code].valid++;
    }
  }

  console.log("\n================ DATABASE AUDIT REPORT ================");
  console.log("| Exam          | Valid Questions | Duplicate Questions | Invalid/Misclassified Questions |");
  console.log("|---------------|-----------------|---------------------|---------------------------------|");
  for (const [examName, stats] of Object.entries(auditMap)) {
    console.log(`| ${examName.padEnd(13)} | ${String(stats.valid).padEnd(15)} | ${String(stats.duplicates).padEnd(19)} | ${String(stats.invalid).padEnd(31)} |`);
  }
  console.log("=======================================================\n");

  await mongoose.connection.close();
  process.exit(0);
}

audit().catch(err => {
  console.error("Audit error:", err);
  process.exit(1);
});
