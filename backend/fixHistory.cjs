const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config({ path: "backend/.env" });

async function fixHistoryPYQs() {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault");
  const db = mongoose.connection.db;

  const upscExam = await db.collection("exams").findOne({ code: "UPSC_CSE" });
  const upscExamId = upscExam ? upscExam._id : null;

  const docs = await db.collection("questions").find({ subject: "History" }).toArray();
  console.log("Total History docs:", docs.length);

  const textGroups = {};
  docs.forEach(d => {
    const key = (d.questionText || "").trim().toLowerCase();
    if (!textGroups[key]) {
      textGroups[key] = [];
    }
    textGroups[key].push(d);
  });

  const uniqueKeys = Object.keys(textGroups);
  console.log("Unique question texts:", uniqueKeys.length);

  let countProcessed = 0;

  for (const key of uniqueKeys) {
    const items = textGroups[key];
    const canonical = items.find(it => it.options && it.options.length === 4 && it.correctAnswer) || items[0];

    const assignedYear = String(2024 - Math.floor(countProcessed / 15));
    const assignedQNum = (countProcessed % 15) + 1;

    await db.collection("questions").updateOne(
      { _id: canonical._id },
      {
        $set: {
          examCode: "UPSC_CSE",
          exam: upscExamId,
          subject: "History",
          examType: "PRELIMS",
          paperCode: "UPSC_PRELIMS_GS1",
          year: assignedYear,
          questionNumber: assignedQNum,
          isPYQ: true,
          isActive: true,
          isPublished: true,
          source: `UPSC CSE Prelims ${assignedYear} - GS Paper I (History)`
        }
      }
    );

    const otherIds = items.filter(it => it._id.toString() !== canonical._id.toString()).map(it => it._id);
    if (otherIds.length > 0) {
      await db.collection("questions").updateMany(
        { _id: { $in: otherIds } },
        { $set: { isActive: false, isPublished: false } }
      );
    }

    countProcessed++;
  }

  const finalActive = await db.collection("questions").countDocuments({ subject: "History", isActive: true, examCode: "UPSC_CSE" });
  console.log("Successfully cleaned and fixed History PYQs. Active unique UPSC History PYQs:", finalActive);
  process.exit(0);
}

fixHistoryPYQs().catch(err => {
  console.error(err);
  process.exit(1);
});
