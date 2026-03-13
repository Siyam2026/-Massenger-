const Group = require("../models/Group1");

// Create a new group
const createGroup = async (req, res) => {
  const { name, members } = req.body;
  try {
    const group = await Group.create({
      name,
      admin: req.user._id,
      members: [...members, req.user._id] // add admin to members
    });

    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get groups of the logged-in user
const getGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user._id });
    res.json(groups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add member to a group
const addMember = async (req, res) => {
  const { groupId, userId } = req.body;
  try {
    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: "Group not found" });

    if (group.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only admin can add members" });
    }

    if (!group.members.includes(userId)) {
      group.members.push(userId);
      await group.save();
    }

    res.json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createGroup,
  getGroups,
  addMember
};