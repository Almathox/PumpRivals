const quotes_URL = '/api/quotes';

let daysContainer;
let monthYear;
let prevBtn;
let nextBtn;
let currentDate = new Date();

document.addEventListener('DOMContentLoaded', () => {
  getFetch(quotes_URL)
  .then((response) => {
    const quoteH2 = document.querySelector('#quotePlace');
    quoteH2.innerHTML = response.quote;
  })
  .catch((error) => {
    showError(error);
  })

  showUserData();
  showUserRank();
  showFriends();

  setupSearchBar({
    inputSelector: "#searchInput",
    rowSelector: "#addFriendsModal .userDiv",
    containerSelector: document,
    getTextCallback: (row) => {
      const nameDiv = row.querySelector(".nameDiv");
      if (!nameDiv) return "";
      const h5 = nameDiv.querySelector("h5")?.textContent || "";
      const p = nameDiv.querySelector("p")?.textContent || "";
      return h5 + " " + p;
    }
  });
  
  daysContainer = document.getElementById("days");
  monthYear = document.getElementById("month-year");
  prevBtn = document.getElementById("prev");
  nextBtn = document.getElementById("next");

  prevBtn.addEventListener("click", () => handleMonthChange(-1));
  nextBtn.addEventListener("click", () => handleMonthChange(1));

  renderCalendar();

  getFetch("/api/getUserData").then((data) =>{
    if(data.data[0].userRole === "admin")
    {
      document.querySelector("#addFriendsBtn").disabled = true;
    }

    document.querySelector("#addFriendsBtn").addEventListener("click", showUsers);
  })

});

function renderCalendar() {
  daysContainer.innerHTML = "";

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const adjustedFirstDay = firstDayIndex === 0 ? 6 : firstDayIndex - 1;

  monthYear.innerText = currentDate.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  getFetch("/api/streakDates")
    .then((result) => {
      const dateValues = result.data.map((d) => d.streakDate.split("T")[0]);

      let day = 1;
      let totalCells = adjustedFirstDay + lastDate;
      let rows = Math.ceil(totalCells / 7);

      for (let week = 0; week < rows; week++) {
        const tr = document.createElement("tr");

        for (let i = 0; i < 7; i++) {
          const td = document.createElement("td");

          const cellIndex = week * 7 + i;
          if (cellIndex < adjustedFirstDay || day > lastDate) {
            td.innerHTML = "";
          } else {
            td.innerText = day;

            const today = new Date();
            const isToday =
              day === today.getDate() &&
              month === today.getMonth() &&
              year === today.getFullYear();

            if (isToday) td.classList.add("today");

            const formattedDate = `${year}-${(month + 1)
              .toString()
              .padStart(2, "0")}-${day.toString().padStart(2, "0")}`;

            if (dateValues.includes(formattedDate)) {
              td.classList.add("streakDay");
            }

            day++;
          }

          tr.appendChild(td);
        }

        daysContainer.appendChild(tr);
      }
    })
    .catch((err) => {
      showError("Failed to fetch streak dates:", err.message);
    });
}


function handleMonthChange(direction) {
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();


  if (direction === 1) {
    const today = new Date();

    if (currentYear === today.getFullYear() && currentMonth === today.getMonth()) {
      nextBtn.disabled = true;
      return;
    }
  }

  prevBtn.disabled = true;
  nextBtn.disabled = true;

  currentDate.setMonth(currentDate.getMonth() + direction);
  renderCalendar();

  setTimeout(() => {
    prevBtn.disabled = false;
    nextBtn.disabled = false;
  }, 300);
}

const showUserData = function () {
  const streakBox = document.querySelector('.streak-box')
  let streak = document.querySelector('#streakAmount');
  getFetch('/api/getUserData')
    .then((resp) => {
      streak.innerHTML = resp.data[0].streak;
      if (resp.data[0].streak > 0) {
        streakBox.style.setProperty('--color-mask', 'linear-gradient(60deg, #BD2031 20%, #ffae42 40%), #BD2031');
      }

    })
    .catch(error => showError(error.message));
}

const showUserRank = () => {
  const rankPlace = document.querySelector("#rankPlace");
  const rankBox = document.querySelector(".rank-box")

  getFetch("/api/getPlaceOnLeaderboard").then((result) => {
    let rank = result.data[0].rank;

    if (!isNaN(rank)) {
        rankPlace.innerHTML = `#${rank}`;

        if(rank == 1)
        {
          rankBox.style.setProperty('--color-mask', 'radial-gradient(ellipse farthest-corner at right bottom, #FEDB37 0%, #FDB931 8%, #9f7928 30%, #8A6E2F 40%, transparent 80%), radial-gradient(ellipse farthest-corner at left top, #FFFFFF 0%, #FFFFAC 8%, #D1B464 25%, #5d4a1f 62.5%, #5d4a1f 100%)');
        }
        else if(rank == 2)
        {
          rankBox.style.setProperty('--color-mask', 'linear-gradient(-72deg, #dedede, #ffffff 16%, #dedede 21%, #ffffff 24%, #454545 27%, #dedede 36%, #ffffff 45%, #ffffff 60%, #dedede 72%, #ffffff 80%, #dedede 84%, #a1a1a1)');
        }
        else if(rank == 3)
        {
          rankBox.style.setProperty('--color-mask', 'linear-gradient(-72deg, #ca7345, #ffdeca 16%, #ca7345 21%, #ffdeca 24%, #a14521 27%, #ca7345 36%, #ffdeca 45%, #ffdeca 60%, #ca7345 72%, #ffdeca 80%, #ca7345 84%, #732100)');
        }
        else
        {
          rankBox.style.setProperty('--color-mask', 'linear-gradient(-72deg, #3b3b3b, #7a7a7a 16%, #4c4c4c 21%, #7a7a7a 24%, #2b2b2b 27%, #4c4c4c 36%, #7a7a7a 45%, #7a7a7a 60%, #4c4c4c 72%, #7a7a7a 80%, #4c4c4c 84%, #1a1a1a)');
        }
    } else {
        rankPlace.innerHTML = rank;
    }

  }).catch(error => showError(error.message));
}

const showUsers = function () {
  getFetch('/api/allUsersForFriends')
    .then((resp) => {
      const modalContent = document.querySelector('#modalContent');
      modalContent.replaceChildren();
      for (let item of resp.data) {
        const userDiv = document.createElement('div');
        userDiv.classList.add('d-flex', 'flex-row', 'p-2', 'align-items-center', 'justify-content-between', 'userDiv');

        const personPfp = document.createElement('img');
        personPfp.src = `/images/profilePics/${item.imageURL}`;
        personPfp.classList.add('profile-pic');
        personPfp.classList.add('rounded-circle');
        userDiv.append(personPfp);

        const nameDiv = document.createElement('div');
        nameDiv.classList.add("nameDiv");
        const displayName = document.createElement('h5');
        const userName = document.createElement('p');
        displayName.classList.add("m-0");
        userName.classList.add("m-0");
        displayName.innerHTML = item.displayname;
        userName.innerHTML = item.username;
        nameDiv.appendChild(displayName);
        nameDiv.appendChild(userName);
        userDiv.append(nameDiv);

        const isBlocked = item.isBlockedByYou ? "Unblock and Add as friend" : "Add friend";
        const addBtn = document.createElement('button');
        addBtn.innerHTML = isBlocked;
        addBtn.dataset.isblocked = item.isBlockedByYou;
        addBtn.classList.add('btn', 'btn-danger');
        addBtn.dataset.username = item.username;

        userDiv.append(addBtn);
        modalContent.append(userDiv);
        addBtn.addEventListener('click', sendFriendRequest);
      }

    })
    .catch(error => showError(error.message));
}

function sendFriendRequest() {
  this.classList.add("btn-secondary");
  this.disabled = true;
  postFetch("/api/sendFriendRequest", {
    receiver: this.dataset.username,
    isBlocked: this.dataset.isblocked
  }).then((result) => {
    showSuccess(result.message);
    this.innerHTML = "Request sent";
  }).catch((error) => {
    showError(error.message);
  });

}

const addFriend = function () {
  const addBtn = this;

  postFetch('/api/addFriends', { friend: addBtn.dataset.username })
    .then((resp) => {

      updateFriendList(); 
      showSuccess(`Friend request sent!`);
    })
    .catch(error => {
      showError("Failed to add friend.");
    });
}

function renderFriendList(friendData) {
  const friendList = document.getElementById('friendList');
  friendList.innerHTML = "";
  friendList.classList.remove('d-none');

  for (let item of friendData) {
    const friend = document.createElement('li');

    const pfpButton = document.createElement('button');
    pfpButton.type = "button";
    pfpButton.classList.add('btn', 'p-0', 'border-0', 'bg-transparent', 'position-relative');

    infoIcon = document.createElement("span");
    infoIcon.classList.add("info-icon");
    infoIcon.innerHTML = '<i class="fa-regular fa-circle-question"></i>';
    infoIcon.classList.add('position-absolute', 'bottom-0', 'end-0');

    pfpButton.setAttribute('data-bs-toggle', 'popover');
    pfpButton.setAttribute('data-bs-trigger', 'hover focus');
    pfpButton.setAttribute('data-bs-placement', 'top');

    pfpButton.setAttribute('title', item.displayname);

    pfpButton.setAttribute('data-bs-content', `
      <i class="fa-solid fa-fire"></i> ${item.streak}
    `);
    
    const pfp = document.createElement('img');
    pfp.classList.add('profile-pic', 'rounded-circle');
    pfp.src = `/images/profilePics/${item.imageURL}`;
    pfp.alt = `${item.displayname}'s profile picture`;

    pfpButton.append(pfp, infoIcon);


    const nameDiv = document.createElement("div");
    nameDiv.classList.add("nameDiv");

    const displayName = document.createElement('h5');
    displayName.innerHTML = item.displayname;

    const userName = document.createElement('p');
    userName.classList.add("m-0");
    userName.innerHTML = item.username;

    nameDiv.append(displayName, userName);

    const deleteBtn = document.createElement("button");
    deleteBtn.classList.add("btn", "btn-danger", "deleteBtn");
    deleteBtn.innerHTML = '<i class="fa-solid fa-user-slash"></i>';


    deleteBtn.addEventListener("click", () =>
    {
      deleteFriend(item.username);
    })

    friend.append(pfpButton, nameDiv, deleteBtn);
    friendList.appendChild(friend);
  }

  const popoverTriggerList = document.querySelectorAll('[data-bs-toggle="popover"]');
  popoverTriggerList.forEach(el => {
    new bootstrap.Popover(el, {
      html: true,
    });
  });
}

function showFriends() {
  getFetch('/api/showFriends')
    .then((result) => {
      if (result.data.length > 0) {
        document.querySelector('#showNoFriends').classList.add('d-none');
        renderFriendList(result.data);
      }
    })
    .catch(error => showError(error.message));
}

function deleteFriend(friendUsername) {

  const deleteModal = new bootstrap.Modal(document.getElementById('deleteFriendModal'));
  deleteModal.show();

  const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
  const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
  
  confirmDeleteBtn.addEventListener("click", () => {
    postFetch(`/api/removeFriend`, { friend: friendUsername }) //TODO ÁLMI EZT MEGÍROD TE
      .then((response) => {
        deleteModal.hide();
        
        updateFriendList();
        showSuccess("Friend deleted successfully!");
      })
      .catch((error) => {
        showError("An error occurred while deleting the friend.");
        deleteModal.hide();
      });
   
  });

  cancelDeleteBtn.addEventListener("click", () =>
  {
    deleteModal.hide();
  })
}