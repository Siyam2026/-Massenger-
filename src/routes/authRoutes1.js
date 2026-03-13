// authRoutes.js (সঠিক)
const express = require("express");
const { register, login, logout, getMe } = require("../controllers/authController1");
const { protect } = require("../middleware/authMiddleware1");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", protect, getMe);

module.exports = router; // ✅ সরাসরি router export