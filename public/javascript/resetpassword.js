import {initializePasswordEye} from './passwordEye.js';

document.addEventListener('DOMContentLoaded', () => {
    initializePasswordEye();
    const submitPw = document.querySelector('#confirmPwResetBtn');
    submitPw.addEventListener('click', () => {
        const newPassword = document.querySelector('#newPw').value;
        const newPassword2 = document.querySelector('#newPwAgain').value;

        if(newPassword == "" || newPassword2 == "")
        {
            showError("You haven't filled in all fields!");
        }
        else if(!passwordRegex.test(newPassword))
        {
            showError("The password must contain: MIN. 8 CHARACTERS, 1 UPPERCASE, 1 LOWERCASE, 1 NUMBER, 1 SPECIAL CHARACTER")
        }
        else if(newPassword !== newPassword2)
        {
            showError("The passwords don't match!")
        }
        else
        {
            const token = window.location.pathname.split("/").pop();

            postFetch('/api/resetPassword', {
                newPw: newPassword,
                token: token
            })
            .then((resp) => {
                showSuccess(resp.message + " Window closing...");
                setTimeout(() => {
                    window.close();
                },1000);
                
            })
            .catch(error => showError(error.message))
        }
    });
})

//MIN. 8 CHARACTERS, 1 UPPERCASE, 1 LOWERCASE, 1 NUMBER, 1 SPECIAL CHARACTER
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d])[A-Za-z\d!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]{8,}$/;