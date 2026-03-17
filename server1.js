// server1.js
const express = require("express");
const { createServer } = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const path = require("path");
const multer = require("multer");
const bcrypt = require("bcrypt");
const User = require("./src/models/User1");

dotenv.config();

const app = express();
const httpServer = createServer(app);

// ===== CORS =====
app.use(cors({
origin: true,
credentials: true
}));

// ===== Middleware =====
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ===== Static files =====
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));

// ===== MongoDB connection =====
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log("Connected to MongoDB"))
.catch(err => console.error("MongoDB connection error:", err));

// ===== Multer setup =====
const storage = multer.diskStorage({
destination: function(req, file, cb) {
cb(null, "public/uploads");
},
filename: function(req, file, cb) {
const ext = path.extname(file.originalname);
cb(null, file.fieldname + "-" + Date.now() + ext);
}
});
const upload = multer({ storage });

// ===== Routes =====

// ===== REGISTER =====
app.post("/api/auth/register", upload.single("profilePic"), async (req, res) => {
try {
const { name, username, password } = req.body;
if (!name || !username || !password) return res.status(400).json({ message: "All fields required" });

const existingUser = await User.findOne({ username });  
if (existingUser) return res.status(400).json({ message: "Username already exists" });  

const hashedPassword = await bcrypt.hash(password, 10);  
let profilePic = "/uploads/default-avatar.png";  
if (req.file) profilePic = "/uploads/" + req.file.filename;  

const user = new User({ name, username, password: hashedPassword, profilePic });  
await user.save();  

res.status(201).json({ message: "User registered successfully" });

} catch (err) {
console.log(err);
res.status(500).json({ message: "Server error" });
}
});

// ===== LOGIN =====
app.post("/api/auth/login", async (req, res) => {
try {
const { username, password } = req.body;
if (!username || !password) return res.status(400).json({ message: "All fields required" });

const user = await User.findOne({ username });  
if (!user) return res.status(400).json({ message: "User not found" });  

const validPassword = await bcrypt.compare(password, user.password);  
if (!validPassword) return res.status(400).json({ message: "Invalid password" });  

// Simple cookie for demo  
res.cookie("userId", user._id.toString(), { httpOnly: true }).json({ message: "Login successful" });

} catch (err) {
console.log(err);
res.status(500).json({ message: "Server error" });
}
});

// ===== GET LOGGED-IN USER =====
app.get("/api/auth/me", async (req, res) => {
try {
const userId = req.cookies.userId;
if (!userId) return res.status(401).json({ message: "Not logged in" });

const user = await User.findById(userId);  
if (!user) return res.status(404).json({ message: "User not found" });  
res.json({
  _id: user._id,
  username: user.username,
  profilePic: user.profilePic,
  name: user.name
});

} catch (err) {
console.log(err);
res.status(500).json({ message: "Server error" });
}
});

// ===== Other routes =====
const userRoutes = require("./src/routes/userRoutes1");
const messageRoutes = require("./src/routes/messageRoutes1");
const groupRoutes = require("./src/routes/groupRoutes1");

app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/groups", groupRoutes);
// ===== Catch-all SPA =====
app.get("/", (req, res) => {
res.sendFile(path.join(__dirname, "public/login2.html"));
});

// ===== Socket.io =====
const io = new Server(httpServer, {
cors: {
origin: "http://localhost:5000",
methods: ["GET", "POST"],
credentials: true
}
});

const users = {};

io.on("connection", (socket) => {
console.log("A user connected:", socket.id);

socket.on("join", (userId) => {
users[userId] = socket.id;
io.emit("userStatus", { userId, status: "online" });
});

socket.on("sendMessage", ({ receiverId, message }) => {
const receiverSocketId = users[receiverId];
if (receiverSocketId) io.to(receiverSocketId).emit("receiveMessage", message);
});

socket.on("typing", ({ receiverId, isTyping, senderName }) => {
const receiverSocketId = users[receiverId];
if (receiverSocketId) io.to(receiverSocketId).emit("userTyping", { isTyping, senderName });
});

socket.on("callUser", ({ userToCall, signalData, require, name }) => {
const receiverSocketId = users[userToCall];
if (receiverSocketId) io.to(receiverSocketId).emit("incomingCall", { signal: signalData, require, name });
});

socket.on("answerCall", ({ to, signal }) => {
const receiverSocketId = users[to];
if (receiverSocketId) io.to(receiverSocketId).emit("callAccepted", signal);
});

socket.on("disconnect", () => {
const userId = Object.keys(users).find(key => users[key] === socket.id);
if (userId) {
delete users[userId];
io.emit("userStatus", { userId, status: "offline" });
}
console.log("User disconnected:", socket.id);
});
});

// ===== Start server =====
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, "0.0.0.0", () => {
console.log(`Server running on http:localhost:${PORT}`);
});