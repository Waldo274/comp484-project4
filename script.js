// Google Maps and game variables
let map;
let questions = [];
let currentQuestion = 0;
let score = 0;
let seconds = 0;
let timer;
let nextQuestionTimeout;
let acceptingAnswers = false;
let rectangles = [];

// Campus locations and their geographic boundaries
const locations = [
    {
        name: "Bayramian Hall",
        bounds: {
            north: 34.240734,
            south: 34.240326,
            east: -118.530196,
            west: -118.531451
        }
    },
    {
        name: "University Library",
        bounds: {
            north: 34.240423,
            south: 34.239776,
            east: -118.528640,
            west: -118.530024
        }
    },
    {
        name: "Jacaranda Hall",
        bounds: {
            north: 34.242091,
            south: 34.241088,
            east: -118.527857,
            west: -118.529434
        }
    },
    {
        name: "Student Recreation Center",
        bounds: {
            north: 34.240521,
            south: 34.239510,
            east: -118.524660,
            west: -118.525175
        }
    },
    {
        name: "The Soraya",
        bounds: {
            north: 34.236361,
            south: 34.235873,
            east: -118.527578,
            west: -118.528737
        }
    }
];

// Initialize Google Maps
function initMap() {
    map = new google.maps.Map(document.getElementById("map"), {
        center: {
            lat: 34.23880,
            lng: -118.52790
        },
        zoom: 17,
        mapTypeId: "satellite",

        // Disable panning and zooming
        gestureHandling: "none",
        draggable: false,
        disableDoubleClickZoom: true,
        scrollwheel: false,
        keyboardShortcuts: false,
        disableDefaultUI: true,
        clickableIcons: false,
        minZoom: 17,
        maxZoom: 17,

        // Hide labels so answers are not visible
        styles: [
            {
                featureType: "all",
                elementType: "labels",
                stylers: [{ visibility: "off" }]
            }
        ]
    });

    // Listen for double-click answers
    map.addListener("dblclick", function (event) {
        checkAnswer(event.latLng);
    });

    document.getElementById("restart-button")
        .addEventListener("click", startGame);

    startGame();
}

// Randomize question order using Fisher-Yates
function shuffleQuestions(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [array[i], array[j]] = [array[j], array[i]];
    }

    return array;
}

// Start or restart the game
function startGame() {
    clearInterval(timer);
    clearTimeout(nextQuestionTimeout);

    currentQuestion = 0;
    score = 0;
    seconds = 0;

    questions = shuffleQuestions([...locations]);

    // Remove rectangles from the previous game
    rectangles.forEach(function (rectangle) {
        rectangle.setMap(null);
    });

    rectangles = [];

    document.getElementById("history").innerHTML = "";
    document.getElementById("feedback").textContent = "";
    document.getElementById("feedback").className = "";
    document.getElementById("results").hidden = true;
    document.getElementById("score").textContent = "0 / 5";
    document.getElementById("timer").textContent = "00:00";

    document.getElementById("high-score").textContent =
        localStorage.getItem("csunHighScore") || 0;

    showQuestion();

    // Update timer every second
    timer = setInterval(function () {
        seconds++;
        document.getElementById("timer").textContent =
            formatTime(seconds);
    }, 1000);
}

// Display the current question
function showQuestion() {
    acceptingAnswers = true;

    document.getElementById("question-number").textContent =
        `${currentQuestion + 1} / ${questions.length}`;

    document.getElementById("location-name").textContent =
        questions[currentQuestion].name;

    document.getElementById("feedback").textContent = "";
    document.getElementById("feedback").className = "";
}

// Check whether the selected point is inside the building
function checkAnswer(clickedLocation) {
    if (!acceptingAnswers) {
        return;
    }

    acceptingAnswers = false;

    const location = questions[currentQuestion];

    const bounds = new google.maps.LatLngBounds(
        {
            lat: location.bounds.south,
            lng: location.bounds.west
        },
        {
            lat: location.bounds.north,
            lng: location.bounds.east
        }
    );

    const correct = bounds.contains(clickedLocation);
    const feedback = document.getElementById("feedback");

    if (correct) {
        score++;
        feedback.textContent = "Correct!";
        feedback.className = "correct";
    } else {
        feedback.textContent = "Incorrect! See the highlighted area.";
        feedback.className = "incorrect";
    }

    // Highlight the correct building
    drawRectangle(location.bounds, correct);

    document.getElementById("score").textContent =
        `${score} / ${questions.length}`;

    // Add answer to the game history
    const historyItem = document.createElement("p");

    historyItem.textContent =
        `${correct ? "✓" : "✗"} ${location.name}`;

    historyItem.className =
        correct ? "correct" : "incorrect";

    document.getElementById("history").appendChild(historyItem);

    // Pause before displaying the next question
    nextQuestionTimeout = setTimeout(function () {
        currentQuestion++;

        if (currentQuestion < questions.length) {
            showQuestion();
        } else {
            endGame();
        }
    }, 2000);
}

// Draw a green or red rectangle over the correct location
function drawRectangle(bounds, correct) {
    const color = correct ? "#008000" : "#FF0000";

    const rectangle = new google.maps.Rectangle({
        map: map,
        bounds: bounds,
        strokeColor: color,
        strokeOpacity: 0.9,
        strokeWeight: 3,
        fillColor: color,
        fillOpacity: 0.35,
        clickable: false
    });

    rectangles.push(rectangle);
}

// Display the final score
function endGame() {
    clearInterval(timer);
    acceptingAnswers = false;

    document.getElementById("location-name").textContent =
        "Game Complete!";

    document.getElementById("feedback").textContent = "";

    let highScore = Number(
        localStorage.getItem("csunHighScore") || 0
    );

    if (score > highScore) {
        highScore = score;
        localStorage.setItem("csunHighScore", highScore);
    }

    document.getElementById("high-score").textContent =
        highScore;

    const results = document.getElementById("results");

    results.hidden = false;

    results.innerHTML = `
        <h2>Final Results</h2>
        <h1>${score} / ${questions.length}</h1>
        <p>Accuracy: ${Math.round(score / questions.length * 100)}%</p>
        <p>Time: ${formatTime(seconds)}</p>
        <p>High Score: ${highScore} / 5</p>
    `;
}

// Convert seconds into MM:SS format
function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;

    return String(minutes).padStart(2, "0") + ":" +
        String(remainingSeconds).padStart(2, "0");
}