const friendsList = document.getElementById("friends-list");
const requestsList = document.getElementById("requests-list");
const searchInput = document.getElementById("search-user");
const searchResults = document.getElementById("search-results");
const searchSection = document.getElementById("search-results-section");

// Load friends
async function loadFriends() {
    try {
        const res = await fetch("/api/users/friends", { credentials: "include" });
        if (!res.ok) throw new Error("Failed to load friends");
        const friends = await res.json();
        friendsList.innerHTML = "";
        friends.forEach(f => {
            const div = document.createElement("div");
            div.className = "user-item";
            div.innerHTML = `<span>${f.username}</span>
                             <button onclick="openChat('${f._id}')">CHAT</button>`;
            friendsList.appendChild(div);
        });
    } catch (err) { console.log(err); }
}

// Load requests
async function loadRequests() {
    try {
        const res = await fetch("/api/users/send-request", { credentials: "include" });
        if (!res.ok) throw new Error("Failed to load request");
        const requests = await res.json();
        requestsList.innerHTML = "";
        requests.forEach(u => {
            const div = document.createElement("div");
            div.className = "user-item";
            div.innerHTML = `<span>${u.username}</span>
                             <button onclick="acceptRequest('${u._id}')">ACCEPT</button>`;
            requestsList.appendChild(div);
        });
    } catch (err) { console.log(err); }
}

// Search users
async function searchUsers() {
    const query = searchInput.value.trim();
    if (!query) { searchSection.style.display = "none"; return; }
    try {
        const res = await fetch(`/api/users/search?query=${query}`, { credentials: "include" });
        if (res.status === 401) {
            searchResults.innerHTML = `<div class="user-item">Not authorized</div>`;
            searchSection.style.display = "block";
            return;
        }
        const data = await res.json();
        const users = data.users || data;
        searchSection.style.display = "block";
        searchResults.innerHTML = "";
        if (!users || users.length === 0) {
            searchResults.innerHTML = `<div class="user-item">No users found</div>`;
            return;
        }
        users.forEach(u => {
            const div = document.createElement("div");
            div.className = "user-item";
            div.innerHTML = `<span>${u.username}</span>
                             <button onclick="sendRequest('${u._id}')">ADD</button>`;
            searchResults.appendChild(div);
        });
    } catch (err) { console.log(err); }
}

// Enter key triggers search
let searchTimeout;

searchInput.addEventListener("input", () => {

  clearTimeout(searchTimeout);

  searchTimeout = setTimeout(() => {
    searchUsers();
  }, 400);

});

// Send friend request
async function sendRequest(userId) {
    try {
        const res = await fetch("/api/users/send-request", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ userId })
        });
        if (res.ok) alert("Request sent");
    } catch (err) { console.log(err); }
}

// Accept request
async function acceptRequest(userId) {
    try {
        const res = await fetch("/api/users/accept-request", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ userId })
        });
        if (res.ok) { loadFriends(); loadRequests(); }
    } catch (err) { console.log(err); }
}

// Open chat
function openChat(userId) { window.location.href = `chat1.html?userId=${userId}`; }

// Initial load
loadFriends();
loadRequests();