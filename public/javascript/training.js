document.addEventListener('DOMContentLoaded', () => {
    showCategories();

    document.querySelector("#carouselWorkoutTypeCaptions").addEventListener("slid.bs.carousel", () => {
        showWorkoutPlans();
    });

    const startBtn = document.querySelector("#startBtn");

    startBtn.addEventListener("click", () => {
        startButtonClick()
    });
})


const showCategories = () => {
    const workoutTypesDiv = document.querySelector("#workoutTypes");
    const typeIndicators = document.querySelector("#typeIndicators");
    getFetch("/api/selectAllCategories").then((data) => {
        let categoryCount = 0;
        for (let item of data.categories) {
            let ifactive = categoryCount == 0 ? "active" : "";

            typeIndicators.innerHTML += `<button type="button" data-bs-target="#carouselWorkoutTypeCaptions" data-bs-slide-to="${categoryCount}"
                    class="${ifactive}" aria-current="true" aria-label="Slide ${categoryCount + 1}"></button>`;

            workoutTypesDiv.innerHTML +=
                `<div id="${item.category}" class="carousel-item h-100 ${ifactive}" style="--color-accent:${item.color};">
                <img src="/images/workoutTypes/${item.imageURL}"  draggable="false" class="d-block w-100" alt="...">
                <div class="carousel-caption p-0 text-center">
                    <h5>${item.category}</h5>
                    <p>${item.descrip}</p>
                </div>
            </div>`;

            categoryCount++;
        }

        showWorkoutPlans();

    }).catch((error) => {
        showError(error.message);
    })

}

const showWorkoutPlans = () => {
    const workoutTypesDiv = document.querySelector("#workoutTypes");
    const currentType = document.querySelector('#workoutTypes .carousel-item.active');
    const figureColor = getComputedStyle(currentType.querySelector("img")).getPropertyValue("--color-accent");

    workoutTypesDiv.style.setProperty("--color-accent", figureColor);
    getDefaultWorkoutPlansByType(currentType.id);
}

const getDefaultWorkoutPlansByType = (workoutType) => {
    getFetch(`/api/getWorkouts/${workoutType}`)
        .then((data) => {

            const workoutPlansContainer = document.querySelector("#workoutPlansContainer");
            const indicatorsDiv = document.querySelector("#plansIndicators");
            workoutPlansContainer.innerHTML = "";
            indicatorsDiv.innerHTML = "";
            let workoutCount = 0;
            for (let element of data.workouts) {

                let exercisesToShow = element.exercises.slice(0, 3);
                let remainingExercisesCount = element.exercises.length - exercisesToShow.length;

                let listItems = exercisesToShow.map(item => `<li>${item.ex_name} ${item.repAmount} x ${item.setAmount}</li>`).join('');

                let maradekLi = '';

                if (remainingExercisesCount > 0) {
                    maradekLi = `<p class="maradekLi">And ${remainingExercisesCount} more...</p>`;
                }

                let ifactive = workoutCount == 0 ? "active" : "";

                indicatorsDiv.innerHTML += `<button type="button" data-bs-target="#carouselWorkoutRegimeCaptions" data-bs-slide-to="${workoutCount}" class="${ifactive}" aria-current="true" aria-label="Slide ${workoutCount + 1}"></button>`;

                const isOwn = element.maker === data.signedInUser;
                const isAdmin = element.userRole === 'admin';
                const isFriendMade = !isOwn && !isAdmin;

                const checkboxHTML = isOwn && !isAdmin ? 
                `<label class="check-container">
                    <input type="checkbox" class="isPublicOption" ${element.isPublic ? 'checked' : ''}>
                    <span class="checkmark">Private</span>
                </label>
                ` : '';

                const friendMadeClass = isFriendMade ? "friend-made" : "";
                const makerText = isFriendMade ? `<p class="friend-workout">Made by ${element.maker}</p> ` : `<p>${element.workout_description}</p>`;

                workoutPlansContainer.innerHTML +=
                    `<div data-workoutid="${element.id}" class="carousel-item h-100 ${ifactive} ${friendMadeClass}">
                        ${checkboxHTML}
                        <div class="carousel-text d-flex flex-column justify-content-center align-items-center h-100">   
                            
                            <h3>${element.workout_name}</h3>
                            ${makerText}
                            <ul>
                                ${listItems}
                            </ul>
                            ${maradekLi}
                        </div>
                        
                    </div>`;
                workoutCount++;



            }

            indicatorsDiv.innerHTML += `<button type="button" data-bs-target="#carouselWorkoutRegimeCaptions" data-bs-slide-to="${workoutCount}" aria-current="true" aria-label="Slide ${workoutCount + 1}"></button>`;

            workoutPlansContainer.innerHTML +=
                `<div data-workoutid="custom" class="carousel-item h-100">
                    <div class="carousel-text d-flex flex-column justify-content-center align-items-center h-100">   
                        <h3>Custom</h3>
                        <p>Create your own workout plan!</p>
                    </div> 
                </div>`


            if (data.workouts.length === 0) { document.querySelector("#custom").classList.add("active") };

            const ispublics = Array.from(document.querySelectorAll(".isPublicOption"));

            ispublics.forEach((checkbox) => {
                setHtml(checkbox);

                checkbox.addEventListener("change", changeWorkoutPublicity);
            })

        })
        .catch(error => showError(error.message));
}

function setHtml(checkbox) {
    const label = checkbox.nextElementSibling;
    if (checkbox.checked) {
        label.textContent = "Public";
    } else {
        label.textContent = "Private";
    }
}

function changeWorkoutPublicity() {
    const item = this;
    const workout_id = item.closest(".carousel-item").dataset.workoutid;
    const isPublic = item.checked;
    setHtml(item);

    postFetch("/api/changeWorkoutPublicity", {
        workout_id: workout_id,
        isPublic: isPublic
    }).then((data) => {

    }).catch(error => {
        showError(error.message);
    })

}

const startButtonClick = () => {
    const currentTypeId = document.querySelector('#workoutTypes .carousel-item.active').id;
    const currentPlan = document.querySelector("#workoutPlansContainer .carousel-item.active").dataset.workoutid;

    document.querySelector(".carousel-container").classList.add("d-none");

    const showWorkoutDiv = document.querySelector("#showWorkoutDiv");

    if (currentPlan !== "custom") {
        showWorkoutDiv.classList.remove("d-none");
        startWorkout(currentPlan);
    }
    else {
        customWorkout(currentTypeId);
    }

}

startWorkout = (currentPlan) => {
    
    const showWorkoutDiv = document.getElementById("showWorkoutDiv");

    showInfo("Workout started!");

    getFetch(`/api/getAWorkoutById/${currentPlan}`)
        .then((data) => {

            if (!data || !data.workout || data.workout.length === 0) {
                showError("Invalid workout data received", data);
            }

            let workout = data.workout[0];

            let exercisesAsAstring = workout.exercises.map(exercise => `
                <div class="workout list-group-item d-flex flex-md-row flex-column text-md-start text-center justify-content-between align-items-center">
                    <div class="w-100">
                        <h5>${exercise.ex_name}</h5>
                        <p>${exercise.descrip}</p>
                        <p><strong>${exercise.setAmount} x ${exercise.repAmount}</strong></p>
                        <p data-rankedPoints=${exercise.points * exercise.repAmount * exercise.setAmount} class="pointsIfCompleted">Ranked points on completion: ${exercise.points * exercise.repAmount * exercise.setAmount}</p>
                    </div>
                    <div class="form-check w-50 d-flex justify-content-center align-items-center">
                        <input class="completedTaskCb form-check-input task-checkbox" type="checkbox" aria-label="Complete workout">
                    </div>
                </div>
            `).join("");

            getFetch('/api/randomMusic')
                .then((data) => {
                    const audio = data.audioPath;


                    showWorkoutDiv.innerHTML = `
                <div class="card p-4">
                    <h1>${workout.workout_name}</h1>
                    <h3>${workout.workout_description}</h3>

                    <!-- Theme Song -->
                    <div class="theme-container">
                        <h4>Theme Song Player</h4>
                         <div class="theme-player gap-2 gap-md-0 row align-items-center">
                         <div class="col-md-4 col-12 justify-content-center">
                         <!-- Play/Pause Button -->
                            <button id="playPauseBtn" class="btn">
                            <i class="fa-solid fa-play"></i>
                            </button>
                        <!-- Mute Button -->
                             <button id="muteBtn" class="btn">
                            <i class="fa-solid fa-volume-high"></i>
                            </button>
                        
                            <!-- Current Time Display -->
                            <span id="currentTime">00:00</span>
                         </div>
                         <div class="col-md-8 col-12">
                         <!-- Play/Pause Button -->
                           <!-- Progress Bar -->
                            <input type="range" id="progressBar" value="0" max="100" step="0.1" class="form-range">
                            
                            <!-- Audio Element -->
                            <audio id="audioPlayer" preload="metadata">
                                <source src="${audio}" type="audio/mp3">
                                Your browser does not support the audio element.
                            </audio>
                         </div>
                    </div>
                    </div>
                
                    <form class="workout-form">
                        <div class="list-group">
                            ${exercisesAsAstring}
                        </div>
                    </form>

                    <div class="d-flex justify-content-between mt-4">
                        <button id="giveUpBtn" class="btn btn-danger">Give Up</button>
                        <button id="endWorkoutBtn" class="btn btn-danger" disabled>Finish</button>
                    </div>
                </div>
            `;

            audioPlayer();

            document.getElementById("giveUpBtn").addEventListener("click", () => {
                cancelWorkout();
            });

            document.getElementById("endWorkoutBtn").addEventListener("click", () => {
                finishWorkout();
            });



            const finishButton = document.getElementById("endWorkoutBtn");
            const checkboxes = Array.from(document.querySelectorAll(".completedTaskCb"));

            checkboxes.forEach(checkbox => {
                const workout = checkbox.closest(".workout.list-group-item");
            
                checkbox.addEventListener('change', () => {
                    if (!workout) return;
            

                    const fadeDuration = getComputedStyle(document.documentElement)
                        .getPropertyValue('--fade-duration').trim();
            
                    workout.classList.add('fade-out');
            
                    setTimeout(() => {
                        workout.classList.add('d-none');
                    }, parseInt(fadeDuration));
            
                    workout.classList.add("completed");
                    checkbox.disabled = true;
            
                    const allChecked = checkboxes.every(cb => cb.checked);
                    if (allChecked) {
                        finishButton.disabled = false;
                    }
                });
            });

                }).catch(error => {
                    showError(error.message);
                });
        })
        .catch((error) => {
            showError(error.message);
        });
};

const customWorkout = (currentType) => {

    const customContent = document.querySelector("#customContent");

    customContent.classList.remove("d-none");

    getFetch(`/api/selectExByCategory/${currentType}`).then((data) => {
        let exercisesAsAString = "";

        data.exercises.forEach((exercise) => {
            exercisesAsAString +=
                `<div class="feladat list-group-item d-flex flex-column flex-md-row justify-content-between align-items-center">
                <div class="descDiv text-sm-center text-md-start">
                    <h3 class="exercise" data-exerciseId="${exercise.id}" id="exercise_${exercise.id}">${exercise.ex_name}</h3>
                    <p>${exercise.descrip}</p>
                    <p>Muscle groups: ${exercise.muscle}</p>
                    <p>Equipment needed: ${exercise.equipment}</p>
                    <p>Ranked points on completion once: ${exercise.points}</p>
                </div>
                <div class="inputDiv">
                   
                    <div class="setsContainer">
                     <p>Sets</p>
                        <button class="btn btn-danger increaseBtn"><i class="fa-solid fa-plus"></i></button>
                        <input type="number" size="2" class="setsAmount" value="1" min="1"> 
                        <button class="btn btn-danger decreaseBtn"><i class="fa-solid fa-minus"></i></button>
                    </div>
                    
                    <div class="repsContainer">
                    <p>Repeats</p>
                        <button class="btn btn-danger increaseBtn"><i class="fa-solid fa-plus"></i></button>
                        <input type="number" size="2" class="repsAmount" value="1" min="1"> 
                         <button class="btn btn-danger decreaseBtn"><i class="fa-solid fa-minus"></i></button>
                    </div>
                </div>
                <div class="form-check">
                       <input class="form-check-input task-checkbox" type="checkbox" aria-label="Complete workout">
                </div>
            </div>`
            //?Egy feladat felépítése

        })

        customContent.innerHTML = `
        <div class="card p-4">
            <h1>Custom Workout</h1>
            <div class="workout-form">
            <div class="list-group">
                ${exercisesAsAString}
            </div>
           
            </div>
             <div class="d-flex justify-content-between mt-4">
               <button class="btn btn-danger" id="selectionConfirmBtn">Confirm Selection</button>
            </div>
        </div>
        `


        document.querySelectorAll(".increaseBtn").forEach((btn) => {

            btn.addEventListener("click", (event) => {
                event.stopPropagation();
                btn.nextElementSibling.value++;

            })
        })

        document.querySelectorAll(".decreaseBtn").forEach((btn) => {

            btn.addEventListener("click", (event) => {
                event.stopPropagation();
                if (btn.previousElementSibling.value > 1) {
                    btn.previousElementSibling.value--;
                }
            })
        })

        Array.from(document.querySelectorAll(".feladat .btn")).forEach((feladat) => {
            feladat.addEventListener("click", (event) => {
                event.stopPropagation();
            })
        })

        document.querySelectorAll(".feladat").forEach(feladat => {
            const checkbox = feladat.querySelector(".form-check-input");

            checkbox.addEventListener("click", () => {
                feladat.classList.toggle("selectedExercise");
            });
        });



        document.querySelector("#selectionConfirmBtn").addEventListener("click", uploadWorkout);

    }).catch((error) => {
        showError(error.message);
    })

}

const uploadWorkout = () => {
    const selectedExNames = Array.from(document.querySelectorAll(".selectedExercise"));

    if (selectedExNames.length < 4) {
        showError(`Really? Why did you even start for ${selectedExNames.length} exercises? Choose a minimum of 4!`);
    }
    else if (selectedExNames.length > 10) {
        showError("Let's be real. You can't do that much! Choose a maximum of 10 exercises!");
    }
    else {

        document.querySelector("#customContent").classList.add("d-none");
        document.querySelector("#addWorkoutDiv").classList.remove("d-none");
        document.querySelector("#nameWorkoutBtn").addEventListener("click", () => {
            const workoutName = document.querySelector("#workoutName").value;
            if (workoutName == "") {
                showError("Give a name for your workout!");
            }
            else {
                const description = document.querySelector("#workoutDescription").value;
                const selectedExes = [];
                for (let item of selectedExNames) {
                    const reps = item.querySelector(".repsContainer .repsAmount").value;
                    const sets = item.querySelector(".setsContainer .setsAmount").value;
                    const exerciseId = item.querySelector(".exercise").dataset.exerciseid;

                    const obj = {
                        id: exerciseId,
                        repAmount: reps,
                        setAmount: sets
                    }
                    selectedExes.push(obj);

                }
                postFetch("/api/addNewWorkout", {
                    workout_name: workoutName,
                    workout_description: description,
                    workout_category: document.querySelector('#workoutTypes .carousel-item.active').id,
                    chosen_exercises: selectedExes
                }).then((result) => {
                    showInfo("Workout saved!");
                    document.querySelector("#addWorkoutDiv").classList.add("d-none");
                    document.querySelector("#showWorkoutDiv").classList.remove("d-none");
                    
                    startWorkout(result.workoutId);

                }).catch((error) => {
                    showError(error.message);
                })
            }
        })

    }

}

const cancelWorkout = () => {

    postFetch("/api/AddRankedPoints", { rankedPoints: -50 }).then((result) => {
    }).catch(error => {
        showError(error.message);
    })
    postFetch("/api/addNewNotification", {
        notification_text: `You gave up! Was it worth it? Your weakness cost you -50 ranked points!`,
        notification_href: `/ranked`
    }).then((data) => {
        location.reload();
    }).catch((error) => {
        showError(error.message);
    })
}

const finishWorkout = () => {
    const allPoints = Array.from(document.querySelectorAll(".pointsIfCompleted"));
    let sumOfPoints = 0;
    for (let item of allPoints) {

        sumOfPoints += parseInt(item.dataset.rankedpoints);
    }


    postFetch("/api/AddRankedPoints", { rankedPoints: sumOfPoints }).then((result) => {

    }).catch(error => {
        showError(error.message);
    })

    postFetch("/api/updateStreak", {}).then((data) => {

    }).catch((error) => {
        showError(error.message);
    })

    postFetch("/api/addNewNotification", {
        notification_text: `Workout complete! Ranked points gained: ${sumOfPoints}`,
        notification_href: `/ranked`
    }).then((data) => {
        location.reload();
    }).catch((error) => {
        showError(error.message);
    })


}


const audioPlayer = () => {
    const audioPlayer = document.getElementById('audioPlayer');
    const playPauseBtn = document.getElementById('playPauseBtn');
    const muteBtn = document.getElementById('muteBtn');
    const currentTimeDisplay = document.getElementById('currentTime');
    const progressBar = document.getElementById('progressBar');


    playPauseBtn.addEventListener('click', function () {
        if (audioPlayer.paused) {
            audioPlayer.play();
            playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
        } else {
            audioPlayer.pause();
            playPauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
        }
    });

    muteBtn.addEventListener('click', function () {
        audioPlayer.muted = !audioPlayer.muted;
        
        if (audioPlayer.muted) {
            muteBtn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
        } else {
            muteBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';  
        }
    });


    audioPlayer.addEventListener('timeupdate', function () {
        const currentTime = audioPlayer.currentTime;
        const duration = audioPlayer.duration;


        currentTimeDisplay.textContent = formatTime(currentTime);


        const progress = (currentTime / duration) * 100;
        progressBar.value = progress;
    });


    progressBar.addEventListener('input', function () {
        const duration = audioPlayer.duration;
        const value = progressBar.value;
        audioPlayer.currentTime = (value / 100) * duration;
    });


    function formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);

        return `${pad(minutes)}:${pad(secs)}`;
    }


    function pad(number) {
        return number < 10 ? '0' + number : number;
    }
}
