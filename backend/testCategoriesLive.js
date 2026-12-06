import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import CurrentAffairs from "./src/models/CurrentAffairs.model.js";

async function testQuery() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to:", process.env.MONGO_URI);

    const categories = [
      "National Affairs",
      "International Affairs",
      "Indian Polity and Governance",
      "Economy",
      "Environment and Ecology",
      "Science and Technology",
      "International Relations",
      "Government Schemes",
      "Reports and Indices",
      "Supreme Court Judgments",
      "Social Issues",
      "Agriculture",
      "Internal Security",
      "Defence",
      "Important Appointments",
      "Awards and Honours",
      "Editorial Analysis"
    ];

    const counts = await CurrentAffairs.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);

    const countMap = counts.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    const result = categories.map((cat) => ({
      category: cat,
      count: countMap[cat] || 0,
    }));

    console.log("Result categories count:", result);
    const totalCount = result.reduce((sum, r) => sum + r.count, 0);
    console.log("Total count across all 17 categories:", totalCount);

    await mongoose.connection.close();
  } catch (err) {
    console.error("Test error:", err);
  }
}

testQuery();
