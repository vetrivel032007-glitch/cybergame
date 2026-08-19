/**
 * Adaptive Difficulty Service
 * Selects scenarios based on user's performance profile
 */

function getDifficultyForCategory(categoryPerf, overallAccuracy) {
  const catAccuracy = categoryPerf?.total > 0 
    ? (categoryPerf.correct / categoryPerf.total) * 100 
    : overallAccuracy;

  if (catAccuracy >= 90) return 'expert';
  if (catAccuracy >= 75) return 'hard';
  if (catAccuracy >= 50) return 'medium';
  return 'easy';
}

function selectScenarioParams(user) {
  const categories = ['phishing', 'scam', 'socialEngineering', 'maliciousLink', 'credentialTheft', 'passwordSecurity', 'safe'];
  
  // Find weakest categories (prioritize training on weaknesses)
  const categoryScores = categories.map(cat => {
    const perf = user.categoryPerformance?.[cat] || { correct: 0, total: 0 };
    const accuracy = perf.total > 0 ? (perf.correct / perf.total) * 100 : 50;
    return { category: cat, accuracy, total: perf.total };
  });

  // Sort: lowest accuracy first, then least attempted
  categoryScores.sort((a, b) => {
    if (Math.abs(a.accuracy - b.accuracy) > 10) return a.accuracy - b.accuracy;
    return a.total - b.total;
  });

  // Weighted random selection favoring weak categories
  const weights = categoryScores.map((_, i) => Math.max(1, categories.length - i));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  let random = Math.random() * totalWeight;
  
  let selectedCategory = categoryScores[0].category;
  for (let i = 0; i < weights.length; i++) {
    random -= weights[i];
    if (random <= 0) {
      selectedCategory = categoryScores[i].category;
      break;
    }
  }

  const catPerf = user.categoryPerformance?.[selectedCategory] || { correct: 0, total: 0 };
  const difficulty = getDifficultyForCategory(catPerf, user.accuracy || 50);

  return {
    category: selectedCategory,
    difficulty,
    weakestCategories: categoryScores.slice(0, 3).map(c => c.category),
    performanceProfile: categoryScores
  };
}

function getRecommendedDifficulty(user) {
  if (!user.assessmentCompleted) return 'easy';
  
  const acc = user.accuracy || 0;
  const scenarios = user.completedScenarios || 0;

  if (acc >= 90 && scenarios >= 20) return 'expert';
  if (acc >= 75 && scenarios >= 10) return 'hard';
  if (acc >= 50 && scenarios >= 5) return 'medium';
  return 'easy';
}

module.exports = { selectScenarioParams, getRecommendedDifficulty, getDifficultyForCategory };
