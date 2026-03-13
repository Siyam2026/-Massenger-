const friendsList = document.getElementById("friends-list");
const requestsList = document.getElementById("requests-list");
const searchInput = document.getElementById("search-user");

// Load friends
async function loadFriends() {
  const res = await fetch("/api/users/friends", {
    credentials: "include"
  });

  const friends = await res.json();

  friendsList.innerHTML = "";

  friends.forEach(friend => {
    const div = document.createElement("div");
    div.className = "user-item";

    div.innerHTML = `
      <span>${friend.username}</span>
      <button onclick="openChat('${friend._id}')">CHAT</button>
    `;

    friendsList.appendChild(div);
  });
}

// Load friend requests
async function loadRequests() {
  const res = await fetch("/api/users/requests", {
    credentials: "include"
  });

  const requests = await res.json();

  requestsList.innerHTML = "";

  requests.forEach(user => {
    const div = document.createElement("div");
    div.className = "user-item";

    div.innerHTML = `
      <span>${user.username}</span>
      <button onclick="acceptRequest('${user._id}')">ACCEPT</button>
    `;

    requestsList.appendChild(div);
  });
}

// Accept request
async function acceptRequest(userId) {
  await fetch("/api/users/accept-request", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "include",
    body: JSON.stringify({ userId })
  });

  loadFriends();
  loadRequests();
}

// Search users
searchInput.addEventListener("input", async () => {

  const query = searchInput.value;

  if (!query) return;

  const res = await fetch(`/api/users/search?query=${query}`, {
    credentials: "include"
  });

  const users = await res.json();

  friendsList.innerHTML = "";

  users.forEach(user => {

    const div = document.createElement("div");
    div.className = "user-item";

    div.innerHTML = `
      <span>${user.username}</span>
      <button onclick="sendRequest('${user._id}')">ADD</button>
    `;

    friendsList.appendChild(div);

  });

});

// Send request
async function sendRequest(userId) {

  await fetch("/api/users/send-request", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "include",
    body: JSON.stringify({ userId })
  });

  alert("Request Sent");

}

// Open chat
function openChat(userId) {
  window.location.href = `chat1.html?userId=${userId}`;
}

// Load data
loadFriends();
loadRequests();