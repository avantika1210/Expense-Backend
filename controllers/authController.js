const User = require("../models/User");
// bcrypt hai
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


const registerUser = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;
    if (!fullName || !email || !password)
      return res.status(400).json({ message: "All fields are required" });

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser)
      return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password.trim(), 10);
    const user = await User.create({
      name: fullName,
      email: normalizedEmail,
      password: hashedPassword,
    });

    res.status(201).json({ message: "User registered successfully", userId: user._id });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required" });

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user)
        return res.status(400).json({ message: "User not found. Please sign up." });

  
    console.log("Password from DB (hashed):", user.password);
    console.log("Password from body (trimmed):", `${password.trim()}`);

    const isMatch = await bcrypt.compare(password.trim(), user.password);
    if (!isMatch)return res.status(400).json({ message: "Incorrect password" });
else{
     const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });

    res.status(200).json({
      message: "Login successful",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });

}
   
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }
  if (!token) return res.status(401).json({ message: "Not authorized, token missing" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");
    next();
  } catch (err) {
    res.status(401).json({ message: "Not authorized, token invalid" });
  }
};

// ===== Get User Info =====
const getUserInfo = async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Not authorized" });

  res.status(200).json({ id: req.user._id, name: req.user.name, email: req.user.email });
};

module.exports = { registerUser, loginUser, getUserInfo, protect };