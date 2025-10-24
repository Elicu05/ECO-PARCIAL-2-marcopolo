import { navigateTo, socket, makeRequest } from "../app.js";

export default function renderFinalWinnerScreen(data) {
  const app = document.getElementById("app");
  
  // Create the leaderboard HTML
  let leaderboardHTML = data.leaderboard.map((player, index) => {
    return `<li><strong>${index + 1}.</strong> ${player.nickname} (${player.score} pts)</li>`;
  }).join('');
  
  app.innerHTML = `
    <div id="final-winner">
      <h1>🎉 ¡Tenemos un Ganador! 🎉</h1>
      <h2>${data.winner} ha alcanzado 100 puntos</h2>
      <div id="leaderboard-container">
        <h3>Tabla de Posiciones Final</h3>
        <button id="sort-alphabetical-button">Ordenar alfabéticamente</button>
        <button id="sort-score-button" style="display:none;">Ordenar por puntuación</button>
        <ol id="leaderboard-list">
          ${leaderboardHTML}
        </ol>
      </div>
      <button id="restart-button">Reiniciar Juego</button>
    </div>
  `;

  const restartButton = document.getElementById("restart-button");
  const sortAlphabeticalButton = document.getElementById("sort-alphabetical-button");
  const sortScoreButton = document.getElementById("sort-score-button");
  const leaderboardList = document.getElementById("leaderboard-list");
  
  let currentSort = "score";

  // Sort alphabetically
  sortAlphabeticalButton.addEventListener("click", () => {
    const sortedPlayers = [...data.leaderboard].sort((a, b) => 
      a.nickname.localeCompare(b.nickname)
    );
    
    leaderboardHTML = sortedPlayers.map((player, index) => {
      return `<li><strong></strong> ${player.nickname} (${player.score} pts)</li>`;
    }).join('');
    
    leaderboardList.innerHTML = leaderboardHTML;
    sortAlphabeticalButton.style.display = "none";
    sortScoreButton.style.display = "inline-block";
    currentSort = "alphabetical";
  });

  // Sort by score
  sortScoreButton.addEventListener("click", () => {
    leaderboardHTML = data.leaderboard.map((player, index) => {
      return `<li><strong>${index + 1}.</strong> ${player.nickname} (${player.score} pts)</li>`;
    }).join('');
    
    leaderboardList.innerHTML = leaderboardHTML;
    sortAlphabeticalButton.style.display = "inline-block";
    sortScoreButton.style.display = "none";
    currentSort = "score";
  });


  // Restart game button
  restartButton.addEventListener("click", async () => {
    if (confirm("¿Estás seguro de que quieres reiniciar el juego y las puntuaciones?")) {
      await makeRequest("/api/reset-scores", "POST");
      await makeRequest("/api/game/start", "POST");
      navigateTo("/");
    }
  });
}
