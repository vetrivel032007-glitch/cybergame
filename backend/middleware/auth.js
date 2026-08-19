const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mockDB = require('../services/mockDB');
const connectDB = require('../config/db');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyber_defender_jwt_secret_2024_sih');
    
    let user = null;
    if (connectDB.isConnected()) {
      user = await User.findById(decoded.id);
    } else {
      user = mockDB.findUserById(decoded.id);
    }

    if (!user) {
      return res.status(401).json({ error: 'User not found or session expired.' });
    }

    req.user = user;
    req.userId = user._id;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired. Please login again.' });
    }
    res.status(401).json({ error: 'Invalid token.' });
  }
};

module.exports = auth;
