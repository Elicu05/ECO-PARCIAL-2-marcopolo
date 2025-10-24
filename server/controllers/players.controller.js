const playersDb = require("../db/players.db");
const { emitEvent } = require("../services/socket.service");

const getPlayers = async (req, res) => {
  try {
    const players = playersDb.getAllPlayers();
    res.status(200).json(players);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const resetScores = async (req, res) => {
  try {
    playersDb.resetAllScores();
    const players = playersDb.getAllPlayers();
    
    // Emit score update to all clients
    emitEvent("scoreUpdate", { players });
    emitEvent("gameReset", { players });
    
    res.status(200).json({ success: true, players });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getLeaderboard = async (req, res) => {
  try {
    const { sortBy } = req.query;
    let players;
    
    if (sortBy === "alphabetical") {
      players = playersDb.getPlayersSortedAlphabetically();
    } else {
      players = playersDb.getPlayersSortedByScore();
    }
    
    res.status(200).json(players);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getPlayers,
  resetScores,
  getLeaderboard,
};
