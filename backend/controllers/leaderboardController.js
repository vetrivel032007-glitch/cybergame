const User = require('../models/User');
const mockDB = require('../services/mockDB');
const connectDB = require('../config/db');

// @desc    Get leaderboard
// @route   GET /api/leaderboard
exports.getLeaderboard = async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    let users = [];

    if (connectDB.isConnected()) {
      users = await User.find({ role: 'user' })
        .sort({ xp: -1, accuracy: -1 })
        .limit(parseInt(limit))
        .select('name level levelTitle xp score accuracy completedScenarios avatar badges');
    } else {
      users = mockDB.users
        .filter(u => u.role === 'user')
        .sort((a, b) => (b.xp || 0) - (a.xp || 0))
        .slice(0, parseInt(limit));
    }

    const leaderboard = users.map((user, index) => ({
      rank: index + 1,
      id: user._id,
      name: user.name,
      level: user.level || 1,
      levelTitle: user.levelTitle || 'Cyber Rookie',
      xp: user.xp || 0,
      score: user.score || 0,
      accuracy: user.accuracy || 0,
      completedScenarios: user.completedScenarios || 0,
      avatar: user.avatar || 'default',
      badgeCount: user.badges?.length || 0
    }));

    let userRank = null;
    if (req.user) {
      const idx = leaderboard.findIndex(u => u.id.toString() === req.userId.toString());
      if (idx !== -1) {
        userRank = idx + 1;
      }
    }

    res.json({ leaderboard, userRank, total: leaderboard.length });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ error: 'Failed to get leaderboard' });
  }
};
