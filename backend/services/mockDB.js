const bcrypt = require('bcryptjs');
const scenariosData = require('../data/scenariosData');

// In-Memory Database Store
class MockDatabase {
  constructor() {
    this.users = [];
    this.scenarios = [...scenariosData];
    this.attempts = [];
    this.achievements = [];
    this.initDefaultUsers();
  }

  async initDefaultUsers() {
    const hashedDemoPw = await bcrypt.hash('demo1234', 10);
    const hashedAdminPw = await bcrypt.hash('admin1234', 10);

    this.users = [
      {
        _id: 'user_demo_arun',
        name: 'Arun Kumar',
        email: 'arun@demo.com',
        password: hashedDemoPw,
        role: 'user',
        level: 4,
        levelTitle: 'Cyber Guardian',
        xp: 4250,
        score: 420,
        riskScore: 42,
        accuracy: 78,
        streak: 3,
        bestStreak: 8,
        totalCorrect: 39,
        totalAttempts: 50,
        completedScenarios: 50,
        assessmentCompleted: true,
        skillLevel: 'Intermediate',
        badges: [
          { name: 'First Blood', icon: '🩸', description: 'Completed your first scenario', category: 'general' },
          { name: 'Phishing Hunter', icon: '🎣', description: 'Correctly identified 10 phishing attempts', category: 'phishing' },
          { name: 'Scenario Veteran', icon: '🎖️', description: 'Completed 25 scenarios', category: 'general' },
          { name: 'Sharp Eye', icon: '👁️', description: 'Achieved 80% accuracy', category: 'general' }
        ],
        categoryPerformance: {
          phishing: { correct: 12, total: 14, accuracy: 86 },
          scam: { correct: 7, total: 10, accuracy: 70 },
          socialEngineering: { correct: 4, total: 9, accuracy: 44 },
          maliciousLink: { correct: 6, total: 7, accuracy: 86 },
          credentialTheft: { correct: 5, total: 6, accuracy: 83 },
          passwordSecurity: { correct: 4, total: 4, accuracy: 100 },
          safe: { correct: 1, total: 0, accuracy: 0 }
        },
        dailyMission: {
          description: 'Complete 3 social engineering scenarios',
          target: 3,
          progress: 1,
          completed: false,
          date: new Date()
        },
        performanceHistory: [
          { date: new Date(Date.now() - 6 * 86400000), accuracy: 65, xp: 1200, riskScore: 62, scenariosCompleted: 15 },
          { date: new Date(Date.now() - 5 * 86400000), accuracy: 68, xp: 1800, riskScore: 58, scenariosCompleted: 22 },
          { date: new Date(Date.now() - 4 * 86400000), accuracy: 72, xp: 2500, riskScore: 52, scenariosCompleted: 30 },
          { date: new Date(Date.now() - 3 * 86400000), accuracy: 74, xp: 3100, riskScore: 48, scenariosCompleted: 37 },
          { date: new Date(Date.now() - 2 * 86400000), accuracy: 76, xp: 3600, riskScore: 45, scenariosCompleted: 43 },
          { date: new Date(Date.now() - 1 * 86400000), accuracy: 77, xp: 4000, riskScore: 43, scenariosCompleted: 47 },
          { date: new Date(), accuracy: 78, xp: 4250, riskScore: 42, scenariosCompleted: 50 }
        ],
        settings: { language: 'en', notifications: true, soundEffects: true },
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: 'user_admin_master',
        name: 'Admin',
        email: 'admin@cyberdefender.com',
        password: hashedAdminPw,
        role: 'admin',
        level: 6,
        levelTitle: 'Security Master',
        xp: 15000,
        score: 1500,
        accuracy: 95,
        riskScore: 10,
        completedScenarios: 100,
        assessmentCompleted: true,
        skillLevel: 'Advanced',
        badges: [],
        categoryPerformance: {},
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
  }

  // User methods
  findUserByEmail(email) {
    return this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id) {
    return this.users.find(u => u._id.toString() === id.toString());
  }

  async createUser({ name, email, password, role = 'user', dailyMission }) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      _id: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
      level: 1,
      levelTitle: 'Cyber Rookie',
      xp: 0,
      score: 0,
      riskScore: 50,
      accuracy: 0,
      streak: 0,
      bestStreak: 0,
      totalCorrect: 0,
      totalAttempts: 0,
      completedScenarios: 0,
      badges: [],
      categoryPerformance: {
        phishing: { correct: 0, total: 0, accuracy: 0 },
        scam: { correct: 0, total: 0, accuracy: 0 },
        socialEngineering: { correct: 0, total: 0, accuracy: 0 },
        maliciousLink: { correct: 0, total: 0, accuracy: 0 },
        credentialTheft: { correct: 0, total: 0, accuracy: 0 },
        passwordSecurity: { correct: 0, total: 0, accuracy: 0 },
        safe: { correct: 0, total: 0, accuracy: 0 }
      },
      assessmentCompleted: false,
      skillLevel: 'Beginner',
      dailyMission: dailyMission || { description: 'Detect 5 phishing attempts', target: 5, progress: 0, completed: false, date: new Date() },
      performanceHistory: [],
      settings: { language: 'en', notifications: true, soundEffects: true },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.users.push(user);
    return user;
  }

  updateUser(id, updates) {
    const user = this.findUserById(id);
    if (!user) return null;
    Object.assign(user, updates, { updatedAt: new Date() });
    return user;
  }

  // Scenario methods
  getScenarios(filter = {}) {
    let result = [...this.scenarios];
    if (filter.category) {
      result = result.filter(s => s.category === filter.category);
    }
    if (filter.difficulty) {
      result = result.filter(s => s.difficulty === filter.difficulty);
    }
    if (filter.isActive !== undefined) {
      result = result.filter(s => s.isActive === filter.isActive);
    }
    return result;
  }

  getScenarioById(id) {
    return this.scenarios.find(s => s._id.toString() === id.toString());
  }

  createScenario(data) {
    const scenario = {
      _id: 'sc_' + Date.now(),
      isActive: true,
      ...data,
      createdAt: new Date()
    };
    this.scenarios.push(scenario);
    return scenario;
  }

  updateScenario(id, data) {
    const sc = this.getScenarioById(id);
    if (!sc) return null;
    Object.assign(sc, data);
    return sc;
  }

  deleteScenario(id) {
    const index = this.scenarios.findIndex(s => s._id.toString() === id.toString());
    if (index !== -1) {
      this.scenarios.splice(index, 1);
      return true;
    }
    return false;
  }

  // Attempt methods
  createAttempt(data) {
    const attempt = {
      _id: 'att_' + Date.now(),
      ...data,
      createdAt: new Date()
    };
    this.attempts.push(attempt);
    return attempt;
  }

  getAttemptsByUser(userId, limit = 100) {
    return this.attempts
      .filter(a => a.userId.toString() === userId.toString())
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, limit);
  }
}

const mockDB = new MockDatabase();
module.exports = mockDB;
