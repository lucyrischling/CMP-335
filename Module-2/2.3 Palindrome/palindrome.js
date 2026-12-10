/// JS OBJECT: the three palindrome algorithms
/// each one has a name and a check function that returns true or false
const algorithms = {
    1: {
        name: "Reverse and compare",
        /// flip the word around and see if it matches
        check: function (word) {
            let reversed = word.split("").reverse().join("");
            return reversed === word;
        }
    },
    2: {
        name: "Two pointers",
        /// start at both ends and walk toward the middle
        check: function (word) {
            let left = 0;
            let right = word.length - 1;

            while (left < right) {
                if (word[left] !== word[right]) {
                    return false;
                }
                left++;
                right--;
            }
            return true;
        }
    },
    3: {
        name: "Recursion",
        /// compare the first and last letter, then check what's left in the middle
        check: function (word) {
            if (word.length <= 1) {
                return true;
            }
            if (word[0] !== word[word.length - 1]) {
                return false;
            }
            return this.check(word.slice(1, -1));
        }
    }
};

/// JS FORM: grab the form and its inputs
const form = document.getElementById("palindromeForm");
const wordInput = form.elements.word;
const algorithmInput = form.elements.algorithm;
const caseInput = form.elements.caseSensitive;

form.addEventListener("submit", checkWord);

/// "Clear the list" buttons — each one knows its list number from data-list
let clearButtons = document.querySelectorAll(".clear-button");
for (let i = 0; i < clearButtons.length; i++) {
    clearButtons[i].addEventListener("click", function () {
        document.getElementById("list" + this.dataset.list).textContent = "";
    });
}

/// JS FUNCTION: validate the form, run the chosen algorithm, add the result to its list
function checkWord(event) {
    /// stop the page from reloading
    event.preventDefault();
    hideSuccess();

    let word = wordInput.value.trim();
    let algorithmText = algorithmInput.value.trim();
    let isValid = true;

    /// validation 1: a word must be entered
    if (word === "") {
        showError(wordInput, "wordFeedback", "Please enter a word to check.");
        isValid = false;
    } else {
        clearError(wordInput);
    }

    /// validation 2: the algorithm must be exactly 1, 2 or 3
    if (algorithmText === "") {
        showError(algorithmInput, "algorithmFeedback", "Please enter 1, 2 or 3.");
        isValid = false;
    } else if (algorithmText !== "1" && algorithmText !== "2" && algorithmText !== "3") {
        showError(algorithmInput, "algorithmFeedback", '"' + algorithmText + '" is not valid. Enter 1, 2 or 3.');
        isValid = false;
    } else {
        clearError(algorithmInput);
    }

    if (!isValid) {
        return;
    }

    /// case insensitive: compare everything in lowercase
    let wordToCheck = word;
    if (!caseInput.checked) {
        wordToCheck = word.toLowerCase();
    }

    let algorithm = algorithms[algorithmText];
    let isPalindrome = algorithm.check(wordToCheck);

    addToList(algorithmText, word, isPalindrome);
    showSuccess(word + " checked with Algorithm " + algorithmText + " (" + algorithm.name + ").");

    /// clear the word box for the next one, keep the algorithm number
    wordInput.value = "";
    wordInput.focus();
}

/// add "word: true/false" to the right list
function addToList(listNumber, word, isPalindrome) {
    let item = document.createElement("li");
    /// textContent so typed HTML shows as text instead of running
    item.textContent = word + ": " + isPalindrome;
    item.className = isPalindrome ? "is-true" : "is-false";
    document.getElementById("list" + listNumber).appendChild(item);
}

/// Bootstrap's is-invalid class turns the box red and shows the feedback text under it
function showError(input, feedbackId, message) {
    input.classList.add("is-invalid");
    document.getElementById(feedbackId).textContent = message;
}

function clearError(input) {
    input.classList.remove("is-invalid");
}

function showSuccess(message) {
    let box = document.getElementById("successMessage");
    box.textContent = message;
    box.classList.remove("d-none");
}

function hideSuccess() {
    document.getElementById("successMessage").classList.add("d-none");
}
