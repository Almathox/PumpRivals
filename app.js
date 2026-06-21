if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
}
//!REQUIREMENTS, TOOLS AND LIBRARIES
//BASIC
const express = require('express');
const session = require('express-session');
const path = require('path');
const fs = require('fs');
//EXPRESS APP
const app = express();
const ip = process.env.IP;
const port = process.env.PORT;
//DATABASE
const db = require(path.join(__dirname + '/sql/db-queries'));
//SECURE PASSWORD HASHING, STORING
const bcrypt = require('bcrypt');
//MULTER -> File uploads (profile picture)
const multer = require("multer");
const storage = multer.diskStorage({
    destination: "./public/images/profilePics",
    filename: (request, file, callback) => {
        callback(null, file.originalname); //The file is saved as it has been uploaded
    }
});
const upload = multer({ storage: storage });
//SCHEDULE
const schedule = require("node-schedule"); //? npm install node-schedule
//PASSWORD RESET VIA EMAIL
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const { error } = require('console');

//!SESSION
app.use(session({
    secret: process.env.SESSION_SECRET, //SHOULD COME FROM ENVIRONMENT VARIABLE
    resave: false,
    saveUninitialized: false
}))

//!MIDDLEWARE(S)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
//CHECKS IF THE USER IS LOGGED IN, IF NOT IT PROTECTS THE ROUTES FROM UNAUTHORIZED USERS
const isLoggedIn = (req, res, next) => {
    if (!req.session.username) {
        return res.sendFile(path.join(__dirname, './public/html/auth.html'));
    }
    next();
}
//CHECKS IF THE USER IS AUTHORIZED OR NOT (ADMIN OR USER)
const isAdmin = (role) => {
    return async (req, res, next) => {
        const user = req.session.username;
        const userData = await db.getUserData(user);
        const userRole = userData[0].userRole;

        if (userRole !== role) {
            return res.status(403).json({ message: "Forbidden: You do not have access to this page!" });
        }
        next();
    }
}

//!ROUTING
//ROOT PAGE - AUTH PAGE
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, './public/html/auth.html'));
});

//DASHBOARD
app.get('/dashboard', isLoggedIn, (req, res) => {
    res.sendFile(path.join(__dirname, './public/html/index.html'));
});

//TRAINING SUBPAGE
app.get('/training', isLoggedIn, (req, res) => {
    res.sendFile(path.join(__dirname, './public/html/training.html'));
});

//LEADERBOARD SUBPAGE
app.get('/ranked', isLoggedIn, (req, res) => {
    res.sendFile(path.join(__dirname, './public/html/ranked.html'));
});

//PROFILE SUBPAGE
app.get('/profile', isLoggedIn, (req, res) => {
    res.sendFile(path.join(__dirname, './public/html/profile.html'));
});

//EXERCISE LIST SUBPAGE
app.get('/exercises', isLoggedIn, (req, res) => {
    res.sendFile(path.join(__dirname, './public/html/allexercises.html'));
})

//ADD EXERCISE SUBPAGE
app.get('/addexercise', isLoggedIn, isAdmin("admin"), (req, res) => {
    res.sendFile(path.join(__dirname, './public/html/addexercise.html'));
});

//DELETE USERS SUBPAGE
app.get('/users', isLoggedIn, isAdmin("admin"), (req, res) => {
    res.sendFile(path.join(__dirname, './public/html/userlist.html'));
});

//PASSWORD RESET -> After user clicks the link in sent email (password reset form)
app.get('/resetpassword/:resetToken', (req, res) => {
    res.sendFile(path.join(__dirname, './public/html/resetpw.html'));
})

//!API ENDPOINTS
//DAILY QUOTE
//?Gets a quote
app.get('/api/quotes', async (req, res) => {
    try {
        const dailyQuote = await db.getCurrentQuote();
        return res.status(200).json({
            message: "Successful quote retrieval!",
            quote: dailyQuote[0].quoteText
        })
    }
    catch (error) {
        return res.status(500).json({
            message: "Error while retrieving quote!",
            error: error.message
        })
    }
});

//?Reads the quotes.json file
const readFilePromise = (file) => {
    return new Promise((resolve, reject) => {
        fs.readFile(file, "utf-8", (error, data) => {
            if (error) reject("File not found!");
            resolve(data);
        });
    });
};

//?Selects a random quote for today
async function CheckAndResetQuoteOfTheDay() {
    const today = convertDbDatesToNormal(new Date());
    try {
        const dailyQuote = await db.isThereQuoteToday(today);
        if (dailyQuote.length > 0) {
            console.error("The quote has already been chosen for today!");
        }
        else {
            const fileData = await readFilePromise("./public/data/quotes.json");
            const objectData = JSON.parse(fileData);
            let randomNum = Math.floor(Math.random() * objectData.length);
            await db.insertNewQuote(today, objectData[randomNum].quote);
            console.log("Daily quote has been chosen!");
        }
    }
    catch (error) {
        console.error(error);
    }
}

//?Handling the timing of new quote selection
CheckAndResetQuoteOfTheDay();
schedule.scheduleJob("0 0 * * *", CheckAndResetQuoteOfTheDay);

//REGISTRATION
app.post("/api/registerProfile", async (req, res) => {
    const reqBody = req.body;
    reqBody.passw = await bcrypt.hash(reqBody.passw, 12);
    try {
        const result = await db.registerProfile(reqBody);

        req.session.username = reqBody.username;

        res.status(200).json({
            message: "Successfully registered!",
            data: result
        })
    }
    catch (error) {
        res.status(500).json({
            message: "Error while registration!",
            error: error.message
        })
    }
});

//LOGIN
app.post("/api/loginCheck", async (req, res) => {
    const reqBody = req.body;
    try {
        const result = await db.loginCheck(reqBody.username);
        if (result.length === 0) {
            return res.status(500).json({
                message: "Wrong username!"
            })
        }

        const storedPassword = result[0].passw;
        const match = await bcrypt.compare(reqBody.passw, storedPassword);

        if (!match) {
            return res.status(500).json({
                message: "Wrong password!"
            })
        }

        req.session.username = reqBody.username;

        return res.status(200).json({
            message: "Successfully logged in!",
            data: result
        })
    }
    catch (error) {
        return res.status(500).json({
            message: "Error while logging in!",
            error: error.message
        })
    }
});

//GETS ALL USERS (Except the one who is logged in)
//?For friend system request options
app.get('/api/allUsersForFriends', async (req, res) => {
    try {
        const result = await db.selectUsersWhoCanBeFriends(req.session.username);
        res.status(200).json({
            message: "Successfully retrieved all users!",
            data: result
        })
    }
    catch (error) {
        res.status(500).json({
            message: "Error while retrieving users!",
            error: error.message
        })
    }
})

//GETS ALL USERS -> USERLIST (ADMIN PAGE)
app.get('/api/allUsers', async (req, res) => {
    try {
        const allUsers = await db.allUsers();
        res.status(200).json({
            message: "Successfully retrieved all users!",
            userList: allUsers
        })
    }
    catch (error) {
        res.status(500).json({
            message: "Error while retrieving users!",
            error: error.message
        })
    }
})

//GETS ALL EXERCISES
app.get('/api/allExercises', async (req, res) => {
    try {
        const result = await db.selectAllEx();
        res.status(200).json({
            message: "Successfully retrieved all exercises!",
            data: result
        })
    }
    catch (error) {
        res.status(500).json({
            message: "Error while retrieving exercises!",
            error: error.message
        })
    }
})

//SELECTS ALL WORKOUT CATEGORIES
app.get("/api/selectAllCategories", async (req, res) => {
    try {
        const result = await db.selectAllCategories();
        return res.status(200).json({
            message: "Successful retrieval of categories!",
            categories: result
        });
    }
    catch (error) {
        return res.status(500).json({
            message: "Couldn't retrieve categories!",
            error: error.message
        });
    }
})

//SELECTS WORKOUTS (WITH EXERCISES) BASED ON THE WORKOUT TYPE
app.get('/api/getWorkouts/:workoutType', async (req, res) => {
    const type = req.params.workoutType;
    try {
        const workouts = await db.getWorkoutsWithExesByCategory(req.session.username, type);

        for (let item of workouts) {
            item.exercises = JSON.parse(item.exercises);
        }

        return res.status(200).json({
            message: "Successful retrieval of workouts!",
            workouts: workouts,
            signedInUser: req.session.username
        });
    }
    catch (error) {
        return res.status(500).json({
            message: "Error while retrieving workouts!",
            error: error.message
        })
    }

});

//GETS A SINGLE WORKOUT BASED ON THE ID OF THE WORKOUT
app.get('/api/getAWorkoutById/:workoutId', async (req, res) => {
    const workoutId = req.params.workoutId;
    try {
        const workout = await db.getAWorkoutById(workoutId);
        workout[0].exercises = JSON.parse(workout[0].exercises);

        return res.status(200).json({
            message: "Successful retrieval of workout!",
            workout: workout
        })
    }
    catch (error) {
        return res.status(500).json({
            message: "Error while retrieving workout!",
            error: error.message
        })
    }
});

//CHANGES THE PUBLICITY OF A WORKOUT
app.post("/api/changeWorkoutPublicity", async (req, res) => {
    const reqBody = req.body;

    try {
        await db.changeWorkoutPublicity(reqBody.workout_id, reqBody.isPublic);
    }
    catch (error) {
        return res.status(500).json({
            message: "Error while changing workout publicity!",
            error: error.message
        })
    }
});

//SELECTS EXERCISES BASED ON A SELECTED CATEGORY
app.get('/api/selectExByCategory/:category', async (req, res) => {
    const category = req.params.category;
    try {
        const exercises = await db.selectExByCategory(category);
        return res.status(200).json({
            message: "Successful retrieval of exercises!",
            exercises: exercises
        });
    }
    catch (error) {
        return res.status(500).json({
            message: "Error while retrieving exercises!",
            error: error.message
        })
    }
});

//ADDS A NEW EXERCISE
app.post("/api/addExercise", upload.single('file'), async (req, res) => {
    const formData = req.body;
    try {
        const result = await db.addNewExercise(formData);
        res.status(200).json({
            message: "Successfully added the exercise!",
            data: result
        })
    }
    catch (error) {
        res.status(500).json({
            message: "Error while adding exercise!",
            error: error.message
        })
    }
})

//ADDS A NEW WORKOUT
app.post("/api/addNewWorkout", async (req,res) => {
    const reqBody = req.body;
    try
    {
        const userData = await db.getUserData(req.session.username);
        const isPublic = userData[0].userRole === "admin";

        const addWorkout = await db.addNewWorkout(reqBody.workout_name, reqBody.workout_description, reqBody.workout_category, req.session.username, isPublic);
        for(let item of reqBody.chosen_exercises)
        {
            await db.insertChosenExercise(addWorkout.insertId, item);
        }
        
        return res.status(200).json({
            message: "Successful workout insertion!",
            workoutId: addWorkout.insertId
        });
    }
    catch(error)
    {
        return res.status(500).json({
            message: "Unsuccessful workout insertion!",
            error: error.message
        });
    }
})

//RESETING RANKED POINTS AT THE END OF EACH MONTH
async function checkAndResetRankedPoints() {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    try {
        const rows = await db.getLatestResetDate();
        if (rows.length === 0 || new Date(rows[0].resetDate).getMonth() + 1 !== currentMonth) {
            console.log("Month has changed, resetting all ranked points...");
            await db.resetRankedPoints();
            await db.insertLatestResetDate();
            console.log("Pump points successfully reset!!");
        } else {
            console.log("The ranked points have already been reset this month!");
        }
    } catch (err) {
        console.log("Error while resetting ranked points: ", err);
    }
}
checkAndResetRankedPoints();
// Ütemezett feladat minden hónap utolsó napján éjfélkor Ranked points reset
//? 0 - perc 0 - óra L - utolsó nap * - minden hét * - minden nap
schedule.scheduleJob('0 0 L * *', checkAndResetRankedPoints);

//GETS USERS -> Relevant for the ranking system
app.get("/api/getAllUsersForRanked", async (req, res) => {
    try {
        const users = await db.getUsersRanks(req.session.username);
        return res.status(200).json({
            message: "Successfully retrieved users",
            users: users,
            loggedInUser: req.session.username
        });
    }
    catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
})


//PUMP RIVALS MUSIC
const audioDir = path.join(__dirname, 'public/audio');
app.use('/audio', express.static(audioDir));

//GETS RANDOM MUSIC
app.get('/api/randomMusic', (req, res) => {
    fs.readdir(audioDir, (err, files) => {
        if (err) return res.status(500).send('Error reading audio directory');

        const audioFiles = files.filter(file => file.endsWith('.mp3'));

        if (audioFiles.length === 0) return res.status(404).send('No audio files found');

        const randomAudio = audioFiles[Math.floor(Math.random() * audioFiles.length)];

        res.status(200).json({ audioPath: `/audio/${encodeURIComponent(randomAudio)}` });
    });
});

//ADDS RANKED POINTS
app.post("/api/addRankedPoints", async (req, res) => {
    const reqBody = req.body;
    try {
        await db.addRankedPoints(req.session.username, reqBody.rankedPoints);
        return res.status(200).json({
            message: "Successfully updated rankedPoints!"
        });
    }
    catch (error) {
        return res.status(500).json({
            message: "Error while updating rankedPoints!",
            error: error.message
        });
    }
})

//GETS THE LOGGED IN USER'S PLACE ON THE LEADERBOARD
app.get("/api/getPlaceOnLeaderboard", async (req, res) => {
    try {
        const data = await db.getPlaceOnLeaderboard(req.session.username);
        return res.status(200).json({
            message: "Successful retrieval of leaderboard place!",
            data: data
        });
    }
    catch (error) {
        return res.status(500).json({
            message: "Error while retrieving leaderboard place!",
            error: error.message
        });
    }
})

//STREAK SYSTEM
//?Updating streaks (once per day)
app.post("/api/updateStreak", async (req, res) => {
    const today = convertDbDatesToNormal(new Date());
    try {
        const rows = await db.isThereStreakToday(req.session.username, today);
        if (rows.length > 0) {
            return res.status(500).json({ message: "Streak has already been updated today!" });
        }

        await db.addNewStreakLog(req.session.username, today);
        await db.increaseStreak(req.session.username);
        return res.status(200).json({ message: "Streak updated!" });

    } catch (error) {
        console.error("Error while updating streak:", error);
        return res.status(500).json({ message: "Error while streak update!" });
    }
});

//?Date converting function
function convertDbDatesToNormal(dbDate) //? TO YYYY-MM-DD format
{
    let formatted = `${dbDate.getFullYear()}-${String(dbDate.getMonth() + 1).padStart(2, '0')}-${String(dbDate.getDate()).padStart(2, '0')}`;
    return formatted;
}

//?Checks the streaks everyday and resets them if needed
async function checkAndResetStreaks() {
    try {
        const today = convertDbDatesToNormal(new Date());

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayFormatted = convertDbDatesToNormal(yesterday);

        const users = await db.getLatestStreakDayForAll();

        let resetCount = 0;

        for (let user of users) {
            const lastStreakDate = convertDbDatesToNormal(user.lastStreak);
            if (lastStreakDate < yesterdayFormatted && user.streak > 0) {
                await db.resetStreak(user.username);

                resetCount++;
                console.log(`${user.username}'s streak reset!`);
            }
        }
        console.log(`Streak check done! Resetted the streak for ${resetCount} users!`);
    } catch (error) {
        console.error("Error while nullifying streaks:", error);
    }
}

//?Runs everyday at midnight and checks the streaks
schedule.scheduleJob("0 0 * * *", checkAndResetStreaks);

//?Runs once the server starts
checkAndResetStreaks();

//?Linking streaks to the calendar
app.get("/api/streakDates", async (req, res) => {
    try {
        const dates = await db.getAllStreakLogsForUser(req.session.username);
        dates.forEach(date => {
            date.streakDate = convertDbDatesToNormal(date.streakDate);
        });
        return res.status(200).json({
            message: "Successful retrieval of streak dates!",
            data: dates
        })
    }
    catch (error) {
        return res.status(500).json({
            message: "Error: " + error.message
        })
    }
})

//GETS USER DATA
app.get('/api/getUserData', async (req, res) => {
    let user = req.session.username;
    try {
        const result = await db.getUserData(user);

        res.status(200).json({
            message: "Successfully retrieved data!",
            data: result
        })
    }
    catch (error) {
        res.status(500).json({
            message: "Error while retrieving data!",
            error: error.message
        })
    }
})

//UPDATE PROFILE
app.post("/api/updateProfile", async (req, res) => {
    const reqBody = req.body;
    try {
        if (reqBody.field == "passw") {
            reqBody.value = await bcrypt.hash(reqBody.value, 12);
        }
        const result = await db.updateProfile(req.session.username, reqBody.field, reqBody.value);
        res.status(200).json({
            message: "Successful profile update!",
            data: result
        })
    }
    catch (error) {
        res.status(500).json({
            message: "Error while updating profile!",
            error: error.message
        })
    }
});

//CHECKS THE CURRENT PASSWORD -> Relevant when updating the password through the profile page
app.post("/api/checkPassword", async (req, res) => {
    const reqBody = req.body;
    try {
        const result = await db.getCurrentPassword(req.session.username);
        const match = await bcrypt.compare(reqBody.password, result[0].passw);
        if (match) {
            return res.status(200).json({
                message: "Good password!"
            });
        }
        return res.status(500).json({
            message: "Wrong password!"
        });
    }
    catch (error) {
        return res.status(500).json({
            message: "Wrong password!"
        });
    }
})

//CHANGE PROFILE PICTURE
app.post('/api/postProfilePicture', upload.single('file'), async (req, res) => {
    const file = req.file;
    if (file) {
        try {
            const result = await db.updateProfile(req.session.username, "imageURL", file.filename);
            res.status(200).json({
                message: "Successful file upload!"
            });
        }
        catch (error) {
            res.status(500).json({
                message: "Unsuccessful file upload!"
            });
        }
    }
    else {
        res.status(500).json({
            message: "Unsuccessful file upload!"
        });
    }
})

//ADD FRIENDS SYSTEM
//?Displays the friends of the logged in user
app.get('/api/showFriends', async (req, res) => {
    try {
        const result = await db.getAllFriends(req.session.username);
        res.status(200).json({
            message: "Successfully retrieval of friends!",
            data: result
        })
    }
    catch (error) {
        res.status(500).json({
            message: "Error during the retrieval of friends!",
            error: error.message
        })
    }
})

//?Sends friend request
app.post("/api/sendFriendRequest", async (req, res) => {
    const reqBody = req.body;
    try {
        if (reqBody.isBlocked) {
            await db.removeBlock(req.session.username, reqBody.receiver);
        }
        const notificationAdd = await db.insertNotification(reqBody.receiver, req.session.username, "", "/dashboard", true);
        await db.insertFriendRequest(req.session.username, reqBody.receiver, notificationAdd.insertId);
        return res.status(200).json({
            message: "Successfully sent friend request!"
        })
    }
    catch (error) {
        return res.status(500).json({
            message: "Error while sending friend request!",
            error: error.message
        })
    }
});

//?Accept the friend request
app.post("/api/acceptFriendRequest", async (req, res) => {
    const reqBody = req.body;
    try {
        const requestData = await db.getFriendRequestByNotificationId(reqBody.notification_id);
        await db.addFriends(requestData[0].sender, requestData[0].receiver);
        await db.deleteNotificationById(req.session.username, reqBody.notification_id);

        return res.status(200).json({
            message: "You are now friends!"
        })

    }
    catch (error) {
        return res.status(500).json({
            message: "Error while accepting friend request!",
            error: error.message
        })
    }
})

//?Declines the request -> meaning the person will be blocked
app.post("/api/blockUser", async (req, res) => {
    const reqBody = req.body;
    try {
        const requestData = await db.getFriendRequestByNotificationId(reqBody.notification_id);
        await db.blockUser(requestData[0].receiver, requestData[0].sender);
        await db.deleteNotificationById(req.session.username, reqBody.notification_id);
        return res.status(200).json({
            message: "Successfully blocked user!"
        })
    }
    catch (error) {
        return res.status(500).json({
            message: "Error while blocking user!",
            error: error.message
        })
    }
})

//?Removes friend
app.post("/api/removeFriend", async (req, res) => {
    const reqBody = req.body;
    try {
        await db.removeFriend(req.session.username, reqBody.friend);
        await db.insertNotification(reqBody.friend, "pr_admin", `${req.session.username} removed you from their friends.`, "/dashboard", false);
        return res.status(200).json({
            message: "Successfully removed friend!"
        })
    }
    catch (error) {
        return res.status(500).json({
            message: "Error while removing friend!",
            error: error.message
        })
    }
})

//NOTIFICATIONS
//?Adds the sent notification to the database
app.post("/api/addNewNotification", async (req, res) => {
    const reqBody = req.body;
    try {
        await db.insertNotification(req.session.username, "pr_admin", reqBody.notification_text, reqBody.notification_href, false);
        return res.status(200).json({
            message: "Successfully inserted notification!"
        })
    }
    catch (error) {
        res.status(500).json({
            message: "Error while inserting notfication!",
            error: error.message
        })
    }
})

//?Displays all notification for the logged in user
app.get("/api/getAllNotifications", async (req, res) => {
    try {
        const data = await db.getAllNotificationsForUser(req.session.username);

        return res.status(200).json({
            message: "Successfully retrieved notifications!",
            data: data
        })
    }
    catch (error) {
        return res.status(500).json({
            message: "Error during the retrieval of notifications!",
            error: error.message
        })
    }
})

//?Deletes the notification
app.post("/api/deleteNotification", async (req, res) => {
    const reqBody = req.body;
    try {
        await db.deleteNotificationById(req.session.username, reqBody.notification_id);
        return res.status(200).json({
            message: "Successfully deleted notification!"
        })
    }
    catch (error) {
        return res.status(500).json({
            message: "Error while deleting notification!",
            error: error.message
        })
    }
})

//GLOBAL VARIABLES FOR NODEMAILER EMAIL SENDING PURPOSES
const logoPath = path.join(__dirname, '/public/images/logo-full.png');
const currentYear = new Date().getFullYear();

//FORGOTTEN PASSWORD FEATURE
//?User types in their email and then presses send:
app.post('/api/forgotPassword', async (req, res) => {
    const { email } = req.body;
    try 
    {
        const user = await db.getUserByEmail(email);
        if (user.length === 0) {
            return res.status(404).json({ message: "User not found!" });
        }

        const resetToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 3600000).toISOString().slice(0, 19).replace('T', ' ');

        await db.storeResetToken(email, resetToken, expiresAt);

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: process.env.TRANSPORTER_USER, pass: process.env.TRANSPORTER_PASSWORD }
        });

        const resetLink = `http://127.0.0.1:5000/resetpassword/${resetToken}`;
       

        await transporter.sendMail({
            from: process.env.TRANSPORTER_USER,
            to: email,
            subject: 'Password Reset Request',
            attachments: [
                {
                    filename: 'logo-full.png',
                    path: logoPath,
                    cid: 'logo'
                },
                {
                    filename: 'click.png',
                    path: path.join(__dirname, '/public/images/click.png'),
                    cid: 'click'
                }
            ],
            html: `
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-family: 'Oswald', system-ui; box-sizing: border-box; max-width: 600px; margin: auto; background-color: #EAF2F4; border-radius: 25px; overflow: hidden; border: none;">
                    <tr>
                        <td style="background-color: #D90429; text-align: center; padding: 10px; border-radius: 25px 25px 0 0; border: 2px solid #a0001b;">
                            <img src="cid:logo" alt="PUMP RIVALS" style="width: 200px;">
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 40px 30px; border-inline: 2px solid #807e7e; text-align: center; position: relative;">
                            <h2 style="font-size: 2rem; text-transform: uppercase;">Change Your Password</h2>
                            <p style="font-size: 1.1rem; line-height: 1.5;">Need help resetting your password?</p>
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="text-align: center;">
                                <tr>
                                    
                                    <td style="text-align: center;">
                                        <a href=${resetLink}>
                                            <img src="cid:click" style="width: 300px; position: relative; right: -50px;" alt="">
                                        </a>
                                    </td>
                                </tr>
                            </table>
                            <p style="text-decoration: underline; color: #D90429; text-decoration-color: #D90429;">If you didn't request this, you can safely ignore this email.</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="text-align: center; font-size: 1rem; padding: 20px; border: 2px solid #807e7e; border-radius: 0 0 25px 25px;">
                            &copy; ${currentYear} <span>Pump Rivals</span>. All rights reserved.
                        </td>
                    </tr>
                </table>
                    `
        })
        .then((info) => {
            return res.status(200).json({
                message: "You should receive an email, with the reset link!",
                info: info.messageId,
                preview: nodemailer.getTestMessageUrl(info)
            })
        })
        .catch(error => res.status(500).json({
            message: "Error while sending email!",
            error: error.message
        }))
    }
    catch (error) {
        res.status(500).json({
            message: "Error while sending email!",
            error: error.message
        });
    }
})

//?User clicks the link in the email to actually reset their password
app.post('/api/resetPassword', async (req, res) => {
    const { token, newPw } = req.body;
    try {
        const user = await db.getUserByToken(token);
        if (!user || user.tokenExpires < Date.now()) {
            return res.status(400).json({ message: "Invalid or expired token!" });
        }

        const hashedPassword = await bcrypt.hash(newPw, 12);

        const updatedPwUser = await db.getUserByEmail(user[0].email)

        const updatedPw = await db.updateProfile(updatedPwUser[0].username, "passw", hashedPassword);

        await db.deleteResetToken(user[0].email);

        res.status(200).json({
            message: "Password successfully reset!",
            result: updatedPw
        });
    }
    catch (error) {
        res.status(500).json({
            message: "Error resetting password!",
            error: error.message
        });
    }
});

//EMAIL CHANGE
//?User receives email with a verification code
app.post('/api/sendVerificationEmail', async (req, res) => {
    const { newEmail } = req.body;
    try {
        const user = await db.getUserData(req.session.username);
        if(user[0].email === newEmail)
        {
            return res.status(400).json({
                message: "This is already your email address!"
            })
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: process.env.TRANSPORTER_USER, pass: process.env.TRANSPORTER_PASSWORD }
        });

        const verificationCode = crypto.randomBytes(3).toString('hex');
        const expiresAt = new Date(Date.now() + 3600000).toISOString().slice(0, 19).replace('T', ' ');

        await db.storeEmailChangeInfo(req.session.username, newEmail, verificationCode, expiresAt);

        await transporter.sendMail({
            from: process.env.TRANSPORTER_USER,
            to: newEmail,
            subject: 'New email verification',
            attachments: [
                {
                    filename: 'logo-full.png',
                    path: logoPath,
                    cid: 'logo' 
                }
            ],
            html:
                `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-family: 'Oswald', system-ui; max-width: 600px; margin: auto; background-color: #EAF2F4; border-radius: 25px; overflow: hidden; border: none;">
                    <tr>
                        <td style="background-color: #D90429; text-align: center; padding: 10px; border-radius: 25px 25px 0 0; border: 2px solid #a0001b;">
                            <img src="cid:logo" alt="PUMP RIVALS" style="width: 200px;">
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 40px 30px; border-inline: 2px solid #807e7e; text-align: center;">
                            <h2 style="font-size: 2.5rem; text-transform: uppercase;">Verify Your Email</h2>
                            <p style="font-size: 1.1rem; line-height: 1.5;">We heard you'd like to change your Email:</p>
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="text-align: center;">
                                <tr>
                                    <td style="text-align: center;">
                                        <p style="font-size: 1.5rem;">Your verification code is: 
                                            <strong style="display: block; padding: 20px; background-color: white; border-radius: 20px; margin-block: 20px; border: 2px solid #807e7e; color: black; text-transform: uppercase; font-size: 2rem;">${verificationCode}</strong>
                                        </p>
                                    </td>
                                </tr>
                                <tr>
                                    <td>
                                        <p style="font-size: 1.2rem;">Type in this code into the 'Verification code' field to confirm your new email address!</p>
                                    </td>
                                </tr>
                            </table>
                            <p style="text-decoration: underline; color: #D90429; text-decoration-color: #D90429;">If you didn't request this, you can safely ignore this email.</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="text-align: center; font-size: 1rem; padding: 20px; border: 2px solid #807e7e; border-radius: 0 0 25px 25px;">
                            &copy; ${currentYear} <span>Pump Rivals</span>. All rights reserved.
                        </td>
                    </tr>
                </table>
                `
        })
            .then((info) => {
                return res.status(200).json({
                    message: "You should receive an email, with a verification code!",
                    info: info.messageId,
                    preview: nodemailer.getTestMessageUrl(info)
                })
            })
            .catch(error => res.status(500).json({
                message: "Error while sending email!",
                error: error.message
            }))
    }
    catch (error) {
        res.status(500).json({
            message: "Error while sending email!",
            error: error.message
        })
    }
})

//?User verifies ther new email address
app.post('/api/changeEmail', async (req, res) => {
    const { newEmail, field, verificationCode } = req.body;
    try {
        const user = await db.getUserByVerCode(verificationCode);
        if (!user || user[0].expiry < Date.now()) {
            return res.status(400).json({ message: "Invalid or expired verification code!" });
        }

        await db.updateProfile(req.session.username, field, newEmail);

        await db.deleteEmailChangeInfo(req.session.username);

        return res.status(200).json({
            message: "Email successfully changed!"
        });
    }
    catch (error) {
        res.status(500).json({
            message: "Error while changing email!",
            error: error.message
        })
    }
})

//SIGNOUT
app.post('/api/signout', (req, res) => {
    req.session.destroy();
    res.sendFile(path.join(__dirname, './public/html/auth.html'));
})

//DELETE PROFILE
app.post('/api/deleteProfile', async (req, res) => {
    try {
        await db.deleteUsersFriendRequestNotifications(req.session.username);
        const result = await db.deleteProfile(req.session.username);
        req.session.destroy();
        res.status(200).json({
            message: "Successfully deleted profile!",
            data: result,
        })
    }
    catch (error) {
        res.status(500).json({
            message: "Error while deleting profile!",
            error: error.message
        })
    }
})

//ADMIN DELETES A USER
app.post('/api/deleteUser', async (req, res) => {
    const { user } = req.body;
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: process.env.TRANSPORTER_USER, pass: process.env.TRANSPORTER_PASSWORD }
        });

        await db.deleteUsersFriendRequestNotifications(user);
        const email = await db.getUserData(user);
        const result = await db.deleteProfile(user);
        await transporter.sendMail({
            from: process.env.TRANSPORTER_USER,
            to: email[0].email,
            subject: 'Your account has been deleted!',
            attachments: [
                {
                    filename: 'logo-full.png',
                    path: logoPath,
                    cid: 'logo'
                }
            ],
            html:
                `
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
                style="font-family: 'Oswald', system-ui; max-width: 600px; margin: auto; background-color: #EAF2F4; border-radius: 25px; overflow: hidden; border: none;">
                <tr>
                    <td
                        style="background-color: #D90429; text-align: center; padding: 10px; border-radius: 25px 25px 0 0; border: 2px solid #a0001b;">
                        <img src="cid:logo" alt="PUMP RIVALS" style="width: 200px;">
                    </td>
                </tr>
                <tr>
                    <td style="padding: 40px 30px; border-inline: 2px solid #807e7e; text-align: center;">
                        <h2 style="font-size: 2.5rem; text-transform: uppercase;">Your account has been deleted!</h2>
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="text-align: center;">
                            <tr>
                                <td style="text-align: center;">
                                    <p style="font-size: 1.5rem;">You were either <strong>weak</strong>, a <strong>cheater</strong>,
                                        or just <strong>unsympathetic</strong> to our crew. You are not a real Pump Rival.
                                    </p>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
                <tr>
                    <td
                        style="text-align: center; font-size: 1rem; padding: 20px; border: 2px solid #807e7e; border-radius: 0 0 25px 25px;">
                        &copy; ${currentYear} <span>Pump Rivals</span>. All rights reserved.
                    </td>
                </tr>
            </table>
            `
        })
            .then((info) => {
                return res.status(200).json({
                    message: "User deleted, nice farewell message sent!",
                    info: info.messageId,
                    preview: nodemailer.getTestMessageUrl(info)
                })
            })
            .catch(error => res.status(500).json({
                message: "Error while sending email!",
                error: error.message
            }))
    }
    catch (error) {
        res.status(500).json({
            message: "Error while deleting profile!",
            error: error.message
        })
    }
})

//!MIDDLEWARE(S)
app.use(express.static("public"));

//!CHECKS IF THE SERVER IS RUNNING
app.listen(port, ip, () => {
    console.log(`Server is running on http://${ip}:${port}`);
});