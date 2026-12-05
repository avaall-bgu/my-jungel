// ===== Animal constructor =====
function Animal(id, name, fact) {
    this.id = id;
    this.name = name;
    this.fact = fact;
    this.soundFile = "sounds/" + id + ".mp3";
}

// All the animals in the jungle
const animals = [
    new Animal("lion", "Lion", "Roars can be heard from about 8 km away."),
    new Animal("elephant", "Elephant", "The largest land animal on Earth."),
    new Animal("monkey", "Monkey", "Many monkeys use calls to warn their group."),
    new Animal("tiger", "Tiger", "Every tiger has a unique stripe pattern."),
    new Animal("parrot", "Parrot", "Parrots can imitate human speech."),
    new Animal("frog", "Frog", "Frogs can absorb water through their skin."),
    new Animal("snake", "Snake", "Snakes smell with their tongues."),
    new Animal("wolf", "Wolf", "Wolves howl to communicate over long distances.")
];

// ===== Global variables =====
// Background music (Audio object)
const backgroundMusic = new Audio("sounds/background.mp3");
backgroundMusic.loop = true;
backgroundMusic.volume = 0.2;

var currentSound = null;     // the animal sound playing now
var musicStopped = false;    // true if the user paused the music
var quizAnimal = null;       // the animal to guess (null = no quiz)
var score = 0;
var attempts = 0;

/*
  NEW ELEMENT (not taught in class): localStorage.
  localStorage is a small storage inside the browser that keeps data even after
  the page is closed. setItem(name, value) saves a value and getItem(name) reads it
  (it returns null if nothing was saved). The value is saved as a string,
  so Number() turns it back into a number. Here it keeps the best quiz score.
*/
var bestScore = Number(localStorage.getItem("jungleBestScore"));

// ===== Functions =====

// Show a text in the message line
function showMessage(text) {
    document.getElementById("message").innerHTML = text;
}

// Play the sound of one animal (stops the previous one first)
function playSound(animal) {
    if (currentSound !== null) {
        currentSound.pause();
        currentSound.currentTime = 0;
    }
    currentSound = new Audio(animal.soundFile);
    // catch: ignore the error if the next sound stops this one before it starts
    currentSound.play().catch(function () {});
}

// Add a short "jump" effect to the chosen card
function animateCard(animal) {
    const card = document.getElementById(animal.id);
    card.classList.add("pressed");
    setTimeout(function () {
        card.classList.remove("pressed");
    }, 600);
}

// Runs when an animal is chosen by mouse or keyboard
function chooseAnimal(animal) {
    animateCard(animal);
    if (quizAnimal === null) {
        playSound(animal);
        showMessage(animal.name + ": " + animal.fact);
    } else {
        checkAnswer(animal);
    }
}

// Pick a random animal and play its sound
function nextQuestion() {
    const index = Math.floor(Math.random() * animals.length);
    quizAnimal = animals[index];
    playSound(quizAnimal);
}

// Check the user's guess and update the score
function checkAnswer(animal) {
    attempts++;
    if (animal.id === quizAnimal.id) {
        score++;
        showMessage("Correct! Listen to the next one...");
        quizAnimal = null;
        // wait before the next question
        setTimeout(function () {
            nextQuestion();
        }, 2000);
    } else {
        showMessage("Not quite, try again.");
        playSound(quizAnimal);
    }
    updateScore();
}

function updateScore() {
    document.getElementById("score").innerHTML = "Score: " + score + " / " + attempts;
    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem("jungleBestScore", bestScore);
    }
    showBestScore();
}

function showBestScore() {
    document.getElementById("bestScore").innerHTML = "Best score: " + bestScore;
}

// Start or stop the quiz game
function toggleQuiz() {
    const button = document.getElementById("quizButton");
    if (button.innerHTML === "Start sound quiz") {
        score = 0;
        attempts = 0;
        updateScore();
        button.innerHTML = "Stop quiz";
        showMessage("Which animal do you hear?");
        nextQuestion();
    } else {
        button.innerHTML = "Start sound quiz";
        quizAnimal = null;
        document.getElementById("score").innerHTML = "";
        showMessage("Welcome back to the jungle!");
    }
}

// Browsers may block music until the user interacts with the page
function startMusic() {
    if (!musicStopped && backgroundMusic.paused) {
        // catch: if the browser blocks it, we try again on the first click
        backgroundMusic.play().catch(function () {});
    }
}

function toggleMusic() {
    const button = document.getElementById("musicButton");
    if (backgroundMusic.paused) {
        musicStopped = false;
        backgroundMusic.play();
        button.innerHTML = "Pause music";
    } else {
        musicStopped = true;
        backgroundMusic.pause();
        button.innerHTML = "Play music";
    }
}

// ===== Event listeners =====

// All the animal buttons
const buttons = document.querySelectorAll(".animal");

// Find an animal in the array by its id
function findAnimal(id) {
    for (const animal of animals) {
        if (animal.id === id) {
            return animal;
        }
    }
}

// Click on every animal button
for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
        // the quiz is between two questions - ignore clicks
        if (quizAnimal === null && document.getElementById("quizButton").innerHTML === "Stop quiz") {
            return;
        }
        chooseAnimal(findAnimal(this.id));
    });
}

// Keyboard keys 1-8: the switch finds which animal belongs to the key
document.addEventListener("keypress", function (event) {
    var id;
    switch (event.key) {
        case "1":
            id = "lion";
            break;
        case "2":
            id = "elephant";
            break;
        case "3":
            id = "monkey";
            break;
        case "4":
            id = "tiger";
            break;
        case "5":
            id = "parrot";
            break;
        case "6":
            id = "frog";
            break;
        case "7":
            id = "snake";
            break;
        case "8":
            id = "wolf";
            break;
        default:
            return; // other keys do nothing
    }
    document.getElementById(id).click();
});

document.getElementById("musicButton").addEventListener("click", toggleMusic);
document.getElementById("quizButton").addEventListener("click", toggleQuiz);

// Background music: try on page load, otherwise on the first click or key press
showBestScore();
window.addEventListener("load", startMusic);
document.addEventListener("click", function (event) {
    if (event.target.id !== "musicButton") {
        startMusic();
    }
}, { once: true });
document.addEventListener("keydown", startMusic, { once: true });
