const express = require("express");
const { getMessages, sendMessage } = require("../controllers/messageController1");
const { protect } = require("../middleware/authMiddleware1");

const router = express.Router();

router.get("/:userId", protect, getMessages);
router.post("/", protect, sendMessage);

module.exports = router; // ✅ direct router export