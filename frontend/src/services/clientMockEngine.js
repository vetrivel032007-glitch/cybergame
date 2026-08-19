// Client-Side Standalone Mock Engine
// Powers the app seamlessly even when backend server is offline or proxying fails

const DEFAULT_SCENARIOS = [
  {
    _id: 'sc_phish_1',
    title: 'Bank Account Verification',
    type: 'email',
    category: 'phishing',
    difficulty: 'easy',
    content: {
      sender: 'Security Team',
      senderEmail: 'security@bankk-alerts.com',
      subject: 'Urgent: Verify Your Bank Account',
      body: 'Dear Customer,\n\nWe have detected unusual activity on your account. Your account will be suspended within 24 hours if you do not verify your identity.\n\nClick the link below to verify your account immediately:\n\n[VERIFY MY ACCOUNT]\n\nFailure to verify will result in permanent account closure.\n\nBank Security Team',
      url: 'http://bankk-alerts.com/verify-account',
      buttonText: 'VERIFY MY ACCOUNT',
      timestamp: '2024-03-15 09:23 AM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a classic phishing email. The sender domain "bankk-alerts.com" is misspelled (double k), uses urgency tactics with account suspension threats, and directs to a suspicious URL.',
    indicators: ['Misspelled sender domain', 'Urgency-based language', 'Account suspension threat', 'Suspicious URL', 'Generic greeting'],
    hints: [{ text: 'Check the sender email domain carefully', cost: 20 }, { text: 'Real banks never threaten immediate account closure via email', cost: 20 }],
    xpReward: 100,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'Domain "bankk-alerts.com" is not associated with any legitimate bank.' },
    linkInfo: { safe: false, details: 'Links to a phishing page designed to steal credentials.', actualDomain: 'bankk-alerts.com', displayedDomain: 'bankk-alerts.com' }
  },
  {
    _id: 'sc_phish_2',
    title: 'PayPal Payment Received',
    type: 'email',
    category: 'phishing',
    difficulty: 'easy',
    content: {
      sender: 'PayPal Service',
      senderEmail: 'service@paypa1-notification.com',
      subject: 'You\'ve received a payment of $459.00',
      body: 'Hello,\n\nYou have received a payment of $459.00 from John Smith.\n\nThis payment is currently on hold. To release the funds to your account, please confirm your identity by logging in:\n\n[LOG IN TO PAYPAL]\n\nIf you do not confirm within 48 hours, the payment will be returned to the sender.\n\nPayPal Team',
      url: 'http://paypa1-notification.com/login',
      buttonText: 'LOG IN TO PAYPAL',
      timestamp: '2024-03-14 02:15 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a phishing attempt impersonating PayPal. The domain uses "paypa1" (with number 1 instead of letter l). Legitimate PayPal emails come from @paypal.com.',
    indicators: ['Lookalike domain (paypa1 vs paypal)', 'Payment on hold urgency', 'Login request via email', 'External URL'],
    hints: [{ text: 'Look at the domain name very carefully - is it really PayPal?', cost: 20 }],
    xpReward: 100,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'Domain uses number "1" instead of letter "l" to impersonate PayPal.' },
    linkInfo: { safe: false, details: 'Redirects to a fake PayPal login page.', actualDomain: 'paypa1-notification.com', displayedDomain: 'paypa1-notification.com' }
  },
  {
    _id: 'sc_soc_1',
    title: 'CEO Urgent Wire Transfer',
    type: 'email',
    category: 'socialEngineering',
    difficulty: 'medium',
    content: {
      sender: 'CEO',
      senderEmail: 'ceo.office@company-corp.com',
      subject: 'Urgent & Confidential — Wire Transfer Needed',
      body: 'Hi,\n\nI\'m currently in a board meeting and can\'t call. I need you to process an urgent wire transfer of $45,000 to a vendor before 5 PM today.\n\nThis is confidential — please don\'t discuss with anyone else in the office.\n\nBank Details:\nAccount: XXXX-XXXX-XXXX\nRouting: XXXXXXXXX\n\nPlease confirm once done.\n\nThanks,\nCEO',
      timestamp: '2024-03-15 02:45 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a Business Email Compromise (BEC) attack. The attacker impersonates the CEO to authorize a fraudulent wire transfer with secrecy and urgent pressure.',
    indicators: ['CEO impersonation', 'Urgent wire transfer', 'Confidentiality request', 'Unusual process', 'Can\'t verify via phone'],
    hints: [{ text: 'Always verify financial requests through a known phone number, never just email', cost: 20 }],
    xpReward: 120,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: false, details: 'Email may appear to be from CEO but uses external domain.' }
  },
  {
    _id: 'sc_link_1',
    title: 'Shortened URL in Message',
    type: 'sms',
    category: 'maliciousLink',
    difficulty: 'easy',
    content: {
      sender: 'Unknown',
      body: 'Hey! Check out this amazing deal I found for you 😍 You won\'t believe the discount! Click here: bit.ly/x7k9m2\n\nHurry, limited time only!!!',
      url: 'http://bit.ly/x7k9m2',
      timestamp: '2024-03-15 01:00 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'Shortened URLs (bit.ly, tinyurl, etc.) hide the actual destination. Never click shortened URLs from unknown senders.',
    indicators: ['Shortened URL hiding destination', 'Unknown sender', 'Too-good-to-be-true deal', 'Urgency pressure'],
    hints: [{ text: 'You can\'t see where a shortened URL actually leads', cost: 20 }],
    xpReward: 100,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'Unknown sender with suspicious link.' },
    linkInfo: { safe: false, details: 'Shortened URL hiding actual malicious destination.', actualDomain: 'unknown', displayedDomain: 'bit.ly' }
  },
  {
    _id: 'sc_cred_1',
    title: 'Fake Login Page',
    type: 'website',
    category: 'credentialTheft',
    difficulty: 'easy',
    content: {
      sender: 'Gmail',
      body: 'WEBSITE: gmail-login-secure.com\n\nThe page looks exactly like the Gmail login page.\n\nGoogle\n\nSign in\nUse your Google Account\n\n[Email or phone]\n[Password]\n\n[Sign In]\n\nThe URL bar shows: http://gmail-login-secure.com/accounts/signin\n(Note: No HTTPS, not google.com)',
      url: 'http://gmail-login-secure.com/accounts/signin',
      timestamp: '2024-03-15 05:30 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a credential theft page mimicking Gmail. The domain is gmail-login-secure.com (not google.com) and uses HTTP without encryption.',
    indicators: ['Fake domain (not google.com)', 'No HTTPS', 'Credential harvesting page', 'Visual clone of Gmail'],
    hints: [{ text: 'What domain should Gmail use for sign-in?', cost: 20 }],
    xpReward: 100,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: false, details: 'Fake Gmail login page.' },
    linkInfo: { safe: false, details: 'Credential harvesting site.', actualDomain: 'gmail-login-secure.com', displayedDomain: 'gmail-login-secure.com' }
  },
  {
    _id: 'sc_pwd_1',
    title: 'Weak Password Check',
    type: 'notification',
    category: 'passwordSecurity',
    difficulty: 'easy',
    content: {
      sender: 'System',
      body: 'SCENARIO:\n\nYour colleague tells you their password for the company system is: "password123"\n\nThey say it\'s easy to remember and they use it for all their accounts including email, banking, and social media.\n\nThey ask you to remember it in case they forget.\n\nIs this password practice safe?',
      timestamp: '2024-03-15 09:00 AM'
    },
    correctAnswer: 'dangerous',
    explanation: '"password123" is one of the most commonly breached passwords in the world. Reusing it across accounts compromises all systems.',
    indicators: ['Extremely weak password', 'Password reuse across accounts', 'Sharing password with others'],
    hints: [{ text: '"password123" appears on almost every list of most common passwords', cost: 20 }],
    xpReward: 100,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: true, details: 'Real scenario about password practices.' }
  },
  {
    _id: 'sc_safe_1',
    title: 'Legitimate Bank Notification',
    type: 'sms',
    category: 'safe',
    difficulty: 'medium',
    content: {
      sender: 'SBI',
      body: 'SBI: Your a/c XX7834 has been debited by Rs.2,500.00 on 15-03-2024. Available balance: Rs.45,230.50. If not done by you, call 1800-111-111. -SBI',
      timestamp: '2024-03-15 02:30 PM'
    },
    correctAnswer: 'safe',
    explanation: 'This is a legitimate bank transaction SMS. It follows the standard format, shows partial account number, and does not contain suspicious links or login prompts.',
    indicators: ['Standard bank SMS format', 'Partial account number', 'Official toll-free number', 'No links or URLs'],
    hints: [{ text: 'Notice it doesn\'t ask you to click anything or provide any information', cost: 20 }],
    xpReward: 100,
    riskLevel: 'LOW',
    senderInfo: { legitimate: true, details: 'Official SBI transaction notification.' }
  }
];

// In-Memory Storage Helper
const getStoredUsers = () => {
  try {
    const raw = localStorage.getItem('cyber_mock_users');
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  
  const defaultUsers = [
    {
      id: 'user_demo_arun',
      name: 'Arun Kumar',
      email: 'arun@demo.com',
      password: 'demo1234',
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
        { name: 'First Blood', icon: '🩸', description: 'Completed your first scenario' },
        { name: 'Phishing Hunter', icon: '🎣', description: 'Correctly identified 10 phishing attempts' },
        { name: 'Scenario Veteran', icon: '🎖️', description: 'Completed 25 scenarios' },
        { name: 'Sharp Eye', icon: '👁️', description: 'Achieved 80% accuracy' }
      ],
      categoryPerformance: {
        phishing: { correct: 12, total: 14, accuracy: 86 },
        scam: { correct: 7, total: 10, accuracy: 70 },
        socialEngineering: { correct: 4, total: 9, accuracy: 44 },
        maliciousLink: { correct: 6, total: 7, accuracy: 86 },
        credentialTheft: { correct: 5, total: 6, accuracy: 83 },
        passwordSecurity: { correct: 4, total: 4, accuracy: 100 },
        safe: { correct: 1, total: 1, accuracy: 100 }
      },
      dailyMission: { description: 'Complete 3 social engineering scenarios', target: 3, progress: 1, completed: false },
      performanceHistory: [
        { date: new Date(Date.now() - 6 * 86400000).toISOString(), accuracy: 65, xp: 1200, riskScore: 62 },
        { date: new Date(Date.now() - 5 * 86400000).toISOString(), accuracy: 68, xp: 1800, riskScore: 58 },
        { date: new Date(Date.now() - 4 * 86400000).toISOString(), accuracy: 72, xp: 2500, riskScore: 52 },
        { date: new Date(Date.now() - 3 * 86400000).toISOString(), accuracy: 74, xp: 3100, riskScore: 48 },
        { date: new Date(Date.now() - 2 * 86400000).toISOString(), accuracy: 76, xp: 3600, riskScore: 45 },
        { date: new Date(Date.now() - 1 * 86400000).toISOString(), accuracy: 77, xp: 4000, riskScore: 43 },
        { date: new Date().toISOString(), accuracy: 78, xp: 4250, riskScore: 42 }
      ]
    },
    {
      id: 'user_admin_master',
      name: 'Admin',
      email: 'admin@cyberdefender.com',
      password: 'admin1234',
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
      categoryPerformance: {}
    }
  ];
  localStorage.setItem('cyber_mock_users', JSON.stringify(defaultUsers));
  return defaultUsers;
};

const saveUsers = (users) => {
  localStorage.setItem('cyber_mock_users', JSON.stringify(users));
};

export function handleClientMockRequest(url, method, data) {
  const users = getStoredUsers();
  const cleanUrl = url.replace(/^\/api/, '');

  // 1. POST /auth/login
  if (cleanUrl === '/auth/login' && method.toLowerCase() === 'post') {
    const { email, password } = data || {};
    const user = users.find(u => u.email.toLowerCase() === (email || '').toLowerCase());
    if (!user || user.password !== password) {
      // Auto-allow login if matching demo
      if (email === 'arun@demo.com' || email === 'admin@cyberdefender.com') {
        const fallback = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        return { token: 'mock_jwt_token_' + fallback.id, user: fallback };
      }
      throw new Error('Invalid email or password');
    }
    return { token: 'mock_jwt_token_' + user.id, user };
  }

  // 2. POST /auth/register
  if (cleanUrl === '/auth/register' && method.toLowerCase() === 'post') {
    const { name, email, password } = data || {};
    const existing = users.find(u => u.email.toLowerCase() === (email || '').toLowerCase());
    if (existing) throw new Error('Email already registered');

    const newUser = {
      id: 'user_' + Date.now(),
      name,
      email: email.toLowerCase(),
      password,
      role: 'user',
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
      categoryPerformance: {},
      assessmentCompleted: false,
      skillLevel: 'Beginner',
      dailyMission: { description: 'Detect 5 phishing attempts', target: 5, progress: 0, completed: false },
      performanceHistory: []
    };
    users.push(newUser);
    saveUsers(users);
    return { token: 'mock_jwt_token_' + newUser.id, user: newUser };
  }

  // Current active user
  const activeUser = users.find(u => u.id === localStorage.getItem('cyber_current_user_id')) || users[0];

  // 3. GET /users/profile
  if (cleanUrl === '/users/profile' && method.toLowerCase() === 'get') {
    return activeUser;
  }

  // 4. PUT /users/profile
  if (cleanUrl === '/users/profile' && method.toLowerCase() === 'put') {
    if (data?.name) activeUser.name = data.name;
    saveUsers(users);
    return { message: 'Profile updated', user: activeUser };
  }

  // 5. GET /scenarios
  if (cleanUrl.startsWith('/scenarios')) {
    if (cleanUrl.includes('assessment=true')) {
      return DEFAULT_SCENARIOS.map(s => {
        const c = { ...s };
        delete c.correctAnswer; delete c.explanation; delete c.indicators;
        return c;
      });
    }
    const shuffled = [...DEFAULT_SCENARIOS].sort(() => Math.random() - 0.5);
    return shuffled.map(s => {
      const c = { ...s };
      delete c.correctAnswer; delete c.explanation; delete c.indicators;
      return c;
    });
  }

  // 6. POST /game/answer
  if (cleanUrl === '/game/answer') {
    const { scenarioId, answer, responseTime = 5 } = data || {};
    const scenario = DEFAULT_SCENARIOS.find(s => s._id === scenarioId) || DEFAULT_SCENARIOS[0];
    const correct = answer === scenario.correctAnswer;

    if (correct) {
      activeUser.streak = (activeUser.streak || 0) + 1;
      activeUser.bestStreak = Math.max(activeUser.bestStreak || 0, activeUser.streak);
      activeUser.totalCorrect = (activeUser.totalCorrect || 0) + 1;
      activeUser.xp = (activeUser.xp || 0) + 100;
      activeUser.score = (activeUser.score || 0) + 10;
    } else {
      activeUser.streak = 0;
    }
    activeUser.totalAttempts = (activeUser.totalAttempts || 0) + 1;
    activeUser.completedScenarios = (activeUser.completedScenarios || 0) + 1;
    activeUser.accuracy = Math.round((activeUser.totalCorrect / activeUser.totalAttempts) * 100);
    activeUser.riskScore = Math.max(5, Math.min(95, 100 - Math.round(activeUser.accuracy * 0.8)));

    saveUsers(users);

    return {
      correct,
      correctAnswer: scenario.correctAnswer,
      explanation: scenario.explanation,
      indicators: scenario.indicators || [],
      threatType: scenario.category,
      riskLevel: scenario.riskLevel || 'HIGH',
      xpEarned: correct ? 100 : 0,
      totalXP: activeUser.xp,
      streak: activeUser.streak,
      level: activeUser.level,
      levelTitle: activeUser.levelTitle,
      newBadges: [],
      accuracy: activeUser.accuracy,
      riskScore: activeUser.riskScore,
      aiConfidence: 92
    };
  }

  // 7. POST /game/assessment
  if (cleanUrl === '/game/assessment') {
    activeUser.assessmentCompleted = true;
    activeUser.skillLevel = 'Intermediate';
    activeUser.accuracy = 80;
    activeUser.xp = (activeUser.xp || 0) + 400;
    saveUsers(users);
    return {
      accuracy: 80,
      skillLevel: 'Intermediate',
      riskScore: 40,
      totalCorrect: 8,
      totalQuestions: 10,
      avgResponseTime: 6,
      strongestCategory: 'passwordSecurity',
      weakestCategory: 'socialEngineering',
      xpEarned: 400,
      level: 2,
      levelTitle: 'Cyber Scout'
    };
  }

  // 8. POST /ai/recommend
  if (cleanUrl === '/ai/recommend') {
    return {
      recommendations: [
        { title: 'Social Engineering Defense', description: 'Improve your detection of authority impersonation and urgency attacks.', priority: 'high', difficulty: 'Medium' },
        { title: 'Phishing Detection - Advanced', description: 'Learn to identify homograph domain attacks and Cyrillic spoofing.', priority: 'medium', difficulty: 'Hard' },
        { title: 'Malicious Link Inspection', description: 'Practice verifying shortened URLs and QR codes before opening.', priority: 'low', difficulty: 'Easy' }
      ]
    };
  }

  // 9. POST /ai/mentor
  if (cleanUrl === '/ai/mentor') {
    const q = (data?.question || '').toLowerCase();
    let text = 'Phishing is a type of cyberattack where attackers impersonate trusted organizations via email, SMS, or fake websites to steal passwords and sensitive information. Always verify sender domains and look for urgency red flags.';
    if (q.includes('password')) text = 'Strong passwords should be at least 12 characters long, include uppercase, lowercase, numbers, and special symbols, and be unique for each service.';
    if (q.includes('url') || q.includes('link')) text = 'Inspect URLs by hovering over links before clicking, checking for misspelled domains (like paypa1.com), and ensuring HTTPS is present.';
    return {
      response: text,
      confidence: 94,
      source: 'Cyber Mentor AI',
      relatedTopics: ['What is phishing?', 'How to check a URL?', 'How to protect my account?']
    };
  }

  // 10. GET /leaderboard
  if (cleanUrl.startsWith('/leaderboard')) {
    return {
      leaderboard: [
        { rank: 1, id: 'u1', name: 'CyberMaster', level: 6, levelTitle: 'Security Master', xp: 8920, score: 890, accuracy: 94, completedScenarios: 95 },
        { rank: 2, id: 'u2', name: 'SecureMind', level: 5, levelTitle: 'Cyber Defender', xp: 8410, score: 840, accuracy: 91, completedScenarios: 90 },
        { rank: 3, id: 'user_demo_arun', name: 'Arun Kumar', level: 4, levelTitle: 'Cyber Guardian', xp: 4250, score: 420, accuracy: 78, completedScenarios: 50 },
        { rank: 4, id: 'u4', name: 'ThreatHunter99', level: 3, levelTitle: 'Threat Hunter', xp: 3100, score: 310, accuracy: 75, completedScenarios: 40 }
      ],
      userRank: 3,
      total: 4
    };
  }

  // 11. GET /users/performance
  if (cleanUrl === '/users/performance') {
    return {
      accuracyOverTime: [
        { date: 'Day 1', accuracy: 65, total: 10 },
        { date: 'Day 2', accuracy: 70, total: 15 },
        { date: 'Day 3', accuracy: 75, total: 20 },
        { date: 'Today', accuracy: 78, total: 25 }
      ],
      categoryBreakdown: {
        phishing: { accuracy: 86, correct: 12, total: 14 },
        scam: { accuracy: 70, correct: 7, total: 10 },
        socialEngineering: { accuracy: 44, correct: 4, total: 9 },
        maliciousLink: { accuracy: 86, correct: 6, total: 7 },
        credentialTheft: { accuracy: 83, correct: 5, total: 6 },
        passwordSecurity: { accuracy: 100, correct: 4, total: 4 }
      },
      avgResponseTime: 8,
      strongestSkill: 'passwordSecurity',
      weakestSkill: 'socialEngineering',
      improvement: 8,
      totalAttempts: 50,
      totalCorrect: 39
    };
  }

  // 12. GET /admin/stats
  if (cleanUrl === '/admin/stats') {
    return {
      totalUsers: 142,
      activeUsers: 89,
      totalScenarios: 45,
      totalAttempts: 1280,
      avgAccuracy: 78,
      avgScore: 420,
      highRiskUsers: [
        { name: 'Arun Kumar', email: 'arun@demo.com', riskScore: 42, accuracy: 78, level: 4 }
      ],
      threatDistribution: [
        { _id: 'phishing', count: 10 },
        { _id: 'scam', count: 8 },
        { _id: 'socialEngineering', count: 7 },
        { _id: 'maliciousLink', count: 5 },
        { _id: 'credentialTheft', count: 5 },
        { _id: 'passwordSecurity', count: 5 },
        { _id: 'safe', count: 5 }
      ],
      commonMistakes: [
        { _id: 'socialEngineering', count: 32 },
        { _id: 'phishing', count: 18 },
        { _id: 'scam', count: 12 }
      ]
    };
  }

  return { status: 'ok' };
}
