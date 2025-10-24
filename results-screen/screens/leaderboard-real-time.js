import { navigateTo, socket, makeRequest } from "../app.js";

export default function renderScreen1() {
  const app = document.getElementById("app");
  app.innerHTML = `
      <div id="leaderboard-realtime">
        <h1>📊 Tabla de Puntuaciones en Tiempo Real</h1>
        <button id="reset-game-button">🔄 Reiniciar Juego</button>
        <div id="leaderboard-container">
          <h3>Jugadores Conectados</h3>
          <ol id="leaderboard-list">
            <li>Esperando jugadores...</li>
          </ol>
        </div>
      </div>
      `;
  
  const leaderboardList = document.getElementById("leaderboard-list");
  const resetButton = document.getElementById("reset-game-button");
  
  // Function to update leaderboard display
  function updateLeaderboard(players) {
    if (!players || players.length === 0) {
      leaderboardList.innerHTML = '<li>No hay jugadores conectados</li>';
      return;
    }
    
    // Sort by score (descending)
    const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
    
    const leaderboardHTML = sortedPlayers.map((player, index) => {
      return `<li><strong></strong> ${player.nickname} - <strong>${player.score}</strong> puntos</li>`;
    }).join('');
    
    leaderboardList.innerHTML = leaderboardHTML;
  }
  
  // Load initial players
  makeRequest("/api/players", "GET").then(players => {
    updateLeaderboard(players);
  });
  
  // Listen for score updates
  socket.on("scoreUpdate", (data) => {
    updateLeaderboard(data.players);
  });
  
  // Listen for user joined events
  socket.on("userJoined", (data) => {
    updateLeaderboard(data.players);
  });
  
  // Handle reset button
  resetButton.addEventListener("click", async () => {
    if (confirm("¿Estás seguro de que quieres reiniciar todas las puntuaciones?")) {
      const result = await makeRequest("/api/reset-scores", "POST");
      if (result.success) {
        updateLeaderboard(result.players);
        alert("Puntuaciones reiniciadas correctamente");
      } else {
        alert("Error al reiniciar las puntuaciones");
      }
    }
  });
  
  // Listen for final winner event
  socket.on("notifyFinalWinner", (data) => {
    navigateTo("/finalWinner", {
      winner: data.winner,
      leaderboard: data.leaderboard
    });
  });
}
