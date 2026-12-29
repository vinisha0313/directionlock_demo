const titleScreen = document.getElementById("title-screen");
const startButton = document.getElementById("start-button");
const levelIntro = document.getElementById("level-intro");
const levelStartButton = document.getElementById("level-start-button");
const level2Briefing = document.getElementById("level2-briefing");
const level2StartButton = document.getElementById("level2-start-button");
const gameOverPanel = document.getElementById("game-over-panel");
const retryButton = document.getElementById("retry-button");
const timeUpPanel = document.getElementById("time-up-panel");
const timeUpRetryButton = document.getElementById("time-up-retry-button");
const youWinPanel = document.getElementById("you-win-panel");
const finalScoreValue = document.getElementById("final-score");
const finalHighScoreValue = document.getElementById("final-high-score");
const playAgainButton = document.getElementById("play-again-button");
const tutorialScreen = document.getElementById("tutorial-screen");
const tutorialStepCount = document.getElementById("tutorial-step-count");
const tutorialMessage = document.getElementById("tutorial-message");
const tutorialNextButton = document.getElementById("tutorial-next-button");
const gameArea = document.getElementById("game-area");
const directionHud = document.getElementById("direction-hud");
const directionArrow = document.getElementById("direction-arrow");
const directionWord = document.getElementById("direction-word");
const completionMessage = document.getElementById("completion-message");
const restartButton = document.getElementById("restart-button");
const muteButton = document.getElementById("mute-button");
const touchControls = document.getElementById("touch-controls");
const timerValue = document.getElementById("timer-value");
const scoreValue = document.getElementById("score-value");
const highScoreValue = document.getElementById("high-score-value");
const gameCanvas = document.getElementById("game-canvas");
const context = gameCanvas.getContext("2d");
const GRID_SIZE = 40;
const PLAYER_SIZE = 28;
const HIGH_SCORE_STORAGE_KEY = "directionlock-high-score";
const POINTS_PER_SECOND = 100;
const MOVE_SCORE_PENALTY = 25;
const LEVEL_1 = {
  id: 1,
  timeLimit: 60,
  start: { column: 10, row: 7 },
  goal: { column: 12, row: 8 },
  walls: [
    { column: 10, row: 6 },
    { column: 10, row: 8 },
    { column: 5, row: 5 },
    { column: 6, row: 5 },
    { column: 7, row: 5 },
    { column: 14, row: 3 },
    { column: 15, row: 3 },
    { column: 16, row: 3 },
    { column: 4, row: 9 },
    { column: 5, row: 9 },
    { column: 6, row: 9 },
    { column: 13, row: 11 },
    { column: 14, row: 11 },
    { column: 15, row: 11 },
    { column: 16, row: 11 }
  ]
};
const LEVEL_2 = {
  id: 2,
  timeLimit: 45,
  start: { column: 2, row: 2 },
  goal: { column: 7, row: 7 },
  walls: [
    { column: 2, row: 3 },
    { column: 4, row: 2 },
    { column: 3, row: 4 },
    { column: 5, row: 3 },
    { column: 4, row: 5 },
    { column: 6, row: 4 },
    { column: 5, row: 6 },
    { column: 7, row: 5 },
    { column: 6, row: 7 },
    { column: 8, row: 6 }
  ],
  hazards: [
    {
      stepDuration: 900,
      path: [
        { column: 10, row: 1 },
        { column: 11, row: 1 },
        { column: 12, row: 1 },
        { column: 13, row: 1 }
      ]
    },
    {
      stepDuration: 900,
      path: [
        { column: 10, row: 4 },
        { column: 10, row: 5 },
        { column: 10, row: 6 },
        { column: 10, row: 7 }
      ]
    },
    {
      stepDuration: 900,
      path: [
        { column: 2, row: 10 },
        { column: 3, row: 10 },
        { column: 4, row: 10 },
        { column: 5, row: 10 },
        { column: 6, row: 10 }
      ]
    }
  ]
};
let currentLevel = LEVEL_1;
const PLAYER_CELL = {
  column: currentLevel.start.column,
  row: currentLevel.start.row
};
const PLAYER_VISUAL = {
  column: currentLevel.start.column,
  row: currentLevel.start.row
};
const PLAYER_MOVE_DURATION = 160;
const DIRECTIONS = {
  up: { name: "up", arrow: "↑", column: 0, row: -1 },
  down: { name: "down", arrow: "↓", column: 0, row: 1 },
  left: { name: "left", arrow: "←", column: -1, row: 0 },
  right: { name: "right", arrow: "→", column: 1, row: 0 }
};
const TUTORIAL_STEPS = [
  "Move one cell with an arrow key or WASD.",
  "After a successful move, that direction is locked for your next move.",
  "Choose a different direction next. Arrow and WASD keys share each lock; blocked moves don't change it."
];
const KEY_DIRECTIONS = {
  arrowup: DIRECTIONS.up,
  w: DIRECTIONS.up,
  arrowdown: DIRECTIONS.down,
  s: DIRECTIONS.down,
  arrowleft: DIRECTIONS.left,
  a: DIRECTIONS.left,
  arrowright: DIRECTIONS.right,
  d: DIRECTIONS.right
};

if (!context) {
  throw new Error("Unable to initialize the game canvas.");
}

let gameStarted = false;
let gameLoopRunning = false;
let lockedDirection = null;
let levelComplete = false;
let gameOver = false;
let timeUp = false;
let tutorialStep = 0;
let activeHazards = [];
let lastFrameTime = null;
let playerMotion = null;
let timeRemaining = LEVEL_1.timeLimit;
let timerInterval = null;
let movesUsed = 0;
let currentScore = 0;
let highScore = loadHighScore();
let audioContext = null;
let audioUnavailableWarningShown = false;
let audioInitializationFailed = false;
let muted = false;

function drawGrid() {
  context.fillStyle = "#0d1120";
  context.fillRect(0, 0, gameCanvas.width, gameCanvas.height);

  context.beginPath();
  context.strokeStyle = "rgba(141, 123, 255, 0.2)";
  context.lineWidth = 1;

  for (let x = 0; x <= gameCanvas.width; x += GRID_SIZE) {
    context.moveTo(x + 0.5, 0);
    context.lineTo(x + 0.5, gameCanvas.height);
  }

  for (let y = 0; y <= gameCanvas.height; y += GRID_SIZE) {
    context.moveTo(0, y + 0.5);
    context.lineTo(gameCanvas.width, y + 0.5);
  }

  context.stroke();
}

function drawPlayer() {
  const inset = (GRID_SIZE - PLAYER_SIZE) / 2;
  const x = PLAYER_VISUAL.column * GRID_SIZE + inset;
  const y = PLAYER_VISUAL.row * GRID_SIZE + inset;

  context.shadowColor = "#7fffd4";
  context.shadowBlur = 12;
  context.fillStyle = "#7fffd4";
  context.fillRect(x, y, PLAYER_SIZE, PLAYER_SIZE);
  context.shadowBlur = 0;
}

function drawWalls() {
  const inset = 3;
  const size = GRID_SIZE - inset * 2;

  context.fillStyle = "#343d5b";
  context.strokeStyle = "#69769f";
  context.lineWidth = 2;

  currentLevel.walls.forEach(({ column, row }) => {
    const x = column * GRID_SIZE + inset;
    const y = row * GRID_SIZE + inset;

    context.fillRect(x, y, size, size);
    context.strokeRect(x, y, size, size);
  });
}

function drawGoal(timestamp) {
  const inset = 4;
  const size = GRID_SIZE - inset * 2;
  const x = currentLevel.goal.column * GRID_SIZE + inset;
  const y = currentLevel.goal.row * GRID_SIZE + inset;
  const pulse = (Math.sin(timestamp / 260) + 1) / 2;

  context.save();
  context.shadowColor = "#ffca70";
  context.shadowBlur = 12 + pulse * 18;
  context.globalAlpha = 0.82 + pulse * 0.18;
  context.fillStyle = "#ffca70";
  context.fillRect(x, y, size, size);
  context.globalAlpha = 1;
  context.shadowBlur = 0;
  context.strokeStyle = "#fff1c8";
  context.lineWidth = 2;
  context.strokeRect(x, y, size, size);
  context.restore();
}

function drawHazards() {
  const size = 22;
  const inset = (GRID_SIZE - size) / 2;

  activeHazards.forEach(({ cell }) => {
    const x = cell.column * GRID_SIZE + inset;
    const y = cell.row * GRID_SIZE + inset;

    context.save();
    context.shadowColor = "#ff365d";
    context.shadowBlur = 14;
    context.fillStyle = "#ff365d";
    context.fillRect(x, y, size, size);
    context.restore();
  });
}

// Advance each patrol in fixed steps, reversing it at the ends of its path.
function updateHazards(deltaTime) {
  activeHazards.forEach((hazard) => {
    hazard.elapsed += deltaTime;

    while (hazard.elapsed >= hazard.stepDuration) {
      hazard.elapsed -= hazard.stepDuration;
      const nextIndex = hazard.pathIndex + hazard.direction;

      if (nextIndex < 0 || nextIndex >= hazard.path.length) {
        hazard.direction *= -1;
      }

      hazard.pathIndex += hazard.direction;
      hazard.cell = hazard.path[hazard.pathIndex];
    }
  });
}

function startPlayerMotion() {
  playerMotion = {
    fromColumn: PLAYER_VISUAL.column,
    fromRow: PLAYER_VISUAL.row,
    toColumn: PLAYER_CELL.column,
    toRow: PLAYER_CELL.row,
    elapsed: 0
  };
}

function updatePlayerMotion(deltaTime) {
  if (!playerMotion) {
    return;
  }

  playerMotion.elapsed = Math.min(PLAYER_MOVE_DURATION, playerMotion.elapsed + deltaTime);
  const progress = playerMotion.elapsed / PLAYER_MOVE_DURATION;
  const easedProgress = progress * progress * (3 - 2 * progress);

  PLAYER_VISUAL.column =
    playerMotion.fromColumn + (playerMotion.toColumn - playerMotion.fromColumn) * easedProgress;
  PLAYER_VISUAL.row =
    playerMotion.fromRow + (playerMotion.toRow - playerMotion.fromRow) * easedProgress;

  if (progress === 1) {
    PLAYER_VISUAL.column = playerMotion.toColumn;
    PLAYER_VISUAL.row = playerMotion.toRow;
    playerMotion = null;
  }
}

function resetPlayerMotion() {
  PLAYER_VISUAL.column = PLAYER_CELL.column;
  PLAYER_VISUAL.row = PLAYER_CELL.row;
  playerMotion = null;
}

// End the run when a hazard occupies the player's current cell.
function checkHazardCollision() {
  const collided = activeHazards.some(({ cell }) =>
    cell.column === PLAYER_CELL.column && cell.row === PLAYER_CELL.row
  );

  if (collided) {
    if (!gameOver) {
      gameOver = true;
      gameOverPanel.hidden = false;
      touchControls.hidden = true;
      stopLevelTimer();
      playSound("lose");
    }
  }

  return collided;
}

function resetHazards() {
  activeHazards = (currentLevel.hazards || []).map((hazard, index) => ({
    path: hazard.path,
    stepDuration: hazard.stepDuration,
    pathIndex: 0,
    direction: 1,
    elapsed: index * 250,
    cell: hazard.path[0]
  }));
  lastFrameTime = null;
}

function drawGame() {
  drawGrid();
  drawWalls();
  drawGoal(performance.now());
  drawHazards();
  drawPlayer();
}

// Update gameplay state and render each active animation frame.
function gameLoop(timestamp) {
  if (!gameStarted) {
    gameLoopRunning = false;
    lastFrameTime = null;
    return;
  }

  const deltaTime = lastFrameTime === null ? 0 : Math.min(timestamp - lastFrameTime, 100);
  lastFrameTime = timestamp;

  if (!gameOver && !levelComplete && !timeUp) {
    updateHazards(deltaTime);
    checkHazardCollision();
  }

  updatePlayerMotion(deltaTime);
  drawGame();

  if ((!gameOver && !levelComplete && !timeUp) || playerMotion) {
    requestAnimationFrame(gameLoop);
  } else {
    gameLoopRunning = false;
    lastFrameTime = null;
  }
}

function startGameLoop() {
  if (gameLoopRunning) {
    return;
  }

  gameLoopRunning = true;
  requestAnimationFrame(gameLoop);
}

function updateTimerHud() {
  timerValue.textContent = String(timeRemaining);
}

function getAudioContext() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;

  if (audioInitializationFailed) {
    return null;
  }

  if (!AudioContextConstructor) {
    if (!audioUnavailableWarningShown) {
      console.warn("Web Audio API is not supported; Direction Lock sounds are unavailable.");
      audioUnavailableWarningShown = true;
    }
    return null;
  }

  if (!audioContext) {
    try {
      audioContext = new AudioContextConstructor();
    } catch (error) {
      console.error("Unable to create the Web Audio context.", error);
      audioInitializationFailed = true;
      return null;
    }
  }

  if (audioContext.state === "suspended") {
    audioContext.resume().catch((error) => {
      console.error("Unable to resume the Web Audio context.", error);
    });
  }

  return audioContext;
}

function playTone(context, tone) {
  const startTime = context.currentTime + tone.delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = tone.type;
  oscillator.frequency.setValueAtTime(tone.frequency, startTime);

  if (tone.endFrequency) {
    oscillator.frequency.exponentialRampToValueAtTime(tone.endFrequency, startTime + tone.duration);
  }

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(tone.volume, startTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + tone.duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + tone.duration);
}

function playSound(cue) {
  if (muted) {
    return;
  }

  const context = getAudioContext();

  if (!context) {
    return;
  }

  const tones = {
    move: [
      { frequency: 480, endFrequency: 640, duration: 0.09, delay: 0, type: "sine", volume: 0.045 }
    ],
    blocked: [
      { frequency: 190, endFrequency: 115, duration: 0.13, delay: 0, type: "square", volume: 0.04 }
    ],
    win: [
      { frequency: 523, duration: 0.12, delay: 0, type: "triangle", volume: 0.05 },
      { frequency: 659, duration: 0.12, delay: 0.12, type: "triangle", volume: 0.05 },
      { frequency: 784, duration: 0.2, delay: 0.24, type: "triangle", volume: 0.05 }
    ],
    lose: [
      { frequency: 330, duration: 0.14, delay: 0, type: "triangle", volume: 0.05 },
      { frequency: 220, duration: 0.2, delay: 0.14, type: "triangle", volume: 0.05 }
    ]
  };

  tones[cue].forEach((tone) => playTone(context, tone));
}

function loadHighScore() {
  const storedScore = window.localStorage.getItem(HIGH_SCORE_STORAGE_KEY);

  if (storedScore === null) {
    return 0;
  }

  const parsedScore = Number(storedScore);

  if (!/^\d+$/.test(storedScore) || !Number.isSafeInteger(parsedScore) || parsedScore < 0) {
    console.warn("Ignoring invalid Direction Lock high score in localStorage.");
    return 0;
  }

  return parsedScore;
}

function calculateScore() {
  return Math.max(0, timeRemaining * POINTS_PER_SECOND - movesUsed * MOVE_SCORE_PENALTY);
}

function updateScoreHud() {
  currentScore = calculateScore();
  scoreValue.textContent = String(currentScore);
  highScoreValue.textContent = String(highScore);
}

function saveHighScore() {
  if (currentScore <= highScore) {
    return;
  }

  window.localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(currentScore));
  highScore = currentScore;
  updateScoreHud();
}

function stopLevelTimer() {
  if (timerInterval !== null) {
    window.clearInterval(timerInterval);
    timerInterval = null;
  }
}

// Start a fresh countdown for the selected level.
function startLevelTimer() {
  stopLevelTimer();
  timeRemaining = currentLevel.timeLimit;
  updateTimerHud();
  updateScoreHud();
  timerInterval = window.setInterval(() => {
    if (levelComplete || gameOver || timeUp) {
      stopLevelTimer();
      return;
    }

    timeRemaining = Math.max(0, timeRemaining - 1);
    updateTimerHud();
    updateScoreHud();

    if (timeRemaining === 0) {
      timeUp = true;
      timeUpPanel.hidden = false;
      touchControls.hidden = true;
      stopLevelTimer();
      playSound("lose");
    }
  }, 1000);
}

// Reset the selected level without changing the level or saved high score.
function restartLevel() {
  PLAYER_CELL.column = currentLevel.start.column;
  PLAYER_CELL.row = currentLevel.start.row;
  resetPlayerMotion();
  lockedDirection = null;
  levelComplete = false;
  gameOver = false;
  timeUp = false;
  movesUsed = 0;
  currentScore = 0;
  completionMessage.hidden = true;
  level2Briefing.hidden = true;
  gameOverPanel.hidden = true;
  timeUpPanel.hidden = true;
  youWinPanel.hidden = true;
  touchControls.hidden = false;
  restartButton.hidden = false;
  directionHud.classList.remove("is-flashing");
  updateDirectionHud();
  resetHazards();
  startLevelTimer();
  startGameLoop();
}

// Return to the Level 1 briefing while keeping the saved high score.
function playAgain() {
  stopLevelTimer();
  currentLevel = LEVEL_1;
  PLAYER_CELL.column = currentLevel.start.column;
  PLAYER_CELL.row = currentLevel.start.row;
  resetPlayerMotion();
  gameStarted = false;
  lockedDirection = null;
  levelComplete = false;
  gameOver = false;
  timeUp = false;
  movesUsed = 0;
  currentScore = 0;
  timeRemaining = currentLevel.timeLimit;
  titleScreen.hidden = true;
  levelIntro.hidden = false;
  tutorialScreen.hidden = true;
  gameArea.hidden = true;
  completionMessage.hidden = true;
  level2Briefing.hidden = true;
  gameOverPanel.hidden = true;
  timeUpPanel.hidden = true;
  youWinPanel.hidden = true;
  restartButton.hidden = false;
  directionHud.classList.remove("is-flashing");
  updateDirectionHud();
  updateTimerHud();
  updateScoreHud();
  resetHazards();
}

function updateDirectionHud() {
  if (!lockedDirection) {
    directionArrow.textContent = "—";
    directionWord.textContent = "NO LOCK";
    return;
  }

  const direction = DIRECTIONS[lockedDirection];
  directionArrow.textContent = direction.arrow;
  directionWord.textContent = direction.name.toUpperCase();
}

function flashDirectionHud() {
  directionHud.classList.remove("is-flashing");
  void directionHud.offsetWidth;
  directionHud.classList.add("is-flashing");
}

function showTutorialStep() {
  tutorialStepCount.textContent = `STEP ${tutorialStep + 1} OF ${TUTORIAL_STEPS.length}`;
  tutorialMessage.textContent = TUTORIAL_STEPS[tutorialStep];
  tutorialNextButton.textContent =
    tutorialStep === TUTORIAL_STEPS.length - 1 ? "Start Level" : "Next";
}

// Begin the timer and game loop after the tutorial is complete.
function startLevel() {
  tutorialScreen.hidden = true;
  gameArea.hidden = false;

  if (gameStarted) {
    return;
  }

  touchControls.hidden = false;
  gameStarted = true;
  if (!muted) {
    getAudioContext();
  }
  startLevelTimer();
  startGameLoop();
}

// Apply the shared movement rules for keyboard and touch input.
function handleDirection(direction) {
  if (!gameStarted || levelComplete || gameOver || timeUp) {
    return;
  }

  if (direction.name === lockedDirection) {
    flashDirectionHud();
    playSound("blocked");
    return;
  }

  const maxColumn = Math.floor(gameCanvas.width / GRID_SIZE) - 1;
  const maxRow = Math.floor(gameCanvas.height / GRID_SIZE) - 1;
  const nextColumn = Math.max(0, Math.min(maxColumn, PLAYER_CELL.column + direction.column));
  const nextRow = Math.max(0, Math.min(maxRow, PLAYER_CELL.row + direction.row));

  if (nextColumn === PLAYER_CELL.column && nextRow === PLAYER_CELL.row) {
    playSound("blocked");
    return;
  }

  if (currentLevel.walls.some((wall) => wall.column === nextColumn && wall.row === nextRow)) {
    playSound("blocked");
    return;
  }

  PLAYER_CELL.column = nextColumn;
  PLAYER_CELL.row = nextRow;
  startPlayerMotion();
  lockedDirection = direction.name;
  movesUsed += 1;
  updateDirectionHud();
  updateScoreHud();

  if (checkHazardCollision()) {
    return;
  }

  if (PLAYER_CELL.column === currentLevel.goal.column && PLAYER_CELL.row === currentLevel.goal.row) {
    levelComplete = true;
    touchControls.hidden = true;
    stopLevelTimer();
    completionMessage.hidden = false;
    saveHighScore();

    if (currentLevel === LEVEL_1) {
      level2Briefing.hidden = false;
      playSound("move");
    } else {
      completionMessage.hidden = true;
      finalScoreValue.textContent = String(currentScore);
      finalHighScoreValue.textContent = String(highScore);
      youWinPanel.hidden = false;
      restartButton.hidden = true;
      playSound("win");
    }
  } else {
    playSound("move");
  }
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const direction = KEY_DIRECTIONS[key];

  if (!direction) {
    return;
  }

  if (key.startsWith("arrow")) {
    event.preventDefault();
  }

  if (event.repeat) {
    return;
  }

  handleDirection(direction);
});

touchControls.querySelectorAll("[data-direction]").forEach((button) => {
  button.addEventListener("click", () => {
    const direction = DIRECTIONS[button.dataset.direction];

    if (direction) {
      handleDirection(direction);
    }
  });
});

startButton.addEventListener("click", () => {
  titleScreen.hidden = true;
  levelIntro.hidden = false;
});

levelStartButton.addEventListener("click", () => {
  tutorialStep = 0;
  showTutorialStep();
  levelIntro.hidden = true;
  tutorialScreen.hidden = false;
});

tutorialNextButton.addEventListener("click", () => {
  if (tutorialStep < TUTORIAL_STEPS.length - 1) {
    tutorialStep += 1;
    showTutorialStep();
    return;
  }

  startLevel();
});

restartButton.addEventListener("click", restartLevel);
retryButton.addEventListener("click", restartLevel);
timeUpRetryButton.addEventListener("click", restartLevel);
playAgainButton.addEventListener("click", playAgain);

level2StartButton.addEventListener("click", () => {
  currentLevel = LEVEL_2;
  restartLevel();
  if (!muted) {
    getAudioContext();
  }
});

muteButton.addEventListener("click", () => {
  muted = !muted;
  muteButton.textContent = muted ? "Unmute" : "Mute";
  muteButton.setAttribute("aria-label", muted ? "Unmute sound" : "Mute sound");
  muteButton.setAttribute("aria-pressed", String(muted));

  if (muted && audioContext && audioContext.state === "running") {
    audioContext.suspend().catch((error) => {
      console.error("Unable to suspend the Web Audio context.", error);
    });
  } else if (!muted) {
    getAudioContext();
  }
});
