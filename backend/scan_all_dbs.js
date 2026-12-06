import mongoose from "mongoose";
import User from "./src/models/User.model.js";

async function scanAllDbs() {
  const adminUri = "mongodb://127.0.0.1:27017";
  const conn = await mongoose.createConnection(adminUri).asPromise();
  const adminDb = conn.db.admin();
  const dbs = await adminDb.listDatabases();
  await conn.close();

  for (const dbInfo of dbs.databases) {
    const dbName = dbInfo.name;
    if (["admin", "config", "local"].includes(dbName)) continue;
    const uri = `mongodb://127.0.0.1:27017/${dbName}`;
    const c = await mongoose.createConnection(uri).asPromise();
    const UserModel = c.model("User", User.schema);
    const users = await UserModel.find({ email: { $in: ["admin@neetvault.com", "teststudent@gmail.com"] } }).select("+password");
    if (users.length > 0) {
      console.log(`\nFound accounts in database: ${dbName}`);
      for (const u of users) {
        console.log(`  - Email: ${u.email}, Role: ${u.role}, ID: ${u._id}, HasPass: ${!!u.password}`);
      }
    }
    await c.close();
  }
}

scanAllDbs();
