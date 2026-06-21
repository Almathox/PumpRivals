document.addEventListener("DOMContentLoaded", () => {
    initializeTooltips();
})

//GET FETCH FUNCTION
const getFetch = (url) => {
    return new Promise((resolve, reject) => {
        fetch(url)
            .then((response) => {
                if (!response.ok) {
                    reject('Error: ' + response.status);
                }
                return response.json();
            })
            .then((data) => {
                resolve(data);
            })
            .catch((error) => reject(`Error: ${error}`));
    })
};

//POST FETCH FUNCTIONS
const postFetch = (url, object) => {
    return new Promise((resolve, reject) => {
        fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(object)
        })
            .then((response) => {
                if (!response.ok) {
                    reject('Error: ' + response.status);
                }
                return response.json();
            })
            .then((data) => {
                resolve(data);
            })
            .catch((error) => reject(`Error: ${error}`));
    })
};

const postFormFetch = (url, object) => {
    return new Promise((resolve, reject) => {
        fetch(url, {
            method: "POST",
            body: object
        })
            .then((response) => {
                if(!response.ok)
                {
                    reject('Error: ' + response.status);
                }
                return response.json();
            })
            .then((data) => {
                resolve(data);
            })
            .catch((error) => reject(`Error: ${error}`));
    })
};


const initializeTooltips = () => {
    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltipTriggerList.forEach(function (tooltipTriggerEl) {
        new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

function setupSearchBar({
    inputSelector,   
    rowSelector,    
    containerSelector = document, 
    getTextCallback  
}) {
    const input = document.querySelector(inputSelector);
    if (!input) return;

    input.addEventListener("keyup", function () {
        const query = this.value.toLowerCase();

        containerSelector
            .querySelectorAll(rowSelector)
            .forEach(row => {
                const text = getTextCallback(row).toLowerCase();

                if (text.includes(query)) {
                    row.classList.remove("d-none");
                } else {
                    row.classList.add("d-none");
                }
            });
    });
}