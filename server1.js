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

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors());

app.use(express.static(path.join(__dirname, "public")));

// Catch-all route to serve index.html for SPA
 app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public/index1.html"));
 });


// MongoDB connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Serve uploads folder
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));

// Routes
const authRoutes = require("./src/routes/authRoutes1");
const userRoutes = require("./src/routes/userRoutes1");
const messageRoutes = require("./src/routes/messageRoutes1");
const groupRoutes = require("./src/routes/groupRoutes1");

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/groups", groupRoutes);

// Socket.io users map
const users = {}; // userId -> socketId

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.on("join", (userId) => {
    users[userId] = socket.id;
    io.emit("userStatus", { userId, status: "online" });
  });

  socket.on("sendMessage", (data) => {
    const { receiverId, message } = data;
    const receiverSocketId = users[receiverId];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("receiveMessage", message);
    }
  });

  socket.on("typing", (data) => {
    const { receiverId, isTyping, senderName } = data;
    const receiverSocketId = users[receiverId];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("userTyping", { isTyping, senderName });
    }
  });

  // WebRTC signaling
  socket.on("callUser", (data) => {
    const { userToCall, signalData, require, name } = data;
    const receiverSocketId = users[userToCall];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("incomingCall", { signal: signalData, require, name });
    }
  });

  socket.on("answerCall", (data) => {
    const receiverSocketId = users[data.to];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("callAccepted", data.signal);
    }
  });

  socket.on("disconnect", () => {
    const userId = Object.keys(users).find((key) => users[key] === socket.id);
    if (userId) {
      delete users[userId];
      io.emit("userStatus", { userId, status: "offline" });
    }
    console.log("User disconnected:", socket.id);
  });
});


  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });