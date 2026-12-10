let lowValue;
let highValue;
let numbers = [];

/// range button click event listener
document.getElementById("setRangeButton").addEventListener("click", function () {
    /// etablish high and low values from input fields
    /// make sure both boxes were filled in (an empty box would turn into 0)
    if (document.getElementById("low").value === "" || document.getElementById("high").value === "") {
        document.getElementById("rangeMessage").textContent =
            "enter both a low and a high value.";
        return;
    }
    lowValue = Number(document.getElementById("low").value);
    highValue = Number(document.getElementById("high").value);
/// make sure the low value is less than the high value
    if (lowValue >= highValue) {
        document.getElementById("rangeMessage").textContent =
            "make sure the low number is the lowest";
    } else {
        document.getElementById("rangeMessage").textContent =
            "Range set from " + lowValue + " to " + highValue + ".";

        numbers = [];
        /// clear the numbers, mean, and median displays
        document.getElementById("numbers").textContent = "";
        document.getElementById("mean").textContent = "";
        document.getElementById("median").textContent = "";
        document.getElementById("mode").textContent = "";
    }
});
document.getElementById("addNumberButton").addEventListener("click", function () {
    let rawInput = document.getElementById("numberInput").value;
    let input = Number(rawInput);
    /// check if the input is a number (an empty box would turn into 0, so check that too)
    if (rawInput === "" || isNaN(input)) {
        document.getElementById("inputMessage").textContent =
            "enter a valid number.";
    } else {
/// check if the input is within the range
    if (lowValue == null || highValue == null) {
    document.getElementById("inputMessage").textContent =
        "set a range first.";
    } else if (input < lowValue || input > highValue) {
        document.getElementById("inputMessage").textContent =
            "enter a number between " + lowValue + " and " + highValue + ".";
    } else {
        numbers.push(input);
/// message that the number was added successfully
        document.getElementById("inputMessage").textContent =
            input + " was added successfully.";

        document.getElementById("numberInput").value = "";

        calculateResults();
    }
    }
});

function calculateResults() {

    document.getElementById("numbers").textContent = numbers.join(", ");
    /// mean
    let total = 0;

    for (let i = 0; i < numbers.length; i++) {
        total += numbers[i];
    }

    let mean = total / numbers.length;

    document.getElementById("mean").textContent = mean;

    // median fix!!!!
    let sortedNumbers = numbers.slice().sort(function (a, b) {
        return a - b;
    });

    let middle = Math.floor(sortedNumbers.length / 2);
    let median;

    if (sortedNumbers.length % 2 === 0) {
        median = (sortedNumbers[middle - 1] + sortedNumbers[middle]) / 2;
    } else {
        median = sortedNumbers[middle];
    }

    document.getElementById("median").textContent = median;

    /// mode (optional challenge) — count how many times each number shows up
    let counts = {};
    let highestCount = 0;

    for (let i = 0; i < numbers.length; i++) {
        let n = numbers[i];
        counts[n] = (counts[n] || 0) + 1;
        if (counts[n] > highestCount) {
            highestCount = counts[n];
        }
    }

    let modes = [];
    for (let n in counts) {
        if (counts[n] === highestCount) {
            modes.push(Number(n));
        }
    }

    /// if every number shows up the same amount there is no mode
    let distinctNumbers = Object.keys(counts).length;
    if (highestCount === 1 || (distinctNumbers > 1 && modes.length === distinctNumbers)) {
        document.getElementById("mode").textContent = "no mode";
    } else {
        document.getElementById("mode").textContent = modes.join(", ");
    }
}