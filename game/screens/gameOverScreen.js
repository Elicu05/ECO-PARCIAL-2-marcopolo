import { makeRequest, navigateTo, socket } from "../app.js";

export default function renderGameOverScreen(data) {
  const app = document.getElementById("app");
  app.innerHTML = `
    <div id="game-over">
      <h1>Game Over</h1>
      <h2 id="game-result">${data.message}</h2>
      <p>Tu puntuación actual: <strong>${data.score || 0}</strong> puntos</p>
      <button id="restart-button">Restart game</button>
    </div>
  `;

  console.log("data", data);

  const restartButton = document.getElementById("restart-button");

  restartButton.addEventListener("click", async () => {
    await makeRequest("/api/game/start", "POST");
  });

  // Keep the socket.on listener for game start event
  socket.on("startGame", (role) => {
    // Find my current score
    const myPlayer = data.players ? data.players.find(p => p.nickname === data.nickname) : null;
    const myScore = myPlayer ? myPlayer.score : (data.score || 0);
    navigateTo("/game", { nickname: data.nickname, role, score: myScore });
  });

  // Listen for game reset
  socket.on("gameReset", (resetData) => {
    const myPlayer = resetData.players.find(p => p.nickname === data.nickname);
    if (myPlayer) {
      // Scores have been reset, update the display
      app.querySelector("p strong").textContent = myPlayer.score;
    }
  });
}
