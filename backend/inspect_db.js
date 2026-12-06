import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/neetvault");
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    console.log("Collections:", collections.map(c => c.name));
    
    for (const c of collections) {
      const count = await db.collection(c.name).countDocuments();
      console.log(`Collection ${c.name}: ${count} documents`);
      if (c.name.toLowerCase().includes('syllabus') || c.name.toLowerCase().includes('upsc')) {
        const sample = await db.collection(c.name).find({}).limit(2).toArray();
        console.log(`Sample from ${c.name}:`, JSON.stringify(sample, null, 2));
      }
    }
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
};

run();
