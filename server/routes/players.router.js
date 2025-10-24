const express = require('express');
const playersController = require('../controllers/players.controller');
const router = express.Router();

// Define routes and link them to controller methods
router.get('/players', playersController.getPlayers);
router.post('/reset-scores', playersController.resetScores);
router.get('/leaderboard', playersController.getLeaderboard);

module.exports = router;