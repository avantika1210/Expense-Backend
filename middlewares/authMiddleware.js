const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.protect = async (req, res, next) => {
  // 1️⃣ Get token from Authorization header
  let token = req.headers.authorization;
  if (!token || !token.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  token = token.split(" ")[1]; // "Bearer <token>"

  try {
    // 2️⃣ Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // { id, iat, exp }

    // 3️⃣ Attach user info to request (optional: fetch full user from DB)
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    req.user = user; // attach user object to req
    next(); // allow next middleware / route
  } catch (err) {
    res.status(401).json({ message: "Token invalid or expired" });
  }
};