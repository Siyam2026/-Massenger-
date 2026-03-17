// app1.js
const friendsList = document.getElementById("friends-list");
const requestsList = document.getElementById("requests-list");

const searchInput = document.getElementById("search-user");
const searchResults = document.getElementById("search-results");
const searchSection = document.getElementById("search-results-section");

const profileName = document.querySelector(".name");
const profilePic = document.getElementById("profile-pic");

// =======================
// LOAD FRIENDS
// =======================
async function loadFriends() {
  try {
    const res = await fetch("/api/users/friends", { credentials: "include" });
    if (!res.ok) throw new Error("Failed to load friends");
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
  } catch (err) {
    console.log("Friends load error:", err);
  }
}

// =======================
// LOAD FRIEND REQUESTS
// =======================
async function loadRequests() {
  try {
    const res = await fetch("/api/users/requests", { credentials: "include" });
    if (!res.ok) throw new Error("Failed to load requests");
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
  } catch (err) {
    console.log("Request load error:", err);
  }
}

// =======================
// SEARCH USERS
// =======================
async function searchUsers() {
  const query = searchInput.value.trim();
  if (!query) {
    searchSection.style.display = "none";
    return;
  }

  try {
    const res = await fetch(`/api/users/search?query=${query}`, {
      credentials: "include"
    });

    if (res.status === 401) {
      searchResults.innerHTML = `<div class="user-item">Not authorized</div>`;
      searchSection.style.display = "block";
      return;
    }

    const users = await res.json();
    searchResults.innerHTML = "";
    searchSection.style.display = "block";

    if (!users.length) {
      searchResults.innerHTML = `<div class="user-item">No users found</div>`;
      return;
    }

    users.forEach(user => {
      const div = document.createElement("div");
      div.className = "user-item";
      div.innerHTML = `
        <span>${user.username}</span>
        <button onclick="sendRequest('${user._id}')">ADD</button>
      `;
      searchResults.appendChild(div);
    });
  } catch (err) {
    console.log("Search error:", err);
  }
}

// =======================
// SEARCH INPUT DEBOUNCE
// =======================
let searchTimeout;
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    searchUsers();
  }, 400);
});

// =======================
// SEND FRIEND REQUEST
// =======================
async function sendRequest(userId) {
  try {
    const res = await fetch("/api/users/send-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ userId })
    });

    const data = await res.json();

    if (res.ok) {
      alert("Friend request sent");
      loadRequests();
    } else {
      alert(data.message || "Failed to send request");
    }
  } catch (err) {
    console.log("Send request error:", err);
  }
}

// =======================
// ACCEPT FRIEND REQUEST
// =======================
async function acceptRequest(userId) {
  try {
    const res = await fetch("/api/users/accept-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ userId })
    });

    const data = await res.json();

    if (res.ok) {
      alert(data.message || "Request accepted");
      loadFriends();
      loadRequests();
    } else {
      alert(data.message || "Failed to accept request");
    }
  } catch (err) {
    console.log("Accept request error:", err);
  }
}

// =======================
// OPEN CHAT
// =======================
function openChat(userId) {
  window.location.href = `chat1.html?userId=${userId}`;
}

// =======================
// LOAD PROFILE
// =======================
async function loadProfile() {
  try {
    const res = await fetch("/api/auth/me", { credentials: "include" });
    if (!res.ok) return;
    const user = await res.json();
    profileName.innerText = user.username;
    profilePic.src = user.profilePic || "/uploads/default-avatar.png";
  } catch (err) {
    console.log("Profile load error:", err);
  }
}


async function loadChatUser(){

  const urlParams = new URLSearchParams(window.location.search);
  const userId = urlParams.get("userId");

  const res = await fetch(`/api/users/${userId}`,{
    credentials:"include"
  });

  const user = await res.json();

  document.getElementById("chat-name").textContent = user.name;

}
// =======================
// INITIAL LOAD
// =======================
loadFriends();
loadRequests();
loadProfile();
loadChatUser();