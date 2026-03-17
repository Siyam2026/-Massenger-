const User = require("../models/User1");

const protect = async (req, res, next) => {
  try {
    let userId;

    // Cookie থেকে userId নাও
    if (req.cookies && req.cookies.userId) {
      userId = req.cookies.userId;
    }

    if (!userId) {
      return res.status(401).json({ message: "Not authorized, no userId cookie" });
    }

    // req.user set করো
    req.user = await User.findById(userId).select("-password");
    if (!req.user) return res.status(401).json({ message: "User not found" });

    next();
  } catch (err) {
    console.log(err);
    return res.status(401).json({ message: "Auth failed" });
  }
};

module.exports = { protect };