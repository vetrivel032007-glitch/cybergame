const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body } = require('express-validator');
const User = require('../models/User');
const mockDB = require('../services/mockDB');
const connectDB = require('../config/db');
const { getDailyMission } = require('../services/recommendationEngine');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'cyber_defender_jwt_secret_2024_sih', {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// @desc    Register user
// @route   POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (connectDB.isConnected()) {
      // MongoDB mode
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({ error: 'Email already registered.' });
      }

      const user = await User.create({
        name,
        email: email.toLowerCase(),
        password,
        dailyMission: getDailyMission({})
      });

      const token = generateToken(user._id);

      return res.status(201).json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          level: user.level,
          levelTitle: user.levelTitle,
          xp: user.xp,
          assessmentCompleted: user.assessmentCompleted
        }
      });
    } else {
      // In-Memory Fallback Mode
      const existingUser = mockDB.findUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: 'Email already registered.' });
      }

      const user = await mockDB.createUser({
        name,
        email,
        password,
        dailyMission: getDailyMission({})
      });

      const token = generateToken(user._id);

      return res.status(201).json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          level: user.level,
          levelTitle: user.levelTitle,
          xp: user.xp,
          assessmentCompleted: user.assessmentCompleted
        }
      });
    }
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed. ' + error.message });
  }
};

// Validation rules
exports.registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 50 }),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    let user = null;
    let isMatch = false;

    if (connectDB.isConnected()) {
      user = await User.findOne({ email: email.toLowerCase() }).select('+password');
      if (user) {
        isMatch = await user.comparePassword(password);
      }
    } else {
      user = mockDB.findUserByEmail(email);
      if (user) {
        isMatch = await bcrypt.compare(password, user.password);
      }
    }

    if (!user || !isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = generateToken(user._id);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        level: user.level,
        levelTitle: user.levelTitle,
        xp: user.xp,
        score: user.score,
        accuracy: user.accuracy,
        streak: user.streak,
        riskScore: user.riskScore,
        badges: user.badges || [],
        assessmentCompleted: user.assessmentCompleted || false,
        completedScenarios: user.completedScenarios || 0,
        categoryPerformance: user.categoryPerformance || {},
        dailyMission: user.dailyMission,
        skillLevel: user.skillLevel
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed. ' + error.message });
  }
};

exports.loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
];
