/* ================================================================
   QUIZ APP — script.js
   All JavaScript logic for the Quiz App.
 
   TABLE OF CONTENTS:
   1.  Question Data (array of objects)
   2.  State Variables (tracks quiz progress)
   3.  DOM References (cached HTML elements)
   4.  loadQuestion()   — renders the current question + options
   5.  selectOption()   — handles user's answer selection
   6.  showScore()      — displays the final results screen
   7.  Event Listeners  — wires up Next + Restart buttons
   8.  App Entry Point  — starts the quiz
 
   NO eval() is used anywhere in this file.
   ================================================================ */
 
 
/* ----------------------------------------------------------------
   1. QUESTION DATA
   An array of objects — each object represents one question.
 
   Structure of each object:
   {
     category : string  — topic label shown as a badge
     question : string  — the question text displayed to user
     options  : array   — exactly 4 answer strings
     answer   : number  — INDEX (0-3) of the correct option
   }
 
   Using the index (not the answer text) to identify correct answers
   avoids string comparison bugs and eliminates any need for eval().
   ---------------------------------------------------------------- */
const questions = [
  {
    category: "Science",
    question: "What is the chemical symbol for gold?",
    options: ["Go", "Gd", "Au", "Ag"],
    answer: 2   // "Au" is at index 2
  },
  {
    category: "Geography",
    question: "Which country has the largest land area in the world?",
    options: ["USA", "China", "Canada", "Russia"],
    answer: 3   // "Russia" is at index 3
  },
  {
    category: "History",
    question: "In which year did the First World War begin?",
    options: ["1912", "1914", "1916", "1918"],
    answer: 1   // "1914" is at index 1
  },
  {
    category: "Science",
    question: "How many bones are in the adult human body?",
    options: ["186", "196", "206", "216"],
    answer: 2   // "206" is at index 2
  },
  {
    category: "Technology",
    question: "What does 'HTML' stand for?",
    options: [
      "HyperText Markup Language",
      "High Transfer Markup Language",
      "HyperText Modern Links",
      "Hyper Terminal Markup Layer"
    ],
    answer: 0   // correct answer is at index 0
  },
  {
    category: "Space",
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Jupiter", "Mars", "Saturn"],
    answer: 2   // "Mars" is at index 2
  },
  {
    category: "Literature",
    question: "Who wrote 'Romeo and Juliet'?",
    options: ["Charles Dickens", "Jane Austen", "William Shakespeare", "Leo Tolstoy"],
    answer: 2   // "William Shakespeare" is at index 2
  },
  {
    category: "Math",
    question: "What is the square root of 144?",
    options: ["11", "12", "13", "14"],
    answer: 1   // "12" is at index 1
  },
  {
    category: "Geography",
    question: "What is the largest ocean on Earth?",
    options: ["Atlantic", "Indian", "Arctic", "Pacific"],
    answer: 3   // "Pacific" is at index 3
  },
  {
    category: "Science",
    question: "What gas do plants absorb from the atmosphere during photosynthesis?",
    options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"],
    answer: 2   // "Carbon dioxide" is at index 2
  }
];
 
/* Helper: letter labels mapped to option index (0 → "A", 1 → "B", etc.) */
const LETTERS = ["A", "B", "C", "D"];
 
 
/* ----------------------------------------------------------------
   2. STATE VARIABLES
   These variables track everything that changes during the quiz.
   Resetting them in restartQuiz() brings the app back to start.
 
   - currentIndex  : which question we're on (0 to questions.length-1)
   - score         : how many correct answers so far
   - answered      : whether the user has answered the current question
                     (used as a guard to block double-clicks)
   ---------------------------------------------------------------- */
let currentIndex = 0;
let score        = 0;
let answered     = false;
 
 
/* ----------------------------------------------------------------
   3. DOM REFERENCES
   Cache references to HTML elements here so we don't query the
   DOM repeatedly. document.getElementById() is called once per
   element — the result is stored in a variable for reuse.
   ---------------------------------------------------------------- */
const questionCounter  = document.getElementById("questionCounter");
const categoryBadge    = document.getElementById("categoryBadge");
const progressFill     = document.getElementById("progressFill");
const questionText     = document.getElementById("questionText");
const optionsContainer = document.getElementById("optionsContainer");
const feedbackText     = document.getElementById("feedbackText");
const nextBtn          = document.getElementById("nextBtn");
 
const quizView         = document.getElementById("quiz-view");
const scoreView        = document.getElementById("score-view");
 
const scoreNumber      = document.getElementById("scoreNumber");
const scoreTitle       = document.getElementById("scoreTitle");
const scoreSubtitle    = document.getElementById("scoreSubtitle");
const correctCount     = document.getElementById("correctCount");
const incorrectCount   = document.getElementById("incorrectCount");
const restartBtn       = document.getElementById("restartBtn");
 
 
/* ----------------------------------------------------------------
   4. loadQuestion()
   Called each time we need to display a new question.
   It reads the current question from the array using currentIndex,
   updates all the relevant DOM elements, and builds the option buttons.
   ---------------------------------------------------------------- */
function loadQuestion() {
 
  /* --- Grab the current question object from the array --- */
  const q = questions[currentIndex];
 
  /* --- Reset state for the new question --- */
  answered = false;     // allow the user to click an answer
  feedbackText.textContent = "";          // clear previous feedback
  feedbackText.className   = "feedback-text"; // remove correct/incorrect class
  nextBtn.disabled = true; // force the user to pick an answer before proceeding
 
  /* --- Update the header: question counter and category badge --- */
  questionCounter.textContent = `Question ${currentIndex + 1} of ${questions.length}`;
  categoryBadge.textContent   = q.category;
 
  /* --- Update the progress bar ---
     Formula: (current position / total) × 100 gives a percentage (10%, 20%, etc.)
     We add 1 to currentIndex so the bar shows progress AFTER starting a question,
     not after finishing it. */
  const progressPercent = ((currentIndex + 1) / questions.length) * 100;
  progressFill.style.width = `${progressPercent}%`;
 
  /* --- Inject the question text --- */
  questionText.textContent = q.question;
 
  /* --- Build the option buttons ---
     First clear the container so old buttons don't stack up.
     Then loop through q.options and create a <button> for each one. */
  optionsContainer.innerHTML = ""; // wipe previous buttons
 
  q.options.forEach(function(optionText, index) {
 
    /* Create a new <button> element */
    const btn = document.createElement("button");
    btn.className = "option-btn";
 
    /* Build inner HTML: letter circle + option text
       We use a <span> for the letter (A/B/C/D) styled as a circle */
    btn.innerHTML = `
      <span class="option-letter">${LETTERS[index]}</span>
      ${optionText}
    `;
 
    /* Attach a click event — passes the button element and its index
       Arrow function used so we can capture 'btn' and 'index' cleanly */
    btn.addEventListener("click", function() {
      selectOption(btn, index);
    });
 
    /* Add the button to the DOM */
    optionsContainer.appendChild(btn);
  });
}
 
 
/* ----------------------------------------------------------------
   5. selectOption(clickedBtn, selectedIndex)
   Called when the user clicks one of the 4 option buttons.
 
   Parameters:
     clickedBtn    — the <button> element the user clicked
     selectedIndex — the index (0-3) of that button in the options array
 
   Logic:
     1. Guard against double-clicks (if already answered, do nothing)
     2. Mark as answered
     3. Disable all buttons so no more clicks are accepted
     4. Compare selectedIndex with q.answer
     5. Apply correct/incorrect CSS classes
     6. Show feedback text
     7. Enable the Next button
   ---------------------------------------------------------------- */
function selectOption(clickedBtn, selectedIndex) {
 
  /* --- Guard clause: exit immediately if already answered ---
     This prevents the user from changing their answer after clicking */
  if (answered) return;
 
  /* Mark the question as answered */
  answered = true;
 
  /* --- Get the current question object --- */
  const q = questions[currentIndex];
 
  /* --- Get ALL option buttons so we can disable them and style them --- */
  const allButtons = optionsContainer.querySelectorAll(".option-btn");
 
  /* Disable every button to lock in the answer */
  allButtons.forEach(function(btn) {
    btn.disabled = true;
  });
 
  /* --- Check if the selected answer is correct --- */
  if (selectedIndex === q.answer) {
 
    /* CORRECT: apply green styling to the clicked button */
    clickedBtn.classList.add("correct");
 
    /* Show "Correct!" in green */
    feedbackText.textContent = "Correct!";
    feedbackText.classList.add("correct");
 
    /* Increment the score counter */
    score++;
 
  } else {
 
    /* INCORRECT: apply red styling to the wrong button the user clicked */
    clickedBtn.classList.add("incorrect");
 
    /* Also highlight the ACTUAL correct answer in green
       allButtons is a NodeList — we index it like an array */
    allButtons[q.answer].classList.add("correct");
 
    /* Show "Wrong!" in red */
    feedbackText.textContent = "Wrong! The correct answer is highlighted.";
    feedbackText.classList.add("incorrect");
 
  }
 
  /* --- Enable the Next button so user can proceed --- */
  nextBtn.disabled = false;
}
 
 
/* ----------------------------------------------------------------
   6. showScore()
   Called after the user answers the last question.
   Hides the quiz view and shows the score view with results.
 
   Logic:
     1. Swap views (hide quiz, show score)
     2. Calculate percentage
     3. Populate the score number, breakdown counts
     4. Choose a dynamic title + subtitle based on performance
   ---------------------------------------------------------------- */
function showScore() {
 
  /* --- Swap views: hide quiz, reveal score screen --- */
  quizView.style.display  = "none";
  scoreView.style.display = "flex"; // "flex" because #score-view uses flexbox
 
  /* --- Calculate percentage (rounded to nearest integer) --- */
  const total   = questions.length;
  const percent = Math.round((score / total) * 100);
 
  /* --- Populate the score circle ("7/10") --- */
  scoreNumber.textContent = `${score}/${total}`;
 
  /* --- Populate the breakdown boxes --- */
  correctCount.textContent   = score;
  incorrectCount.textContent = total - score;
 
  /* --- Set dynamic title + subtitle based on performance ---
     Uses if/else if chain so only one block runs */
  if (percent === 100) {
    scoreTitle.textContent    = "Perfect score!";
    scoreSubtitle.textContent = "Flawless! You answered every single question correctly.";
 
  } else if (percent >= 80) {
    scoreTitle.textContent    = "Excellent work!";
    scoreSubtitle.textContent = `You scored ${percent}% — that's impressive!`;
 
  } else if (percent >= 60) {
    scoreTitle.textContent    = "Good job!";
    scoreSubtitle.textContent = `You scored ${percent}% — a solid result.`;
 
  } else if (percent >= 40) {
    scoreTitle.textContent    = "Not bad!";
    scoreSubtitle.textContent = `You scored ${percent}% — keep studying and try again.`;
 
  } else {
    scoreTitle.textContent    = "Keep practicing!";
    scoreSubtitle.textContent = `You scored ${percent}% — review the topics and give it another go.`;
  }
}
 
 
/* ----------------------------------------------------------------
   7. EVENT LISTENERS
   Wire up buttons to their handler functions.
   Using addEventListener is safer than onclick="" in HTML
   because it separates behavior from markup (HTML stays clean).
   ---------------------------------------------------------------- */
 
/* --- NEXT BUTTON ---
   Advances to the next question OR ends the quiz if done */
nextBtn.addEventListener("click", function() {
 
  /* Move to the next question */
  currentIndex++;
 
  /* Check if there are more questions remaining */
  if (currentIndex < questions.length) {
    /* Still questions left — load the next one */
    loadQuestion();
  } else {
    /* No more questions — show the final score */
    showScore();
  }
});
 
 
/* --- RESTART BUTTON ---
   Resets all state variables and restarts from Question 1.
   No page reload needed — we just reset variables and re-render. */
restartBtn.addEventListener("click", function() {
 
  /* Reset state variables to initial values */
  currentIndex = 0;
  score        = 0;
  answered     = false;
 
  /* Hide the score screen, bring back the quiz screen */
  scoreView.style.display = "none";
  quizView.style.display  = "block";
 
  /* Re-render the first question */
  loadQuestion();
});
 
 
/* ----------------------------------------------------------------
   8. APP ENTRY POINT
   This is the one line that starts everything.
   Called once when the page loads (script is at bottom of <body>
   so all HTML elements exist in the DOM at this point).
   ---------------------------------------------------------------- */
loadQuestion();
 