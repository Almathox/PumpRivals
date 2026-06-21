document.addEventListener('DOMContentLoaded', () => {
    getUsers();
})

const getUsers = () => {
    getFetch('/api/allUsers')
        .then((resp) => {
            renderUserList(resp.userList);
        })
        .catch(error => showError(error.message));
}

function renderUserList(users) {
    const userCardsContainer = document.querySelector('#userCardsContainer');
    userCardsContainer.innerHTML = ''; 

    for (let item of users) {
        const card = document.createElement('div');
        card.classList.add("px-3");

        let isPhone = item.phone ? item.phone : "Not given";
        card.innerHTML = `
            <div class="workout list-group-item d-flex flex-column text-md-start text-center justify-content-between align-items-center ${item.username}">  
                <div class="card-title d-flex flex-column flex-md-row align-items-center w-100 mb-3 position-relative">
                    <!-- Profile Picture -->
                    <img src="/images/profilePics/${item.imageURL}" class="profile-pic rounded-circle me-3 mb-3 mb-md-0" style="width: 80px; height: 80px;">
                    
                    <!-- Username and Display Name -->
                    <div class="d-flex flex-column text-md-start">
                        <h3 class="mb-0">${item.displayname}</h3>
                        <p class="brand-alt">${item.username}</p>
                    </div>

                    <!-- DELETE BIN -->
                    <button class="btn btn-danger binBtn position-absolute end-0 top-0" id="${item.username}">
                        <i class="fa-solid fa-trash text-light"></i>
                    </button>
                </div>

                <!-- Additional Info Section -->
                <div class="card-content w-100">
                    <p>Email address: ${item.email}</p>
                    <p>Phone: ${isPhone}</p>
                    <p>Ranked points: ${item.rankedPoints}</p>
                    <p>Streak: ${item.streak}</p>
                </div>
            </div>
        `;

        userCardsContainer.append(card);
    }

    const bins = Array.from(document.querySelectorAll('.binBtn'));
    bins.forEach(bin => {
        bin.addEventListener('click', () => {
            deleteProfile(bin.id);
        });
    });
}

function updateUserList() {
    getFetch('/api/allUsers')
        .then((result) => {
            renderUserList(result.userList);
        })
        .catch(error => showError('Error updating user list:', error.message));
}

function deleteProfile(profileUsername) {
    const deleteModal = new bootstrap.Modal(document.getElementById('deleteUserModal'));
    deleteModal.show();

    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

    confirmDeleteBtn.addEventListener("click", () => {
        postFetch(`/api/deleteUser`, { user: profileUsername })
            .then((response) => {
                deleteModal.hide();
                showSuccess('User deleted!');
                updateUserList();
            })
            .catch((error) => {
                showError("An error occurred while deleting the user.");
                deleteModal.hide();
            });
    });

    cancelDeleteBtn.addEventListener("click", () => {
        deleteModal.hide();
    });
}
