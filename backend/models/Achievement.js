const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  badge: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    default: '🏅'
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    default: 'general'
  },
  earnedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

achievementSchema.index({ userId: 1 });

module.exports = mongoose.model('Achievement', achievementSchema);
