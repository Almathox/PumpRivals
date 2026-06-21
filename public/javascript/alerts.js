//ALERT CONTAINER
let alertContainer = document.querySelector('#alert-container');
if (!alertContainer) {
    alertContainer = document.createElement('div');
    alertContainer.id = 'alert-container';
    alertContainer.classList.add(
        'position-fixed', 
        'top-0', 
        'start-50',
        'translate-middle-x',
    );
    document.body.appendChild(alertContainer);
}

function createAlert(type, message) {
    const alert = document.createElement('div');
    alert.classList.add('custom-alert', `alert-${type}`);
    alert.textContent = message;

    let iconClass = '';
    if (type === 'success') iconClass = 'fa-circle-check';
    if (type === 'error') iconClass = 'fa-circle-xmark';
    if(type === 'info') iconClass = 'fa-solid fa-circle-info'
 
    alert.innerHTML = `
        <i class="fa-solid ${iconClass} alert-icon"></i>
        <span>${message}</span>
    `;
 
    alertContainer.appendChild(alert);

    setTimeout(() => {
        alert.classList.add('show');
    }, 10);

    // Auto-remove after 3s
    setTimeout(() => {
        alert.classList.remove('show');
        setTimeout(() => alert.remove(), 300); // wait for fade-out
    }, 3000);
}

function showSuccess(message) {
    createAlert('success', message);
}

function showError(message) {
    createAlert('error', message);
}

function showInfo(message) {
    createAlert('info', message);
}