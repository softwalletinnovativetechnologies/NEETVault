import dotenv from "dotenv";
dotenv.config();
import app from "./src/app.js";

import mongoose from "mongoose";

const PORT = process.env.PORT || 8003;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Connected");

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.log("❌ MongoDB Connection Failed");
    console.log(err.message);
  });
