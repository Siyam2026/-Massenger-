const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  group: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },
  content: { type: String },
  type: { type: String, enum: ["text", "image", "audio", "file"], default: "text" },
  fileUrl: { type: String },
  status: { type: String, enum: ["sending", "sent", "seen"], default: "sent" },
  replyTo: { type: mongoose.Schema.Types.ObjectId, ref: "Message" }
}, { timestamps: true });

module.exports = mongoose.model("Message", messageSchema);