const titleScreen = document.getElementById("title-screen");
const startButton = document.getElementById("start-button");
const gameCanvas = document.getElementById("game-canvas");
const context = gameCanvas.getContext("2d");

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

  for (let x = 0; x <= gameCanvas.width; x += 40) {
    context.moveTo(x + 0.5, 0);
    context.lineTo(x + 0.5, gameCanvas.height);
  }

  for (let y = 0; y <= gameCanvas.height; y += 40) {
    context.moveTo(0, y + 0.5);
    context.lineTo(gameCanvas.width, y + 0.5);
  }

  context.stroke();
}

function gameLoop() {
  drawGrid();
  requestAnimationFrame(gameLoop);
}

startButton.addEventListener("click", () => {
  if (gameStarted) {
    return;
  }

  gameStarted = true;
  titleScreen.hidden = true;
  gameCanvas.hidden = false;
  requestAnimationFrame(gameLoop);
});
