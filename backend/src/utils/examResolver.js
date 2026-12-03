import mongoose from "mongoose";
import Exam from "../models/Exam.model.js";

/**
 * Resolves an incoming exam identifier (ObjectId, string code like NEET_UG, NEETVault, NEET, etc.)
 * into a valid Exam ObjectId and examCode string.
 * Never assigns raw strings to ObjectId fields.
 */
export const resolveExamIdAndCode = async (incomingExam) => {
  let examDoc = null;

  if (incomingExam && mongoose.Types.ObjectId.isValid(incomingExam)) {
    examDoc = await Exam.findById(incomingExam);
  }

  if (!examDoc && incomingExam && typeof incomingExam === "string") {
    const trimmed = incomingExam.trim();
    // Check by code or name
    examDoc = await Exam.findOne({
      $or: [
        { code: trimmed },
        { code: trimmed.toUpperCase() },
        { code: trimmed === "NEETVault" || trimmed === "NEET" ? "NEET_UG" : trimmed },
        { name: new RegExp(`^${trimmed}$`, "i") }
      ]
    });
  }

  if (!examDoc) {
    // Fallback to default NEET UG exam in database
    examDoc = await Exam.findOne({ code: "NEET_UG" }) || await Exam.findOne();
  }

  return {
    examId: examDoc ? examDoc._id : null,
    examCode: examDoc ? examDoc.code : "NEET_UG",
  };
};
