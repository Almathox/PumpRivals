const mysql = require('mysql');

const pool = mysql.createPool({
    connectionLimit: 10,
    host: '127.0.0.1',
    user: process.env.DB_USER,
    password: '',
    database: 'pumprivalsdb'
});

//!SELECTS/QUERIES
//SELECTS ALL WORKOUT CATEGORIES
function selectAllCategories()
{
    return new Promise((resolve, reject) => {
        pool.query('SELECT * FROM categories;', (err, result) => {
            if (err) return reject(err);
            resolve(result);
        });
    });
}

//SELECTS ALL USERS EXCEPT THE ADMIN
function allUsers()
{
    return new Promise((resolve, reject) => {
        pool.query('SELECT username, displayname, email, imageURL, phone, streak, rankedPoints FROM users WHERE userRole NOT LIKE "admin";', (err, result) => {
            if (err) return reject(err);
            resolve(result);
        });
    });
}

//SELECTS ALL USERS WHO CAN BE FRIENDS
function selectUsersWhoCanBeFriends(username)
{
    return new Promise((resolve, reject) => {
        pool.query(`SELECT 
            u.username, 
            u.displayname,
            u.imageURL,
            u.streak,
            CASE 
                WHEN bu.blocked IS NOT NULL THEN true
                ELSE false
            END AS isBlockedByYou
            FROM users u
            LEFT JOIN blockedUsers bu
                ON bu.blocker = ? AND bu.blocked = u.username
            WHERE u.username != ? AND userRole NOT LIKE "admin"
            AND u.username NOT IN (
                SELECT receiver FROM friend_requests WHERE sender = ?
            )
            AND u.username NOT IN (
                SELECT sender FROM friend_requests WHERE receiver = ?
            )
            AND u.username NOT IN (
                SELECT friend FROM friends WHERE you = ?
                UNION
                SELECT you FROM friends WHERE friend = ?
            )
            AND u.username NOT IN (
                SELECT blocker FROM blockedUsers WHERE blocked = ?
            )`
       , [username, username, username, username, username, username, username], (err, result) => {
            if (err) 
            {
                return reject(err);
            }
            resolve(result);
        });
    });
}

//SELECTS ALL EXERCISES
function selectAllEx() 
{
    return new Promise((resolve, reject) => {
        pool.query('SELECT * FROM exercises;', (err, result) => {
            if (err) return reject(err);
            resolve(result);
        });
    });
}

//SELECTS ALL 'CHOSEN EXERCISES' -> THESE EXERCISES ARE THE ONES THAT MAKE UP A WORKOUT
function selectAllChosenEx()
{
    return new Promise((resolve, reject) => {
        pool.query('SELECT * FROM chosen_exercises;', (err, result) => {
            if (err) return reject(err);
            resolve(result);
        });
    });
}

//CHECKS IF USERNAME EXISTS
function loginCheck(username)
{
    return new Promise((resolve,reject) => {
        pool.query("SELECT * FROM users WHERE username = ?", [username], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//CHECKS THE USER'S PASSWORD
function getCurrentPassword(username)
{
    return new Promise((resolve,reject) => {
        pool.query(`SELECT passw FROM users WHERE username LIKE ?;`, [username], (err, result) => {
            if(err)
            {
                return reject(err.message);
            }
            resolve(result);
        })
    })
}

//GETS USER DATA
function getUserData(username)
{
    return new Promise((resolve, reject) => {
        pool.query('SELECT username, displayname, email, phone, imageURL, rankedPoints, streak, userRole FROM users WHERE username LIKE ?;', [username], (err, result) => {
            if (err) return reject(err);
            resolve(result);
        });
    });
}

//GETS USER VIA EMAIL
function getUserByEmail(email)
{
    return new Promise((resolve, reject) => {
        pool.query('SELECT username, email FROM users WHERE email LIKE ?;', [email], (err, result) => {
            if (err) return reject(err);
            resolve(result);
        });
    });
}

//FILTERS EXERCISES BY CATEGORY
function selectExByCategory(category)
{
    return new Promise((resolve,reject) => {
        pool.query("SELECT * FROM exercises WHERE category = ?;", [category], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//FILTERS EXERCISES BY MUSCLE
function selectExByMuscle(category, muscle)
{
    return new Promise((resolve,reject) => {
        pool.query("SELECT * FROM exercises WHERE muscle = ?;", [category, muscle], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//SELECTS WORKOUTS BY CATEGORY
function getWorkoutsWithExesByCategory(user, category)
{
    return new Promise((resolve, reject) => {
        pool.query(`SELECT
                        workouts.id, 
                        workouts.workout_name,
                        workouts.workout_description, 
                        workouts.user AS maker,
                        workouts.isPublic,
                        users.userRole,
                        CONCAT('[', GROUP_CONCAT(
                            JSON_OBJECT( 
                                'ex_name', exercises.ex_name,
                                'setAmount', chosen_exercises.setAmount,
                                'repAmount', chosen_exercises.repAmount
                            )
                            SEPARATOR ','), ']') AS exercises
                    FROM chosen_exercises 
                    INNER JOIN workouts ON chosen_exercises.workout_id = workouts.id 
                    INNER JOIN exercises ON chosen_exercises.exercise_id = exercises.id 
                    INNER JOIN users ON workouts.user = users.username 
                    WHERE workouts.workout_category LIKE "%${category}%" 
                        AND (
                            workouts.user = ? 
                            OR users.userRole LIKE "admin"
                            OR (
                                workouts.isPublic = true 
                                AND workouts.user IN (
                                    SELECT friend FROM friends WHERE you = ?
                                )
                            )
                        )
                    GROUP BY workouts.id;`, [user, user], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    });
}

//CHANGES THE PUBLICITY OF THE WORKOUT
function changeWorkoutPublicity(workout_id, isPublic)
{
    return new Promise((resolve,reject) => {
        pool.query(`UPDATE workouts SET isPublic = ? WHERE id = ?;`, [isPublic, workout_id], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//SELECTS A WORKOUT BASED ON THE ID OF THE WORKOUT
function getAWorkoutById(workoutId)
{
    return new Promise((resolve, reject) => {
        pool.query(`SELECT 
                        workouts.id, 
                        workouts.workout_name, 
                        workouts.workout_description,
                        CONCAT('[', GROUP_CONCAT(
                            JSON_OBJECT( 
                                'ex_name', exercises.ex_name,
                                'descrip', exercises.descrip,
                                'setAmount', chosen_exercises.setAmount,
                                'repAmount', chosen_exercises.repAmount,
                                'points', exercises.points
                            )
                            SEPARATOR ','), ']') AS exercises
                    FROM chosen_exercises 
                    INNER JOIN workouts ON chosen_exercises.workout_id = workouts.id 
                    INNER JOIN exercises ON chosen_exercises.exercise_id = exercises.id 
                    INNER JOIN users ON workouts.user = users.username 
                    WHERE workouts.id = ? 
                    GROUP BY workouts.id;`, [workoutId], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    });
}

//RESETS EACH USER'S POINTS TO ZERO
function resetRankedPoints()
{
    return new Promise((resolve,reject) => {
        pool.query(`UPDATE users SET rankedPoints = 0;`, (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//GETS THE LATEST RESET DATE
function getLatestResetDate()
{
    return new Promise((resolve,reject) => {
        pool.query("SELECT resetDate FROM resetlogs ORDER BY resetDate DESC LIMIT 1;", (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//GETS THE RANKINGS BASED ON WHO HAS THE MOST POINTS
function getUsersRanks(username)
{
    return new Promise((resolve,reject) => {
        pool.query(`SELECT username, displayname, streak, rankedPoints, IF (username IN (SELECT friend FROM friends WHERE you LIKE ?), true, false) AS isFriend, imageURL FROM users WHERE userRole NOT LIKE "admin" AND rankedPoints > 0 ORDER BY rankedPoints DESC;`, [username], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//GETS THE USER (EMAIL) VIA RESET TOKEN
function getUserByToken(token)
{
    return new Promise((resolve,reject) => {
        pool.query(`SELECT email FROM password_resets WHERE resetToken = ?;`, [token], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//CHECKS IF THE STREAK IS ALIVE
function isThereStreakToday(username, today) {
    return new Promise((resolve,reject) => {
        pool.query("SELECT * FROM streaklogs WHERE username = ? AND streakDate = ?;", [username, today], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//GETS ALL STREAK LOGS FOR A USER
function getAllStreakLogsForUser(username)
{
    return new Promise((resolve,reject) => {
        pool.query("SELECT streakDate FROM streaklogs WHERE username LIKE ?;", [username], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//GETS THE LATEST STREAK DATE FOR ALL USERS
function getLatestStreakDayForAll()
{
    return new Promise((resolve,reject) => {
        pool.query(`SELECT users.username, streak, MAX(streakDate) AS lastStreak FROM streaklogs INNER JOIN users ON streaklogs.username = users.username GROUP BY users.username;`, (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//!QUOTES
//CHECHKS IF THERE IS A QOUTE TODAY ALREADY
function isThereQuoteToday(today)
{
    return new Promise((resolve,reject) => {
        pool.query("SELECT * FROM quotelogs WHERE quoteDate = ?;", [today], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        });
    });
}

//INSERTS NEW QUOTE
function insertNewQuote(today, quote)
{
    return new Promise((resolve,reject) => {
        pool.query("INSERT INTO quotelogs(quoteText, quoteDate) VALUES (?,?);", [quote,today], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        });
    });
}

//GETS THE CURRENT QUOTE
function getCurrentQuote()
{
    return new Promise((resolve,reject) => {
        pool.query("SELECT * FROM quotelogs ORDER BY quoteDate DESC LIMIT 1;", (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        });
    });
}

//WHEN SOMEONE REGISTERS, A USER IS CREATED IN THE DATABASE
function registerProfile(body)
{
    return new Promise((resolve,reject) => {
        pool.query("INSERT INTO users(username,displayname,email,passw,imageURL) VALUES(?,?,?,?,?);", [body.username, body.username, body.email, body.passw, "profPicTest.png"], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//ADDS A NEW EXERCISE TO THE DATABASE
function addNewExercise(data)
{
    return new Promise((resolve,reject) => {
        pool.query(`INSERT INTO exercises(ex_name, muscle, descrip, equipment, category, points) VALUES(?,?,?,?,?,?);`,[data.exName, data.exMuscle, data.exDes, data.exEquip, data.exCategory, data.exPoints],(err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//ADDS A NEW WORKOUT (WORKOUT IS LINKED TO THE USER WHO CREATED IT)
function addNewWorkout(workoutName, workout_description, workout_category, user, isPublic)
{
    return new Promise((resolve,reject) => {
        pool.query(`INSERT INTO workouts(workout_name, workout_description, workout_category, user, isPublic) VALUES(?,?,?,?,?);`,[workoutName, workout_description, workout_category, user, isPublic],(err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//INSERTS THE WORKOUT'S EXERCISES -> These make up the workout
function insertChosenExercise(workoutId, exercise)
{
    return new Promise((resolve,reject) => {
        pool.query(`INSERT INTO chosen_exercises(workout_id, exercise_id, setAmount, repAmount) VALUES(?,?,?,?);`,[workoutId, exercise.id, exercise.setAmount, exercise.repAmount] , (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//A USER ADDS A FRIEND
function addFriends(user, friend)
{
    return new Promise((resolve,reject) => {
        pool.query(`INSERT INTO friends(you, friend) VALUES(?,?),(?,?);`,[user,friend, friend,user],(err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//ADDS FRIEND REQUEST TO DB
function insertFriendRequest(sender, receiver, notification_id)
{
    return new Promise((resolve,reject) => {
        pool.query(`INSERT INTO friend_requests(sender, receiver, notification_id) VALUES(?,?,?);`,[sender,receiver, notification_id],(err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//GETS FRIEND REQUEST BASED ON THE NOTIFICATION'S ID
function getFriendRequestByNotificationId(notification_id)
{
    return new Promise((resolve,reject) => {
        pool.query(`SELECT * FROM friend_requests INNER JOIN notifications ON friend_requests.notification_id = notifications.id WHERE notifications.id = ?;`,[notification_id],(err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//GETS ALL USERS
function getAllFriends(user)
{
    return new Promise((resolve,reject) => {
        pool.query(`SELECT username, displayname, imageURL, streak FROM users INNER JOIN friends ON users.username = friends.friend WHERE you LIKE ?;`,[user],(err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//END A FRIENDSHIP
function removeFriend(you, friend)
{
    return new Promise((resolve,reject) => {
        pool.query(`DELETE FROM friends WHERE (you LIKE ? AND friend LIKE ?) OR (you LIKE ? AND friend LIKE ?);`,[you, friend, friend, you],(err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//USER BLOCKS ANOTHER USER
function blockUser(blocker, blocked) 
{
    return new Promise((resolve,reject) => {
        pool.query(`INSERT INTO blockedUsers (blocker, blocked) VALUES (?,?);`,[blocker, blocked],(err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    });
}

//USER UNBLOCKS ANOTHER USER THAT THEY BLOCKED BEFORE
function removeBlock(blocker, blocked)
{
    return new Promise((resolve,reject) => {
        pool.query(`DELETE FROM blockedUsers WHERE blocker LIKE ? AND blocked LIKE ?;`,[blocker, blocked],(err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//ADDS A NOTIFICATION TO THE DB
function insertNotification(receiver, sender, notificationText, notificationHref, isFriendRequest) {
    return new Promise((resolve, reject) => {
        const text = isFriendRequest ? `Friend request from: ${sender}` : notificationText;
        const query = `INSERT INTO notifications(username, notification_text, notification_href, isFriendRequest) VALUES (?, ?, ?, ?)`;
        const values = [receiver, text, notificationHref, isFriendRequest];

        pool.query(query, values, (err, result) => {
            if (err) {
                return reject(err);
            }
            resolve(result);
        });
    });
}

//GETS ALL NOTIFICATIONS FOR THE LOGGED IN USER
function getAllNotificationsForUser(username)
{
    return new Promise((resolve,reject) => {
        pool.query(`SELECT * FROM notifications WHERE username LIKE ?;`,[username],(err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//DELETES NOTIFICATION BASED ON IT'S ID
function deleteNotificationById(username, notificationId)
{
    return new Promise((resolve,reject) => {
        pool.query(`DELETE FROM notifications WHERE username LIKE ? AND id LIKE ?;`,[username, notificationId],(err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//INSERTS THE USER'S EMAIL, RESET TOKEN AND IT'S EXPIRY DATE
function storeResetToken(email, resetToken, expiry)
{
    return new Promise((resolve,reject) => {
        pool.query(`INSERT INTO password_resets(email, resetToken, expiry) VALUES(?,?,?);`,[email,resetToken, expiry],(err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//INSERTS THE LATEST RESET DATE
function insertLatestResetDate()
{
    return new Promise((resolve,reject) => {
        pool.query("INSERT INTO resetlogs (resetDate) VALUES (NOW())", (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//INSERTS A NEW STREAK LOG
function addNewStreakLog(username,today)
{
    return new Promise((resolve,reject) => {
        pool.query("INSERT INTO streaklogs (username, streakDate) VALUES (?, ?);", [username, today], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//UPDATES A PROFILE FIELD/DATA
function updateProfile(username, field, value)
{
    
    return new Promise((resolve,reject) => {
        pool.query(`UPDATE users SET ${field} = ?  WHERE username = ?;`, [value, username], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//RESET EACH USER'S POINTS TO ZERO
function resetRankedPoints()
{
    return new Promise((resolve,reject) => {
        pool.query(`UPDATE users SET rankedPoints = 0;`, (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//UPDATES RANKED POINTS FOR THE LOGGED IN USER
function addRankedPoints(username, rankedPoints)
{
    return new Promise((resolve,reject) => {
        pool.query(`UPDATE users SET rankedPoints = IF(rankedPoints + ? < 0, 0, rankedPoints + ?)  WHERE username LIKE ?`, [rankedPoints, rankedPoints, username], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//GETS THE LOGGED IN USER'S RANKING
function getPlaceOnLeaderboard(username)
{
    return new Promise((resolve,reject) => {
            pool.query(`SELECT 
                        IF(
                            (SELECT rankedPoints FROM users WHERE username = ? AND userRole != 'admin') > 0,
                            (
                            SELECT COUNT(*) + 1 
                            FROM users 
                            WHERE userRole != 'admin'
                                AND rankedPoints > (
                                SELECT rankedPoints 
                                FROM users 
                                WHERE username = ? AND userRole != 'admin'
                                )
                            ),
                            'unranked'
                        ) AS rank;`, [username, username], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//INCREASES THE USER'S STREAK BY 1
function increaseStreak(username)
{
    return new Promise((resolve,reject) => {
        pool.query("UPDATE users SET streak = streak + 1 WHERE username LIKE ?", [username], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//RESET THE USER'S STREAK TO 0
function resetStreak(username)
{
    return new Promise((resolve,reject) => {
        pool.query(`UPDATE users SET streak = 0 WHERE username LIKE ?;`, [username], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//DELETES A PROFILE
function deleteProfile(username)
{
    return new Promise((resolve,reject) => {
        pool.query("DELETE FROM users WHERE username = ?;", [username], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//DELETES FRIEND REQUEST NOTIFICATION(S)
function deleteUsersFriendRequestNotifications(username)
{
    return new Promise((resolve,reject) => {
        pool.query(`DELETE FROM notifications 
                    WHERE id IN (
                        SELECT fr.notification_id
                        FROM friend_requests fr
                        WHERE fr.sender = ?
                    );`, [username], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//DELETES USED TOKEN
function deleteResetToken(email)
{
    return new Promise((resolve,reject) => {
        pool.query("DELETE FROM password_resets WHERE email = ?;", [email], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//!EMAIL CHANGE
//STORES VERIFICATION CODE, THE USER WHO ASKED FOR THE CHANGE
function storeEmailChangeInfo(username, newEmail, verCode, expiry)
{
    return new Promise((resolve,reject) => {
        pool.query("INSERT INTO email_changes(username, newEmail, verificationCode, expiry) VALUES(?,?,?,?);", [username, newEmail, verCode, expiry], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//GETS THE USER VIA VERIFICATION CODE
function getUserByVerCode(verCode)
{
    return new Promise((resolve,reject) => {
        pool.query(`SELECT username FROM email_changes WHERE verificationCode = ?;`, [verCode], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//DELETES ENTRY IN THE EMAIL CHANGES TABLE
function deleteEmailChangeInfo(user)
{
    return new Promise((resolve,reject) => {
        pool.query("DELETE FROM email_changes WHERE username = ?;", [user], (err, result) => {
            if(err)
            {
                return reject(err);
            }
            resolve(result);
        })
    })
}

//EXPORTS
module.exports = {
    selectAllCategories,
    selectAllEx,
    selectAllChosenEx,
    registerProfile,
    loginCheck,
    getWorkoutsWithExesByCategory,
    getAWorkoutById,
    resetRankedPoints,
    addNewExercise,
    addNewWorkout,
    insertChosenExercise,
    getUserData,
    getUserByEmail,
    addFriends,
    insertFriendRequest,
    getAllFriends,
    removeFriend,
    blockUser,
    removeBlock,
    insertNotification,
    getAllNotificationsForUser,
    insertNewQuote,
    isThereQuoteToday,
    getCurrentQuote,
    deleteNotificationById,
    getFriendRequestByNotificationId,
    changeWorkoutPublicity,
    selectExByCategory,
    selectExByCategory,
    selectExByMuscle,
    getUsersRanks,
    updateProfile,
    deleteProfile,
    deleteUsersFriendRequestNotifications,
    storeResetToken,
    deleteResetToken,
    getUserByToken,
    resetStreak,
    increaseStreak,
    isThereStreakToday,
    getAllStreakLogsForUser,
    getLatestStreakDayForAll,
    getLatestResetDate,
    addRankedPoints,
    getPlaceOnLeaderboard,
    selectUsersWhoCanBeFriends,
    insertLatestResetDate,
    addNewStreakLog,
    getCurrentPassword,
    allUsers,
    storeEmailChangeInfo,
    getUserByVerCode,
    deleteEmailChangeInfo
};