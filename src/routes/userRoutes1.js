const express = require("express");
const { 
  searchUsers,
  sendFriendRequest,
  acceptFriendRequest,
  getFriends,
  getFriendRequests,
  getUserById
} = require("../controllers/userController1");
const { protect } = require("../middleware/authMiddleware1");

const router = express.Router();

// User-related routes
router.get("/search", protect, searchUsers);
router.post("/send-request", protect, sendFriendRequest);
router.post("/accept-request", protect, acceptFriendRequest);
router.get("/friends", protect, getFriends);
router.get("/requests", protect, getFriendRequests);
router.get("/:id", protect, getUserById);
module.exports = router;