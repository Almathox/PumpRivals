import {initializePasswordEye} from './passwordEye.js';

document.addEventListener("DOMContentLoaded", function() {     
    initializePasswordEye();

    //All the a hrefs that should lead to forms
    const loginAs = document.querySelectorAll(".loginA");
    const registerAs = document.querySelectorAll(".registerA");
    const forgotPwAs = document.querySelectorAll(".forgotPwA");

    //All the topic forms
    const loginForm = document.querySelector("#login");
    const registerForm = document.querySelector("#register");
    const forgotPwForm = document.querySelector("#forgotPw");

    loginAs.forEach(loginA => {
        loginA.addEventListener("click", (e) =>
        {
            // I hate #
            e.preventDefault()
            // Login is showed
            loginForm.classList.remove("d-none");
            // Others are playing hide and seek
            registerForm.classList.add("d-none");
            forgotPwForm.classList.add("d-none");
        })
    });

    // When register hrefs are pressed:
    registerAs.forEach(registerA => {
        registerA.addEventListener("click", (e) =>
        {
            // I hate #
            e.preventDefault()
            // Register is showed
            registerForm.classList.remove("d-none");
            // Others are playing hide and seek
            loginForm.classList.add("d-none");
            forgotPwForm.classList.add("d-none");
        })
    });

    // When forgotPw hrefs are pressed:
    forgotPwAs.forEach(forgotPwA => {
        forgotPwA.addEventListener("click", (e) =>
        {
            // I hate #
            e.preventDefault()
            // Register is showed
            forgotPwForm.classList.remove("d-none");
            // Others are playing hide and seek
            loginForm.classList.add("d-none");
            registerForm.classList.add("d-none");
        })
    });

    const loginBtn = document.getElementById("loginBtn");
    const registerBtn = document.getElementById("registerBtn");

    loginBtn.addEventListener("click", loginCheck);
    registerBtn.addEventListener("click", registerProfile);

    const sendResetLinkViaEmail = document.querySelector('#forgBtn');
    sendResetLinkViaEmail.addEventListener('click', () => {
        fetch('/api/forgotPassword', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: document.querySelector('#emailForg').value })
        })
        .then(resp => {
            if(!emailRegex.test(document.querySelector('#emailForg').value)) 
            {
                showError("Invalid email!");
            } 
            else if(resp.status === 404) 
            {
                showError("This email isn't registered!");
            } 
            else 
            {
                showSuccess("Email sent! Check your inbox!");
            }
            
        })
        .catch(error => showError('Error:', error.message));
    })
});

//MIN. 8 CHARACTERS, 1 UPPERCASE, 1 LOWERCASE, 1 NUMBER, 1 SPECIAL CHARACTER
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d])[A-Za-z\d!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]{8,}$/;
//EMAIL REGEX
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const loginCheck = () => {
    const username = document.getElementById("usernameLog").value.toLowerCase();
    const passw = document.getElementById("passwordLog").value;

    if(username == "" || passw == "")
    {
        showError("You haven't filled out every field!");
    }
    else
    {
        if(!passwordRegex.test(passw))
        {
            showError("The password must contain: MIN. 8 CHARACTERS, 1 UPPERCASE, 1 LOWERCASE, 1 NUMBER, 1 SPECIAL CHARACTER");
        }
        else
        {
            postFetch(loginURL, {
                username: username,
                passw: passw
            }).then((result) => {
                showSuccess("Successfully logged in! Redirecting...");
                setTimeout(() => {
                    window.location.href = "/dashboard";
                }, 1000);
            }).catch((error) => {
                showError("Wrong username or password!");
            });
        }    
    }
}

const registerProfile = () => {
    const username = document.getElementById("usernameReg").value.toLowerCase(); 
    const email = document.getElementById("emailReg").value; 
    const passw = document.getElementById("passwordReg").value;
    const passwAgain = document.getElementById("passwordAgainReg").value;

    const emails = [];
    //CHECK IF EMAIL EXISTS IN DB
    getFetch('/api/allUsers')
    .then((result) => {
        for(let item of result.userList)
        {
            if(item.email == email)
            {
                showError("This email is already registered!");
                emails.push(item.email);
            }
        }
    })
    .catch((error) => showError(error.message));

    if(username == "" || email == "" || passw == "" || passwAgain == "")
    {
        showError("You haven't filled every field!");
    }
    else
    {
        if(!emailRegex.test(email))
        {
            showError("Invalid email!");
        }
        else if(emails.includes(email))
        {
            showError("This email is already registered!");
        }
        else if(passw !== passwAgain)
        {
            showError("The passwords don't match!");
        }
        else if(!passwordRegex.test(passw))
        {
            showError("The password must contain: MIN. 8 CHARACTERS, 1 UPPERCASE, 1 LOWERCASE, 1 NUMBER, 1 SPECIAL CHARACTER")
        }
        else
        {
            postFetch(registerURL, {
                username: username,
                passw: passw,
                email: email
            }).then(result => {
                showSuccess("Successfully registered! Redirecting...");
            setTimeout(() => {
                window.location.href = "/dashboard";
            }, 1000);
            }).catch(error => {
                showError(error.message);
            })
        }
    }
}

const registerURL = "/api/registerProfile";
const loginURL = "/api/loginCheck";

const postFetch = (url, object) => {
    return new Promise((resolve, reject) => {
        fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(object)
        }).then((response) => {
            if(!response.ok)
            {
                reject("Hiba: " + response.status);
            }
            return response.json();
        }).then((data) => {
            resolve(data);
        }).catch((error) =>{
            reject(error);
        })
    })
}