const mongoose = require('mongoose');

const scenarioSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['email', 'sms', 'website', 'social', 'popup', 'password', 'notification'],
    required: true
  },
  category: {
    type: String,
    enum: ['phishing', 'scam', 'socialEngineering', 'maliciousLink', 'credentialTheft', 'passwordSecurity', 'safe'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard', 'expert'],
    default: 'medium'
  },
  content: {
    sender: { type: String, default: '' },
    senderEmail: { type: String, default: '' },
    subject: { type: String, default: '' },
    body: { type: String, required: true },
    url: { type: String, default: '' },
    buttonText: { type: String, default: '' },
    timestamp: { type: String, default: '' },
    platform: { type: String, default: '' },
    attachments: [String]
  },
  correctAnswer: {
    type: String,
    enum: ['safe', 'suspicious', 'dangerous'],
    required: true
  },
  explanation: {
    type: String,
    required: true
  },
  indicators: [{
    type: String
  }],
  hints: [{
    text: String,
    cost: { type: Number, default: 20 }
  }],
  xpReward: {
    type: Number,
    default: 100
  },
  riskLevel: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'MEDIUM'
  },
  senderInfo: {
    legitimate: { type: Boolean, default: false },
    details: String
  },
  linkInfo: {
    safe: { type: Boolean, default: false },
    details: String,
    actualDomain: String,
    displayedDomain: String
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient querying
scenarioSchema.index({ category: 1, difficulty: 1, isActive: 1 });

module.exports = mongoose.model('Scenario', scenarioSchema);
