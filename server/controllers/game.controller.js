const playersDb = require("../db/players.db");
const {
  emitEvent,
  emitToSpecificClient,
} = require("../services/socket.service");

const joinGame = async (req, res) => {
  try {
    const { nickname, socketId } = req.body;
    playersDb.addPlayer(nickname, socketId);

    const gameData = playersDb.getGameData();
    emitEvent("userJoined", gameData);
    
    // Emit to results screen
    emitEvent("scoreUpdate", {
      players: playersDb.getAllPlayers(),
    });

    res.status(200).json({ success: true, players: gameData.players });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const startGame = async (req, res) => {
  try {
    const playersWithRoles = playersDb.assignPlayerRoles();

    playersWithRoles.forEach((player) => {
      emitToSpecificClient(player.id, "startGame", player.role);
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const notifyMarco = async (req, res) => {
  try {
    const { socketId } = req.body;

    const rolesToNotify = playersDb.findPlayersByRole([
      "polo",
      "polo-especial",
    ]);

    rolesToNotify.forEach((player) => {
      emitToSpecificClient(player.id, "notification", {
        message: "Marco!!!",
        userId: socketId,
      });
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const notifyPolo = async (req, res) => {
  try {
    const { socketId } = req.body;

    const rolesToNotify = playersDb.findPlayersByRole("marco");

    rolesToNotify.forEach((player) => {
      emitToSpecificClient(player.id, "notification", {
        message: "Polo!!",
        userId: socketId,
      });
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const selectPolo = async (req, res) => {
  try {
    const { socketId, poloId } = req.body;

    const myUser = playersDb.findPlayerById(socketId);
    const poloSelected = playersDb.findPlayerById(poloId);
    const allPlayers = playersDb.getAllPlayers();

    let roundMessage = "";

    if (poloSelected.role === "polo-especial") {
      // Marco catches special polo: Marco +50, Special Polo -10
      playersDb.updatePlayerScore(socketId, 50);
      playersDb.updatePlayerScore(poloId, -10);
      roundMessage = `El marco ${myUser.nickname} ha ganado, ${poloSelected.nickname} ha sido capturado`;
    } else {
      // Marco catches regular polo: Marco -10
      playersDb.updatePlayerScore(socketId, -10);
      roundMessage = `El marco ${myUser.nickname} ha perdido`;
    }

    // Give points to special polo if not caught
    const specialPolo = playersDb.findPlayersByRole("polo-especial")[0];
    if (specialPolo && specialPolo.id !== poloId) {
      // Special polo escaped: +10 points
      playersDb.updatePlayerScore(specialPolo.id, 10);
    }

    // Check for winner
    const winner = playersDb.getWinner();
    const updatedPlayers = playersDb.getAllPlayers();
    
    if (winner) {
      // Someone reached >= 100 points
      const sortedPlayers = playersDb.getPlayersSortedByScore();
      
      // Notify game clients about game over
      allPlayers.forEach((player) => {
        emitToSpecificClient(player.id, "notifyGameOver", {
          message: `¡${winner.nickname} ha alcanzado 100 puntos y es el ganador! ${roundMessage}`,
          players: updatedPlayers,
        });
      });
      
      // Emit final winner to results screen only
      emitEvent("notifyFinalWinner", {
        winner: winner.nickname,
        leaderboard: sortedPlayers,
      });
    } else {
      // Regular game over, update scores and continue
      allPlayers.forEach((player) => {
        emitToSpecificClient(player.id, "notifyGameOver", {
          message: roundMessage,
          players: updatedPlayers,
        });
      });
    }

    // Emit score update to results screen
    emitEvent("scoreUpdate", {
      players: updatedPlayers,
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  joinGame,
  startGame,
  notifyMarco,
  notifyPolo,
  selectPolo,
};
