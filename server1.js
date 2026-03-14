// server1.js
const express = require("express");
const { createServer } = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const path = require("path");

dotenv.config();

const app = express();
const httpServer = createServer(app);

// ===== CORS: frontend port অনুযায়ী =====
app.use(cors({
  origin: true, // frontend port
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

// ===== Routes =====
const authRoutes = require("./src/routes/authRoutes1");
const userRoutes = require("./src/routes/userRoutes1");
const messageRoutes = require("./src/routes/messageRoutes1");
const groupRoutes = require("./src/routes/groupRoutes1");

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/groups", groupRoutes);

// ===== Catch-all route for SPA =====
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public/index1.html"));
});

// ===== Socket.io setup =====
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5000", // frontend address
    methods: ["GET", "POST"],
    credentials: true
  }
});

const users = {}; // userId -> socketId

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.on("join", (userId) => {
    users[userId] = socket.id;
    io.emit("userStatus", { userId, status: "online" });
  });

  socket.on("sendMessage", ({ receiverId, message }) => {
    const receiverSocketId = users[receiverId];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("receiveMessage", message);
    }
  });

  socket.on("typing", ({ receiverId, isTyping, senderName }) => {
    const receiverSocketId = users[receiverId];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("userTyping", { isTyping, senderName });
    }
  });

  // WebRTC signaling
  socket.on("callUser", ({ userToCall, signalData, require, name }) => {
    const receiverSocketId = users[userToCall];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("incomingCall", { signal: signalData, require, name });
    }
  });

  socket.on("answerCall", ({ to, signal }) => {
    const receiverSocketId = users[to];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("callAccepted", signal);
    }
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
  console.log(`Server running on http://localhost:${PORT}`);
});