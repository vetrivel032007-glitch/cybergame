/**
 * XP Calculator Service
 * Calculates XP earned based on difficulty, speed, streak, and hints
 */

const BASE_XP = {
  easy: 75,
  medium: 100,
  hard: 150,
  expert: 200
};

const STREAK_BONUS = {
  3: 50,
  5: 150,
  10: 300,
  15: 500,
  20: 750
};

const SPEED_BONUS_THRESHOLD = 10; // seconds
const SPEED_BONUS_XP = 50;
const HINT_PENALTY = 20;

function calculateXP({ difficulty, responseTime, streak, hintsUsed, correct }) {
  if (!correct) return 0;

  let xp = BASE_XP[difficulty] || 100;

  // Speed bonus for fast correct answers
  if (responseTime > 0 && responseTime <= SPEED_BONUS_THRESHOLD) {
    xp += SPEED_BONUS_XP;
  }

  // Streak bonuses
  for (const [threshold, bonus] of Object.entries(STREAK_BONUS).sort((a, b) => b[0] - a[0])) {
    if (streak >= parseInt(threshold)) {
      xp += bonus;
      break;
    }
  }

  // Hint penalty
  xp -= hintsUsed * HINT_PENALTY;

  return Math.max(xp, 10); // Minimum 10 XP for correct answer
}

function getXPForNextLevel(level) {
  const thresholds = [0, 500, 1500, 3500, 6500, 10000, 15000];
  if (level >= thresholds.length) return thresholds[thresholds.length - 1];
  return thresholds[level];
}

function getLevelFromXP(xp) {
  const thresholds = [0, 500, 1500, 3500, 6500, 10000, 15000];
  const titles = ['Cyber Rookie', 'Cyber Scout', 'Threat Hunter', 'Cyber Guardian', 'Cyber Defender', 'Security Master'];
  
  let level = 1;
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (xp >= thresholds[i]) {
      level = i + 1;
      break;
    }
  }
  level = Math.min(level, 6);
  return { level, title: titles[level - 1], nextLevelXP: thresholds[level] || null };
}

module.exports = { calculateXP, getXPForNextLevel, getLevelFromXP };
