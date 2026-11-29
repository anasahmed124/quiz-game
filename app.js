/*const quickQuizButton = document.getElementById("Quick-button");
const startQuizButton = document.getElementById("start-button");
const questionCountInput = document.getElementById("num-questions");
const categorySelect = document.getElementById("mySelect");
const difficultySelect = document.getElementById("Difficulty");
const questionTypeSelect = document.getElementById("Type-questions");
const quizContainer = document.querySelector(".question-block");
const feedbackEl = document.getElementById("quiz-feedback");
const selectedCategory = document.getElementById("selected-category");
const finalScore = document.getElementById("final-score-value");
const correctAnswersDisplay = document.getElementById("correct-answers-count");
const wrongAnswersDisplay = document.getElementById("wrong-answers-count");
const finalFeedback = document.getElementById("final-feedback");
const personalBestNumber = document.getElementById("personal-best-number");
const homeContainer = document.querySelector(".home-container");
const questionContainer = document.querySelector(".questions-container");
const finalContainer = document.querySelector(".container-final");
const nextButton = document.getElementById("next-button");
const feedbackBox = document.querySelector(".feedback-box");
const feedbackIcon = document.getElementById("feedback-icon");
let progressBarElem = document.getElementById("progress-bar");
const hiddenContainer1 = document.querySelector(".hidden-container");
const hiddenContainer2 = document.querySelector(".hidden-container2");
const timerBarText = document.querySelector(".time-row");
const myTimer = document.querySelector(".myTimer");
const modeButton = document.getElementById("toggle-button");
const themeLogo = document.getElementById("theme-logo");
let playedSettings = {};
let wrongAnswersCount = 0;
let questionsData;
let currentIndex = 0;
let timer;
let timeLeft;
let timerDuration;
let canGoToNextQuestion = false;
let correctAnswersCount = 0;
let state = "idle";
let stateOfPlaying = "idle";
let answerButtons = [];
let selectedAnswerText = "";

const playAgainBtn = document.getElementById("play-again-button");
const homeBtn = document.getElementById("home-button");
const dialog = document.getElementById("my-dialog");
const openButton = document.getElementById("open-button");
const yesButton = document.getElementById("yes-button");
const noButton = document.getElementById("no-button");

const correctSound = new Audio("image/sounds/correct.mp3");
const wrongSound = new Audio("image/sounds/wrong-buzzer.mp3");
const clickSound = new Audio("image/sounds/button-press.mp3");
const timeUpSound = new Audio("image/sounds/alarm.mp3");
const quizCompletedSound = new Audio("image/sounds/the-end-sound.mp3");
const soundButton = document.getElementById("toggle-sound-button");
const soundLogo = document.getElementById("sound-logo");

let soundEnabled = false;

openButton.addEventListener("click", function () {
  dialog.showModal();
});

yesButton.addEventListener("click", function () {
  dialog.close("yes");
});

noButton.addEventListener("click", function () {
  dialog.close("no");
});
dialog.addEventListener("close", function () {
  if (dialog.returnValue == "yes") {
    clearInterval(timer);
    state = "idle";
    homePage();
    localStorage.removeItem("quizQuestions");
  } else {
    return;
  }
});

playAgainBtn.addEventListener("click", function () {
  startQuizButton.click();
});
homeBtn.addEventListener("click", function () {
  clearInterval(timer);
  state = "idle";
  homePage();
  localStorage.removeItem("quizQuestions");
});

finalContainer.hidden = true;
function loadingState() {
  if (state === "loading") {
    answerButtons.forEach(function (answerButton) {
      answerButton.disabled = true;
    });

    quizContainer.textContent = "Loading questions...";
    hiddenContainer1.hidden = true;
    hiddenContainer2.hidden = true;

    timerBarText.hidden = true;
    myTimer.hidden = true;
  }
}
function quizState(
  questionsData,
  score,
  categorySelect,
  difficultySelect,
  questionTypeSelect,
  timerDuration,
  currentQuestionIndex,
  timeLeft,
) {
  let stateOfPlaying;

  if (currentQuestionIndex >= questionsData.length) {
    stateOfPlaying = "completedPlaying";
  } else {
    stateOfPlaying = "stillPlaying";
  }

  let stateStored = {
    allQuestionData: questionsData,
    scorePlaying: score,
    categoryPlaying: categorySelect,
    difficultyPlaying: difficultySelect,
    typePlaying: questionTypeSelect,
    timerChoosed: timerDuration,
    currentQuestionPlaying: currentQuestionIndex,
    timeLeft: timeLeft,
    savedAt: Date.now(),
    statePlaying: stateOfPlaying,
  };

  return stateStored;
}

function localStorageSave(
  questionsData,
  score,
  categorySelect,
  difficultySelect,
  questionTypeSelect,
  timerDuration,
  currentQuestionIndex,
  timeLeft,
) {
  try {
    const stateStored = quizState(
      questionsData,
      score,
      categorySelect,
      difficultySelect,
      questionTypeSelect,
      timerDuration,
      currentQuestionIndex,
      timeLeft,
    );

    localStorage.setItem("quizQuestions", JSON.stringify(stateStored));
  } catch (error) {
    console.error("Could not save questions:", error);
  }
}
function localStorageLoad() {
  try {
    const savedQuestions = localStorage.getItem("quizQuestions");

    if (savedQuestions) {
      return JSON.parse(savedQuestions);
    }
  } catch (error) {
    console.error("Could not load questions:", error);
  }
  return null;
}

async function fetchStartData(settings) {
  try {
    const apiUrl = "https://opentdb.com/api.php";
    const queryParams = new URLSearchParams();

    queryParams.append("amount", settings.amount || 10);
    queryParams.append("encode", "url3986");

    if (settings.category !== "") {
      queryParams.append("category", settings.category);
    }
    if (settings.difficulty !== "") {
      queryParams.append("difficulty", settings.difficulty);
    }
    if (settings.type !== "") {
      queryParams.append("type", settings.type);
    }

    const apiResponse = await fetch(apiUrl + "?" + queryParams.toString());

    if (!apiResponse.ok) {
      throw new Error("Failed to fetch questions");
    }

    const responseData = await apiResponse.json();

    state = "success";
    quizContainer.hidden = false;

    questionsData = responseData.results;

    const uniqueData = Array.from(
      new Set(questionsData.map((a) => a.question)),
    ).map((question) => {
      return questionsData.find((a) => a.question === question);
    });

    questionsData = uniqueData;

    correctAnswersCount = 0;
    wrongAnswersCount = 0;
    canGoToNextQuestion = false;
    playedSettings = settings;

    render(uniqueData);
    hiddenContainer1.hidden = false;
    hiddenContainer2.hidden = false;
    return uniqueData;
  } catch (error) {
    state = "error";
    quizContainer.textContent = "Error loading questions. Please try again.";
    console.log(error.message);
  }
}

function loadSavedQuestions() {
  const savedQuestions = localStorageLoad();

  if (savedQuestions && savedQuestions.statePlaying === "stillPlaying") {
    questionsData = savedQuestions.allQuestionData;

    correctAnswersCount = savedQuestions.scorePlaying;
    currentQuestionIndex = savedQuestions.currentQuestionPlaying;

    categorySelect.value = savedQuestions.categoryPlaying;
    difficultySelect.value = savedQuestions.difficultyPlaying;
    questionTypeSelect.value = savedQuestions.typePlaying;

    timerDuration = savedQuestions.timerChoosed;

    let elapsedTime = Math.floor((Date.now() - savedQuestions.savedAt) / 1000);

    let remainingTime = Math.max(0, savedQuestions.timeLeft - elapsedTime);

    questionsPage();

    render(questionsData, currentQuestionIndex, remainingTime);
  } else {
    homePage();
  }
}
function searchQuestions(questions, index = 0) {
  if (!questions || index >= questions.length) return;

  const currentQuestion = questions[index];

  displayQuestion(currentQuestion);
}

function render(questions, currentQuestionIndex = 0, remainingTime) {
  currentIndex = currentQuestionIndex;
  quizContainer.textContent = "";
  feedbackIcon.hidden = true;
  feedbackEl.textContent = "";
  feedbackBox.classList.remove("correct", "wrong");
  const currentQuestion = questions[currentQuestionIndex];
  const selectedCategory = document.getElementById("selected-category");
  const selectedDifficulty = document.getElementById("selected-difficulty");
  const answersList = document.createElement("ul");
  const questionTextElement = document.createElement("div");
  selectedCategory.textContent = currentQuestion.category;
  selectedDifficulty.textContent = currentQuestion.difficulty;
  questionTextElement.textContent = decodeURIComponent(
    currentQuestion.question,
  );
  canGoToNextQuestion = false;
  nextButton.disabled = true;

  selectedCategory.textContent =
    "Category: " + decodeURIComponent(currentQuestion.category);
  selectedDifficulty.textContent = "Difficulty: " + currentQuestion.difficulty;

  questionTextElement.classList.add("question-text");

  quizContainer.appendChild(questionTextElement);
  quizContainer.appendChild(answersList);

  let answerOptions = [currentQuestion.correct_answer];

  for (let i = 0; i < currentQuestion.incorrect_answers.length; i++) {
    answerOptions.push(currentQuestion.incorrect_answers[i]);
  }

  if (currentQuestion.type === "boolean") {
    answerOptions = ["True", "False"];
  } else if (currentQuestion.type === "multiple") {
    answerOptions = shuffle(answerOptions);
  }
  for (let i = 0; i < answerOptions.length; i++) {
    const answerListItem = document.createElement("li");
    const answerTextElement = document.createElement("span");
    const answerIcon = document.createElement("i");
    const answerButton = document.createElement("button");

    answerButton.className = "answerButton";
    answerIcon.className = "material-icons radio";
    answerIcon.textContent = "radio_button_unchecked";

    answersList.appendChild(answerListItem);
    answerListItem.appendChild(answerButton);

    answerButton.appendChild(answerTextElement);
    answerTextElement.textContent = decodeURIComponent(answerOptions[i]);

    answerButton.appendChild(answerIcon);
  }
  answerButtons = quizContainer.querySelectorAll(".answerButton");
  const counter = document.querySelector(".counter");

  counter.textContent =
    "Question: " + `${currentQuestionIndex + 1} of ${questions.length}`;
  selectAnswers(currentQuestion, questions.length);
  timerControl(currentQuestion, remainingTime);
  ProgressBar();
  hiddenContainer1.hidden = false;
  hiddenContainer2.hidden = false;
}
function ProgressBar() {
  let completedPercentage = Math.round(
    (currentIndex / questionsData.length) * 100,
  );
  const progressPercentEl = document.getElementById("progress-percent");

  progressBarElem.style.width = completedPercentage + "%";
  progressPercentEl.textContent = completedPercentage + "% Complete";
}
function keyBoardPlay() {
  document.addEventListener("keydown", (event) => {
    if (state !== "success" || canGoToNextQuestion) return;

    const keyNumber = Number(event.key);

    if (keyNumber >= 1 && keyNumber <= answerButtons.length) {
      answerButtons[keyNumber - 1].click();
    }
  });
}
keyBoardPlay();
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));

    const temp = array[i];
    array[i] = array[randomIndex];
    array[randomIndex] = temp;
  }

  return array;
}
function showCorrectAnswer(currentQuestion) {
  answerButtons.forEach(function (correctAnswerButton) {
    const correctAnswerText = correctAnswerButton.querySelector("span");

    if (
      correctAnswerText.textContent ===
      decodeURIComponent(currentQuestion.correct_answer)
    ) {
      correctAnswerButton.classList.add("correct");
      correctAnswerButton.querySelector("i").textContent =
        "radio_button_checked";
    }
  });
}
function timerBar(timeLeft, initialTime) {
  let timerBarElem = document.getElementById("timer-bar");

  if (initialTime <= 0 || !Number.isFinite(initialTime)) {
    return;
  }

  let percentage = Math.max(0, Math.round((timeLeft / initialTime) * 100));

  timerBarElem.style.width = percentage + "%";

  if (timeLeft <= 3) {
    timerBarElem.style.backgroundColor = "#f44336";
  } else if (timeLeft <= 5) {
    timerBarElem.style.backgroundColor = "#ff9800";
  } else {
    timerBarElem.style.backgroundColor = "#4caf50";
  }
}

function selectAnswers(currentQuestion, totalQuestions) {
  answerButtons.forEach(function (answerButton) {
    answerButton.addEventListener("click", function () {
      if (canGoToNextQuestion) return;

      clearInterval(timer);

      selectedAnswerText = answerButton.querySelector("span");
      const score = document.getElementById("score");

      if (
        selectedAnswerText.textContent ===
        decodeURIComponent(currentQuestion.correct_answer)
      ) {
        playSound(correctSound);
        answerButton.classList.add("correct");
        feedbackBox.classList.add("correct");
        feedbackIcon.hidden = false;

        feedbackIcon.src =
          "image/check_circle_24dp_04AA6D_FILL0_wght400_GRAD0_opsz24.svg";
        feedbackIcon.alt = "check circle";

        feedbackIcon.className = "icon";

        correctAnswersCount++;
      } else {
        answerButton.classList.add("wrong");
        feedbackBox.classList.add("wrong");
        feedbackIcon.src =
          "image/x_circle_24dp_EA3323_FILL0_wght400_GRAD0_opsz24.svg";
        feedbackIcon.hidden = false;
        playSound(wrongSound);

        wrongAnswersCount++;
        feedbackEl.style.color = "red";
        feedbackEl.textContent =
          "Wrong! , The correct answer is: ( " +
          decodeURIComponent(currentQuestion.correct_answer) +
          " )";

        showCorrectAnswer(currentQuestion);
      }

      score.textContent =
        "Score: (" + correctAnswersCount + " /" + totalQuestions + ")";

      answerButton.querySelector("i").textContent = "radio_button_checked";
      localStorageSave(
        questionsData,
        correctAnswersCount,
        categorySelect.value,
        difficultySelect.value,
        questionTypeSelect.value,
        timeLeft,
      );

      endQuestion();
    });
  });
}

function endQuestion() {
  try {
    canGoToNextQuestion = true;
    nextButton.disabled = false;
  } catch (error) {
    console.error("Error in endQuestion:", error);
  }
}

function timerControl(currentQuestion, remainingTime) {
  try {
    clearInterval(timer);

    timerDuration = parseInt(document.getElementById("timer-container").value);
    if (isNaN(timerDuration)) {
      timerBarText.hidden = true;
      myTimer.hidden = true;

      return;
    }
    timerBarText.hidden = false;
    myTimer.hidden = false;
    const initialTime = timerDuration;

    timeLeft = remainingTime ?? initialTime;

    timerDisplayes(timeLeft);
    timerBar(timeLeft, initialTime);

    if (timeLeft <= 0) {
      timerValue = 0;
    }

    if (timeLeft <= 0) {
      playSound(timeUpSound);
      wrongAnswersCount++;
      feedbackEl.style.color = "red";
      feedbackEl.textContent =
        "Time's up!, Be fast next time! The correct answer is :(" +
        decodeURIComponent(currentQuestion.correct_answer) +
        " )";
      feedbackIcon.src =
        "image/x_circle_24dp_EA3323_FILL0_wght400_GRAD0_opsz24.svg";

      feedbackIcon.hidden = false;

      showCorrectAnswer(currentQuestion);
      endQuestion();

      timerDisplayes("Time's up!");
      return;
    }

    timer = setInterval(function () {
      timeLeft--;

      timerDisplayes(timeLeft);
      timerBar(timeLeft, initialTime);
      localStorageSave(
        questionsData,
        correctAnswersCount,
        categorySelect.value,
        difficultySelect.value,
        questionTypeSelect.value,
        timerDuration,
        currentIndex,
        timeLeft,
      );

      if (timeLeft === 0) {
        clearInterval(timer);
        wrongAnswersCount++;

        feedbackEl.style.color = "red";
        feedbackEl.textContent =
          "Time's up!, Be fast next time! The correct answer is :(" +
          decodeURIComponent(currentQuestion.correct_answer) +
          " )";

        feedbackIcon.src =
          "image/x_circle_24dp_EA3323_FILL0_wght400_GRAD0_opsz24.svg";

        feedbackIcon.hidden = false;

        showCorrectAnswer(currentQuestion);
        endQuestion();
        localStorageSave(
          questionsData,
          correctAnswersCount,
          categorySelect.value,
          difficultySelect.value,
          questionTypeSelect.value,
          timerDuration,
          currentIndex,
          timeLeft,
        );
        timerDisplayes("Time's up!");
      }
    }, 1000);
  } catch (error) {
    console.error("Error in timerControl:", error);
  }
}

function homePage() {
  homeContainer.hidden = false;
  questionContainer.hidden = true;
  finalContainer.hidden = true;
}

function questionsPage() {
  homeContainer.hidden = true;
  questionContainer.hidden = false;
  finalContainer.hidden = true;
  hiddenContainer1.hidden = false;
  hiddenContainer2.hidden = false;
}

function finalPage() {
  try {
    clearInterval(timer);
    localStorage.removeItem("quizQuestions");
    homeContainer.hidden = true;
    questionContainer.hidden = true;
    finalContainer.hidden = false;

    const totalQuestions = questionsData.length;

    const percentage = Math.round((correctAnswersCount / totalQuestions) * 100);

    finalScore.textContent = correctAnswersCount + " / " + totalQuestions;

    correctAnswersDisplay.textContent = correctAnswersCount;
    wrongAnswersDisplay.textContent = wrongAnswersCount;

    let bestScore = Number(localStorage.getItem("personalBest")) || 0;

    if (percentage > bestScore) {
      bestScore = percentage;
      localStorage.setItem("personalBest", bestScore);
    }

    personalBestNumber.textContent = bestScore + "%";

    if (percentage < 50) {
      finalFeedback.textContent = "Keep practising!";
    } else if (percentage < 80) {
      finalFeedback.textContent = "Nice work!";
    } else {
      finalFeedback.textContent = "Trivia Master!";
    }
  } catch (error) {
    console.log(error.message);
  }
}

loadSavedQuestions();
function timerDisplayes(text) {
  try {
    let timeCounter = document.getElementById("time-counter");
    timeCounter.textContent = text;

    if (text === "Time's up!") {
      timeCounter.style.color = "red";
    }
  } catch (error) {
    console.error("Error in timerDisplayes:", error);
  }
}
startQuizButton.addEventListener("click", function () {
  state = "loading";
  playSound(clickSound);

  questionsPage();
  loadingState();

  fetchStartData({
    category: categorySelect.value,
    difficulty: difficultySelect.value,
    type: questionTypeSelect.value,
    amount: questionCountInput.value || 10,
  });
});
quickQuizButton.addEventListener("click", function () {
  state = "loading";
  playSound(clickSound);
  questionsPage();
  loadingState();

  fetchStartData({
    category: "",
    difficulty: "",
    type: "",
    amount: 10,
  });
});
nextButton.addEventListener("click", function () {
  if (!canGoToNextQuestion) return;
  playSound(clickSound);
  const nextIndex = currentIndex + 1;
  feedbackEl.textContent = "";

  if (nextIndex < questionsData.length) {
    render(questionsData, nextIndex);
    localStorageSave(
      questionsData,
      correctAnswersCount,
      categorySelect.value,
      difficultySelect.value,
      questionTypeSelect.value,
      timerDuration,
      currentIndex,
      timeLeft,
    );
  } else {
    finalPage();
  }
});
modeButton.addEventListener("click", function () {
  playSound(clickSound);
  document.body.classList.toggle("dark-mode");
  if (document.body.classList.contains("dark-mode")) {
    themeLogo.src =
      "image/light_mode_24dp_3524D0_FILL0_wght400_GRAD0_opsz24.svg";
  } else {
    themeLogo.src =
      "image/dark_mode_24dp_8B7CFF_FILL0_wght400_GRAD0_opsz24.svg";
  }
});

function playSound(sound) {
  if (soundEnabled) {
    sound.currentTime = 0;
    sound.play();
  }
}
soundButton.addEventListener("click", function () {
  soundEnabled = !soundEnabled;

  soundLogo.src = soundEnabled
    ? "image/volume_up_24dp_8B7CFF_FILL0_wght400_GRAD0_opsz24.svg"
    : "image/no_sound_24dp_8B7CFF_FILL0_wght400_GRAD0_opsz24.svg";
});
*/
// ==========================================
// 1. DOM Elements
// ==========================================

// Settings menu
const settingsBtn = document.getElementById("settings-btn");
const settingsMenu = document.getElementById("msg");
const themeSwitch = document.getElementById("toggle-mode-button");
const themeLogo = document.getElementById("theme-logo");
const soundSwitch = document.getElementById("toggle-sound-button");
const soundLogo = document.getElementById("sound-logo");

// Page containers
const homeContainer = document.querySelector(".home-container");
const questionContainer = document.querySelector(".questions-container");
const finalContainer = document.querySelector(".container-final");
const hiddenContainer1 = document.querySelector(".hidden-container");
const hiddenContainer2 = document.querySelector(".hidden-container2");

// Home page
const quickQuizButton = document.getElementById("Quick-button");
const startQuizButton = document.getElementById("start-button");
const questionCountInput = document.getElementById("num-questions");
const categorySelect = document.getElementById("mySelect");
const difficultySelect = document.getElementById("Difficulty");
const questionTypeSelect = document.getElementById("Type-questions");
const timerSelect = document.getElementById("timer-container");

// Questions page
const quizContainer = document.querySelector(".question-block");
const selectedCategory = document.getElementById("selected-category");
const selectedDifficulty = document.getElementById("selected-difficulty");
const questionCounter = document.querySelector(".counter");
const progressBarElem = document.getElementById("progress-bar");
const progressPercentEl = document.getElementById("progress-percent");
const timeCounter = document.getElementById("time-counter");
const feedbackEl = document.getElementById("quiz-feedback");
const feedbackBox = document.querySelector(".feedback-box");
const feedbackIcon = document.getElementById("feedback-icon");
const scoreEl = document.getElementById("score");
const nextButton = document.getElementById("next-button");

// Final page
const finalScore = document.getElementById("final-score-value");
const correctAnswersDisplay = document.getElementById("correct-answers-count");
const wrongAnswersDisplay = document.getElementById("wrong-answers-count");
const finalFeedback = document.getElementById("final-feedback");
const personalBestNumber = document.getElementById("personal-best-number");
const playAgainBtn = document.getElementById("play-again-button");
const homeBtn = document.getElementById("home-button");

// Quit dialog
const dialog = document.getElementById("my-dialog");
const openButton = document.getElementById("open-button");
const yesButton = document.getElementById("yes-button");
const noButton = document.getElementById("no-button");

// ==========================================
// 2. Constants (sounds and icons)
// ==========================================

const correctSound = new Audio("image/sounds/correct.mp3");
const wrongSound = new Audio("image/sounds/wrong-buzzer.mp3");
const clickSound = new Audio("image/sounds/button-press.mp3");
const timeUpSound = new Audio("image/sounds/alarm.mp3");
const quizCompletedSound = new Audio("image/sounds/the-end-sound.mp3");

const ICONS = {
  themeLight: "image/light_mode_24dp_3524D0_FILL0_wght400_GRAD0_opsz24.svg",
  themeDark: "image/dark_mode_24dp_8B7CFF_FILL0_wght400_GRAD0_opsz24.svg",
  soundOn: "image/volume_up_24dp_8B7CFF_FILL0_wght400_GRAD0_opsz24.svg",
  soundOff: "image/no_sound_24dp_8B7CFF_FILL0_wght400_GRAD0_opsz24.svg",
  correct: "image/check_circle_24dp_04AA6D_FILL0_wght400_GRAD0_opsz24.svg",
  wrong: "image/x_circle_24dp_EA3323_FILL0_wght400_GRAD0_opsz24.svg",
};

// ==========================================
// 3. Global State
// ==========================================

let questionsData = [];
let answerButtons = [];

let currentIndex = 0;
let correctAnswersCount = 0;
let wrongAnswersCount = 0;

let timer;
let timeLeft;
let timerDuration;

let canGoToNextQuestion = false;
let soundEnabled = true;

// "idle" | "loading" | "success" | "error"
let state = "idle";

// ==========================================
// 4. Helper Functions
// ==========================================

function playSound(sound) {
  if (!soundEnabled) return;

  sound.currentTime = 0;
  sound.play().catch(function (error) {
    console.error("Could not play sound:", error);
  });
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));

    const temp = array[i];
    array[i] = array[randomIndex];
    array[randomIndex] = temp;
  }

  return array;
}

// ==========================================
// 5. Settings Menu, Theme and Sound
// ==========================================

function setDark(on) {
  document.body.classList.toggle("dark-mode", on);
  themeSwitch.checked = on;
  themeLogo.src = on ? ICONS.themeLight : ICONS.themeDark;
}

function setSound(on) {
  soundEnabled = on;
  soundSwitch.checked = on;
  soundLogo.src = on ? ICONS.soundOn : ICONS.soundOff;
}

settingsBtn.addEventListener("click", function (e) {
  e.stopPropagation();
  settingsMenu.hidden = !settingsMenu.hidden;
});

// Close the menu when clicking outside it
document.addEventListener("click", function (e) {
  if (!settingsMenu.contains(e.target)) {
    settingsMenu.hidden = true;
  }
});

// Close the menu with Escape
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    settingsMenu.hidden = true;
  }
});

themeSwitch.addEventListener("change", function () {
  setDark(themeSwitch.checked);
});

soundSwitch.addEventListener("change", function () {
  setSound(soundSwitch.checked);
});

// ==========================================
// 6. Local Storage
// ==========================================

function quizState(
  questions,
  correctScore,
  wrongScore,
  category,
  difficulty,
  type,
  timerValue,
  questionIndex,
  remainingTime,
) {
  return {
    allQuestionData: questions,
    scorePlaying: correctScore,
    wrongAnswersPlaying: wrongScore,
    categoryPlaying: category,
    difficultyPlaying: difficulty,
    typePlaying: type,
    timerChoosed: timerValue,
    currentQuestionPlaying: questionIndex,
    timeLeft: remainingTime,
    savedAt: Date.now(),
    statePlaying:
      questionIndex >= questions.length ? "completedPlaying" : "stillPlaying",
  };
}

function localStorageSave(
  questions,
  correctScore,
  wrongScore,
  category,
  difficulty,
  type,
  timerValue,
  questionIndex,
  remainingTime,
) {
  try {
    const stateStored = quizState(
      questions,
      correctScore,
      wrongScore,
      category,
      difficulty,
      type,
      timerValue,
      questionIndex,
      remainingTime,
    );

    localStorage.setItem("quizQuestions", JSON.stringify(stateStored));
  } catch (error) {
    console.error("Could not save questions:", error);
  }
}

function localStorageLoad() {
  try {
    const savedQuestions = localStorage.getItem("quizQuestions");

    if (savedQuestions) {
      return JSON.parse(savedQuestions);
    }
  } catch (error) {
    console.error("Could not load questions:", error);
  }

  return null;
}

// Saves the current quiz progress using the global state
function saveProgress(remainingTime = timeLeft) {
  localStorageSave(
    questionsData,
    correctAnswersCount,
    wrongAnswersCount,
    categorySelect.value,
    difficultySelect.value,
    questionTypeSelect.value,
    Number.isFinite(timerDuration) ? timerDuration : null,
    currentIndex,
    Number.isFinite(remainingTime) ? remainingTime : null,
  );
}

// ==========================================
// 7. Fetch Questions
// ==========================================

async function fetchStartData(settings) {
  try {
    const apiUrl = "https://opentdb.com/api.php";
    const queryParams = new URLSearchParams();

    queryParams.append("amount", settings.amount || 10);
    queryParams.append("encode", "url3986");

    if (settings.category !== "") {
      queryParams.append("category", settings.category);
    }

    if (settings.difficulty !== "") {
      queryParams.append("difficulty", settings.difficulty);
    }

    if (settings.type !== "") {
      queryParams.append("type", settings.type);
    }

    const apiResponse = await fetch(apiUrl + "?" + queryParams.toString());

    if (!apiResponse.ok) {
      throw new Error("Failed to fetch questions");
    }

    const responseData = await apiResponse.json();

    if (responseData.response_code !== 0 || !responseData.results?.length) {
      throw new Error("No questions found. Try different settings.");
    }

    questionsData = responseData.results;

    // Remove duplicate questions
    questionsData = Array.from(
      new Set(questionsData.map((question) => question.question)),
    ).map((question) => {
      return questionsData.find((item) => item.question === question);
    });

    if (questionsData.length === 0) {
      throw new Error("No questions available.");
    }

    correctAnswersCount = 0;
    wrongAnswersCount = 0;
    currentIndex = 0;
    canGoToNextQuestion = false;

    state = "success";

    quizContainer.hidden = false;

    render(questionsData);

    hiddenContainer1.hidden = false;
    hiddenContainer2.hidden = false;
  } catch (error) {
    state = "error";

    quizContainer.textContent =
      error.message || "Error loading questions. Please try again.";

    console.error(error);
  }
}

// ==========================================
// 8. Load Saved Quiz
// ==========================================

function loadSavedQuestions() {
  const savedQuestions = localStorageLoad();

  if (
    savedQuestions &&
    savedQuestions.statePlaying === "stillPlaying" &&
    savedQuestions.allQuestionData?.length
  ) {
    questionsData = savedQuestions.allQuestionData;

    correctAnswersCount = savedQuestions.scorePlaying || 0;
    wrongAnswersCount = savedQuestions.wrongAnswersPlaying || 0;
    currentIndex = savedQuestions.currentQuestionPlaying || 0;

    categorySelect.value = savedQuestions.categoryPlaying;
    difficultySelect.value = savedQuestions.difficultyPlaying;
    questionTypeSelect.value = savedQuestions.typePlaying;

    // Restore the saved timer selection
    timerSelect.value = savedQuestions.timerChoosed ?? "";
    timerDuration = savedQuestions.timerChoosed;

    let remainingTime;

    if (timerDuration !== null) {
      const elapsedTime = Math.floor(
        (Date.now() - savedQuestions.savedAt) / 1000,
      );

      remainingTime = Math.max(0, savedQuestions.timeLeft - elapsedTime);
    }

    state = "success";

    questionsPage();

    render(questionsData, currentIndex, remainingTime);
  } else {
    homePage();
  }
}

// ==========================================
// 9. Quiz Rendering
// ==========================================

function render(questions, questionIndex = 0, remainingTime) {
  if (!questions || !questions[questionIndex]) {
    finalPage();
    return;
  }

  clearInterval(timer);

  currentIndex = questionIndex;

  quizContainer.textContent = "";

  feedbackIcon.hidden = true;
  feedbackEl.textContent = "";
  feedbackBox.classList.remove("correct", "wrong");

  const currentQuestion = questions[questionIndex];

  const answersList = document.createElement("ul");
  const questionTextElement = document.createElement("div");

  selectedCategory.textContent =
    "Category: " + decodeURIComponent(currentQuestion.category);

  selectedDifficulty.textContent = "Difficulty: " + currentQuestion.difficulty;

  questionTextElement.textContent = decodeURIComponent(
    currentQuestion.question,
  );
  questionTextElement.classList.add("question-text");

  quizContainer.appendChild(questionTextElement);
  quizContainer.appendChild(answersList);

  let answerOptions = [
    currentQuestion.correct_answer,
    ...currentQuestion.incorrect_answers,
  ];

  if (currentQuestion.type === "boolean") {
    answerOptions = ["True", "False"];
  } else if (currentQuestion.type === "multiple") {
    answerOptions = shuffle(answerOptions);
  }

  // Create answer buttons
  for (let i = 0; i < answerOptions.length; i++) {
    const answerListItem = document.createElement("li");
    const answerTextElement = document.createElement("span");
    const answerIcon = document.createElement("i");
    const answerButton = document.createElement("button");

    answerButton.className = "answerButton";

    answerIcon.className = "material-icons radio";
    answerIcon.textContent = "radio_button_unchecked";

    answerTextElement.textContent = decodeURIComponent(answerOptions[i]);

    answerButton.appendChild(answerTextElement);
    answerButton.appendChild(answerIcon);
    answerListItem.appendChild(answerButton);
    answersList.appendChild(answerListItem);
  }

  answerButtons = quizContainer.querySelectorAll(".answerButton");

  questionCounter.textContent = `Question: ${questionIndex + 1} of ${questions.length}`;

  canGoToNextQuestion = false;
  nextButton.disabled = true;

  selectAnswers(currentQuestion, questions.length);
  timerControl(currentQuestion, remainingTime);
  updateProgressBar();

  hiddenContainer1.hidden = false;
  hiddenContainer2.hidden = false;
}

function updateProgressBar() {
  const completedPercentage = Math.round(
    (currentIndex / questionsData.length) * 100,
  );

  progressBarElem.style.width = completedPercentage + "%";
  progressPercentEl.textContent = completedPercentage + "% ";
}

function showCorrectAnswer(currentQuestion) {
  answerButtons.forEach(function (answerButton) {
    const answerText = answerButton.querySelector("span");

    if (
      answerText.textContent ===
      decodeURIComponent(currentQuestion.correct_answer)
    ) {
      answerButton.classList.add("correct");
      answerButton.querySelector("i").textContent = "radio_button_checked";
    }
  });
}

function endQuestion() {
  canGoToNextQuestion = true;
  nextButton.disabled = false;
}

// ==========================================
// 10. Answer Handling
// ==========================================

function selectAnswers(currentQuestion, totalQuestions) {
  answerButtons.forEach(function (answerButton) {
    answerButton.addEventListener("click", function () {
      if (canGoToNextQuestion) return;

      clearInterval(timer);

      const selectedAnswerText = answerButton.querySelector("span");
      const correctAnswer = decodeURIComponent(currentQuestion.correct_answer);

      if (selectedAnswerText.textContent === correctAnswer) {
        playSound(correctSound);

        answerButton.classList.add("correct");
        feedbackBox.classList.add("correct");
        feedbackEl.textContent = "Correct! Stellar Work.";
        feedbackEl.style.color = "seagreen";

        feedbackIcon.hidden = false;
        feedbackIcon.src = ICONS.correct;
        feedbackIcon.alt = "check circle";
        feedbackIcon.className = "icon";

        correctAnswersCount++;
      } else {
        playSound(wrongSound);

        answerButton.classList.add("wrong");
        feedbackBox.classList.add("wrong");
        feedbackEl.style.color = "red";
        feedbackEl.textContent =
          "Wrong! , The correct answer is: ( " + correctAnswer + " )";

        feedbackIcon.hidden = false;
        feedbackIcon.src = ICONS.wrong;

        wrongAnswersCount++;

        showCorrectAnswer(currentQuestion);
      }

      scoreEl.textContent =
        "Score: " + correctAnswersCount + " / " + totalQuestions;

      answerButton.querySelector("i").textContent = "radio_button_checked";

      endQuestion();
      saveProgress();
    });
  });
}

// ==========================================
// 11. Timer
// ==========================================

function timerDisplayes(text) {
  timeCounter.textContent = text;
  timeCounter.style.color = text === "Time's up!" ? "red" : "";
}

function handleTimeUp(currentQuestion) {
  clearInterval(timer);

  wrongAnswersCount++;

  feedbackEl.style.color = "red";
  feedbackEl.textContent =
    "Time's up!, Be fast next time! The correct answer is : (" +
    decodeURIComponent(currentQuestion.correct_answer) +
    " )";

  feedbackIcon.src = ICONS.wrong;
  feedbackIcon.hidden = false;

  playSound(timeUpSound);
  showCorrectAnswer(currentQuestion);
  endQuestion();

  timerDisplayes("Time's up!");
  saveProgress(0);
}

function timerControl(currentQuestion, remainingTime) {
  try {
    clearInterval(timer);

    timerDuration = parseInt(timerSelect.value);

    // Timer is off
    if (isNaN(timerDuration)) {
      timeLeft = undefined;
      return;
    }

    timeLeft = remainingTime ?? timerDuration;

    timerDisplayes(timeLeft);

    // Time already ran out while the quiz was closed
    if (timeLeft <= 0) {
      handleTimeUp(currentQuestion);
      return;
    }

    timer = setInterval(function () {
      timeLeft--;

      timerDisplayes(timeLeft);
      saveProgress();

      if (timeLeft <= 0) {
        handleTimeUp(currentQuestion);
      }
    }, 1000);
  } catch (error) {
    console.error("Error in timerControl:", error);
  }
}

// ==========================================
// 12. Page Navigation
// ==========================================

function homePage() {
  homeContainer.hidden = false;
  questionContainer.hidden = true;
  finalContainer.hidden = true;
}

function questionsPage() {
  homeContainer.hidden = true;
  questionContainer.hidden = false;
  finalContainer.hidden = true;

  hiddenContainer1.hidden = false;
  hiddenContainer2.hidden = false;
}

function finalPage() {
  try {
    clearInterval(timer);

    localStorage.removeItem("quizQuestions");

    homeContainer.hidden = true;
    questionContainer.hidden = true;
    finalContainer.hidden = false;

    const totalQuestions = questionsData.length;

    if (totalQuestions === 0) return;

    const percentage = Math.round((correctAnswersCount / totalQuestions) * 100);

    finalScore.textContent = correctAnswersCount + " / " + totalQuestions;
    correctAnswersDisplay.textContent = correctAnswersCount;
    wrongAnswersDisplay.textContent = wrongAnswersCount;

    let bestScore = Number(localStorage.getItem("personalBest")) || 0;

    if (percentage > bestScore) {
      bestScore = percentage;
      localStorage.setItem("personalBest", bestScore);
    }

    personalBestNumber.textContent = bestScore + "%";

    if (percentage < 50) {
      finalFeedback.textContent = "Keep practising!";
    } else if (percentage < 80) {
      finalFeedback.textContent = "Nice work!";
    } else {
      finalFeedback.textContent = "Trivia Master!";
    }

    playSound(quizCompletedSound);
  } catch (error) {
    console.error("Error in finalPage:", error);
  }
}

function loadingState() {
  if (state !== "loading") return;

  answerButtons.forEach(function (answerButton) {
    answerButton.disabled = true;
  });

  quizContainer.textContent = "Loading questions...";

  hiddenContainer1.hidden = true;
  hiddenContainer2.hidden = true;
}

// ==========================================
// 13. Keyboard Controls (keys 1-4 pick an answer)
// ==========================================

document.addEventListener("keydown", function (event) {
  if (state !== "success" || canGoToNextQuestion) return;

  const keyNumber = Number(event.key);

  if (keyNumber >= 1 && keyNumber <= answerButtons.length) {
    answerButtons[keyNumber - 1].click();
  }
});

// ==========================================
// 14. Start Quiz
// ==========================================

function startQuiz(settings) {
  state = "loading";

  playSound(clickSound);

  questionsPage();
  loadingState();

  fetchStartData(settings);
}

startQuizButton.addEventListener("click", function () {
  startQuiz({
    category: categorySelect.value,
    difficulty: difficultySelect.value,
    type: questionTypeSelect.value,
    amount: questionCountInput.value || 10,
  });
});

quickQuizButton.addEventListener("click", function () {
  startQuiz({
    category: "",
    difficulty: "",
    type: "",
    amount: 10,
  });
});

playAgainBtn.addEventListener("click", function () {
  startQuizButton.click();
});

// ==========================================
// 15. Next Question
// ==========================================

nextButton.addEventListener("click", function () {
  if (!canGoToNextQuestion) return;

  playSound(clickSound);

  const nextIndex = currentIndex + 1;

  feedbackEl.textContent = "";

  if (nextIndex < questionsData.length) {
    render(questionsData, nextIndex);
    saveProgress();
  } else {
    finalPage();
  }
});

// ==========================================
// 16. Back to Home and Quit Dialog
// ==========================================

function backToHome() {
  clearInterval(timer);

  state = "idle";

  homePage();

  localStorage.removeItem("quizQuestions");
}

homeBtn.addEventListener("click", backToHome);

openButton.addEventListener("click", function () {
  dialog.showModal();
});

yesButton.addEventListener("click", function () {
  dialog.close("yes");
});

noButton.addEventListener("click", function () {
  dialog.close("no");
});

dialog.addEventListener("close", function () {
  if (dialog.returnValue === "yes") {
    backToHome();
  }
});

// ==========================================
// 17. Initialize
// ==========================================

setDark(themeSwitch.checked);
setSound(soundSwitch.checked);

finalContainer.hidden = true;

loadSavedQuestions();
