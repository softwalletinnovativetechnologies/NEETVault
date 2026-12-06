import mongoose from "mongoose";

async function checkDatabases() {
  const adminUri = "mongodb://127.0.0.1:27017";
  const conn = await mongoose.createConnection(adminUri).asPromise();
  const adminDb = conn.db.admin();
  const dbs = await adminDb.listDatabases();
  console.log("Databases on localhost:", dbs.databases);
  await conn.close();
}

checkDatabases();
