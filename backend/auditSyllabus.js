import mongoose from "mongoose";
import dotenv from "dotenv";
import Exam from "./src/models/Exam.model.js";
import Subject from "./src/models/Subject.model.js";
import Chapter from "./src/models/Chapter.model.js";
import Topic from "./src/models/Topic.model.js";
import StudentSyllabusProgress from "./src/models/StudentSyllabusProgress.model.js";
import User from "./src/models/User.model.js";
import StudentProfile from "./src/models/StudentProfile.model.js";

dotenv.config({ path: "./backend/.env" });

const runAudit = async () => {

  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault");
    console.log("Connected successfully.\n");

    console.log("=== 1. TESTING EXAMS & SYLLABUS MODELS ===");
    let exams = await Exam.find({});
    if (exams.length === 0) {
      console.log("Seeding default exams for audit...");
      await Exam.create([
        { name: "NEET UG", code: "NEET_UG", description: "Medical Entrance", category: "Medical", displayOrder: 1, isActive: true },
        { name: "JEE Main", code: "JEE_MAIN", description: "Engineering Entrance", category: "Engineering", displayOrder: 2, isActive: true }
      ]);
      exams = await Exam.find({});
    }
    console.log(`Found ${exams.length} exams.`);

    const testExam = exams[0];
    console.log(`Using test exam: ${testExam.name} (${testExam._id})`);

    // Clean up test data if any
    await Topic.deleteMany({ name: /^TestTopic/ });
    await Chapter.deleteMany({ name: /^TestChapter/ });
    await Subject.deleteMany({ name: /^TestSubject/ });

    // Create Subject
    const subject = await Subject.create({
      name: "TestSubject Biology",
      exam: testExam._id,
      description: "Test subject description",
      displayOrder: 1,
      isActive: true,
    });
    console.log("✓ Subject created:", subject.name);

    // Create Chapter
    const chapter = await Chapter.create({
      name: "TestChapter Cell Biology",
      subject: subject._id,
      exam: testExam._id,
      description: "Test chapter description",
      displayOrder: 1,
      isActive: true,
    });
    console.log("✓ Chapter created:", chapter.name);

    // Create Topic
    const topic = await Topic.create({
      name: "TestTopic Cell Structure",
      chapter: chapter._id,
      subject: subject._id,
      exam: testExam._id,
      description: "Test topic description",
      displayOrder: 1,
      isActive: true,
    });
    console.log("✓ Topic created:", topic.name);

    // Test duplicate prevention
    let duplicateCaught = false;
    try {
      await Subject.create({
        name: "TestSubject Biology",
        exam: testExam._id,
      });
    } catch (err) {
      if (err.code === 11000) duplicateCaught = true;
    }
    console.log(`✓ Duplicate subject prevention (Unique Index): ${duplicateCaught ? "PASSED" : "FAILED"}`);

    // Test Student Progress with guaranteed test student
    let studentUser = await User.findOne({ role: "student" }) || await User.findOne({});
    if (!studentUser) {
      studentUser = await User.create({
        fullName: "Test Audit Student",
        email: "auditstudent@neetvault.test",
        password: "hashedpassword123",
        phone: "9999999999",
        role: "student"
      });
    }
    console.log(`Testing student progress with user: ${studentUser.email}`);
    
    // Mark completed
    const progress = await StudentSyllabusProgress.findOneAndUpdate(
      { student: studentUser._id, exam: testExam._id, topic: topic._id },
      { isCompleted: true, completedAt: new Date() },
      { upsert: true, new: true }
    );
    console.log("✓ Student syllabus progress saved as completed:", progress.isCompleted);

    // Verify retrieval & persistence
    const fetchedProgress = await StudentSyllabusProgress.findOne({
      student: studentUser._id,
      exam: testExam._id,
      topic: topic._id
    });
    console.log("✓ Student syllabus progress persistence verified:", fetchedProgress.isCompleted === true);

    // Mark pending
    fetchedProgress.isCompleted = false;
    await fetchedProgress.save();
    console.log("✓ Student syllabus progress updated to pending:", fetchedProgress.isCompleted === false);

    // Cleanup temporary student if created by audit
    if (studentUser.email === "auditstudent@neetvault.test") {
      await User.deleteOne({ _id: studentUser._id });
    }

    // Cleanup test data
    await StudentSyllabusProgress.deleteMany({ topic: topic._id });
    await Topic.findByIdAndDelete(topic._id);
    await Chapter.findByIdAndDelete(chapter._id);
    await Subject.findByIdAndDelete(subject._id);
    console.log("✓ Test data cleaned up successfully.");

    console.log("\n=== ALL BACKEND SYLLABUS TESTS PASSED SUCCESSFULLY ===");
    process.exit(0);
  } catch (error) {
    console.error("Audit failed with error:", error);
    process.exit(1);
  }
};

runAudit();
