const Scenario = require('../models/Scenario');
const mockDB = require('../services/mockDB');
const connectDB = require('../config/db');
const { selectScenarioParams } = require('../services/adaptiveDifficulty');

// @desc    Get scenarios (adaptive)
// @route   GET /api/scenarios
exports.getScenarios = async (req, res) => {
  try {
    const { category, difficulty, limit = 10, assessment } = req.query;

    if (connectDB.isConnected()) {
      const filter = { isActive: true };

      if (assessment === 'true') {
        const categories = ['phishing', 'scam', 'socialEngineering', 'maliciousLink', 'credentialTheft', 'passwordSecurity', 'safe'];
        const scenarios = [];
        
        for (const cat of categories) {
          const catScenarios = await Scenario.find({ ...filter, category: cat, difficulty: { $in: ['easy', 'medium'] } })
            .limit(2)
            .select('-correctAnswer -explanation -indicators');
          scenarios.push(...catScenarios);
        }

        const shuffled = scenarios.sort(() => Math.random() - 0.5).slice(0, 10);
        return res.json(shuffled);
      }

      if (req.user && !category && !difficulty) {
        const params = selectScenarioParams(req.user);
        filter.category = params.category;
        filter.difficulty = params.difficulty;
      } else {
        if (category) filter.category = category;
        if (difficulty) filter.difficulty = difficulty;
      }

      let scenarios = await Scenario.find(filter)
        .limit(parseInt(limit))
        .sort({ createdAt: -1 });

      if (scenarios.length === 0) {
        scenarios = await Scenario.find({ isActive: true }).limit(parseInt(limit));
      }

      const safeScenarios = scenarios.map(s => {
        const obj = s.toObject ? s.toObject() : { ...s };
        delete obj.correctAnswer;
        delete obj.explanation;
        delete obj.indicators;
        return obj;
      });

      return res.json(safeScenarios);
    } else {
      // In-Memory Mode
      let allScenarios = mockDB.getScenarios({ isActive: true });

      if (assessment === 'true') {
        const categories = ['phishing', 'scam', 'socialEngineering', 'maliciousLink', 'credentialTheft', 'passwordSecurity', 'safe'];
        const selected = [];
        for (const cat of categories) {
          const matching = allScenarios.filter(s => s.category === cat);
          selected.push(...matching.slice(0, 2));
        }
        const shuffled = selected.sort(() => Math.random() - 0.5).slice(0, 10).map(s => {
          const safe = { ...s };
          delete safe.correctAnswer;
          delete safe.explanation;
          delete safe.indicators;
          return safe;
        });
        return res.json(shuffled);
      }

      let filtered = allScenarios;
      if (req.user && !category && !difficulty) {
        const params = selectScenarioParams(req.user);
        const matchCat = allScenarios.filter(s => s.category === params.category);
        if (matchCat.length > 0) filtered = matchCat;
      } else {
        if (category) filtered = filtered.filter(s => s.category === category);
        if (difficulty) filtered = filtered.filter(s => s.difficulty === difficulty);
      }

      if (filtered.length === 0) filtered = allScenarios;

      // Random pick from matching
      const shuffled = filtered.sort(() => Math.random() - 0.5).slice(0, parseInt(limit));
      const safeScenarios = shuffled.map(s => {
        const safe = { ...s };
        delete safe.correctAnswer;
        delete safe.explanation;
        delete safe.indicators;
        return safe;
      });

      return res.json(safeScenarios);
    }
  } catch (error) {
    console.error('Get scenarios error:', error);
    res.status(500).json({ error: 'Failed to get scenarios' });
  }
};

// @desc    Get single scenario
// @route   GET /api/scenarios/:id
exports.getScenario = async (req, res) => {
  try {
    let scenario = null;
    if (connectDB.isConnected()) {
      scenario = await Scenario.findById(req.params.id);
    } else {
      scenario = mockDB.getScenarioById(req.params.id);
    }

    if (!scenario) return res.status(404).json({ error: 'Scenario not found' });

    const obj = scenario.toObject ? scenario.toObject() : { ...scenario };
    if (req.user?.role !== 'admin') {
      delete obj.correctAnswer;
      delete obj.explanation;
      delete obj.indicators;
    }

    res.json(obj);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get scenario' });
  }
};

// @desc    Create scenario (admin)
// @route   POST /api/scenarios
exports.createScenario = async (req, res) => {
  try {
    let scenario = null;
    if (connectDB.isConnected()) {
      scenario = await Scenario.create(req.body);
    } else {
      scenario = mockDB.createScenario(req.body);
    }
    res.status(201).json(scenario);
  } catch (error) {
    console.error('Create scenario error:', error);
    res.status(500).json({ error: 'Failed to create scenario' });
  }
};

// @desc    Update scenario (admin)
// @route   PUT /api/scenarios/:id
exports.updateScenario = async (req, res) => {
  try {
    let scenario = null;
    if (connectDB.isConnected()) {
      scenario = await Scenario.findByIdAndUpdate(req.params.id, req.body, { new: true });
    } else {
      scenario = mockDB.updateScenario(req.params.id, req.body);
    }
    if (!scenario) return res.status(404).json({ error: 'Scenario not found' });
    res.json(scenario);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update scenario' });
  }
};

// @desc    Delete scenario (admin)
// @route   DELETE /api/scenarios/:id
exports.deleteScenario = async (req, res) => {
  try {
    let success = false;
    if (connectDB.isConnected()) {
      const deleted = await Scenario.findByIdAndDelete(req.params.id);
      success = !!deleted;
    } else {
      success = mockDB.deleteScenario(req.params.id);
    }
    if (!success) return res.status(404).json({ error: 'Scenario not found' });
    res.json({ message: 'Scenario deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete scenario' });
  }
};
