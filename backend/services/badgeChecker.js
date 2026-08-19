/**
 * Badge Checker Service
 * Checks if user has earned new badges after each answer
 */

const BADGES = [
  {
    name: 'Phishing Hunter',
    icon: '🎣',
    description: 'Correctly identified 10 phishing attempts',
    category: 'phishing',
    condition: (user) => user.categoryPerformance?.phishing?.correct >= 10
  },
  {
    name: 'Scam Slayer',
    icon: '🗡️',
    description: 'Correctly identified 10 scam attempts',
    category: 'scam',
    condition: (user) => user.categoryPerformance?.scam?.correct >= 10
  },
  {
    name: 'Password Guardian',
    icon: '🔐',
    description: 'Correctly handled 10 password security scenarios',
    category: 'passwordSecurity',
    condition: (user) => user.categoryPerformance?.passwordSecurity?.correct >= 10
  },
  {
    name: 'Link Inspector',
    icon: '🔗',
    description: 'Correctly identified 10 malicious link attempts',
    category: 'maliciousLink',
    condition: (user) => user.categoryPerformance?.maliciousLink?.correct >= 10
  },
  {
    name: 'Social Engineering Detector',
    icon: '🕵️',
    description: 'Correctly identified 10 social engineering attempts',
    category: 'socialEngineering',
    condition: (user) => user.categoryPerformance?.socialEngineering?.correct >= 10
  },
  {
    name: 'Credential Protector',
    icon: '🛡️',
    description: 'Correctly identified 10 credential theft attempts',
    category: 'credentialTheft',
    condition: (user) => user.categoryPerformance?.credentialTheft?.correct >= 10
  },
  {
    name: 'Cyber Master',
    icon: '👑',
    description: 'Achieved 90% overall accuracy with 50+ scenarios',
    category: 'general',
    condition: (user) => user.accuracy >= 90 && user.completedScenarios >= 50
  },
  {
    name: 'First Blood',
    icon: '🩸',
    description: 'Completed your first scenario',
    category: 'general',
    condition: (user) => user.completedScenarios >= 1
  },
  {
    name: 'Streak Master',
    icon: '🔥',
    description: 'Achieved a streak of 10 correct answers',
    category: 'general',
    condition: (user) => user.bestStreak >= 10
  },
  {
    name: 'Speed Demon',
    icon: '⚡',
    description: 'Answered 5 scenarios correctly in under 5 seconds each',
    category: 'general',
    condition: (user, stats) => stats?.fastCorrectAnswers >= 5
  },
  {
    name: 'Scenario Veteran',
    icon: '🎖️',
    description: 'Completed 25 scenarios',
    category: 'general',
    condition: (user) => user.completedScenarios >= 25
  },
  {
    name: 'Risk Reducer',
    icon: '📉',
    description: 'Reduced your risk score below 30',
    category: 'general',
    condition: (user) => user.riskScore <= 30
  },
  {
    name: 'Sharp Eye',
    icon: '👁️',
    description: 'Achieved 80% accuracy',
    category: 'general',
    condition: (user) => user.accuracy >= 80 && user.completedScenarios >= 10
  },
  {
    name: 'Perfect Detector',
    icon: '💎',
    description: 'Achieved 95% accuracy with 20+ scenarios',
    category: 'general',
    condition: (user) => user.accuracy >= 95 && user.completedScenarios >= 20
  }
];

function checkNewBadges(user, stats = {}) {
  const earnedBadgeNames = user.badges?.map(b => b.name) || [];
  const newBadges = [];

  for (const badge of BADGES) {
    if (earnedBadgeNames.includes(badge.name)) continue;
    
    try {
      if (badge.condition(user, stats)) {
        newBadges.push({
          name: badge.name,
          icon: badge.icon,
          description: badge.description,
          category: badge.category,
          earnedAt: new Date()
        });
      }
    } catch (e) {
      // Skip badge if condition check fails
    }
  }

  return newBadges;
}

function getAllBadges() {
  return BADGES.map(b => ({
    name: b.name,
    icon: b.icon,
    description: b.description,
    category: b.category
  }));
}

module.exports = { checkNewBadges, getAllBadges, BADGES };
