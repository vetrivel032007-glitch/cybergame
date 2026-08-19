const Scenario = require('../models/Scenario');
const Attempt = require('../models/Attempt');
const User = require('../models/User');
const mockDB = require('../services/mockDB');
const connectDB = require('../config/db');
const { calculateXP, getLevelFromXP } = require('../services/xpCalculator');
const { checkNewBadges } = require('../services/badgeChecker');
const { predictRisk } = require('../services/mockAI');
const { getDailyMission } = require('../services/recommendationEngine');

// @desc    Submit answer
// @route   POST /api/game/answer
exports.submitAnswer = async (req, res) => {
  try {
    const { scenarioId, answer, responseTime = 0, hintsUsed = 0 } = req.body;
    const userId = req.userId;

    let scenario = null;
    let user = null;

    if (connectDB.isConnected()) {
      scenario = await Scenario.findById(scenarioId);
      user = await User.findById(userId);
    } else {
      scenario = mockDB.getScenarioById(scenarioId);
      user = mockDB.findUserById(userId);
    }

    if (!scenario) return res.status(404).json({ error: 'Scenario not found' });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const correct = answer === scenario.correctAnswer;

    // Update streak & counters
    if (correct) {
      user.streak = (user.streak || 0) + 1;
      user.bestStreak = Math.max(user.bestStreak || 0, user.streak);
      user.totalCorrect = (user.totalCorrect || 0) + 1;
    } else {
      user.streak = 0;
    }
    user.totalAttempts = (user.totalAttempts || 0) + 1;
    user.completedScenarios = (user.completedScenarios || 0) + 1;

    // Calculate XP
    const xpEarned = calculateXP({
      difficulty: scenario.difficulty || 'medium',
      responseTime,
      streak: user.streak,
      hintsUsed,
      correct
    });

    user.xp = (user.xp || 0) + xpEarned;
    user.score = (user.score || 0) + (correct ? 10 : 0);

    // Update level
    const levelInfo = getLevelFromXP(user.xp);
    user.level = levelInfo.level;
    user.levelTitle = levelInfo.title;

    // Update category performance
    const cat = scenario.category;
    if (!user.categoryPerformance) user.categoryPerformance = {};
    if (!user.categoryPerformance[cat]) {
      user.categoryPerformance[cat] = { correct: 0, total: 0, accuracy: 0 };
    }
    user.categoryPerformance[cat].total += 1;
    if (correct) user.categoryPerformance[cat].correct += 1;
    user.categoryPerformance[cat].accuracy = Math.round(
      (user.categoryPerformance[cat].correct / user.categoryPerformance[cat].total) * 100
    );

    // Update overall accuracy
    user.accuracy = Math.round((user.totalCorrect / user.totalAttempts) * 100);

    // Update risk score
    const riskResult = predictRisk({
      accuracy: user.accuracy,
      totalAttempts: user.totalAttempts,
      streak: user.streak,
      hintsUsed,
      categoryPerformance: user.categoryPerformance,
      completedScenarios: user.completedScenarios
    });
    user.riskScore = riskResult.riskScore;

    // Update daily mission
    if (user.dailyMission) {
      user.dailyMission.progress = (user.dailyMission.progress || 0) + 1;
      if (user.dailyMission.progress >= user.dailyMission.target) {
        user.dailyMission.completed = true;
      }
    }

    // Check for new badges
    if (!user.badges) user.badges = [];
    const newBadges = checkNewBadges(user);
    if (newBadges.length > 0) {
      user.badges.push(...newBadges);
    }

    // Add to performance history
    if (!user.performanceHistory) user.performanceHistory = [];
    const today = new Date().toISOString().split('T')[0];
    const historyEntry = user.performanceHistory.find(
      h => h.date && new Date(h.date).toISOString().split('T')[0] === today
    );
    if (historyEntry) {
      historyEntry.accuracy = user.accuracy;
      historyEntry.xp = user.xp;
      historyEntry.riskScore = user.riskScore;
      historyEntry.scenariosCompleted = user.completedScenarios;
    } else {
      user.performanceHistory.push({
        date: new Date(),
        accuracy: user.accuracy,
        xp: user.xp,
        riskScore: user.riskScore,
        scenariosCompleted: user.completedScenarios
      });
    }

    if (connectDB.isConnected()) {
      user.markModified('categoryPerformance');
      user.markModified('dailyMission');
      user.markModified('performanceHistory');
      await user.save();

      await Attempt.create({
        userId,
        scenarioId,
        answer,
        correct,
        responseTime,
        hintsUsed,
        xpEarned,
        difficulty: scenario.difficulty,
        category: scenario.category
      });
    } else {
      mockDB.createAttempt({
        userId,
        scenarioId,
        answer,
        correct,
        responseTime,
        hintsUsed,
        xpEarned,
        difficulty: scenario.difficulty,
        category: scenario.category
      });
    }

    res.json({
      correct,
      correctAnswer: scenario.correctAnswer,
      explanation: scenario.explanation,
      indicators: scenario.indicators || [],
      threatType: scenario.category,
      riskLevel: scenario.riskLevel || 'MEDIUM',
      xpEarned,
      totalXP: user.xp,
      streak: user.streak,
      level: user.level,
      levelTitle: user.levelTitle,
      newBadges,
      accuracy: user.accuracy,
      riskScore: user.riskScore,
      aiConfidence: Math.round(75 + Math.random() * 20)
    });
  } catch (error) {
    console.error('Submit answer error:', error);
    res.status(500).json({ error: 'Failed to submit answer: ' + error.message });
  }
};

// @desc    Submit assessment
// @route   POST /api/game/assessment
exports.submitAssessment = async (req, res) => {
  try {
    const { results } = req.body;
    const userId = req.userId;

    let user = null;
    if (connectDB.isConnected()) {
      user = await User.findById(userId);
    } else {
      user = mockDB.findUserById(userId);
    }

    if (!user) return res.status(404).json({ error: 'User not found' });

    let totalCorrect = 0;
    let totalTime = 0;

    for (const result of results) {
      let scenario = null;
      if (connectDB.isConnected()) {
        scenario = await Scenario.findById(result.scenarioId);
      } else {
        scenario = mockDB.getScenarioById(result.scenarioId);
      }

      if (!scenario) continue;

      const correct = result.answer === scenario.correctAnswer;
      if (correct) totalCorrect++;
      totalTime += result.responseTime || 0;

      const cat = scenario.category;
      if (!user.categoryPerformance) user.categoryPerformance = {};
      if (!user.categoryPerformance[cat]) {
        user.categoryPerformance[cat] = { correct: 0, total: 0, accuracy: 0 };
      }
      user.categoryPerformance[cat].total += 1;
      if (correct) user.categoryPerformance[cat].correct += 1;
      user.categoryPerformance[cat].accuracy = Math.round(
        (user.categoryPerformance[cat].correct / user.categoryPerformance[cat].total) * 100
      );

      if (connectDB.isConnected()) {
        await Attempt.create({
          userId,
          scenarioId: result.scenarioId,
          answer: result.answer,
          correct,
          responseTime: result.responseTime || 0,
          hintsUsed: result.hintsUsed || 0,
          xpEarned: correct ? 50 : 0,
          difficulty: scenario.difficulty,
          category: scenario.category
        });
      } else {
        mockDB.createAttempt({
          userId,
          scenarioId: result.scenarioId,
          answer: result.answer,
          correct,
          responseTime: result.responseTime || 0,
          hintsUsed: result.hintsUsed || 0,
          xpEarned: correct ? 50 : 0,
          difficulty: scenario.difficulty,
          category: scenario.category
        });
      }
    }

    const accuracy = Math.round((totalCorrect / results.length) * 100);
    const avgTime = Math.round(totalTime / results.length);

    let skillLevel = 'Beginner';
    if (accuracy >= 80) skillLevel = 'Advanced';
    else if (accuracy >= 50) skillLevel = 'Intermediate';

    const riskScore = Math.max(5, Math.min(95, Math.round(100 - accuracy * 0.8 - Math.min(results.length, 10) * 2)));

    user.assessmentCompleted = true;
    user.skillLevel = skillLevel;
    user.accuracy = accuracy;
    user.riskScore = riskScore;
    user.totalCorrect = totalCorrect;
    user.totalAttempts = results.length;
    user.completedScenarios = results.length;
    user.xp = totalCorrect * 50;
    user.score = totalCorrect * 10;
    user.dailyMission = getDailyMission(user);

    const levelInfo = getLevelFromXP(user.xp);
    user.level = levelInfo.level;
    user.levelTitle = levelInfo.title;

    if (connectDB.isConnected()) {
      user.markModified('categoryPerformance');
      await user.save();
    }

    const catEntries = Object.entries(user.categoryPerformance || {})
      .filter(([_, v]) => v.total > 0)
      .map(([cat, v]) => ({ category: cat, accuracy: Math.round((v.correct / v.total) * 100) }))
      .sort((a, b) => b.accuracy - a.accuracy);

    res.json({
      accuracy,
      skillLevel,
      riskScore: user.riskScore,
      totalCorrect,
      totalQuestions: results.length,
      avgResponseTime: avgTime,
      strongestCategory: catEntries[0]?.category || 'N/A',
      weakestCategory: catEntries[catEntries.length - 1]?.category || 'N/A',
      categoryBreakdown: catEntries,
      xpEarned: user.xp,
      level: user.level,
      levelTitle: user.levelTitle
    });
  } catch (error) {
    console.error('Assessment error:', error);
    res.status(500).json({ error: 'Failed to process assessment: ' + error.message });
  }
};

// @desc    Get game history
// @route   GET /api/game/history
exports.getHistory = async (req, res) => {
  try {
    const { limit = 20, page = 1 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    if (connectDB.isConnected()) {
      const attempts = await Attempt.find({ userId: req.userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('scenarioId', 'title type category difficulty');

      const total = await Attempt.countDocuments({ userId: req.userId });

      return res.json({
        attempts,
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit))
      });
    } else {
      const attempts = mockDB.getAttemptsByUser(req.userId, parseInt(limit));
      return res.json({
        attempts,
        total: attempts.length,
        page: 1,
        totalPages: 1
      });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to get history' });
  }
};
