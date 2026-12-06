const mongoose = require("mongoose");
require("dotenv").config({ path: "./backend/.env" });

const testApi = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault";
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB for direct verification.");

    const UPSCSyllabus = mongoose.models.UPSCSyllabus || mongoose.model("UPSCSyllabus", new mongoose.Schema({}, { strict: false }));
    const Question = mongoose.models.Question || mongoose.model("Question", new mongoose.Schema({}, { strict: false }));

    const syllabusCount = await UPSCSyllabus.countDocuments({ paper: "PRELIMS_GS1" });
    console.log(`PRELIMS_GS1 Syllabus count in DB: ${syllabusCount}`);

    const syllabusDocs = await UPSCSyllabus.find({ paper: "PRELIMS_GS1" }).lean();
    syllabusDocs.forEach(doc => {
      console.log(`- Subject: ${doc.subject}, Topics count: ${doc.topics?.length || 0}`);
      if (doc.topics && doc.topics.length > 0) {
        console.log(`  First topic concept explanation: ${doc.topics[0].conceptExplanation?.substring(0, 60)}...`);
      }
    });

    const questionCount = await Question.countDocuments({ paperCode: "PRELIMS_GS1" });
    console.log(`PRELIMS_GS1 Questions count in DB: ${questionCount}`);

    await mongoose.disconnect();
    console.log("Verification completed successfully.");
  } catch (err) {
    console.error("Verification failed:", err);
  }
};

testApi();
