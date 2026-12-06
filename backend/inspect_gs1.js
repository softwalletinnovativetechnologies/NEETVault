import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault");
    const db = mongoose.connection.db;
    const count = await db.collection("upscsyllabis").countDocuments({ paper: "PRELIMS_GS1" });
    console.log("PRELIMS_GS1 count in DB:", count);
    const items = await db.collection("upscsyllabis").find({ paper: "PRELIMS_GS1" }).toArray();
    items.forEach((item, i) => {
      console.log(`[${i+1}] Subject: ${item.subject}, Topics: ${item.topics?.length || 0}`);
    });
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
};

run();
