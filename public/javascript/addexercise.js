document.addEventListener('DOMContentLoaded', () => {
    fillCategories();

    const submit = document.querySelector('#addExerciseBtn');
    submit.addEventListener('click', addExercise);
})

const fillCategories = () => {
    getFetch('/api/selectAllCategories')
    .then((resp) => {
        const select = document.querySelector('#exCategory');
        for(let item of resp.categories)
        {
            const option = document.createElement('option');
            option.value = item.category;
            option.innerHTML = item.category;
            select.appendChild(option);
        }
    })
}

const addExercise = () => {
    const formData = new FormData(document.querySelector('#addExerciseForm'));
    let counter = 0;
    for(let [key, value] of formData)
    {
        if(value === "")
        {
            counter++;
        }
    }
    if(counter > 0)
    {
        showError("You haven't filled out all the fields!");
    }
    else
    {
        postFormFetch('/api/addExercise', formData)
        .then((resp) => {
            document.querySelector('#addExerciseForm').reset();
            showSuccess(resp.message);
        })
        .catch((error) => {
            showError("Error while adding exercise!");
        })
    }
}
