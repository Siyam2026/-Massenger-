const User = require("../models/User1");

// Search users excluding current user
const searchUsers = async (req, res) => {
  const query = req.query.query;
  try {
    const users = await User.find({
      username: { $regex: query, $options: "i" },
      _id: { $ne: req.user._id }
    }).select("name username profilePic");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Send friend request
const sendFriendRequest = async (req, res) => {
  const { userId } = req.body;
  try {
    const userToRequest = await User.findById(userId);
    if (!userToRequest) return res.status(404).json({ message: "User not found" });

    if (userToRequest.friendRequests.includes(req.user._id)) {
      return res.status(400).json({ message: "Request already sent" });
    }

    userToRequest.friendRequests.push(req.user._id);
    await userToRequest.save();
    res.json({ message: "Friend request sent" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Accept friend request
const acceptFriendRequest = async (req, res) => {
  const { userId } = req.body;
  try {
    const currentUser = await User.findById(req.user._id);
    const requester = await User.findById(userId);

    if (!currentUser || !requester) return res.status(404).json({ message: "User not found" });

    // Remove request
    currentUser.friendRequests = currentUser.friendRequests.filter(id => id.toString() !== userId);
    // Add to friends
    currentUser.friends.push(userId);
    requester.friends.push(req.user._id);

    await currentUser.save();
    await requester.save();

    res.json({ message: "Friend request accepted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get current user's friends
const getFriends = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("friends", "name username profilePic status");
    res.json(user ? user.friends : []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get current user's friend requests
const getFriendRequests = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("friendRequests", "name username profilePic");
    res.json(user ? user.friendRequests : []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Export functions
module.exports = {
  searchUsers,
  sendFriendRequest,
  acceptFriendRequest,
  getFriends,
  getFriendRequests
};