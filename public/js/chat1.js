const messages = document.getElementById("messages");
const form = document.getElementById("chat-form");
const input = document.getElementById("chat-input");

let myId = null;
const socket = io();

// ============================
// Logged-in user info
// ============================
async function getMe() {
  const res = await fetch("/api/auth/me", {
    credentials: "include"
  });

  const data = await res.json();
  myId = data._id;

  // Socket join
  socket.emit("join", myId);
}

// ============================
// Chat user info (header)
// ============================
async function loadChatUser() {
  const urlParams = new URLSearchParams(window.location.search);
  const userId = urlParams.get("userId");

  const res = await fetch(`/api/users/${userId}`, {
    credentials: "include"
  });

  const user = await res.json();

  document.getElementById("chat-name").textContent =
    user.name || user.username || "Unknown";
}

// ============================
// Load old messages
// ============================
async function loadMessages() {
  const urlParams = new URLSearchParams(window.location.search);
  const userId = urlParams.get("userId");

  const res = await fetch(`/api/messages/${userId}`, {
    credentials: "include"
  });

  const data = await res.json();

  messages.innerHTML = "";

  data.forEach(msg => {
    const div = document.createElement("div");
    div.classList.add("message");

    if (msg.sender === myId || msg.sender._id === myId) {
      div.classList.add("sent");
    } else {
      div.classList.add("received");
    }

    div.textContent = msg.content;

    // Time small tag (hh:mm)
    const span = document.createElement("small");
    const time = new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    span.textContent = time;
    div.appendChild(span);

    messages.appendChild(div);
  });

  // Scroll to bottom
  messages.scrollTo({
    top: messages.scrollHeight,
    behavior: "smooth"
  });
}

// ============================
// Send message
// ============================
form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const urlParams = new URLSearchParams(window.location.search);
  const userId = urlParams.get("userId");

  const text = input.value.trim();
  if (!text || text.length < 1) return;

  // Save to DB
  const res = await fetch("/api/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "include",
    body: JSON.stringify({
      receiverId: userId,
      content: text
    })
  });

  const msg = await res.json();

  // Socket send
  socket.emit("sendMessage", {
    senderId: myId,
    receiverId: userId,
    content: text
  });

  // UI update
  const div = document.createElement("div");
  div.classList.add("message", "sent");
  div.textContent = msg.content;

  const span = document.createElement("small");
  const time = new Date(msg.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  span.textContent = time;
  div.appendChild(span);

  messages.appendChild(div);
  input.value = "";

  messages.scrollTo({
    top: messages.scrollHeight,
    behavior: "smooth"
  });
});

// ============================
// Receive message via socket
// ============================
socket.on("receiveMessage", (data) => {
  const div = document.createElement("div");
  div.classList.add("message", "received");
  div.textContent = data.content;

  const span = document.createElement("small");
  const time = new Date(data.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  span.textContent = time;
  div.appendChild(span);

  messages.appendChild(div);

  messages.scrollTo({
    top: messages.scrollHeight,
    behavior: "smooth"
  });
});

// ============================
// Init
// ============================
async function init() {
  await getMe();
  await loadChatUser();
  await loadMessages();
}

init();