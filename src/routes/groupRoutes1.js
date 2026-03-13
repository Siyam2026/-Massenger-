const express = require("express");
const { createGroup, getGroups, addMember } = require("../controllers/groupController1");
const { protect } = require("../middleware/authMiddleware1");

const router = express.Router();

// Group routes
router.post("/", protect, createGroup);
router.get("/", protect, getGroups);
router.post("/add", protect, addMember);

module.exports = router;