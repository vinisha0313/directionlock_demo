const titleScreen = document.getElementById("title-screen");
const startButton = document.getElementById("start-button");
const gameCanvas = document.getElementById("game-canvas");

startButton.addEventListener("click", () => {
  titleScreen.hidden = true;
  gameCanvas.hidden = false;
});
