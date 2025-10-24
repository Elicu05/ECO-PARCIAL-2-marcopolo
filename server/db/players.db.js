/**
 * Database service for player-related operations
 */

const { assignRoles } = require("../utils/helpers");

const players = [];

/**
 * Get all players
 * @returns {Array} Array of player objects
 */
const getAllPlayers = () => {
  return players;
};

/**
 * Add a new player
 * @param {string} nickname - Player's nickname
 * @param {string} socketId - Player's socket ID
 * @returns {Object} The created player
 */
const addPlayer = (nickname, socketId) => {
  const newPlayer = { id: socketId, nickname, score: 0 };
  players.push(newPlayer);
  return newPlayer;
};

/**
 * Find a player by their socket ID
 * @param {string} socketId - Player's socket ID
 * @returns {Object|null} Player object or null if not found
 */
const findPlayerById = (socketId) => {
  return players.find((player) => player.id === socketId) || null;
};

/**
 * Assign roles to all players
 * @returns {Array} Array of players with assigned roles
 */
const assignPlayerRoles = () => {
  const playersWithRoles = assignRoles(players);
  // Update the players array with the new values
  players.splice(0, players.length, ...playersWithRoles);
  return players;
};

/**
 * Find players by role
 * @param {string|Array} role - Role or array of roles to find
 * @returns {Array} Array of players with the specified role(s)
 */
const findPlayersByRole = (role) => {
  if (Array.isArray(role)) {
    return players.filter((player) => role.includes(player.role));
  }
  return players.filter((player) => player.role === role);
};

/**
 * Get all game data (includes players)
 * @returns {Object} Object containing players array
 */
const getGameData = () => {
  return { players };
};

/**
 * Update a player's score
 * @param {string} socketId - Player's socket ID
 * @param {number} points - Points to add (can be negative)
 * @returns {Object|null} Updated player object or null if not found
 */
const updatePlayerScore = (socketId, points) => {
  const player = findPlayerById(socketId);
  if (player) {
    player.score += points;
    return player;
  }
  return null;
};

/**
 * Reset all player scores
 * @returns {void}
 */
const resetAllScores = () => {
  players.forEach((player) => {
    player.score = 0;
  });
};

/**
 * Get winner (player with >= 100 points)
 * @returns {Object|null} Winner player object or null if no winner
 */
const getWinner = () => {
  return players.find((player) => player.score >= 100) || null;
};

/**
 * Get players sorted by score (descending)
 * @returns {Array} Array of players sorted by score
 */
const getPlayersSortedByScore = () => {
  return [...players].sort((a, b) => b.score - a.score);
};

/**
 * Get players sorted alphabetically
 * @returns {Array} Array of players sorted alphabetically
 */
const getPlayersSortedAlphabetically = () => {
  return [...players].sort((a, b) => a.nickname.localeCompare(b.nickname));
};

/**
 * Reset game data
 * @returns {void}
 */
const resetGame = () => {
  players.splice(0, players.length);
};

module.exports = {
  getAllPlayers,
  addPlayer,
  findPlayerById,
  assignPlayerRoles,
  findPlayersByRole,
  getGameData,
  resetGame,
  updatePlayerScore,
  resetAllScores,
  getWinner,
  getPlayersSortedByScore,
  getPlayersSortedAlphabetically,
};
