import mongoose from "mongoose";
import dotenv from "dotenv";

import Question from "./src/models/Question.model.js";

dotenv.config();

// ======================================================
// CONFIGURATION
// ======================================================

const SUBJECTS = ["Biology", "Physics", "Chemistry"];

const FREE_LIMIT = 25;
const PACK_SIZE = 50;

// ======================================================
// MIGRATION
// ======================================================

const run = async () => {
  try {
    // --------------------------------------------------
    // MongoDB URI CHECK
    // --------------------------------------------------

    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from your .env file.");
    }

    // --------------------------------------------------
    // CONNECT DATABASE
    // --------------------------------------------------

    await mongoose.connect(process.env.MONGO_URI);

    console.log("");
    console.log("========================================");
    console.log("✅ MongoDB Connected");
    console.log("========================================");

    // --------------------------------------------------
    // PROCESS EACH SUBJECT
    // --------------------------------------------------

    for (const subject of SUBJECTS) {
      console.log("");
      console.log("----------------------------------------");
      console.log(`📚 Processing ${subject}`);
      console.log("----------------------------------------");

      // Get all active practice questions
      const questions = await Question.find({
        questionType: "PRACTICE",
        subject,
        isActive: true,
      })
        .select("_id chapter createdAt questionNumber isFreePractice")
        .sort({
          chapter: 1,
          createdAt: 1,
          _id: 1,
        })
        .lean();

      console.log(`📊 ${subject} questions found: ${questions.length}`);

      // --------------------------------------------------
      // NO QUESTIONS
      // --------------------------------------------------

      if (!questions.length) {
        console.log(`⚠️ No practice questions found for ${subject}`);

        continue;
      }

      // --------------------------------------------------
      // PREPARE BULK UPDATE
      // --------------------------------------------------

      const operations = questions.map((question, index) => {
        const questionNumber = index + 1;

        return {
          updateOne: {
            filter: {
              _id: question._id,
            },

            update: {
              $set: {
                questionNumber,

                // First 25 questions FREE
                // Everything after 25 = PAID
                isFreePractice: questionNumber <= FREE_LIMIT,
              },
            },
          },
        };
      });

      // --------------------------------------------------
      // UPDATE IN BATCHES
      // --------------------------------------------------

      const BATCH_SIZE = 500;

      let totalUpdated = 0;

      for (let i = 0; i < operations.length; i += BATCH_SIZE) {
        const batch = operations.slice(i, i + BATCH_SIZE);

        const result = await Question.bulkWrite(batch, {
          ordered: false,
        });

        totalUpdated += result.modifiedCount;

        console.log(
          `✅ Batch ${
            Math.floor(i / BATCH_SIZE) + 1
          } updated: ${result.modifiedCount}`,
        );
      }

      // --------------------------------------------------
      // SUMMARY
      // --------------------------------------------------

      const freeCount = Math.min(questions.length, FREE_LIMIT);

      const paidCount = Math.max(questions.length - FREE_LIMIT, 0);

      console.log("");
      console.log(`📚 Subject: ${subject}`);
      console.log(`📝 Total: ${questions.length}`);
      console.log(`🟢 FREE: ${freeCount}`);
      console.log(`🔒 PAID: ${paidCount}`);
      console.log(`💾 Updated: ${totalUpdated}`);

      // --------------------------------------------------
      // PACK INFORMATION
      // --------------------------------------------------

      if (questions.length > FREE_LIMIT) {
        const pack1Start = FREE_LIMIT + 1;

        const pack1End = Math.min(FREE_LIMIT + PACK_SIZE, questions.length);

        console.log(`📦 Pack 1: Questions ${pack1Start}-${pack1End}`);
      } else {
        console.log("📦 No paid pack required.");
      }
    }

    // --------------------------------------------------
    // COMPLETE
    // --------------------------------------------------

    console.log("");
    console.log("========================================");
    console.log("🎉 PRACTICE QUESTION MIGRATION COMPLETE");
    console.log("========================================");

    console.log("");
    console.log("✅ First 25 questions of every subject are FREE.");

    console.log("🔒 Remaining questions are PAID.");

    console.log("🔢 Question numbers have been assigned subject-wise.");

    console.log("📦 Questions can now be divided into 50-question packs.");

    console.log("");
  } catch (error) {
    // --------------------------------------------------
    // ERROR
    // --------------------------------------------------

    console.error("");
    console.error("========================================");
    console.error("❌ MIGRATION FAILED");
    console.error("========================================");

    console.error(error);

    process.exitCode = 1;
  } finally {
    // --------------------------------------------------
    // DISCONNECT
    // --------------------------------------------------

    await mongoose.disconnect();

    console.log("");
    console.log("🔌 MongoDB Disconnected");
  }
};

// ======================================================
// START
// ======================================================

run();
