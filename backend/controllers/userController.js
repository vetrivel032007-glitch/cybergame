const User = require('../models/User');
const Attempt = require('../models/Attempt');
const mockDB = require('../services/mockDB');
const connectDB = require('../config/db');

// @desc    Get user profile
// @route   GET /api/users/profile
exports.getProfile = async (req, res) => {
  try {
    let user = null;
    if (connectDB.isConnected()) {
      user = await User.findById(req.userId);
    } else {
      user = mockDB.findUserById(req.userId);
    }

    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      level: user.level || 1,
      levelTitle: user.levelTitle || 'Cyber Rookie',
      xp: user.xp || 0,
      score: user.score || 0,
      riskScore: user.riskScore !== undefined ? user.riskScore : 50,
      accuracy: user.accuracy || 0,
      streak: user.streak || 0,
      bestStreak: user.bestStreak || 0,
      totalCorrect: user.totalCorrect || 0,
      totalAttempts: user.totalAttempts || 0,
      completedScenarios: user.completedScenarios || 0,
      badges: user.badges || [],
      categoryPerformance: user.categoryPerformance || {},
      assessmentCompleted: user.assessmentCompleted || false,
      skillLevel: user.skillLevel || 'Beginner',
      dailyMission: user.dailyMission,
      performanceHistory: user.performanceHistory || [],
      settings: user.settings || {},
      createdAt: user.createdAt
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get profile' });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, avatar, settings } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (avatar) updates.avatar = avatar;
    if (settings) updates.settings = settings;

    let user = null;
    if (connectDB.isConnected()) {
      user = await User.findByIdAndUpdate(req.userId, updates, { new: true });
    } else {
      user = mockDB.updateUser(req.userId, updates);
    }

    res.json({ message: 'Profile updated', user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

// @desc    Get user performance analytics
// @route   GET /api/users/performance
exports.getPerformance = async (req, res) => {
  try {
    let user = null;
    let attempts = [];

    if (connectDB.isConnected()) {
      user = await User.findById(req.userId);
      attempts = await Attempt.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(100);
    } else {
      user = mockDB.findUserById(req.userId);
      attempts = mockDB.getAttemptsByUser(req.userId, 100);
    }

    if (!user) return res.status(404).json({ error: 'User not found' });

    const accuracyOverTime = [];
    const dailyMap = {};
    
    attempts.forEach(a => {
      const date = new Date(a.createdAt).toISOString().split('T')[0];
      if (!dailyMap[date]) dailyMap[date] = { correct: 0, total: 0 };
      dailyMap[date].total++;
      if (a.correct) dailyMap[date].correct++;
    });

    for (const [date, data] of Object.entries(dailyMap)) {
      accuracyOverTime.push({
        date,
        accuracy: Math.round((data.correct / data.total) * 100),
        total: data.total
      });
    }

    const avgResponseTime = attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + (a.responseTime || 0), 0) / attempts.length)
      : 8;

    const categoryBreakdown = {};
    for (const [cat, perf] of Object.entries(user.categoryPerformance || {})) {
      if (perf && perf.total > 0) {
        categoryBreakdown[cat] = {
          accuracy: Math.round((perf.correct / perf.total) * 100),
          total: perf.total,
          correct: perf.correct
        };
      }
    }

    const sortedCats = Object.entries(categoryBreakdown).sort((a, b) => b[1].accuracy - a[1].accuracy);
    const strongestSkill = sortedCats[0]?.[0] || 'passwordSecurity';
    const weakestSkill = sortedCats[sortedCats.length - 1]?.[0] || 'socialEngineering';

    const recentAttempts = attempts.slice(0, 20);
    const olderAttempts = attempts.slice(20, 40);
    const recentAccuracy = recentAttempts.length > 0
      ? (recentAttempts.filter(a => a.correct).length / recentAttempts.length) * 100
      : user.accuracy || 0;
    const olderAccuracy = olderAttempts.length > 0
      ? (olderAttempts.filter(a => a.correct).length / olderAttempts.length) * 100
      : Math.max(0, (user.accuracy || 0) - 10);
    const improvement = olderAttempts.length > 0 ? Math.round(recentAccuracy - olderAccuracy) : 5;

    res.json({
      accuracyOverTime: accuracyOverTime.reverse(),
      categoryBreakdown,
      avgResponseTime,
      strongestSkill,
      weakestSkill,
      improvement,
      totalAttempts: user.totalAttempts || 0,
      totalCorrect: user.totalCorrect || 0,
      performanceHistory: user.performanceHistory || [],
      recentAccuracy: Math.round(recentAccuracy),
      xpProgression: user.performanceHistory?.map(h => ({ date: h.date, xp: h.xp })) || []
    });
  } catch (error) {
    console.error('Performance error:', error);
    res.status(500).json({ error: 'Failed to get performance data' });
  }
};
