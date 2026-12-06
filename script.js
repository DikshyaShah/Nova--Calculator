// NOVA CALCULATOR--- Built with Vanilla JavaScript

// DOM ELEMENTS
console.log("Nova Calculator JavaScript is connected!");

const currentOperand = document.getElementById("currentOperand");
const previousOperand = document.getElementById("previousOperand");
const buttonGrid = document.querySelector(".button-grid");
const themeToggle = document.getElementById("themeToggle");
const historyList = document.getElementById("historyList");
const clearHistoryButton = document.getElementById("clearHistory");

// CALCULATOR STATE
let currentInput = "0";
let previousInput = "";
let operator = null;
let shouldResetScreen = false;
let calculationHistory = [];

// SAFE LOCAL STORAGE 

function saveToStorage(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        console.warn("Could not save data:", error);
    }
}

function readFromStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        console.warn("Could not read saved data:", error);
        return null;
    }
}

function removeFromStorage(key) {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.warn("Could not remove saved data:", error);
    }
}

// DISPLAY
function updateDisplay() {
    currentOperand.textContent = currentInput;
}

function updatePreviousDisplay(value) {
    previousOperand.textContent = value;
}


// NUMBER INPUT
function appendNumber(number) {

    if (currentInput === "Error") {
        clearCalculator();
    }

    if (shouldResetScreen) {
        currentInput = number;
        shouldResetScreen = false;
    } else if (currentInput === "0") {
        currentInput = number;
    } else if (currentInput.length < 15) {
        currentInput += number;
    }

    updateDisplay();
}


function appendDecimal() {

    if (currentInput === "Error") {
        clearCalculator();
    }

    if (shouldResetScreen) {
        currentInput = "0";
        shouldResetScreen = false;
    }

    if (!currentInput.includes(".")) {
        currentInput += ".";
    }

    updateDisplay();
}


// OPERATORS
function getOperatorSymbol(op) {

    const symbols = {
        "+": "+",
        "-": "−",
        "*": "×",
        "/": "÷"
    };

    return symbols[op] || op;
}


function chooseOperator(nextOperator) {

    if (currentInput === "Error") return;

    // Calculate the previous operation first
    // when the user enters another operator.

    if (operator !== null && !shouldResetScreen) {
        calculate();
    }

    previousInput = currentInput;
    operator = nextOperator;
    shouldResetScreen = true;

    updatePreviousDisplay(
        `${previousInput} ${getOperatorSymbol(operator)}`
    );
}


// CALCULATIONS
function calculate() {

    if (operator === null || shouldResetScreen) {
        return;
    }

    const firstNumber = Number(previousInput);
    const secondNumber = Number(currentInput);

    let result;

    switch (operator) {

        case "+":
            result = firstNumber + secondNumber;
            break;

        case "-":
            result = firstNumber - secondNumber;
            break;

        case "*":
            result = firstNumber * secondNumber;
            break;

        case "/":

            if (secondNumber === 0) {
                currentInput = "Error";

                updatePreviousDisplay("Cannot divide by zero");

                operator = null;
                shouldResetScreen = true;

                updateDisplay();
                return;
            }

            result = firstNumber / secondNumber;
            break;

        default:
            return;
    }


    // Prevent invalid or infinite results.

    if (!Number.isFinite(result)) {

        currentInput = "Error";

        updatePreviousDisplay("Invalid calculation");

        operator = null;
        shouldResetScreen = true;

        updateDisplay();
        return;
    }


    // Format the result to avoid long decimal values.

    const formattedResult = Number(result.toPrecision(12));

    const expression =
        `${previousInput} ${getOperatorSymbol(operator)} ${secondNumber}`;

    currentInput = String(formattedResult);

    // Save the completed calculation.
    addToHistory(`${expression} = ${currentInput}`);

    // Reset operation state.
    previousInput = "";
    operator = null;
    shouldResetScreen = true;

    updatePreviousDisplay(expression + " =");
    updateDisplay();
}

// CALCULATION HISTORY
function addToHistory(calculation) {

    calculationHistory.unshift(calculation);

    // Keep only the latest five calculations.

    if (calculationHistory.length > 5) {
        calculationHistory.pop();
    }

    saveToStorage(
        "nova-history",
        JSON.stringify(calculationHistory)
    );

    renderHistory();
}


function renderHistory() {

    if (!historyList) return;

    historyList.innerHTML = "";

    if (calculationHistory.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-history";
        emptyMessage.textContent = "No calculations yet.";

        historyList.appendChild(emptyMessage);

        return;
    }

    calculationHistory.forEach((item) => {

        const historyItem = document.createElement("div");

        historyItem.className = "history-item";
        historyItem.textContent = item;

        historyList.appendChild(historyItem);
    });
}


function clearHistory() {

    calculationHistory = [];

    removeFromStorage("nova-history");

    renderHistory();
}

// CLEAR AND DELETE

function clearCalculator() {

    currentInput = "0";
    previousInput = "";
    operator = null;
    shouldResetScreen = false;

    updatePreviousDisplay("Ready to calculate");
    updateDisplay();
}


function deleteNumber() {

    if (currentInput === "Error") {
        clearCalculator();
        return;
    }

    if (shouldResetScreen) {
        currentInput = "0";
        shouldResetScreen = false;
    } else {

        currentInput = currentInput.slice(0, -1);

        if (currentInput === "" || currentInput === "-") {
            currentInput = "0";
        }
    }

    updateDisplay();
}

// EXTRA OPERATIONS

function toggleSign() {

    if (currentInput === "0" || currentInput === "Error") {
        return;
    }

    if (shouldResetScreen) {
        shouldResetScreen = false;
    }

    currentInput = currentInput.startsWith("-")
        ? currentInput.slice(1)
        : "-" + currentInput;

    updateDisplay();
}


function calculatePercentage() {

    if (currentInput === "Error") return;

    const result = Number(currentInput) / 100;

    if (!Number.isFinite(result)) return;

    currentInput = String(Number(result.toPrecision(12)));

    shouldResetScreen = true;

    updateDisplay();
}

// BUTTON EVENT HANDLING
buttonGrid.addEventListener("click", (event) => {

    const button = event.target.closest("button");

    if (!button || !buttonGrid.contains(button)) {
        return;
    }

    // Number buttons

    if (button.dataset.number !== undefined) {
        appendNumber(button.dataset.number);
        return;
    }

    // Operator buttons

    if (button.dataset.operator !== undefined) {
        chooseOperator(button.dataset.operator);
        return;
    }

    // Action buttons

    switch (button.dataset.action) {

        case "clear":
            clearCalculator();
            break;

        case "delete":
            deleteNumber();
            break;

        case "decimal":
            appendDecimal();
            break;

        case "calculate":
            calculate();
            break;

        case "sign":
            toggleSign();
            break;

        case "percent":
            calculatePercentage();
            break;
    }
});


// DARK / LIGHT THEME
function applyTheme(theme) {

    document.documentElement.setAttribute("data-theme", theme);

    themeToggle.textContent = theme === "dark" ? "☀" : "☾";

    themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );

    saveToStorage("nova-theme", theme);
}


// Load saved theme.
const savedTheme = readFromStorage("nova-theme");

const initialTheme =
    savedTheme === "light" ? "light" : "dark";

applyTheme(initialTheme);


// Theme toggle button.
themeToggle.addEventListener("click", () => {

    const currentTheme =
        document.documentElement.getAttribute("data-theme");

    const newTheme =
        currentTheme === "dark" ? "light" : "dark";

    applyTheme(newTheme);
});


// KEYBOARD SUPPORT
document.addEventListener("keydown", (event) => {

    // Do not interfere with typing in form fields.

    if (event.target.matches("input, textarea, select")) {
        return;
    }

    // Numbers

    if (event.key >= "0" && event.key <= "9") {
        appendNumber(event.key);
        return;
    }

    // Decimal

    if (event.key === ".") {
        appendDecimal();
        return;
    }

    // Operators

    if (["+", "-", "*", "/"].includes(event.key)) {
        chooseOperator(event.key);
        return;
    }

    // Calculate

    if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        calculate();
        return;
    }

    // Delete

    if (event.key === "Backspace") {
        deleteNumber();
        return;
    }

    // Clear

    if (event.key === "Escape") {
        clearCalculator();
        return;
    }

    // Percentage

    if (event.key === "%") {
        calculatePercentage();
    }
});


// INITIALIZATION
// Load saved calculation history.

const savedHistory = readFromStorage("nova-history");

if (savedHistory) {

    try {

        const parsedHistory = JSON.parse(savedHistory);

        if (Array.isArray(parsedHistory)) {

            calculationHistory = parsedHistory
                .filter(item => typeof item === "string")
                .slice(0, 5);
        }

    } catch (error) {

        calculationHistory = [];

        removeFromStorage("nova-history");
    }
}


// Display initial values.
updateDisplay();
renderHistory();


// Clear history button.
clearHistoryButton.addEventListener("click", clearHistory);
