const titleScreen = document.getElementById("title-screen");
const startButton = document.getElementById("start-button");
const gameCanvas = document.getElementById("game-canvas");
const context = gameCanvas.getContext("2d");
const GRID_SIZE = 40;
const PLAYER_SIZE = 28;
const PLAYER_CELL = {
  column: Math.floor(gameCanvas.width / GRID_SIZE / 2),
  row: Math.floor(gameCanvas.height / GRID_SIZE / 2)
};
const KEY_DIRECTIONS = {
  arrowup: { column: 0, row: -1 },
  w: { column: 0, row: -1 },
  arrowdown: { column: 0, row: 1 },
  s: { column: 0, row: 1 },
  arrowleft: { column: -1, row: 0 },
  a: { column: -1, row: 0 },
  arrowright: { column: 1, row: 0 },
  d: { column: 1, row: 0 }
};

if (!context) {
  throw new Error("Unable to initialize the game canvas.");
}

let gameStarted = false;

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
  const x = PLAYER_CELL.column * GRID_SIZE + inset;
  const y = PLAYER_CELL.row * GRID_SIZE + inset;

  context.shadowColor = "#7fffd4";
  context.shadowBlur = 12;
  context.fillStyle = "#7fffd4";
  context.fillRect(x, y, PLAYER_SIZE, PLAYER_SIZE);
  context.shadowBlur = 0;
}

function gameLoop() {
  drawGrid();
  drawPlayer();
  requestAnimationFrame(gameLoop);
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

  if (!gameStarted || event.repeat) {
    return;
  }

  const maxColumn = Math.floor(gameCanvas.width / GRID_SIZE) - 1;
  const maxRow = Math.floor(gameCanvas.height / GRID_SIZE) - 1;

  PLAYER_CELL.column = Math.max(0, Math.min(maxColumn, PLAYER_CELL.column + direction.column));
  PLAYER_CELL.row = Math.max(0, Math.min(maxRow, PLAYER_CELL.row + direction.row));
});

startButton.addEventListener("click", () => {
  if (gameStarted) {
    return;
  }

  gameStarted = true;
  titleScreen.hidden = true;
  gameCanvas.hidden = false;
  requestAnimationFrame(gameLoop);
});
