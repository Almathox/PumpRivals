import {initializePasswordEye} from './passwordEye.js';

document.addEventListener("DOMContentLoaded", () => {

    showUserData();
    initializePasswordEye();

    const signoutBtn2 = document.querySelector('#signoutBtnModal')
    signoutBtn2.addEventListener('click', () => {
        location.href = '/';
        getFetch('/api/signout')
    });

    const addexerciseBtn = document.querySelector('#addExerciseBtn');
    const exerciseListBtn = document.querySelector('#exerciseListBtn');
    const userListBtn = document.querySelector('#userListBtn');

    addexerciseBtn.addEventListener('click', async () => {
        try {
            const response = await fetch('/addexercise');        
            if (!response.ok) {
                const errorData = await response.json();
                showError(errorData.message);
                return;
            }
            location.href = '/addexercise';
        } catch (error) {
            showError(error.message);
        }
    })

    exerciseListBtn.addEventListener('click', () => {
        location.href = '/exercises';
    })

    userListBtn.addEventListener('click', async () => {
        try {
            const response = await fetch('/users');        
            if (!response.ok) {
                const errorData = await response.json();
                showError(errorData.message);
                return;
            }
            location.href = '/users';
        } catch (error) {
            showError(error.message);
        }
    })

    const displayEditBtn = document.getElementById("displayEditBtn");
    displayEditBtn.addEventListener("click", () => {
        const displayNameInput = document.getElementById("displayName");
        displayNameInput.disabled = false;
        displayNameInput.focus();
        displayEditBtn.classList.add("d-none");
        const displaySaveBtn = document.getElementById("displaySaveBtn");
        displaySaveBtn.classList.remove("d-none");
        displaySaveBtn.addEventListener("click", () => {
            displayEditBtn.classList.remove("d-none");
            displaySaveBtn.classList.add("d-none");
            displayNameInput.disabled = true;

            sendNewFieldData("displayname", displayNameInput.value);
        });
    })

    document.getElementById("emailEditBtn").addEventListener("click", () => {
        const sendBtn = document.querySelector('#sendChangeMailBtn');
        sendBtn.addEventListener('click', sendVerificationEmail);
        const changeEmailBtn = document.querySelector('#confirmEmailChangeBtn');
        changeEmailBtn.addEventListener('click', changeEmail);

    });

    const mobileEditBtn = document.getElementById("mobileEditBtn");
    mobileEditBtn.addEventListener("click", () => {
        const mobileInput = document.getElementById("mobile");
        mobileInput.disabled = false;
        mobileInput.focus();
        mobileEditBtn.classList.add("d-none");
        const mobileSaveBtn = document.getElementById("mobileSaveBtn");
        mobileSaveBtn.classList.remove("d-none");
        mobileSaveBtn.addEventListener("click", () => {
            mobileEditBtn.classList.remove("d-none");
            mobileSaveBtn.classList.add("d-none");
            mobileInput.disabled = true;
            sendNewFieldData("phone", mobileInput.value);
        });
    })

    document.getElementById("saveBtn").addEventListener("click", () => {
        const oldPassword = document.getElementById("oldPassword").value;
    
        postFetch("/api/checkPassword", { password: oldPassword})
            .then(result => {
                const newPassword1 = document.getElementById("newPassword1").value;
                const newPassword2 = document.getElementById("newPassword2").value;
    
                if (newPassword1 === "" || newPassword2 === "") {
                    return showError("You didn't fill both inputs!");
                }
                if (!passwordRegex.test(newPassword1)) {
                    return showError("The password must contain: MIN. 8 CHARACTERS, 1 UPPERCASE, 1 LOWERCASE, 1 NUMBER, 1 SPECIAL CHARACTER");
                }
                if (newPassword1 === newPassword2) {
                    sendNewFieldData("passw", newPassword1);
                    
                    let modal = bootstrap.Modal.getInstance(document.getElementById('changePasswordModal'));
                    if (modal) modal.hide();
                } else {
                    showError("Passwords do not match!");
                }
            })
            .catch(error => {
                showError("There's no account with given credentials");
            });
    });
    

    const fileInputBtn = document.getElementById("fileInputBtn");
    fileInputBtn.addEventListener("click", uploadProfilePicture);

    getFetch('/api/getUserData').then((data) => {
        const deleteProfileBtn = document.querySelector('#deleteAccountBtn');
        if (data.data[0].userRole === 'admin') {
            
            deleteProfileBtn.disabled = true;
        }

        deleteProfileBtn.addEventListener('click', deleteProfile);
    });
    
});

//MIN. 8 CHARACTERS, 1 UPPERCASE, 1 LOWERCASE, 1 NUMBER, 1 SPECIAL CHARACTER
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d])[A-Za-z\d!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]{8,}$/;
//EMAIL REGEX
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const showUserData = () => {
    getFetch("/api/getUserData").then(result => {
        const profileImg = document.getElementById("profilePicture");        
        profileImg.setAttribute("src", `/images/profilePics/${result.data[0].imageURL}`);

        const displayName = document.getElementById("displayName");
        const email = document.getElementById("email");
        const mobile = document.getElementById("mobile");
        displayName.value = result.data[0].displayname;
        email.value = result.data[0].email;
        mobile.value = result.data[0].phone;
    })
    .catch(error => {
        showError(error.message);
    });
}

const sendNewFieldData = (field, value) => {
    postFetch("/api/updateProfile", {
        field: field,
        value: value
    }).then((result) => {
        showSuccess("Succesfully updated profile!");
    }).catch((error) => {
        showError(error.message);
    })
}

const uploadProfilePicture = () => {
    const fileInput = document.getElementById("fileInput");
    fileInput.click();

    fileInput.addEventListener("change", () => {
        const formData = new FormData();
        if(fileInput && fileInput.files.length > 0)
        {
            formData.append('file',fileInput.files[0]);
            fetch("/api/postProfilePicture", {
                method: "POST",
                body: formData
            }).then((response) => {
                if(!response.ok)
                {
                    console.log("Hiba: " + response.status);
                }
                return response.json();
            }).then((data) => {
                console.log("Válasz: ", data);
                location.reload();
            }).catch(error => {
                console.log("Hiba: " + error);
            })
        }
        else
        {
            showError("NEM TÖLTÖTTÉL FEL KÉPET!");
        }
    })
}

const sendVerificationEmail = () => {
    const newEmail = document.querySelector('#newEmail').value;
    postFetch('/api/sendVerificationEmail', { newEmail: newEmail })
    .then((response) => {
        if(!emailRegex.test(newEmail))
        {
            return showError("Invalid email!");
        }
        showSuccess(response.message);
        const confirmDiv = document.querySelector('#confirmChangeEmailDiv');
        confirmDiv.classList.remove('d-none');
    })
    .catch(error => showError("The email is not valid/you already use it!"));
}

const changeEmail = () => {
    const newEmail = document.querySelector('#newEmail').value;
    const verificationCode = document.querySelector('#verCode').value;
    postFetch('/api/changeEmail', { newEmail: newEmail, field: "email", verificationCode: verificationCode })
    .then((response) => {
        showSuccess(response.message);
    })
    .catch(error => showError("The email is already in use, or the verification code is incorrect/expired!"));
}

function deleteProfile() {

    const deleteModal = new bootstrap.Modal(document.getElementById('deleteProfileModal'));
    deleteModal.show();

    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

    confirmDeleteBtn.addEventListener('click', () => {
        postFetch('/api/deleteProfile', {})
        .then((resp) => {
            showSuccess(resp.message);
            setTimeout(() => {
                location.href = '/';
            }, 1000);
        })
        .catch(error => showError(error.message));
    });

    cancelDeleteBtn.addEventListener('click', () => {
        deleteModal.hide();
    });
}