import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";

async function runComprehensiveDiagnostic() {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/neetvault";
    console.log("Connecting to:", mongoUri);
    await mongoose.connect(mongoUri);
    
    const adminDb = mongoose.connection.db.admin();
    const dbsInfo = await adminDb.listDatabases();
    console.log("All Databases:", dbsInfo.databases);

    for (const dbInfo of dbsInfo.databases) {
      const dbConn = mongoose.connection.useDb(dbInfo.name, { useCache: true });
      const collections = await dbConn.db.listCollections().toArray();
      const collNames = collections.map(c => c.name);
      console.log(`DB [${dbInfo.name}] collections:`, collNames);
      
      for (const collName of collNames) {
        if (collName.toLowerCase().includes('affair') || collName.toLowerCase().includes('current')) {
          const count = await dbConn.db.collection(collName).countDocuments();
          console.log(`  --> Found potential collection [${dbInfo.name}.${collName}] with count: ${count}`);
          if (count > 0) {
            const sample = await dbConn.db.collection(collName).findOne();
            console.log(`      Sample:`, sample);
          }
        }
      }
    }

    await mongoose.connection.close();
  } catch (error) {
    console.error("Diagnostic error:", error);
  }
}

runComprehensiveDiagnostic();
