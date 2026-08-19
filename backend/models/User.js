const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: 50
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  avatar: {
    type: String,
    default: 'default'
  },
  level: {
    type: Number,
    default: 1
  },
  levelTitle: {
    type: String,
    default: 'Cyber Rookie'
  },
  xp: {
    type: Number,
    default: 0
  },
  score: {
    type: Number,
    default: 0
  },
  riskScore: {
    type: Number,
    default: 50
  },
  accuracy: {
    type: Number,
    default: 0
  },
  streak: {
    type: Number,
    default: 0
  },
  bestStreak: {
    type: Number,
    default: 0
  },
  totalCorrect: {
    type: Number,
    default: 0
  },
  totalAttempts: {
    type: Number,
    default: 0
  },
  completedScenarios: {
    type: Number,
    default: 0
  },
  badges: [{
    name: String,
    icon: String,
    description: String,
    category: String,
    earnedAt: { type: Date, default: Date.now }
  }],
  categoryPerformance: {
    phishing: { correct: { type: Number, default: 0 }, total: { type: Number, default: 0 }, accuracy: { type: Number, default: 0 } },
    scam: { correct: { type: Number, default: 0 }, total: { type: Number, default: 0 }, accuracy: { type: Number, default: 0 } },
    socialEngineering: { correct: { type: Number, default: 0 }, total: { type: Number, default: 0 }, accuracy: { type: Number, default: 0 } },
    maliciousLink: { correct: { type: Number, default: 0 }, total: { type: Number, default: 0 }, accuracy: { type: Number, default: 0 } },
    credentialTheft: { correct: { type: Number, default: 0 }, total: { type: Number, default: 0 }, accuracy: { type: Number, default: 0 } },
    passwordSecurity: { correct: { type: Number, default: 0 }, total: { type: Number, default: 0 }, accuracy: { type: Number, default: 0 } },
    safe: { correct: { type: Number, default: 0 }, total: { type: Number, default: 0 }, accuracy: { type: Number, default: 0 } }
  },
  assessmentCompleted: {
    type: Boolean,
    default: false
  },
  skillLevel: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  dailyMission: {
    description: String,
    target: { type: Number, default: 5 },
    progress: { type: Number, default: 0 },
    completed: { type: Boolean, default: false },
    date: { type: Date, default: Date.now }
  },
  performanceHistory: [{
    date: { type: Date, default: Date.now },
    accuracy: Number,
    xp: Number,
    riskScore: Number,
    scenariosCompleted: Number
  }],
  settings: {
    language: { type: String, default: 'en' },
    notifications: { type: Boolean, default: true },
    soundEffects: { type: Boolean, default: true }
  }
}, {
  timestamps: true
});

// Hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Calculate level from XP
userSchema.methods.calculateLevel = function() {
  const levelThresholds = [0, 500, 1500, 3500, 6500, 10000, 15000];
  const levelTitles = ['Cyber Rookie', 'Cyber Scout', 'Threat Hunter', 'Cyber Guardian', 'Cyber Defender', 'Security Master'];
  
  let level = 1;
  for (let i = levelThresholds.length - 1; i >= 0; i--) {
    if (this.xp >= levelThresholds[i]) {
      level = i + 1;
      break;
    }
  }
  
  this.level = Math.min(level, 6);
  this.levelTitle = levelTitles[this.level - 1] || 'Security Master';
  return this.level;
};

// Update accuracy
userSchema.methods.updateAccuracy = function() {
  if (this.totalAttempts > 0) {
    this.accuracy = Math.round((this.totalCorrect / this.totalAttempts) * 100);
  }
};

module.exports = mongoose.model('User', userSchema);
