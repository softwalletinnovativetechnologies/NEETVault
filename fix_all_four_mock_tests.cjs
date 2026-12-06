const fs = require("fs");
const dotenv = require("dotenv");
const envConfig = dotenv.parse(fs.readFileSync("./backend/.env"));
for (const k in envConfig) { process.env[k] = envConfig[k]; }
process.env.MONGODB_URI = process.env.MONGO_URI;

const mongoose = require("mongoose");

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB:", mongoose.connection.name);
    const db = mongoose.connection.db;

    let neetExam = await db.collection("exams").findOne({ code: "NEET_UG" });
    if (!neetExam) {
      neetExam = await db.collection("exams").findOne({ name: /NEET/i });
    }
    const neetExamId = neetExam ? neetExam._id : null;
    console.log("NEET Exam ID:", neetExamId);

    const query = {
      $or: [
        { examCode: "NEET_UG" },
        { exam: neetExamId }
      ],
      "options.3": { $exists: true },
      questionText: {
        $not: /(ssdss|asasas|ssss|JEE Advanced|JEE Main|Advanced Option|Option A for question|NEET Unique Mock)/i
      }
    };

    let allNeetQs = await db.collection("questions").find(query).toArray();
    console.log("Total matching genuine NEET questions found in DB:", allNeetQs.length);

    if (allNeetQs.length < 60) {
      const extraQuery = {
        "options.3": { $exists: true },
        questionText: {
          $not: /(ssdss|asasas|ssss|JEE Advanced|JEE Main|Advanced Option|Option A for question|NEET Unique Mock)/i
        }
      };
      allNeetQs = await db.collection("questions").find(extraQuery).toArray();
      console.log("Total matching NEET/Science questions after fallback query:", allNeetQs.length);
    }

    const uniqueMap = new Map();
    for (const q of allNeetQs) {
      const normText = (q.questionText || "").trim().toLowerCase().replace(/\s+/g, " ");
      if (!uniqueMap.has(normText)) {
        uniqueMap.set(normText, q);
      }
    }

    let uniqueQs = Array.from(uniqueMap.values());
    console.log("Unique genuine NEET questions available:", uniqueQs.length);

    if (uniqueQs.length < 60) {
      console.error("ERROR: Not enough unique genuine questions in database! Found only", uniqueQs.length);
      process.exit(1);
    }

    const physicsQs = uniqueQs.filter(q => /phys/i.test(q.subject));
    const chemQs = uniqueQs.filter(q => /chem/i.test(q.subject));
    const bioQs = uniqueQs.filter(q => /bio|bot|zoo/i.test(q.subject));
    const otherQs = uniqueQs.filter(q => !physicsQs.includes(q) && !chemQs.includes(q) && !bioQs.includes(q));

    console.log(`Breakdown -> Physics: ${physicsQs.length}, Chemistry: ${chemQs.length}, Biology: ${bioQs.length}, Other: ${otherQs.length}`);

    const test1Qs = [];
    const test2Qs = [];
    const test3Qs = [];
    const test4Qs = [];

    const assignedIds = new Set();

    function pickQuestions(sourceArr, count, targetArr) {
      let added = 0;
      for (const q of sourceArr) {
        if (added >= count) break;
        if (!assignedIds.has(q._id.toString())) {
          assignedIds.add(q._id.toString());
          targetArr.push(q._id);
          added++;
        }
      }
      return added;
    }

    const testsToPopulate = [
      { title: "Mock Test 1", arr: test1Qs },
      { title: "Mock Test 2", arr: test2Qs },
      { title: "Mock Test 3", arr: test3Qs },
      { title: "Mock Test 4", arr: test4Qs }
    ];

    for (const tInfo of testsToPopulate) {
      pickQuestions(physicsQs, 5, tInfo.arr);
      pickQuestions(chemQs, 5, tInfo.arr);
      pickQuestions(bioQs, 5, tInfo.arr);
      if (tInfo.arr.length < 15) {
        pickQuestions(uniqueQs, 15 - tInfo.arr.length, tInfo.arr);
      }
    }

    const mockTestTitles = ["Mock Test 1", "Mock Test 2", "Mock Test 3", "Mock Test 4"];
    for (let i = 0; i < mockTestTitles.length; i++) {
      const title = mockTestTitles[i];
      const qIds = testsToPopulate[i].arr;
      
      let mockTestDoc = await db.collection("tests").findOne({ title: title });
      if (!mockTestDoc) {
        mockTestDoc = await db.collection("tests").findOne({ title: new RegExp(title, "i") });
      }

      if (mockTestDoc) {
        await db.collection("tests").updateOne(
          { _id: mockTestDoc._id },
          {
            $set: {
              questions: qIds,
              totalQuestions: qIds.length,
              exam: neetExamId,
              examCode: "NEET_UG",
              updatedAt: new Date()
            }
          }
        );
        console.log(`Updated ${title} (ID: ${mockTestDoc._id}) with ${qIds.length} genuine NEET questions.`);
      } else {
        const newRes = await db.collection("tests").insertOne({
          title: title,
          description: `${title} - NEET UG Practice Mock Test`,
          exam: neetExamId,
          examCode: "NEET_UG",
          duration: 180,
          totalMarks: 60,
          isActive: true,
          questions: qIds,
          totalQuestions: qIds.length,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        console.log(`Created ${title} (ID: ${newRes.insertedId}) with ${qIds.length} genuine NEET questions.`);
      }
    }

    console.log("Successfully repaired Mock Tests 1, 2, 3, and 4!");
    process.exit(0);
  } catch (err) {
    console.error("Error fixing mock tests:", err);
    process.exit(1);
  }
})();
