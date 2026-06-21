document.addEventListener('DOMContentLoaded', () => {
    generateExerciseCards();
})

const generateExerciseCards = () => {
    getFetch('/api/allExercises')
        .then((resp) => {
            const exerciseCardsContainer = document.querySelector('#exerciseCardsContainer');
            for (let item of resp.data) {
                const card = document.createElement('div');
                card.classList.add("px-3");
                card.id = item.id;
                card.innerHTML = `
             <div class="workout list-group-item d-flex flex-column text-md-start text-center justify-content-between align-items-center">  
                    <div class="card-title">
                        <h2>${item.id}. ${item.ex_name}</h2>
                    </div>
                <div class="card-content w-100">
                    <p>Muscle: ${item.muscle}</p>
                    <p>Category: ${item.descrip}</p>
                    <p>Equipment: ${item.equipment}</p>
                    <p>Category: ${item.category}</p>
                    <p>Points: ${item.points}</p>
                </div>
            </div>
            `;
                exerciseCardsContainer.append(card);
            }
        })
        .catch(error => showError(error.message));
};
