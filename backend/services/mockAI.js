/**
 * Mock AI Service
 * Provides fallback AI capabilities when ML service or LLM API is unavailable
 */

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// THREAT CLASSIFIER (Mock)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const THREAT_KEYWORDS = {
  phishing: {
    keywords: ['verify', 'account', 'suspended', 'confirm', 'update your', 'click here', 'login', 'password', 'expire', 'unauthorized', 'unusual activity', 'verify your identity', 'secure your account'],
    weight: 0.85
  },
  scam: {
    keywords: ['congratulations', 'winner', 'prize', 'lottery', 'free', 'gift card', 'million', 'inheritance', 'nigeria', 'won', 'claim', 'limited time', 'act now', 'exclusive offer'],
    weight: 0.80
  },
  socialEngineering: {
    keywords: ['urgent', 'help', 'boss', 'ceo', 'wire transfer', 'confidential', 'trust me', 'between us', 'favor', 'personal request', 'don\'t tell', 'immediate action'],
    weight: 0.78
  },
  maliciousLink: {
    keywords: ['bit.ly', 'tinyurl', 'click', 'download', 'attachment', '.exe', '.zip', 'install', 'update', 'plugin', 'software', 'driver'],
    weight: 0.82
  },
  credentialTheft: {
    keywords: ['username', 'password', 'login', 'sign in', 'credentials', 'ssn', 'social security', 'bank account', 'credit card', 'cvv', 'pin', 'otp'],
    weight: 0.88
  },
  passwordSecurity: {
    keywords: ['password', 'reset', 'change password', 'weak password', '123456', 'qwerty', 'same password', 'reuse'],
    weight: 0.75
  }
};

const URGENCY_INDICATORS = ['immediately', 'urgent', 'now', 'asap', 'within 24 hours', 'within 30 minutes', 'right away', 'hurry', 'deadline', 'final warning', 'last chance'];
const THREAT_INDICATORS = ['suspicious', 'unauthorized', 'blocked', 'terminated', 'locked', 'compromised', 'breach', 'hacked'];

function classifyThreat(text) {
  const lowerText = text.toLowerCase();
  const scores = {};
  let maxCategory = 'safe';
  let maxScore = 0;
  const indicators = [];

  // Score each category
  for (const [category, data] of Object.entries(THREAT_KEYWORDS)) {
    let matchCount = 0;
    for (const keyword of data.keywords) {
      if (lowerText.includes(keyword.toLowerCase())) {
        matchCount++;
        indicators.push(keyword);
      }
    }
    const score = matchCount > 0 ? Math.min((matchCount / data.keywords.length) * data.weight * 100 + 20, 98) : 0;
    scores[category] = score;
    if (score > maxScore) {
      maxScore = score;
      maxCategory = category;
    }
  }

  // Check urgency
  let urgencyCount = 0;
  for (const indicator of URGENCY_INDICATORS) {
    if (lowerText.includes(indicator)) {
      urgencyCount++;
      if (!indicators.includes('Urgency-based language')) indicators.push('Urgency-based language');
    }
  }

  // Check threat language
  for (const indicator of THREAT_INDICATORS) {
    if (lowerText.includes(indicator)) {
      if (!indicators.includes('Threatening language')) indicators.push('Threatening language');
    }
  }

  if (maxScore < 15) {
    return {
      category: 'safe',
      riskLevel: 'LOW',
      confidence: Math.round(70 + Math.random() * 20),
      indicators: ['No significant threat indicators detected'],
      scores
    };
  }

  const riskLevel = maxScore >= 70 ? 'CRITICAL' : maxScore >= 50 ? 'HIGH' : maxScore >= 30 ? 'MEDIUM' : 'LOW';
  const confidence = Math.round(Math.min(maxScore + 15 + Math.random() * 10, 98));

  return {
    category: maxCategory,
    riskLevel,
    confidence,
    indicators: [...new Set(indicators)].slice(0, 6),
    scores
  };
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// RISK PREDICTOR (Mock)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function predictRisk(userStats) {
  const {
    accuracy = 50,
    totalAttempts = 0,
    streak = 0,
    hintsUsed = 0,
    categoryPerformance = {},
    completedScenarios = 0
  } = userStats;

  // Weighted risk calculation
  let riskScore = 100;

  // Accuracy reduces risk (weight: 40%)
  riskScore -= (accuracy / 100) * 40;

  // Experience reduces risk (weight: 20%)
  const experienceBonus = Math.min(completedScenarios / 50, 1) * 20;
  riskScore -= experienceBonus;

  // Streak bonus (weight: 10%)
  const streakBonus = Math.min(streak / 10, 1) * 10;
  riskScore -= streakBonus;

  // Category diversity (weight: 15%)
  const categoriesAttempted = Object.values(categoryPerformance).filter(c => c.total > 0).length;
  const diversityBonus = (categoriesAttempted / 7) * 15;
  riskScore -= diversityBonus;

  // Hint dependency increases risk (weight: 15%)
  const hintRatio = totalAttempts > 0 ? hintsUsed / totalAttempts : 0;
  riskScore += hintRatio * 15;

  riskScore = Math.round(Math.max(5, Math.min(95, riskScore)));

  const riskLevel = riskScore >= 70 ? 'HIGH' : riskScore >= 40 ? 'MEDIUM' : 'LOW';

  // Find weak areas
  const weakAreas = Object.entries(categoryPerformance)
    .filter(([_, v]) => v.total > 0)
    .map(([cat, v]) => ({ category: cat, accuracy: v.total > 0 ? Math.round((v.correct / v.total) * 100) : 0 }))
    .filter(c => c.accuracy < 60)
    .sort((a, b) => a.accuracy - b.accuracy)
    .map(c => c.category);

  return {
    riskScore,
    riskLevel,
    weakAreas,
    factors: {
      accuracyImpact: Math.round((accuracy / 100) * 40),
      experienceImpact: Math.round(experienceBonus),
      streakImpact: Math.round(streakBonus),
      diversityImpact: Math.round(diversityBonus),
      hintPenalty: Math.round(hintRatio * 15)
    }
  };
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// AI MENTOR (Mock)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const MENTOR_RESPONSES = {
  en: {
    'what is phishing': 'Phishing is a type of cyberattack where attackers impersonate legitimate organizations through emails, SMS, or websites to trick people into revealing sensitive information like passwords, credit card numbers, or personal data. Key signs include: urgency, spelling errors, suspicious sender addresses, and requests for personal information.',
    'how to identify scams': 'Scams often share common patterns: 1) Too-good-to-be-true offers (free prizes, lottery wins) 2) Urgency and pressure tactics 3) Requests for money or personal info 4) Poor grammar and spelling 5) Unknown or suspicious senders 6) Emotional manipulation. Always verify offers through official channels.',
    'how to check a url': 'To check if a URL is safe: 1) Look at the domain carefully — attackers use similar-looking domains (g00gle.com vs google.com) 2) Check for HTTPS (though HTTPS alone doesn\'t guarantee safety) 3) Hover over links before clicking to see the actual URL 4) Be wary of shortened URLs (bit.ly, tinyurl) 5) Check for misspellings in the domain 6) Use URL scanning tools.',
    'how to protect my account': 'Protect your accounts by: 1) Using strong, unique passwords (12+ characters, mix of letters, numbers, symbols) 2) Enabling Two-Factor Authentication (2FA) 3) Never sharing passwords 4) Using a password manager 5) Regularly checking for data breaches 6) Being cautious with security questions 7) Monitoring account activity 8) Logging out on shared devices.',
    'what is social engineering': 'Social engineering is the art of manipulating people into giving up confidential information or performing actions. Unlike technical hacking, it exploits human psychology. Types include: pretexting (fake scenarios), baiting (tempting offers), quid pro quo (something for something), and tailgating (physical access). Always verify identities and requests through official channels.',
    'how to create a strong password': 'A strong password should: 1) Be at least 12 characters long 2) Include uppercase and lowercase letters 3) Include numbers and special symbols 4) Not contain personal information 5) Not be a common word or phrase 6) Be unique for each account. Consider using a passphrase like "Coffee$Monkey#Rain42!" — it\'s long, random, and memorable.',
    'what is malware': 'Malware (malicious software) includes viruses, trojans, ransomware, spyware, and worms. It can steal data, encrypt files for ransom, or damage systems. Protect yourself by: keeping software updated, using antivirus, not downloading from untrusted sources, being cautious with email attachments, and backing up important files regularly.',
    'what is two factor authentication': 'Two-Factor Authentication (2FA) adds an extra layer of security beyond your password. After entering your password, you must verify your identity through a second method: SMS code, authenticator app, hardware key, or biometric. Even if someone steals your password, they can\'t access your account without the second factor.',
    'default': 'That\'s a great question about cybersecurity! Here are some general tips: Always verify the identity of people requesting information, use strong unique passwords with 2FA, keep software updated, be cautious with links and attachments, and trust your instincts — if something feels suspicious, it probably is. Would you like to know more about a specific topic?'
  },
  ta: {
    'what is phishing': 'ஃபிஷிங் என்பது ஒரு வகை சைபர் தாக்குதல் ஆகும், இதில் தாக்குதல் செய்பவர்கள் மின்னஞ்சல்கள், SMS அல்லது வலைத்தளங்கள் மூலம் நம்பகமான நிறுவனங்களாக ஆள்மாறாட்டம் செய்து, கடவுச்சொற்கள், கிரெடிட் கார்டு எண்கள் அல்லது தனிப்பட்ட தரவு போன்ற முக்கிய தகவல்களை வெளிப்படுத்தும்படி மக்களை ஏமாற்றுகிறார்கள்.',
    'default': 'இது சைபர் பாதுகாப்பு பற்றிய ஒரு நல்ல கேள்வி! எப்போதும் தகவல் கோரும் நபர்களின் அடையாளத்தை சரிபார்க்கவும், வலுவான கடவுச்சொற்களைப் பயன்படுத்தவும், மென்பொருளை புதுப்பிக்கவும், இணைப்புகள் மற்றும் இணைப்புகளில் எச்சரிக்கையாக இருக்கவும்.'
  }
};

function getMentorResponse(question, language = 'en') {
  const lang = MENTOR_RESPONSES[language] || MENTOR_RESPONSES.en;
  const lowerQ = question.toLowerCase().trim();

  // Find best matching response
  let bestMatch = 'default';
  let bestScore = 0;

  for (const key of Object.keys(lang)) {
    if (key === 'default') continue;
    const keywords = key.split(' ');
    let matchScore = 0;
    for (const kw of keywords) {
      if (lowerQ.includes(kw)) matchScore++;
    }
    const score = matchScore / keywords.length;
    if (score > bestScore) {
      bestScore = score;
      bestMatch = key;
    }
  }

  if (bestScore < 0.3) bestMatch = 'default';

  return {
    response: lang[bestMatch] || lang.default,
    confidence: bestScore > 0.3 ? Math.round(bestScore * 100) : 60,
    source: 'mock_ai',
    relatedTopics: getRelatedTopics(bestMatch)
  };
}

function getRelatedTopics(topic) {
  const topicMap = {
    'what is phishing': ['How to identify scams?', 'How to check a URL?', 'What is social engineering?'],
    'how to identify scams': ['What is phishing?', 'How to protect my account?', 'How to check a URL?'],
    'how to check a url': ['What is phishing?', 'How to identify scams?', 'What is malware?'],
    'how to protect my account': ['How to create a strong password?', 'What is two factor authentication?', 'What is phishing?'],
    'default': ['What is phishing?', 'How to identify scams?', 'How to check a URL?', 'How to protect my account?']
  };
  return topicMap[topic] || topicMap.default;
}

module.exports = { classifyThreat, predictRisk, getMentorResponse };
