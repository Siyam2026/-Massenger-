const messages = document.getElementById("messages");
const form = document.getElementById("chat-form");
const input = document.getElementById("chat-input");

// Get userId from URL
const urlParams = new URLSearchParams(window.location.search);
const userId = urlParams.get("userId");

// Load messages
async function loadMessages() {

  const res = await fetch(`/api/messages/${userId}`, {
    credentials: "include"
  });

  const data = await res.json();

  messages.innerHTML = "";

  data.forEach(msg => {

    const div = document.createElement("div");

    if (msg.sender === userId) {
      div.className = "message received";
    } else {
      div.className = "message sent";
    }

    div.textContent = msg.content;

    messages.appendChild(div);

  });

  messages.scrollTop = messages.scrollHeight;

}

// Send message
form.addEventListener("submit", async (e) => {

  e.preventDefault();

  const text = input.value.trim();

  if (!text) return;

  const res = await fetch("/api/messages/send", {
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

  const div = document.createElement("div");
  div.className = "message sent";
  div.textContent = msg.content;

  messages.appendChild(div);

  input.value = "";

  messages.scrollTop = messages.scrollHeight;

});

// Load chat history
loadMessages();