/**
 * Recommendation Engine Service
 * Generates personalized training recommendations based on user performance
 */

function generateRecommendations(user = {}) {
  const safeUser = user || {};
  const categories = ['phishing', 'scam', 'socialEngineering', 'maliciousLink', 'credentialTheft', 'passwordSecurity'];
  const recommendations = [];

  const catPerf = safeUser.categoryPerformance || {};

  // Analyze category performance
  const categoryAnalysis = categories.map(cat => {
    const perf = catPerf[cat] || { correct: 0, total: 0, accuracy: 0 };
    const accuracy = perf.total > 0 ? Math.round((perf.correct / perf.total) * 100) : 0;
    return { category: cat, accuracy, total: perf.total || 0, correct: perf.correct || 0 };
  });

  // Sort by accuracy (weakest first)
  categoryAnalysis.sort((a, b) => a.accuracy - b.accuracy);

  const categoryNames = {
    phishing: 'Phishing Detection',
    scam: 'Scam Identification',
    socialEngineering: 'Social Engineering Defense',
    maliciousLink: 'Malicious Link Detection',
    credentialTheft: 'Credential Theft Prevention',
    passwordSecurity: 'Password Security'
  };

  const difficultyForAccuracy = (acc) => {
    if (acc >= 85) return 'Expert';
    if (acc >= 70) return 'Hard';
    if (acc >= 50) return 'Medium';
    return 'Easy';
  };

  // Generate training recommendations
  for (const cat of categoryAnalysis) {
    if (cat.accuracy < 70 || cat.total < 3) {
      const priority = cat.accuracy < 50 ? 'high' : cat.accuracy < 70 ? 'medium' : 'low';
      recommendations.push({
        type: 'training',
        category: cat.category,
        title: `${categoryNames[cat.category]} Training`,
        description: cat.total === 0
          ? `You haven't tried any ${categoryNames[cat.category].toLowerCase()} scenarios yet. Start training to build this skill.`
          : `Your ${categoryNames[cat.category].toLowerCase()} accuracy is ${cat.accuracy}%. Complete more scenarios to improve.`,
        difficulty: difficultyForAccuracy(cat.accuracy),
        priority,
        currentAccuracy: cat.accuracy,
        scenariosCompleted: cat.total
      });
    }
  }

  // Risk-based recommendations
  if ((safeUser.riskScore || 0) > 60) {
    recommendations.unshift({
      type: 'risk',
      title: 'High Risk Alert',
      description: `Your cyber risk score is ${safeUser.riskScore}/100. Focus on your weakest areas to reduce your vulnerability.`,
      priority: 'high',
      weakAreas: categoryAnalysis.filter(c => c.accuracy < 60).map(c => categoryNames[c.category])
    });
  }

  // Streak recommendations
  if (safeUser.streak === 0 && (safeUser.completedScenarios || 0) > 0) {
    recommendations.push({
      type: 'streak',
      title: 'Build Your Streak',
      description: 'Your current streak is 0. Start a new streak by answering scenarios correctly.',
      priority: 'low'
    });
  }

  // Level-up recommendations
  try {
    const { getXPForNextLevel } = require('./xpCalculator');
    const nextLevelXP = getXPForNextLevel(safeUser.level || 1);
    if (nextLevelXP) {
      const xpNeeded = nextLevelXP - (safeUser.xp || 0);
      if (xpNeeded > 0 && xpNeeded < 500) {
        recommendations.push({
          type: 'levelup',
          title: 'Almost There!',
          description: `You need just ${xpNeeded} more XP to reach the next level. Keep going!`,
          priority: 'medium',
          xpNeeded
        });
      }
    }
  } catch (e) {
    // Non-critical
  }

  return recommendations.slice(0, 6);
}

function getDailyMission(user = {}) {
  const safeUser = user || {};
  const missions = [
    { description: 'Detect 5 phishing attempts', target: 5, category: 'phishing' },
    { description: 'Complete 3 social engineering scenarios', target: 3, category: 'socialEngineering' },
    { description: 'Identify 5 scam messages', target: 5, category: 'scam' },
    { description: 'Achieve a 5-answer streak', target: 5, category: 'streak' },
    { description: 'Complete 7 scenarios today', target: 7, category: 'any' },
    { description: 'Score 500 XP today', target: 500, category: 'xp' },
    { description: 'Detect 3 malicious links', target: 3, category: 'maliciousLink' },
    { description: 'Complete 3 credential theft scenarios', target: 3, category: 'credentialTheft' }
  ];

  const catPerf = safeUser.categoryPerformance || {};
  const weakCats = Object.entries(catPerf)
    .filter(([_, v]) => v && v.total > 0)
    .sort((a, b) => {
      const accA = a[1].total > 0 ? a[1].correct / a[1].total : 0;
      const accB = b[1].total > 0 ? b[1].correct / b[1].total : 0;
      return accA - accB;
    });

  if (weakCats.length > 0) {
    const weakCat = weakCats[0][0];
    const catMission = missions.find(m => m.category === weakCat);
    if (catMission) return { ...catMission, progress: 0, completed: false, date: new Date() };
  }

  const randomMission = missions[Math.floor(Math.random() * missions.length)];
  return { ...randomMission, progress: 0, completed: false, date: new Date() };
}

module.exports = { generateRecommendations, getDailyMission };
