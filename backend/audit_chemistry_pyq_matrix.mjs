import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./.env" });
const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/neetvault";

async function run() {
  await mongoose.connect(MONGO_URI);
  const col = mongoose.connection.db.collection("questions");

  const all = await col.find({ subject: "Chemistry", questionType: "PYQ" }).toArray();
  const cross = {};
  for (const q of all) {
    const k = `${q.examCode}|active:${q.isActive}|pub:${q.isPublished}`;
    cross[k] = (cross[k] || 0) + 1;
  }
  console.log("Chemistry PYQ matrix:");
  Object.keys(cross).sort().forEach((k) => console.log(`  ${k} => ${cross[k]}`));

  // NEET only, active
  const neet = all.filter((q) => q.examCode === "NEET_UG" || q.examCode === "NEET");
  console.log(`\nNEET-flagged Chemistry PYQs: ${neet.length}, active: ${neet.filter(q=>q.isActive).length}`);

  console.log("\n=== ALL NEET-flagged Chemistry PYQs (every status) ===");
  neet.sort((a,b)=>(a.examYear||0)-(b.examYear||0)).forEach((q) => {
    const opts = Array.isArray(q.options) ? q.options.length : "none";
    const optOk = Array.isArray(q.options) && q.options.length===4 && q.options.every(o=>o.text&&o.text.trim());
    console.log(`${q._id} | ${q.examCode} | Y:${q.examYear} | ${q.chapter} | act:${q.isActive} pub:${q.isPublished} opts:${opts}${optOk?"":" BADOPTS"} ans:${q.correctAnswer}`);
    console.log(`   "${(q.questionText||"").slice(0,110)}"`);
  });

  // Show reason templates for active non-NEET
  console.log("\n=== ACTIVE JEE-flagged Chemistry PYQs sample text/opts ===");
  all.filter(q=>q.isActive && q.examCode!=="NEET_UG" && q.examCode!=="NEET").slice(0,6).forEach(q=>{
    console.log(`${q._id} | ${q.examCode} | Y:${q.examYear} | ${q.chapter} | pub:${q.isPublished}`);
    console.log(`   Q: ${q.questionText}`);
    console.log(`   O: ${JSON.stringify(q.options)} ans:${q.correctAnswer}`);
  });

  await mongoose.disconnect();
}
run().catch(e=>{console.error(e);process.exit(1);});
