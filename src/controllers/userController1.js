const User = require("../models/User1");

// ============================
// SEARCH USERS
// ============================
const searchUsers = async (req, res) => {
  const query = req.query.query;
  try {
    const users = await User.find({
      username: { $regex: "^" + query, $options: "i" },
      _id: { $ne: req.user._id }
    }).select("name username profilePic");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ============================
// SEND FRIEND REQUEST
// ============================
const sendFriendRequest = async (req, res) => {
  const { userId } = req.body;
  try {
    const senderId = req.user._id;
    const receiver = await User.findById(userId);

    if (!receiver) return res.status(404).json({ message: "User not found" });

    if (userId === senderId.toString()) {
      return res.status(400).json({ message: "You cannot add yourself" });
    }

    if (receiver.friends.includes(senderId)) {
      return res.status(400).json({ message: "Already friends" });
    }

    const alreadyRequested = receiver.friendRequests.some(
      id => id.toString() === senderId.toString()
    );

    if (alreadyRequested) {
      return res.status(400).json({ message: "Request already sent" });
    }

    receiver.friendRequests.push(senderId);
    await receiver.save();
    res.json({ message: "Friend request sent" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ============================
// ACCEPT FRIEND REQUEST
// ============================
const acceptFriendRequest = async (req, res) => {
  const { userId } = req.body;
  try {
    const currentUser = await User.findById(req.user._id);
    const requester = await User.findById(userId);

    if (!currentUser || !requester)
      return res.status(404).json({ message: "User not found" });

    currentUser.friendRequests = currentUser.friendRequests.filter(
      id => id.toString() !== userId
    );

    currentUser.friends.push(userId);
    requester.friends.push(req.user._id);

    await currentUser.save();
    await requester.save();

    res.json({ message: "Friend request accepted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ============================
// GET FRIENDS
// ============================
const getFriends = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate(
      "friends",
      "name username profilePic status"
    );
    res.json(user ? user.friends : []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ============================
// GET FRIEND REQUESTS
// ============================
const getFriendRequests = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate(
      "friendRequests",
      "name username profilePic"
    );
    res.json(user ? user.friendRequests : []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserById = async (req,res)=>{
  try{

    const user = await User.findById(req.params.id).select("name username profilePic");

    res.json(user);

  }catch(err){
    res.status(500).json({message:err.message});
  }
}

// ============================
// EXPORT
// ============================
module.exports = {
  getUserById,
  searchUsers,
  sendFriendRequest,
  acceptFriendRequest,
  getFriends,
  getFriendRequests
};