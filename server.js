require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB=require("./config/db");
const authRoutes=require("./routes/authRoutes");

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

// Simple test route
app.get("/", (req, res) => {
  res.send("✅ Server is running!");
});

// Example registration route
app.post("/register", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  // For now just respond back (later you can save to DB)
  
});
connectDB();
app.use("/api/v1/auth", authRoutes);


// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});