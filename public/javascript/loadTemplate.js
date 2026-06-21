const getUserData_URL = '/api/getUserData';

document.addEventListener('DOMContentLoaded', () => {
    loadHTML('nav-container', '/templates/nav.html');
    updateUserInfo();
    showNotifications();
});

const loadHTML = (id, url) => {
    return fetch(url)
        .then(response => response.text())
        .then(html => {
            document.getElementById(id).innerHTML = html;


            if (id === "nav-container") {
                setActiveNav();
            }


            updateUserInfo();


            updateContentPadding();
        })
        .catch(err => showError('Error loading ', url, err));
}

function setActiveNav() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.navigation');

    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

const updateUserInfo = () => {
    const pfps = document.querySelectorAll('.pfpPlace');
    const displaynames = Array.from(document.querySelectorAll('.displayName'));

    if (pfps.length > 0 && displaynames.length > 0) {
        getFetch(getUserData_URL)
            .then((resp) => {
                const user = resp.data[0];

                if (user.displayname) {
                    displaynames.forEach(displayname => {
                        displayname.innerHTML = user.displayname;
                    });
                }

                if (user.imageURL) {
                    pfps.forEach(pfp => {
                        pfp.src = `/images/profilePics/${user.imageURL}`;
                    });

                }
            })
            .catch(error => showError('Error fetching user data:', error.message));
    } else {
        setTimeout(updateUserInfo, 100); 
    }
}


const updateContentPadding = () => {
    const bottomNav = document.querySelector('.bottom-nav'); 
    const content = document.querySelector('main'); 

    if (bottomNav && content) {
        const navHeight = bottomNav.offsetHeight; 
        content.style.marginBottom = `calc(${navHeight}px + var(--padding-small))`; 
    }
}

window.addEventListener('resize', () => {
    updateContentPadding();
});

function updateBadgeNumber() {
    const dropdowns = document.querySelectorAll(".notifContainer");    
    const notifContainer = dropdowns[0];
    const notifs = notifContainer.querySelectorAll("li");

    if (notifs.length === 0) {
        dropdowns.forEach(dropdown => {
            if(dropdown.classList.contains("show"))
            {
                dropdown.classList.remove("show");
            }
        });

        document.querySelectorAll(".badge").forEach(item => {
            item.innerHTML = "";
        });
        document.querySelectorAll(".notification-bell").forEach(bell => {
            bell.setAttribute("disabled", true);
        });

    } else {
        document.querySelectorAll(".notification-bell").forEach(bell => {
            bell.removeAttribute("disabled");
        });

        const numbers = Array.from(document.querySelectorAll(".badge"));
        numbers.forEach(item => {
            item.innerHTML = notifs.length;
        });
    }
}

const showNotifications = () => {
    const notificationList = Array.from(document.querySelectorAll(".notifContainer"));
    notificationList.forEach((list) => list.replaceChildren());
    if (notificationList.length !== 0) {

        getFetch("/api/getAllNotifications").then((data) => {

            const notifications = data.data;

            if (notifications.length === 0) {

                updateBadgeNumber();

                return;
            }

            showInfo("CHECK YOUR NOTIFICATIONS!");
            for (let nav of notificationList) {
                for (let item of data.data) {
                    let li = "";
                    if (item.isFriendRequest) {
                        li = `<li><a class="dropdown-item" href="${item.notification_href}">${item.notification_text}</a> <button data-notificationid="${item.id}" class="btn btn-success acceptBtn" data-notificationid="${item.id}">Accept</button> <button class="btn btn-danger blockBtn" data-notificationid="${item.id}">Block</button> <button data-notificationid="${item.id}" class="btn btn-outline-danger deleteBtn"><i class="fa-solid fa-xmark"></i></button></li>`;
                    }
                    else {
                        li = `<li><a class="dropdown-item" href="${item.notification_href}">${item.notification_text}</a><button data-notificationid="${item.id}" class="btn btn-outline-danger deleteBtn"><i class="fa-solid fa-xmark"></i></button></li>`;
                    }
                    nav.innerHTML += li;
                }
            }

            const numbers = Array.from(document.querySelectorAll(".badge"));
            for (let item of numbers) {
                item.innerHTML = data.data.length;
            }


            document.querySelectorAll(".deleteBtn").forEach(delBtn => {
                delBtn.addEventListener("click", deleteNotification);
            });

            document.querySelectorAll(".acceptBtn").forEach(delBtn => {
                delBtn.addEventListener("click", acceptFriendRequest);
            });

            document.querySelectorAll(".blockBtn").forEach(delBtn => {
                delBtn.addEventListener("click", blockUser);
            });

        }).catch((error) => {
            showError(error.message);
        })
    }
    else {
        setTimeout(showNotifications, 100);
    }

}

function updateFriendList() {
    getFetch('/api/showFriends')
        .then((result) => {
            renderFriendList(result.data);
        })
        .catch(error => showError('Error updating friend list:', error.message));
}

function acceptFriendRequest() {
    const notificationID = this.dataset.notificationid;

    postFetch("/api/acceptFriendRequest", {
        notification_id: notificationID
    })
        .then((result) => {
            Array.from(document.querySelectorAll(`[data-notificationid="${notificationID}"]`)).forEach(item => {
                item.closest("li").remove();
            });

            updateBadgeNumber();
            showSuccess(result.message);
            updateFriendList();

        })
        .catch((error) => {
            showError(error.message);
        });
}

function blockUser() {
    const notificationID = this.dataset.notificationid;
    postFetch("/api/blockUser", {
        notification_id: notificationID
    }).then((result) => {
        Array.from(document.querySelectorAll(`[data-notificationid="${notificationID}"]`)).forEach(item => {
            item.closest("li").remove();
        });

        updateBadgeNumber();

        showSuccess(result.message);
    }).catch((error) => {
        showError(error.message);
    })
}

function deleteNotification(event) {
    event.stopPropagation();

    const notificationID = this.dataset.notificationid;
    postFetch("/api/deleteNotification", {
        notification_id: notificationID
    }).then((result) => {

        Array.from(document.querySelectorAll(`[data-notificationid="${notificationID}"]`)).forEach(item => {
            item.closest("li").remove();
        });

        updateBadgeNumber();
        showSuccess(result.message);
    }).catch((error) => {
        showError(error.message);
    })
}
