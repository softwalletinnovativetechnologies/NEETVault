import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import CurrentAffairs from "./src/models/CurrentAffairs.model.js";

async function runDiagnostic() {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/neetvault";
    console.log("Connecting to MongoDB:", mongoUri);
    await mongoose.connect(mongoUri);
    
    const db = mongoose.connection.db;
    const dbName = db.databaseName;
    console.log("Database Name:", dbName);

    const collections = await db.listCollections().toArray();
    console.log("Collections in DB:", collections.map(c => c.name));

    const collectionName = CurrentAffairs.collection.name;
    console.log("Mongoose Model Collection Name:", collectionName);

    const totalDocsMongoose = await CurrentAffairs.countDocuments();
    console.log("Total Documents via Mongoose countDocuments():", totalDocsMongoose);

    const totalDocsNative = await db.collection(collectionName).countDocuments();
    console.log("Total Documents via Native collection.countDocuments():", totalDocsNative);

    const sampleDoc = await db.collection(collectionName).findOne();
    console.log("Sample Document from native collection:", sampleDoc ? {
      _id: sampleDoc._id,
      title: sampleDoc.title,
      category: sampleDoc.category,
      isActive: sampleDoc.isActive,
      monthYear: sampleDoc.monthYear
    } : "No documents found");

    const isActiveTrueCount = await db.collection(collectionName).countDocuments({ isActive: true });
    console.log("Documents with isActive: true:", isActiveTrueCount);

    const isActiveFalseCount = await db.collection(collectionName).countDocuments({ isActive: { $ne: true } });
    console.log("Documents with isActive != true:", isActiveFalseCount);

    const nativeAggCounts = await db.collection(collectionName).aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } }
    ]).toArray();
    console.log("Native Group by Category (All):", nativeAggCounts);

    const nativeActiveAggCounts = await db.collection(collectionName).aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$category", count: { $sum: 1 } } }
    ]).toArray();
    console.log("Native Group by Category (isActive: true):", nativeActiveAggCounts);

    await mongoose.connection.close();
  } catch (error) {
    console.error("Diagnostic error:", error);
  }
}

runDiagnostic();
