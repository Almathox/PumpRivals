let isFriendsFiltered = false;
let cachedLeaderboardData = null;

document.addEventListener('DOMContentLoaded', () => {
    fetchAndCacheLeaderboardData().then(() => {
        renderLeaderboardFromData(cachedLeaderboardData);
    });

    setupSearchBar({
        inputSelector: "#searchInput",
        rowSelector: "#leaderboard tr",
        containerSelector: document,
        getTextCallback: (row) => {
            const name = row.querySelector("h3").textContent || "";
            const username = row.querySelector("span").textContent || "";
            return name + " " + username;
        }
    });

    document.getElementById("filterFriendsBtn").addEventListener("click", toggleFriendFilter);
});

async function fetchAndCacheLeaderboardData() {
    try {
        const data = await getFetch("/api/getAllUsersForRanked");
        cachedLeaderboardData = data;
    } catch (error) {
        showError("Failed to fetch leaderboard:", error);
    }
}

function toggleFriendFilter() {
    if (!cachedLeaderboardData) return;
    if (isFriendsFiltered) {
        renderLeaderboardFromData(cachedLeaderboardData);
    } else {
        renderOnlyFriendsFromData(cachedLeaderboardData);
    }
    isFriendsFiltered = !isFriendsFiltered;
}

function renderLeaderboardFromData(data) {
    const tbody = document.getElementById("leaderboard");
    tbody.innerHTML = "";
    let currentRank = 1;
    let previousPoints = null;
    data.users.forEach((player, index) => {
        let isSignedInUser = data.loggedInUser == player.username ? "currentUser" : "";
        if (previousPoints !== null && player.rankedPoints < previousPoints) {
            currentRank = index + 1;
        }

        const rankClass = currentRank === 1 ? "gold" : currentRank === 2 ? "silver" : currentRank === 3 ? "bronze" : "";

        tbody.innerHTML += `
            <tr id="${isSignedInUser}">
                <th class="placementTh ${rankClass}" scope="row"><h3>${currentRank}</h3></th>
                <td><h3>${player.displayname}</h3><span>@${player.username}</span></td>
                <td>${player.rankedPoints} PP</td>
            </tr>`;
        
        previousPoints = player.rankedPoints;
    });
}

function renderOnlyFriendsFromData(data) {
    const tbody = document.getElementById("leaderboard");
    tbody.innerHTML = "";

    let currentRank = 1;
    let previousPoints = null;

    data.users.forEach((player, index) => {
        let isSignedInUser = data.loggedInUser == player.username ? "currentUser" : "";
        if (previousPoints !== null && player.rankedPoints < previousPoints) {
            currentRank = index + 1;
        }

        if (player.isFriend || player.username === data.loggedInUser) {
            const rankClass = currentRank === 1 ? "gold" : currentRank === 2 ? "silver" : currentRank === 3 ? "bronze" : "";

            tbody.innerHTML += `
                <tr id="${isSignedInUser}">
                    <th class="placementTh ${rankClass}" scope="row"><h3>${currentRank}</h3></th>
                    <td><h3>${player.displayname}</h3><span>@${player.username}</span></td>
                    <td>${player.rankedPoints} PP</td>
                </tr>`;
        }

        previousPoints = player.rankedPoints;
    });
}