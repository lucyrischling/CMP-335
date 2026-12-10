/// Open Trivia Database — free, no API key, and allows browser requests (CORS)
/// category 12 = "Entertainment: Music"
const API_URL = "https://opentdb.com/api.php";
const MUSIC_CATEGORY = 12;

let score = 0;
let answered = 0;
let totalQuestions = 0;

document.getElementById("startButton").addEventListener("click", startQuiz);

async function startQuiz() {
    let amount = document.getElementById("amount").value;
    let difficulty = document.getElementById("difficulty").value;

    /// reset the page
    score = 0;
    answered = 0;
    updateScore();
    document.getElementById("questions").textContent = "";
    hide("errorBox");
    hide("finalBox");
    show("loading");

    /// build the request URL
    let url = API_URL + "?amount=" + amount + "&category=" + MUSIC_CATEGORY + "&type=multiple";
    if (difficulty !== "") {
        url += "&difficulty=" + difficulty;
    }

    try {
        let response = await fetch(url);
        if (!response.ok) {
            throw new Error("HTTP status " + response.status);
        }

        let data = await response.json();

        /// the API sends its own code: 0 = success
        /// 1 = not enough questions, 5 = too many requests (wait 5 seconds)
        if (data.response_code === 1) {
            throw new Error("Not enough questions for those settings. Try fewer or a different difficulty.");
        }
        if (data.response_code === 5) {
            throw new Error("Too many requests. Wait a few seconds and try again.");
        }
        if (data.response_code !== 0) {
            throw new Error("The API returned code " + data.response_code);
        }

        totalQuestions = data.results.length;
        for (let i = 0; i < data.results.length; i++) {
            showQuestion(data.results[i], i + 1);
        }
    } catch (error) {
        console.error(error);
        let errorBox = document.getElementById("errorBox");
        errorBox.textContent = "Could not load questions: " + error.message;
        show("errorBox");
    } finally {
        hide("loading");
    }
}

/// make a Bootstrap card for one question
function showQuestion(question, number) {
    let card = document.createElement("div");
    card.className = "card mb-3 question-card";

    let body = document.createElement("div");
    body.className = "card-body";

    let badge = document.createElement("span");
    badge.className = "badge bg-secondary category-badge mb-2";
    badge.textContent = question.difficulty;

    let title = document.createElement("h6");
    /// the API sends HTML codes like &quot; so decode them first
    title.textContent = number + ". " + decodeHtml(question.question);

    let feedback = document.createElement("p");
    feedback.className = "mt-2 mb-0 fw-bold";

    body.appendChild(badge);
    body.appendChild(title);

    /// mix the right answer in with the wrong ones
    let correct = decodeHtml(question.correct_answer);
    let answers = question.incorrect_answers.map(decodeHtml);
    answers.push(correct);
    shuffle(answers);

    let buttons = [];
    for (let i = 0; i < answers.length; i++) {
        let button = document.createElement("button");
        button.className = "btn btn-outline-primary answer-button";
        button.textContent = answers[i];

        button.addEventListener("click", function () {
            /// lock every button for this question
            for (let j = 0; j < buttons.length; j++) {
                buttons[j].disabled = true;
                if (buttons[j].textContent === correct) {
                    buttons[j].className = "btn btn-success answer-button";
                }
            }

            if (answers[i] === correct) {
                score++;
                feedback.textContent = "Correct!";
                feedback.className = "mt-2 mb-0 fw-bold text-success";
            } else {
                button.className = "btn btn-danger answer-button";
                feedback.textContent = "Nope, it was " + correct + ".";
                feedback.className = "mt-2 mb-0 fw-bold text-danger";
            }

            answered++;
            card.classList.add("done");
            updateScore();
            checkFinished();
        });

        buttons.push(button);
        body.appendChild(button);
    }

    body.appendChild(feedback);
    card.appendChild(body);
    document.getElementById("questions").appendChild(card);
}

function checkFinished() {
    if (answered === totalQuestions) {
        let percent = Math.round((score / totalQuestions) * 100);
        let finalBox = document.getElementById("finalBox");
        finalBox.textContent = "Done! You got " + score + " out of " + totalQuestions + " (" + percent + "%). Hit Start Quiz to play again.";
        show("finalBox");
    }
}

function updateScore() {
    document.getElementById("score").textContent = score;
    document.getElementById("answered").textContent = answered;
}

/// Fisher-Yates shuffle so the right answer isn't always last
function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        let temp = list[i];
        list[i] = list[j];
        list[j] = temp;
    }
}

/// turns "&quot;Thriller&quot;" into "Thriller" with quotes
function decodeHtml(text) {
    let textarea = document.createElement("textarea");
    textarea.innerHTML = text;
    return textarea.value;
}

function show(id) {
    document.getElementById(id).classList.remove("d-none");
}

function hide(id) {
    document.getElementById(id).classList.add("d-none");
}
