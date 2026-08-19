const { classifyThreat, predictRisk, getMentorResponse } = require('../services/mockAI');
const { generateRecommendations } = require('../services/recommendationEngine');
const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';

// Try ML service first, fall back to mock
async function tryMLService(endpoint, data) {
  try {
    const response = await axios.post(`${ML_SERVICE_URL}${endpoint}`, data, { timeout: 3000 });
    return { ...response.data, source: 'ml_model' };
  } catch {
    return null;
  }
}

// @desc    Classify threat
// @route   POST /api/ai/classify
exports.classify = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Text is required' });

    // Try ML service
    const mlResult = await tryMLService('/classify', { text });
    if (mlResult) return res.json(mlResult);

    // Fall back to mock
    const result = classifyThreat(text);
    res.json({ ...result, source: 'mock_ai' });
  } catch (error) {
    console.error('Classify error:', error);
    res.status(500).json({ error: 'Classification failed' });
  }
};

// @desc    Predict risk
// @route   POST /api/ai/predict-risk
exports.predictRiskEndpoint = async (req, res) => {
  try {
    const user = req.user;
    const stats = {
      accuracy: user.accuracy,
      totalAttempts: user.totalAttempts,
      streak: user.streak,
      completedScenarios: user.completedScenarios,
      categoryPerformance: user.categoryPerformance
    };

    // Try ML service
    const mlResult = await tryMLService('/predict-risk', stats);
    if (mlResult) return res.json(mlResult);

    // Fall back to mock
    const result = predictRisk(stats);
    res.json({ ...result, source: 'mock_ai' });
  } catch (error) {
    console.error('Predict risk error:', error);
    res.status(500).json({ error: 'Risk prediction failed' });
  }
};

// @desc    Get recommendations
// @route   POST /api/ai/recommend
exports.recommend = async (req, res) => {
  try {
    const recommendations = generateRecommendations(req.user);
    res.json({ recommendations, source: 'recommendation_engine' });
  } catch (error) {
    console.error('Recommend error:', error);
    res.status(500).json({ error: 'Recommendation failed' });
  }
};

// @desc    AI Mentor chat
// @route   POST /api/ai/mentor
exports.mentor = async (req, res) => {
  try {
    const { question, language = 'en' } = req.body;
    if (!question) return res.status(400).json({ error: 'Question is required' });

    // Check for LLM API key
    const apiKey = process.env.LLM_API_KEY;
    if (apiKey && process.env.LLM_PROVIDER === 'gemini') {
      try {
        const response = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
          {
            contents: [{
              parts: [{
                text: `You are Cyber Mentor, an AI cybersecurity educator. Answer this cybersecurity question in ${language === 'ta' ? 'Tamil' : 'English'} in a simple, educational way. Keep the response concise (under 200 words). Question: ${question}`
              }]
            }]
          },
          { timeout: 10000 }
        );
        
        const aiText = response.data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (aiText) {
          return res.json({
            response: aiText,
            confidence: 90,
            source: 'gemini_ai',
            relatedTopics: ['What is phishing?', 'How to identify scams?', 'How to check a URL?']
          });
        }
      } catch (llmError) {
        console.warn('LLM API failed, using mock:', llmError.message);
      }
    }

    // Fall back to mock mentor
    const result = getMentorResponse(question, language);
    res.json(result);
  } catch (error) {
    console.error('Mentor error:', error);
    res.status(500).json({ error: 'Mentor service failed' });
  }
};
