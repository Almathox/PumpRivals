export function initializePasswordEye()
{
    const eyeIcons = document.querySelectorAll(".eye-icon");

    eyeIcons.forEach(icon => {
        icon.addEventListener("click", function () {
            const passwordField = icon.previousElementSibling; 
            const eyeIcon = icon.querySelector("i");

            const type = passwordField.type === "password" ? "text" : "password";
            passwordField.type = type;

            eyeIcon.classList.toggle("fa-eye-slash");
            eyeIcon.classList.toggle("fa-eye");
        });
    });
}

