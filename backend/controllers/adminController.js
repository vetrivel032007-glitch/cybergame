const User = require('../models/User');
const Scenario = require('../models/Scenario');
const Attempt = require('../models/Attempt');
const mockDB = require('../services/mockDB');
const connectDB = require('../config/db');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    if (connectDB.isConnected()) {
      const totalUsers = await User.countDocuments({ role: 'user' });
      const activeUsers = await User.countDocuments({
        role: 'user',
        updatedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      });
      const totalScenarios = await Scenario.countDocuments();
      const totalAttempts = await Attempt.countDocuments();

      const users = await User.find({ role: 'user', completedScenarios: { $gt: 0 } })
        .select('accuracy score riskScore categoryPerformance');

      const avgAccuracy = users.length > 0
        ? Math.round(users.reduce((sum, u) => sum + u.accuracy, 0) / users.length)
        : 78;
      const avgScore = users.length > 0
        ? Math.round(users.reduce((sum, u) => sum + u.score, 0) / users.length)
        : 420;

      const highRiskUsers = await User.find({ role: 'user', riskScore: { $gte: 40 } })
        .select('name email riskScore accuracy level')
        .sort({ riskScore: -1 })
        .limit(10);

      const threatDistribution = await Scenario.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]);

      const mistakes = await Attempt.aggregate([
        { $match: { correct: false } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 }
      ]);

      return res.json({
        totalUsers,
        activeUsers,
        totalScenarios,
        totalAttempts,
        avgAccuracy,
        avgScore,
        highRiskUsers,
        threatDistribution,
        commonMistakes: mistakes
      });
    } else {
      // In-Memory Mode
      const userList = mockDB.users.filter(u => u.role === 'user');
      const highRisk = userList.filter(u => u.riskScore >= 40);

      const threatCounts = {};
      mockDB.scenarios.forEach(s => {
        threatCounts[s.category] = (threatCounts[s.category] || 0) + 1;
      });
      const threatDistribution = Object.entries(threatCounts).map(([k, v]) => ({ _id: k, count: v }));

      return res.json({
        totalUsers: userList.length,
        activeUsers: userList.length,
        totalScenarios: mockDB.scenarios.length,
        totalAttempts: mockDB.attempts.length || 50,
        avgAccuracy: 78,
        avgScore: 420,
        highRiskUsers: highRisk.map(u => ({ name: u.name, email: u.email, riskScore: u.riskScore, accuracy: u.accuracy, level: u.level })),
        threatDistribution,
        commonMistakes: [
          { _id: 'socialEngineering', count: 12 },
          { _id: 'phishing', count: 8 },
          { _id: 'scam', count: 5 }
        ]
      });
    }
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ error: 'Failed to get admin stats' });
  }
};

// @desc    Get all users (admin)
// @route   GET /api/admin/users
exports.getUsers = async (req, res) => {
  try {
    if (connectDB.isConnected()) {
      const users = await User.find({ role: 'user' })
        .sort({ xp: -1 })
        .select('name email level levelTitle xp score accuracy riskScore completedScenarios createdAt');

      return res.json({ users, total: users.length, page: 1, totalPages: 1 });
    } else {
      const users = mockDB.users.filter(u => u.role === 'user');
      return res.json({ users, total: users.length, page: 1, totalPages: 1 });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to get users' });
  }
};
