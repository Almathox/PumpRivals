-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Gép: 127.0.0.1
-- Létrehozás ideje: 2025. Ápr 14. 18:04
-- Kiszolgáló verziója: 10.4.27-MariaDB
-- PHP verzió: 8.1.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Adatbázis: `pumprivalsdb`
--

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `blockedusers`
--

CREATE TABLE `blockedusers` (
  `blocker` varchar(30) NOT NULL,
  `blocked` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_hungarian_ci;

--
-- A tábla adatainak kiíratása `blockedusers`
--

INSERT INTO `blockedusers` (`blocker`, `blocked`) VALUES
('suha04', 'markosz');

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `categories`
--

CREATE TABLE `categories` (
  `category` varchar(30) NOT NULL,
  `descrip` varchar(500) NOT NULL,
  `imageURL` varchar(1000) NOT NULL,
  `color` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_hungarian_ci;

--
-- A tábla adatainak kiíratása `categories`
--

INSERT INTO `categories` (`category`, `descrip`, `imageURL`, `color`) VALUES
('Calisthenics', 'You are the equipment', 'calisthenics.png', 'gold'),
('Gym', 'Equipment needed', 'gym.png', 'red'),
('Taekwon-do', 'Master the ancient techniques', 'taekwondo.png', 'dodgerblue'),
('Yoga', 'Pluck out your Zen garden', 'yoga2.png', 'SpringGreen');

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `chosen_exercises`
--

CREATE TABLE `chosen_exercises` (
  `workout_id` int(11) DEFAULT NULL,
  `exercise_id` int(11) DEFAULT NULL,
  `setAmount` int(11) NOT NULL,
  `repAmount` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_hungarian_ci;

--
-- A tábla adatainak kiíratása `chosen_exercises`
--

INSERT INTO `chosen_exercises` (`workout_id`, `exercise_id`, `setAmount`, `repAmount`) VALUES
(1, 2, 4, 12),
(1, 3, 4, 12),
(1, 6, 4, 12),
(1, 7, 4, 12),
(1, 12, 4, 12),
(2, 16, 4, 12),
(2, 17, 4, 12),
(2, 19, 4, 12),
(2, 11, 4, 12),
(2, 13, 4, 12),
(3, 26, 4, 12),
(3, 30, 4, 12),
(3, 27, 4, 12),
(3, 28, 4, 12),
(3, 31, 4, 12),
(4, 1, 4, 12),
(4, 4, 4, 12),
(4, 16, 4, 12),
(4, 29, 4, 12),
(4, 31, 4, 12),
(4, 21, 4, 12),
(4, 25, 4, 40),
(5, 32, 4, 12),
(5, 41, 4, 12),
(5, 35, 1, 2),
(5, 45, 2, 10),
(5, 46, 5, 1),
(6, 48, 2, 10),
(6, 53, 2, 10),
(6, 57, 2, 10),
(6, 61, 2, 10),
(6, 55, 2, 10),
(7, 35, 5, 1),
(7, 34, 2, 20),
(7, 36, 2, 10),
(7, 37, 2, 10),
(7, 38, 2, 10),
(7, 44, 2, 5),
(8, 59, 1, 10),
(8, 53, 2, 5),
(8, 49, 2, 10),
(8, 56, 1, 15),
(9, 1, 2, 15),
(9, 16, 2, 10),
(9, 22, 2, 20),
(9, 26, 2, 10),
(9, 25, 2, 10),
(10, 1, 2, 15),
(10, 2, 1, 10),
(10, 3, 1, 10),
(10, 4, 2, 15),
(10, 5, 1, 10),
(11, 5, 2, 10),
(11, 6, 2, 15),
(11, 14, 2, 10),
(11, 15, 2, 10),
(11, 17, 2, 15),
(11, 18, 2, 10),
(11, 27, 2, 15),
(11, 28, 2, 15);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `email_changes`
--

CREATE TABLE `email_changes` (
  `username` varchar(30) NOT NULL,
  `newEmail` varchar(320) NOT NULL,
  `verificationCode` varchar(255) NOT NULL,
  `expiry` datetime NOT NULL,
  `isVerified` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_hungarian_ci;

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `exercises`
--

CREATE TABLE `exercises` (
  `id` int(11) NOT NULL,
  `ex_name` varchar(100) NOT NULL,
  `muscle` varchar(50) NOT NULL,
  `descrip` varchar(500) DEFAULT NULL,
  `equipment` varchar(50) DEFAULT NULL,
  `category` varchar(50) NOT NULL,
  `points` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_hungarian_ci;

--
-- A tábla adatainak kiíratása `exercises`
--

INSERT INTO `exercises` (`id`, `ex_name`, `muscle`, `descrip`, `equipment`, `category`, `points`) VALUES
(1, 'Push-up', 'Chest', 'Perform a push-up by lowering your chest toward the ground and pushing back up.', 'Bodyweight', 'Calisthenics', 2),
(2, 'Bench Press', 'Chest', 'Lie on a bench and press the barbell or dumbbells upward.', 'Barbell, Dumbbells, Bench', 'Gym', 3),
(3, 'Dumbbell Fly', 'Chest', 'Lay on a bench, extend arms with dumbbells outward, and bring them together above the chest.', 'Dumbbells, Bench', 'Gym', 2),
(4, 'Incline Push-up', 'Upper Chest', 'Perform a push-up with your hands elevated on a surface.', 'Bodyweight, Elevated surface', 'Calisthenics', 2),
(5, 'Incline Bench Press', 'Upper Chest', 'Lie on an elevated bench and press the barbell or dumbbells upward.', 'Barbell, Dumbbells, Bench', 'Gym', 3),
(6, 'Overhead Press', 'Shoulders', 'Press a barbell or dumbbells overhead from shoulder height.', 'Barbell, Dumbbells', 'Gym', 2),
(7, 'Lateral Raise', 'Side Deltoids', 'Raise dumbbells laterally to shoulder height and lower them back down.', 'Dumbbells', 'Gym', 2),
(8, 'Arnold Press', 'Shoulders', 'Rotate dumbbells during an overhead press for full shoulder activation.', 'Dumbbells', 'Gym', 2),
(9, 'Face Pulls', 'Rear Delts', 'Use a cable machine to pull toward your face, elbows high.', 'Cable machine', 'Gym', 2),
(10, 'Front Raise', 'Front Deltoids', 'Raise dumbbells to shoulder height in front of you.', 'Dumbbells', 'Gym', 2),
(11, 'Bicep Curl', 'Biceps', 'Curl dumbbells or a barbell up toward your shoulders.', 'Barbell, Dumbbells', 'Gym', 2),
(12, 'Tricep Dips', 'Triceps', 'Lower and raise your body using a dip bar or bench.', 'Dip bars, Bench', 'Gym', 2),
(13, 'Hammer Curl', 'Biceps', 'Curl dumbbells with a neutral grip.', 'Dumbbells', 'Gym', 2),
(14, 'Skull Crushers', 'Triceps', 'Lower a barbell or dumbbells toward your forehead, then extend your arms.', 'Barbell, Dumbbells', 'Gym', 3),
(15, 'Concentration Curl', 'Biceps', 'Curl a dumbbell while seated, focusing on one arm at a time.', 'Dumbbells', 'Gym', 3),
(16, 'Pull-up', 'Upper back', 'Pull your body up on a bar until your chin is above the bar.', 'Pull-up bar', 'Calisthenics', 3),
(17, 'Bent-over Row', 'Lats', 'Row a barbell or dumbbells toward your waist while bent over.', 'Barbell, Dumbbells', 'Gym', 3),
(18, 'Deadlift', 'Back', 'Lift a barbell from the ground to your waist while keeping a straight back.', 'Barbell', 'Gym', 3),
(19, 'Lat Pulldown', 'Lats', 'Pull the bar down to your chest while seated at a lat pulldown machine.', 'Lat pulldown machine', 'Gym', 2),
(20, 'Dumbbell Shrugs', 'Traps', 'Shrug your shoulders while holding dumbbells.', 'Dumbbells', 'Gym', 2),
(21, 'Crunches', 'Abs', 'Lie on your back and crunch upward using your core.', 'Bodyweight', 'Calisthenics', 1),
(22, 'Plank', 'Core', 'Hold a push-up position, keeping your body straight.', 'Bodyweight', 'Calisthenics', 2),
(23, 'Bycicle Crunch', 'Obliques', 'Alternate touching your elbows to the opposite knee in a crunch position.', 'Bodyweight', 'Calisthenics', 1),
(24, 'Leg Raise', 'Lower Abs', 'Raise your legs while lying flat on your back.', 'Bodyweight', 'Calisthenics', 1),
(25, 'Russian Twists', 'Obliques', 'Twist your torso while seated and holding a weight or none.', 'Bodyweight, Dumbbells', 'Calisthenics', 1),
(26, 'Squat', 'Quads', 'Bend your knees and lower your hips while keeping your back straight.', 'Bodyweight, Barbell', 'Calisthenics', 2),
(27, 'Leg Extension', 'Quads', 'Extend your legs against resistance on a leg extension machine.', 'Leg extension machine', 'Gym', 2),
(28, 'Leg Curl', 'Hamstrings', 'Curl your legs against resistance on a leg curl machine.', 'Leg curl machine', 'Gym', 2),
(29, 'Lunges', 'Quads', 'Step forward, lowering your back knee toward the ground.', 'Bodyweight, Dumbbells', 'Calisthenics', 2),
(30, 'Leg Press', 'Quads', 'Push weight away using your legs on a leg press machine.', 'Leg press machine', 'Gym', 2),
(31, 'Calf Raise', 'Calves', 'Raise your heels off the ground and lower them back.', 'Bodyweight, Dumbbells', 'Calisthenics', 1),
(32, 'Shadowboxing', 'Full Body', 'Sparring movement during the given time, with punches in the air, against an imaginary opponent.', 'Bodyweight', 'Taekwon-do', 1),
(33, 'Shadowkicking', 'Full Body', 'Sparring movement during the given time, with kicks in the air, against an imaginary opponent.', 'Bodyweight', 'Taekwon-do', 1),
(34, 'Sparring Movement (Shadowboxing and kicking)', 'Full Body', 'Sparring movement during the given time, with both punches and kicks in the air, against an imaginary opponent.', 'Bodyweight', 'Taekwon-do', 1),
(35, 'Pattern', 'Full Body', 'Perform an optional pattern.', 'Bodyweight', 'Taekwon-do', 2),
(36, 'Side Kicks - Isometric', 'Legs', 'Perform side kicks slowly.', 'Bodyweight', 'Taekwon-do', 3),
(37, 'Front Kicks - Isometric', 'Legs', 'Perform front kicks slowly.', 'Bodyweight', 'Taekwon-do', 2),
(38, 'Side kicks - Strong', 'Legs', 'Perform side kicks fastly and powerfully.', 'Bodyweight', 'Taekwon-do', 2),
(39, 'Bag work - Punches', 'Hands', 'Throwing punches on a bag in sparring movement.', 'Punching bag', 'Taekwon-do', 1),
(40, 'Bag work - Kicks', 'Legs', 'Throwing kicks on a bag in sparring movement.', 'Punching bag', 'Taekwon-do', 1),
(41, 'Bag work - Punches and Kicks', 'Full Body', 'Throwing punches and kicks on a bag in sparring movement.', 'Punching bag', 'Taekwon-do', 1),
(42, 'Roundhouse kick', 'Legs', 'Perform powerful roundhouse kicks on a target, held by your partner. ', 'Friend, Kick target', 'Taekwon-do', 2),
(43, 'Reverse turning kick', 'Legs', 'Perform powerful reverse turning kicks on a target, held by your partner.', 'Friend, Kick target', 'Taekwon-do', 2),
(44, 'Tornado Kick (360 Round Kick)', 'Legs', 'Perform powerful tornado kicks on a target, held by your partner.', 'Friend, Kick target', 'Taekwon-do', 3),
(45, 'Power break', 'Full Body', 'Power breaking of boards with a chosen technique', 'Power breaking boards, and stand', 'Taekwon-do', 3),
(46, 'Special techniques', 'Full Body', 'The hitting of the target with a chosen acrobatic technique', 'Special technique stand (or Kick target)', 'Taekwon-do', 3),
(47, 'Camel Pose', 'Spine & Chest', 'A deep backbend that opens the chest and stretches the spine.', 'Yoga Mat', 'Yoga', 1),
(48, 'Triangle Pose', 'Legs & Core', 'A standing pose that stretches the legs, torso, and shoulders.', 'Yoga Mat', 'Yoga', 1),
(49, 'Half Moon Pose', 'Balance & Core', 'A balancing pose that strengthens the legs and improves coordination.', 'Yoga Mat', 'Yoga', 1),
(50, 'Butterfly Pose', 'Hips & Inner Thighs', 'A seated pose that stretches the inner thighs and hips.', 'Yoga Mat', 'Yoga', 1),
(51, 'Boat Pose', 'Core', 'A core-strengthening pose that engages the abs and improves balance.', 'Yoga Mat', 'Yoga', 1),
(52, 'Reclining Twist', 'Spine & Relaxation', 'A gentle spinal twist that relieves tension and improves flexibility.', 'Yoga Mat', 'Yoga', 1),
(53, 'Seated Forward Bend', 'Hamstrings & Lower Back', 'Stretch your hamstrings and lower back by reaching for your toes.', 'Yoga Mat', 'Yoga', 1),
(54, 'Triangle Pose', 'Legs & Core', 'Stretch your legs, hips, and spine in a standing side bend.', 'Yoga Mat', 'Yoga', 1),
(55, 'Cat-Cow Stretch', 'Spine & Core', 'Move between arched and rounded back positions to increase spinal flexibility.', 'Yoga Mat', 'Yoga', 1),
(56, 'Standing Forward Fold', 'Hamstrings & Lower Back', 'Bend forward at the hips to stretch the back and legs.', 'Yoga Mat', 'Yoga', 1),
(57, 'Half Moon Pose', 'Legs & Balance', 'Balance on one leg while extending the other and reaching upward.', 'Yoga Mat', 'Yoga', 1),
(58, 'Camel Pose', 'Back & Core', 'A deep backbend that stretches the spine and opens the chest.', 'Yoga Mat', 'Yoga', 1),
(59, 'Boat Pose', 'Core & Balance', 'Hold your legs and torso in a V-shape to engage the core.', 'Yoga Mat', 'Yoga', 1),
(60, 'Reclining Twist', 'Spine & Hips', 'A gentle twist that releases tension in the back and hips.', 'Yoga Mat', 'Yoga', 1),
(61, 'Corpse Pose', 'Relaxation', 'A final resting pose for deep relaxation and meditation.', 'Yoga Mat', 'Yoga', 1);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `friends`
--

CREATE TABLE `friends` (
  `you` varchar(30) NOT NULL,
  `friend` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_hungarian_ci;

--
-- A tábla adatainak kiíratása `friends`
--

INSERT INTO `friends` (`you`, `friend`) VALUES
('almathox', 'markosz'),
('markosz', 'almathox');

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `friend_requests`
--

CREATE TABLE `friend_requests` (
  `id` int(11) NOT NULL,
  `sender` varchar(30) NOT NULL,
  `receiver` varchar(30) NOT NULL,
  `notification_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_hungarian_ci;

--
-- A tábla adatainak kiíratása `friend_requests`
--

INSERT INTO `friend_requests` (`id`, `sender`, `receiver`, `notification_id`) VALUES
(1, 'suha04', 'almathox', 1);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `username` varchar(30) NOT NULL,
  `notification_text` varchar(500) NOT NULL,
  `notification_href` enum('/dashboard','/training','/ranked','/profile') NOT NULL DEFAULT '/dashboard',
  `isFriendRequest` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_hungarian_ci;

--
-- A tábla adatainak kiíratása `notifications`
--

INSERT INTO `notifications` (`id`, `username`, `notification_text`, `notification_href`, `isFriendRequest`) VALUES
(1, 'almathox', 'Friend request from: suha04', '/dashboard', 1);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `password_resets`
--

CREATE TABLE `password_resets` (
  `email` varchar(320) DEFAULT NULL,
  `resetToken` varchar(255) DEFAULT NULL,
  `expiry` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_hungarian_ci;

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `quotelogs`
--

CREATE TABLE `quotelogs` (
  `quoteText` varchar(500) NOT NULL,
  `quoteDate` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_hungarian_ci;

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `resetlogs`
--

CREATE TABLE `resetlogs` (
  `id` int(11) NOT NULL,
  `resetDate` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_hungarian_ci;

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `streaklogs`
--

CREATE TABLE `streaklogs` (
  `id` int(11) NOT NULL,
  `username` varchar(30) NOT NULL,
  `streakDate` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_hungarian_ci;

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `users`
--

CREATE TABLE `users` (
  `username` varchar(30) NOT NULL,
  `displayname` varchar(30) DEFAULT NULL,
  `email` varchar(320) NOT NULL,
  `passw` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `imageURL` varchar(1000) DEFAULT 'profPicTest.png',
  `rankedPoints` int(11) DEFAULT 0,
  `streak` int(11) DEFAULT 0,
  `userRole` varchar(10) DEFAULT 'user'
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_hungarian_ci;

--
-- A tábla adatainak kiíratása `users`
--

INSERT INTO `users` (`username`, `displayname`, `email`, `passw`, `phone`, `imageURL`, `rankedPoints`, `streak`, `userRole`) VALUES
('almathox', 'Maestro', 'szaboalmos.szakmai@gmail.com', '$2b$12$cZLqGbqNuuOC.A/7IyJ2KOZ95/UxBfC.St796mgj/l1OoWSpHkeW.', NULL, 'mcqueen.png', 0, 0, 'user'),
('markosz', 'markosz', 'gusailamarko10@gmail.com', '$2b$12$FENKUPJHqLenFeA/PkFSseON/VevUB9fH39toBjA2fQAMfp4MVnwa', NULL, 'profPicTest.png', 0, 0, 'user'),
('PR_Admin', 'PR_Admin', 'pumprivals@gmail.com', '$2b$12$qesAR78apsKlgRkfG3dGpuXi5mRKoXE21L7IRBdK9nSToNuq90jyK', NULL, 'PumpRivals_pfp.png', 0, 0, 'admin'),
('suha04', 'suhalex04', 'suhalex04@gmail.com', '$2b$12$D4I4hSUZcahS7P5e1SEpy./4lea//6.Ip4Tygeu9kh.ZzmSCvIg9q', NULL, 'kutya.jpg', 0, 0, 'user');

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `workouts`
--

CREATE TABLE `workouts` (
  `id` int(11) NOT NULL,
  `workout_name` varchar(30) NOT NULL,
  `workout_description` varchar(500) DEFAULT NULL,
  `workout_category` varchar(30) NOT NULL,
  `isPublic` tinyint(1) NOT NULL DEFAULT 0,
  `user` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_hungarian_ci;

--
-- A tábla adatainak kiíratása `workouts`
--

INSERT INTO `workouts` (`id`, `workout_name`, `workout_description`, `workout_category`, `isPublic`, `user`) VALUES
(1, 'Push Default', 'Train your chest, shoulders and triceps', 'gym', 1, 'PR_Admin'),
(2, 'Pull Default', 'Train your back and biceps', 'gym', 1, 'PR_Admin'),
(3, 'Legs Default', 'Don\'t forget about your legs', 'gym', 1, 'PR_Admin'),
(4, 'Calisthenics Default', 'Who needs a gym?', 'calisthenics', 1, 'PR_Admin'),
(5, 'Taekwon-do Default', 'Kick like a Pro', 'taekwon-do', 1, 'PR_Admin'),
(6, 'Yoga Default', 'Embrace calmness', 'yoga', 1, 'PR_Admin'),
(7, 'Taekwon-do\'s finest', 'The best exercises to master this ancient art.', 'taekwon-do', 1, 'almathox'),
(8, 'Relaxing Yoga Session', 'Slow down and relax.', 'yoga', 0, 'almathox'),
(9, 'Warm up calisthenics', 'A workout, so easy it can be done every day.', 'calisthenics', 1, 'markosz'),
(10, 'All for the Chest!', '', 'gym', 0, 'suha04'),
(11, 'Suhimix', 'Proceed With Caution!', 'gym', 1, 'suha04');

--
-- Indexek a kiírt táblákhoz
--

--
-- A tábla indexei `blockedusers`
--
ALTER TABLE `blockedusers`
  ADD UNIQUE KEY `blocker` (`blocker`,`blocked`),
  ADD KEY `blocked` (`blocked`);

--
-- A tábla indexei `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`category`);

--
-- A tábla indexei `chosen_exercises`
--
ALTER TABLE `chosen_exercises`
  ADD KEY `workout_id` (`workout_id`),
  ADD KEY `exercise_id` (`exercise_id`);

--
-- A tábla indexei `email_changes`
--
ALTER TABLE `email_changes`
  ADD KEY `username` (`username`);

--
-- A tábla indexei `exercises`
--
ALTER TABLE `exercises`
  ADD PRIMARY KEY (`id`),
  ADD KEY `category` (`category`);

--
-- A tábla indexei `friends`
--
ALTER TABLE `friends`
  ADD UNIQUE KEY `you` (`you`,`friend`),
  ADD KEY `friend` (`friend`);

--
-- A tábla indexei `friend_requests`
--
ALTER TABLE `friend_requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sender` (`sender`),
  ADD KEY `receiver` (`receiver`),
  ADD KEY `notification_id` (`notification_id`);

--
-- A tábla indexei `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `username` (`username`);

--
-- A tábla indexei `password_resets`
--
ALTER TABLE `password_resets`
  ADD KEY `email` (`email`);

--
-- A tábla indexei `resetlogs`
--
ALTER TABLE `resetlogs`
  ADD PRIMARY KEY (`id`);

--
-- A tábla indexei `streaklogs`
--
ALTER TABLE `streaklogs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `username` (`username`);

--
-- A tábla indexei `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- A tábla indexei `workouts`
--
ALTER TABLE `workouts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user` (`user`);

--
-- A kiírt táblák AUTO_INCREMENT értéke
--

--
-- AUTO_INCREMENT a táblához `exercises`
--
ALTER TABLE `exercises`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=62;

--
-- AUTO_INCREMENT a táblához `friend_requests`
--
ALTER TABLE `friend_requests`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT a táblához `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT a táblához `resetlogs`
--
ALTER TABLE `resetlogs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT a táblához `streaklogs`
--
ALTER TABLE `streaklogs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT a táblához `workouts`
--
ALTER TABLE `workouts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- Megkötések a kiírt táblákhoz
--

--
-- Megkötések a táblához `blockedusers`
--
ALTER TABLE `blockedusers`
  ADD CONSTRAINT `blockedusers_ibfk_1` FOREIGN KEY (`blocker`) REFERENCES `users` (`username`) ON DELETE CASCADE,
  ADD CONSTRAINT `blockedusers_ibfk_2` FOREIGN KEY (`blocked`) REFERENCES `users` (`username`) ON DELETE CASCADE;

--
-- Megkötések a táblához `chosen_exercises`
--
ALTER TABLE `chosen_exercises`
  ADD CONSTRAINT `chosen_exercises_ibfk_1` FOREIGN KEY (`workout_id`) REFERENCES `workouts` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `chosen_exercises_ibfk_2` FOREIGN KEY (`exercise_id`) REFERENCES `exercises` (`id`) ON DELETE CASCADE;

--
-- Megkötések a táblához `email_changes`
--
ALTER TABLE `email_changes`
  ADD CONSTRAINT `email_changes_ibfk_1` FOREIGN KEY (`username`) REFERENCES `users` (`username`) ON DELETE CASCADE;

--
-- Megkötések a táblához `exercises`
--
ALTER TABLE `exercises`
  ADD CONSTRAINT `exercises_ibfk_1` FOREIGN KEY (`category`) REFERENCES `categories` (`category`);

--
-- Megkötések a táblához `friends`
--
ALTER TABLE `friends`
  ADD CONSTRAINT `friends_ibfk_1` FOREIGN KEY (`you`) REFERENCES `users` (`username`) ON DELETE CASCADE,
  ADD CONSTRAINT `friends_ibfk_2` FOREIGN KEY (`friend`) REFERENCES `users` (`username`) ON DELETE CASCADE;

--
-- Megkötések a táblához `friend_requests`
--
ALTER TABLE `friend_requests`
  ADD CONSTRAINT `friend_requests_ibfk_1` FOREIGN KEY (`sender`) REFERENCES `users` (`username`) ON DELETE CASCADE,
  ADD CONSTRAINT `friend_requests_ibfk_2` FOREIGN KEY (`receiver`) REFERENCES `users` (`username`) ON DELETE CASCADE,
  ADD CONSTRAINT `friend_requests_ibfk_3` FOREIGN KEY (`notification_id`) REFERENCES `notifications` (`id`) ON DELETE CASCADE;

--
-- Megkötések a táblához `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`username`) REFERENCES `users` (`username`) ON DELETE CASCADE;

--
-- Megkötések a táblához `password_resets`
--
ALTER TABLE `password_resets`
  ADD CONSTRAINT `password_resets_ibfk_1` FOREIGN KEY (`email`) REFERENCES `users` (`email`) ON DELETE CASCADE;

--
-- Megkötések a táblához `streaklogs`
--
ALTER TABLE `streaklogs`
  ADD CONSTRAINT `streaklogs_ibfk_1` FOREIGN KEY (`username`) REFERENCES `users` (`username`) ON DELETE CASCADE;

--
-- Megkötések a táblához `workouts`
--
ALTER TABLE `workouts`
  ADD CONSTRAINT `workouts_ibfk_1` FOREIGN KEY (`user`) REFERENCES `users` (`username`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
