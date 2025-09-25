const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Just pass the URI, options are optional in Driver 4+
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    console.error("❌ Error connecting to MongoDB:", err);
    process.exit(1); 
  }
};

module.exports = connectDB;