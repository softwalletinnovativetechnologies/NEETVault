import dotenv from "dotenv";
import mongoose from "mongoose";

import Question from "./src/models/Question.model.js";
import PracticePack from "./src/models/PracticePack.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

// ==========================================
// SETTINGS
// ==========================================

const FREE_QUESTIONS = 25;

const QUESTIONS_PER_PACK = 50;

const STARTING_PRICE = 49;

const PRICE_INCREMENT = 10;

const SUBJECTS = ["Biology", "Physics", "Chemistry"];

// ==========================================
// GENERATE PACKS
// ==========================================

const generatePracticePacks = async () => {
  try {
    console.log("\n======================================");
    console.log(" NEETVault Practice Pack Generator");
    console.log("======================================\n");

    await mongoose.connect(MONGO_URI);

    console.log("✅ MongoDB Connected\n");

    for (const subject of SUBJECTS) {
      console.log(`\n📚 Processing ${subject}...`);

      // ------------------------------------------
      // Get total practice questions
      // ------------------------------------------

      const totalQuestions = await Question.countDocuments({
        questionType: "PRACTICE",
        subject,
        isActive: true,
      });

      console.log(`Total ${subject} practice questions: ${totalQuestions}`);

      if (totalQuestions <= FREE_QUESTIONS) {
        console.log(`⚠️ ${subject} has no paid questions.`);

        continue;
      }

      // ------------------------------------------
      // Delete existing generated packs
      // ------------------------------------------

      await PracticePack.deleteMany({
        subject,
      });

      console.log(`🗑️ Existing ${subject} packs removed.`);

      // ------------------------------------------
      // Paid questions
      // ------------------------------------------

      const paidQuestions = totalQuestions - FREE_QUESTIONS;

      const totalPacks = Math.ceil(paidQuestions / QUESTIONS_PER_PACK);

      console.log(`🔐 Paid questions: ${paidQuestions}`);

      console.log(`📦 Packs required: ${totalPacks}`);

      // ------------------------------------------
      // Create packs
      // ------------------------------------------

      const packs = [];

      for (let packIndex = 0; packIndex < totalPacks; packIndex++) {
        const packNumber = packIndex + 1;

        const startQuestion =
          FREE_QUESTIONS + packIndex * QUESTIONS_PER_PACK + 1;

        const endQuestion = Math.min(
          startQuestion + QUESTIONS_PER_PACK - 1,
          totalQuestions,
        );

        const questionLimit = endQuestion - startQuestion + 1;

        const sellingPrice = STARTING_PRICE + packIndex * PRICE_INCREMENT;

        const originalPrice = sellingPrice + 20;

        const pack = {
          name: `${subject} Practice Pack ${packNumber}`,

          description: `${subject} practice questions ${startQuestion}-${endQuestion}. Unlock ${questionLimit} questions.`,

          subject,

          chapter: "ALL",

          packNumber,

          startQuestion,

          endQuestion,

          questionLimit,

          originalPrice,

          sellingPrice,

          validityDays: 30,

          isFeatured: packNumber === 1,

          isActive: true,

          createdBy: null,
        };

        packs.push(pack);
      }

      // ------------------------------------------
      // Insert all packs
      // ------------------------------------------

      if (packs.length > 0) {
        await PracticePack.insertMany(packs);
      }

      console.log(`✅ ${packs.length} packs created for ${subject}`);

      // ------------------------------------------
      // Print pack details
      // ------------------------------------------

      packs.forEach((pack) => {
        console.log(
          `   Pack ${pack.packNumber}: ` +
            `${pack.startQuestion}-${pack.endQuestion} ` +
            `| ${pack.questionLimit} Questions ` +
            `| ₹${pack.sellingPrice}`,
        );
      });
    }

    console.log("\n======================================");
    console.log("✅ ALL PRACTICE PACKS CREATED");
    console.log("======================================\n");

    process.exit(0);
  } catch (error) {
    console.error("\n❌ PACK GENERATION FAILED");
    console.error(error);

    process.exit(1);
  }
};

generatePracticePacks();
