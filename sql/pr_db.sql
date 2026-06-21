CREATE DATABASE IF NOT EXISTS pumprivalsdb
DEFAULT CHARACTER SET utf8
COLLATE utf8_hungarian_ci;

USE pumprivalsdb; 

CREATE TABLE IF NOT EXISTS  users(
    username VARCHAR(30) PRIMARY KEY,
    displayname VARCHAR(30),
    email VARCHAR(320) UNIQUE NOT NULL,
    passw VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    imageURL VARCHAR(1000) DEFAULT "profPicTest.png",
    rankedPoints INT DEFAULT 0,
    streak INT DEFAULT 0,
    userRole VARCHAR(10) DEFAULT 'user'
);

CREATE TABLE IF NOT EXISTS password_resets(
    email VARCHAR(320),
    resetToken VARCHAR(255),
    expiry DATETIME,

    FOREIGN KEY (email) REFERENCES users(email) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS email_changes(
    username VARCHAR(30) NOT NULL,
    newEmail VARCHAR(320) NOT NULL,
    verificationCode VARCHAR(255) NOT NULL,
    expiry DATETIME NOT NULL,
    isVerified BOOLEAN NOT NULL DEFAULT FALSE,

    FOREIGN KEY (username) REFERENCES users(username) ON DELETE CASCADE
);


CREATE TABLE IF NOT EXISTS streaklogs(
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(30) NOT NULL,
    streakDate DATE NOT NULL,

    FOREIGN KEY (username) REFERENCES users(username) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS resetlogs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resetDate DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS quotelogs(
    quoteText VARCHAR(500) NOT NULL,
    quoteDate DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS notifications(
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(30) NOT NULL,
    notification_text VARCHAR(500) NOT NULL,
    notification_href ENUM("/dashboard", "/training", "/ranked", "/profile") NOT NULL DEFAULT "/dashboard",
    isFriendRequest BOOLEAN NOT NULL,

    FOREIGN KEY (username) REFERENCES users(username) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS friend_requests(
    id INT AUTO_INCREMENT PRIMARY KEY,
    sender VARCHAR(30) NOT NULL,
    receiver VARCHAR(30) NOT NULL,
    notification_id INT NOT NULL,


    FOREIGN KEY (sender) REFERENCES users(username) ON DELETE CASCADE,
    FOREIGN KEY (receiver) REFERENCES users(username) ON DELETE CASCADE,
    FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE 

);

CREATE TABLE IF NOT EXISTS friends(
    you VARCHAR(30) NOT NULL,
    friend VARCHAR(30) NOT NULL,

    FOREIGN KEY (you) REFERENCES users(username) ON DELETE CASCADE,
    FOREIGN KEY (friend) REFERENCES users(username) ON DELETE CASCADE,
    UNIQUE(you, friend)
);

CREATE TABLE IF NOT EXISTS blockedUsers(
    blocker VARCHAR(30) NOT NULL,
    blocked VARCHAR(30) NOT NULL,

    FOREIGN KEY (blocker) REFERENCES users(username) ON DELETE CASCADE,
    FOREIGN KEY (blocked) REFERENCES users(username) ON DELETE CASCADE,
    UNIQUE(blocker, blocked)
);

CREATE TABLE IF NOT EXISTS categories(
    category VARCHAR(30) NOT NULL PRIMARY KEY,
    descrip VARCHAR(500) NOT NULL,
    imageURL VARCHAR(1000) NOT NULL,
    color VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS exercises(
    id INT PRIMARY KEY AUTO_INCREMENT,
    ex_name VARCHAR(100) NOT NULL,
    muscle VARCHAR(50) NOT NULL,
    descrip VARCHAR(500),
    equipment VARCHAR(50),
    category VARCHAR(50) NOT NULL,
    points INT NOT NULL,

    FOREIGN KEY (category) REFERENCES categories(category)
);

CREATE TABLE IF NOT EXISTS workouts(
    id INT PRIMARY KEY AUTO_INCREMENT,
    workout_name VARCHAR(30) NOT NULL,
    workout_description VARCHAR(500),
    workout_category VARCHAR(30) NOT NULL,
    isPublic BOOLEAN NOT NULL DEFAULT FALSE,
    user VARCHAR(30) NOT NULL,

    FOREIGN KEY (user) REFERENCES users(username) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS chosen_exercises(
    workout_id INT,
    exercise_id INT,
    setAmount INT NOT NULL,
    repAmount INT NOT NULL,
    
    FOREIGN KEY (workout_id) REFERENCES workouts(id) ON DELETE CASCADE,
    FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
);

INSERT INTO categories(category, descrip, imageURL, color)
VALUES
("Gym", "Equipment needed", "gym.png", "red"), ("Calisthenics", "You are the equipment", "calisthenics.png", "gold"), ("Taekwon-do", "Master the ancient techniques", "taekwondo.png", "dodgerblue"), ("Yoga", "Pluck out your Zen garden", "yoga2.png", "SpringGreen");

INSERT INTO exercises (ex_name, muscle, descrip, equipment, category, points)
VALUES 
('Push-up', 'Chest', 'Perform a push-up by lowering your chest toward the ground and pushing back up.', 'Bodyweight', 'Calisthenics', 2),
('Bench Press', 'Chest', 'Lie on a bench and press the barbell or dumbbells upward.', 'Barbell, Dumbbells, Bench', 'Gym', 3),
('Dumbbell Fly', 'Chest', 'Lay on a bench, extend arms with dumbbells outward, and bring them together above the chest.', 'Dumbbells, Bench', 'Gym', 2),
('Incline Push-up', 'Upper Chest', 'Perform a push-up with your hands elevated on a surface.', 'Bodyweight, Elevated surface', 'Calisthenics', 2),
('Incline Bench Press', 'Upper Chest', 'Lie on an elevated bench and press the barbell or dumbbells upward.', 'Barbell, Dumbbells, Bench', 'Gym', 3),
('Overhead Press', 'Shoulders', 'Press a barbell or dumbbells overhead from shoulder height.', 'Barbell, Dumbbells', 'Gym', 2),
('Lateral Raise', 'Side Deltoids', 'Raise dumbbells laterally to shoulder height and lower them back down.', 'Dumbbells', 'Gym', 2),
('Arnold Press', 'Shoulders', 'Rotate dumbbells during an overhead press for full shoulder activation.', 'Dumbbells', 'Gym', 2),
('Face Pulls', 'Rear Delts', 'Use a cable machine to pull toward your face, elbows high.', 'Cable machine', 'Gym', 2),
('Front Raise', 'Front Deltoids', 'Raise dumbbells to shoulder height in front of you.', 'Dumbbells', 'Gym', 2),
('Bicep Curl', 'Biceps', 'Curl dumbbells or a barbell up toward your shoulders.', 'Barbell, Dumbbells', 'Gym', 2),
('Tricep Dips', 'Triceps', 'Lower and raise your body using a dip bar or bench.', 'Dip bars, Bench', 'Gym', 2),
('Hammer Curl', 'Biceps', 'Curl dumbbells with a neutral grip.', 'Dumbbells', 'Gym', 2),
('Skull Crushers', 'Triceps', 'Lower a barbell or dumbbells toward your forehead, then extend your arms.', 'Barbell, Dumbbells', 'Gym', 3),
('Concentration Curl', 'Biceps', 'Curl a dumbbell while seated, focusing on one arm at a time.', 'Dumbbells', 'Gym', 3),
('Pull-up', 'Upper back', 'Pull your body up on a bar until your chin is above the bar.', 'Pull-up bar', 'Calisthenics', 3),
('Bent-over Row', 'Lats', 'Row a barbell or dumbbells toward your waist while bent over.', 'Barbell, Dumbbells', 'Gym', 3),
('Deadlift', 'Back', 'Lift a barbell from the ground to your waist while keeping a straight back.', 'Barbell', 'Gym', 3),
('Lat Pulldown', 'Lats', 'Pull the bar down to your chest while seated at a lat pulldown machine.', 'Lat pulldown machine', 'Gym', 2),
('Dumbbell Shrugs', 'Traps', 'Shrug your shoulders while holding dumbbells.', 'Dumbbells', 'Gym', 2),
('Crunches', 'Abs', 'Lie on your back and crunch upward using your core.', 'Bodyweight', 'Calisthenics', 1),
('Plank', 'Core', 'Hold a push-up position, keeping your body straight.', 'Bodyweight', 'Calisthenics', 2),
('Bycicle Crunch', 'Obliques', 'Alternate touching your elbows to the opposite knee in a crunch position.', 'Bodyweight', 'Calisthenics', 1),
('Leg Raise', 'Lower Abs', 'Raise your legs while lying flat on your back.', 'Bodyweight', 'Calisthenics', 1),
('Russian Twists', 'Obliques', 'Twist your torso while seated and holding a weight or none.', 'Bodyweight, Dumbbells', 'Calisthenics', 1),
('Squat', 'Quads', 'Bend your knees and lower your hips while keeping your back straight.', 'Bodyweight, Barbell', 'Calisthenics', 2),
('Leg Extension', 'Quads', 'Extend your legs against resistance on a leg extension machine.', 'Leg extension machine', 'Gym', 2),
('Leg Curl', 'Hamstrings', 'Curl your legs against resistance on a leg curl machine.', 'Leg curl machine', 'Gym', 2),
('Lunges', 'Quads', 'Step forward, lowering your back knee toward the ground.', 'Bodyweight, Dumbbells', 'Calisthenics', 2),
('Leg Press', 'Quads', 'Push weight away using your legs on a leg press machine.', 'Leg press machine', 'Gym', 2),
('Calf Raise', 'Calves', 'Raise your heels off the ground and lower them back.', 'Bodyweight, Dumbbells', 'Calisthenics', 1),
("Shadowboxing", "Full Body", "Sparring movement during the given time, with punches in the air, against an imaginary opponent.", "Bodyweight", "Taekwon-do",1),
("Shadowkicking", "Full Body", "Sparring movement during the given time, with kicks in the air, against an imaginary opponent.",  "Bodyweight", "Taekwon-do",1),
("Sparring Movement (Shadowboxing and kicking)", "Full Body", "Sparring movement during the given time, with both punches and kicks in the air, against an imaginary opponent.", "Bodyweight", "Taekwon-do",1),
("Pattern", "Full Body", "Perform an optional pattern.", "Bodyweight", "Taekwon-do",2),
("Side Kicks - Isometric", "Legs", "Perform side kicks slowly.", "Bodyweight", "Taekwon-do",3),
("Front Kicks - Isometric", "Legs", "Perform front kicks slowly.", "Bodyweight", "Taekwon-do",2),
("Side kicks - Strong", "Legs", "Perform side kicks fastly and powerfully.", "Bodyweight", "Taekwon-do",2),
("Bag work - Punches", "Hands", "Throwing punches on a bag in sparring movement.", "Punching bag", "Taekwon-do",1),
("Bag work - Kicks", "Legs", "Throwing kicks on a bag in sparring movement.", "Punching bag", "Taekwon-do",1),
("Bag work - Punches and Kicks", "Full Body", "Throwing punches and kicks on a bag in sparring movement.", "Punching bag", "Taekwon-do",1),
("Roundhouse kick", "Legs", "Perform powerful roundhouse kicks on a target, held by your partner. ", "Friend, Kick target", "Taekwon-do",2),
("Reverse turning kick", "Legs", "Perform powerful reverse turning kicks on a target, held by your partner.", "Friend, Kick target", "Taekwon-do",2),
("Tornado Kick (360 Round Kick)", "Legs", "Perform powerful tornado kicks on a target, held by your partner.", "Friend, Kick target", "Taekwon-do",3),
("Power break", "Full Body", "Power breaking of boards with a chosen technique", "Power breaking boards, and stand", "Taekwon-do",3),
("Special techniques", "Full Body", "The hitting of the target with a chosen acrobatic technique", "Special technique stand (or Kick target)", "Taekwon-do",3),
('Camel Pose', 'Spine & Chest', 'A deep backbend that opens the chest and stretches the spine.', 'Yoga Mat', 'Yoga', 1),
('Triangle Pose', 'Legs & Core', 'A standing pose that stretches the legs, torso, and shoulders.', 'Yoga Mat', 'Yoga', 1),
('Half Moon Pose', 'Balance & Core', 'A balancing pose that strengthens the legs and improves coordination.', 'Yoga Mat', 'Yoga', 1),
('Butterfly Pose', 'Hips & Inner Thighs', 'A seated pose that stretches the inner thighs and hips.', 'Yoga Mat', 'Yoga', 1),
('Boat Pose', 'Core', 'A core-strengthening pose that engages the abs and improves balance.', 'Yoga Mat', 'Yoga', 1),
('Reclining Twist', 'Spine & Relaxation', 'A gentle spinal twist that relieves tension and improves flexibility.', 'Yoga Mat', 'Yoga', 1),
('Seated Forward Bend', 'Hamstrings & Lower Back', 'Stretch your hamstrings and lower back by reaching for your toes.', 'Yoga Mat', 'Yoga', 1),
('Triangle Pose', 'Legs & Core', 'Stretch your legs, hips, and spine in a standing side bend.', 'Yoga Mat', 'Yoga', 1),
('Cat-Cow Stretch', 'Spine & Core', 'Move between arched and rounded back positions to increase spinal flexibility.', 'Yoga Mat', 'Yoga', 1),
('Standing Forward Fold', 'Hamstrings & Lower Back', 'Bend forward at the hips to stretch the back and legs.', 'Yoga Mat', 'Yoga', 1),
('Half Moon Pose', 'Legs & Balance', 'Balance on one leg while extending the other and reaching upward.', 'Yoga Mat', 'Yoga', 1),
('Camel Pose', 'Back & Core', 'A deep backbend that stretches the spine and opens the chest.', 'Yoga Mat', 'Yoga', 1),
('Boat Pose', 'Core & Balance', 'Hold your legs and torso in a V-shape to engage the core.', 'Yoga Mat', 'Yoga', 1),
('Reclining Twist', 'Spine & Hips', 'A gentle twist that releases tension in the back and hips.', 'Yoga Mat', 'Yoga', 1),
('Corpse Pose', 'Relaxation', 'A final resting pose for deep relaxation and meditation.', 'Yoga Mat', 'Yoga', 1);

INSERT INTO users (username, displayname, email, passw, imageURL, userRole)
VALUES
("PR_Admin", "PR_Admin", "pumprivals@gmail.com", "$2b$12$qesAR78apsKlgRkfG3dGpuXi5mRKoXE21L7IRBdK9nSToNuq90jyK", "PumpRivals_pfp.png", "admin");

INSERT INTO workouts(workout_name, workout_description, workout_category, user, isPublic)
VALUES
("Push Default", "Train your chest, shoulders and triceps", "gym", "PR_Admin", 1), ("Pull Default", "Train your back and biceps", "gym", "PR_Admin", 1), ("Legs Default", "Don't forget about your legs", "gym", "PR_Admin", 1), ("Calisthenics Default", "Who needs a gym?", "calisthenics", "PR_Admin", 1), ("Taekwon-do Default", "Kick like a Pro",  "taekwon-do",  "PR_Admin", 1), ("Yoga Default", "Embrace calmness", "yoga", "PR_Admin", 1);

INSERT INTO chosen_exercises(workout_id, exercise_id, setAmount, repAmount) 
VALUES 
(1, 2, 4, 12), (1, 3, 4, 12), (1, 6, 4, 12), (1, 7, 4, 12), (1, 12, 4, 12), 
(2, 16, 4, 12), (2, 17, 4, 12), (2, 19, 4, 12), (2, 11, 4, 12), (2, 13, 4, 12), 
(3, 26, 4, 12), (3, 30, 4, 12), (3, 27, 4, 12), (3, 28, 4, 12), (3, 31, 4, 12), 
(4, 1, 4, 12), (4, 4, 4, 12), (4, 16, 4, 12), (4, 29, 4, 12), (4, 31, 4, 12), (4, 21, 4, 12), (4, 25, 4, 40), 
(5, 32, 4, 12), (5, 41, 4, 12), (5, 35, 1, 2), (5, 45, 2, 10), (5, 46, 5, 1), 
(6, 48, 2, 10), (6, 53, 2, 10), (6, 57, 2, 10), (6, 61, 2, 10), (6, 55, 2, 10);


-- TODO Extra adatok beírása, tesztfelhasználók, tesztadatok beírása (custom workout, friendek, notification);

-- Test users, Test data for friends and workout system

INSERT INTO users(username, displayname, email, passw, imageURL)
VALUES 
("suha04", "suhalex04", "suhalex04@gmail.com", "$2b$12$D4I4hSUZcahS7P5e1SEpy./4lea//6.Ip4Tygeu9kh.ZzmSCvIg9q", "kutya.jpg"),
("markosz", "markosz", "gusailamarko10@gmail.com", "$2b$12$FENKUPJHqLenFeA/PkFSseON/VevUB9fH39toBjA2fQAMfp4MVnwa", "profPicTest.png"),
("almathox", "Maestro", "szaboalmos.szakmai@gmail.com", "$2b$12$cZLqGbqNuuOC.A/7IyJ2KOZ95/UxBfC.St796mgj/l1OoWSpHkeW.", "mcqueen.png");

-- !Userek a jelszavakkal:
-- PR_Admin: username: PR_Admin
-- Alex: username: suha04
-- Márkó: username: Markosz
-- Álmos: username: Almathox

INSERT INTO friends(you, friend)
VALUES ("almathox", "markosz"),("markosz", "almathox");

INSERT INTO blockedUsers(blocker, blocked)
VALUES ("suha04", "markosz");

INSERT INTO notifications(username, notification_text, notification_href, isFriendRequest)
VALUES ("almathox", "Friend request from: suha04", "/dashboard", 1);

INSERT INTO friend_requests(sender, receiver, notification_id)
VALUES ("suha04", "almathox", 1);

-- !Friend kapcsolatok:
-- Markosz - Almathox -- Barátok
-- suha04 Markosz-t -- Blokkolta
-- suha04 --> friend request + notification --> Almathox -- pending/válaszra vár

INSERT INTO workouts(workout_name, workout_description, workout_category, user, isPublic)
VALUES 
("Taekwon-do's finest", "The best exercises to master this ancient art.", "taekwon-do", "almathox", 1),
("Relaxing Yoga Session", "Slow down and relax.", "yoga", "almathox", 0),
("Warm up calisthenics", "A workout, so easy it can be done every day.", "calisthenics", "markosz", 1),
("All for the Chest!", "", "gym", "suha04", 0),
("Suhimix", "Proceed With Caution!", "gym", "suha04", 1);

INSERT INTO chosen_exercises(workout_id, exercise_id, setAmount, repAmount)
VALUES 
(7,35,5,1), (7, 34, 2, 20), (7, 36, 2,10), (7,37, 2,10),(7, 38, 2, 10), (7,44, 2, 5),
(8,59, 1, 10), (8,53, 2, 5), (8, 49, 2,10), (8, 56, 1, 15),
(9, 1, 2,15), (9, 16, 2, 10), (9, 22, 2,20), (9, 26, 2, 10), (9, 25, 2, 10),
(10, 1, 2, 15), (10, 2, 1, 10), (10, 3, 1,10), (10, 4, 2, 15), (10, 5, 1, 10),
(11, 5, 2, 10), (11, 6, 2, 15), (11,14, 2,10), (11,15, 2, 10), (11, 17, 2,15), (11, 18, 2, 10), (11, 27, 2, 15), (11, 28, 2, 15);

-- !Userek alap Workoutjai:
-- Almathox: "Taekwon-do's finest" - publikus, "Relaxing Yoga Session" - privát
-- Markosz: "Warm up calisthenics" - publikus
-- suha04: "All for the Chest!" - privát, "Suhimix" - publikus