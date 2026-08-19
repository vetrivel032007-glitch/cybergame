const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const User = require('../models/User');
const Scenario = require('../models/Scenario');

const scenarios = [
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // PHISHING SCENARIOS (10)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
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
    explanation: 'This is a classic phishing email. The sender domain "bankk-alerts.com" is misspelled (double k), uses urgency tactics with account suspension threats, and directs to a suspicious URL that doesn\'t match any legitimate bank.',
    indicators: ['Misspelled sender domain', 'Urgency-based language', 'Account suspension threat', 'Suspicious URL', 'Generic greeting "Dear Customer"'],
    hints: [{ text: 'Check the sender email domain carefully', cost: 20 }, { text: 'Real banks never threaten immediate account closure via email', cost: 20 }],
    xpReward: 100,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'Domain "bankk-alerts.com" is not associated with any legitimate bank.' },
    linkInfo: { safe: false, details: 'Links to a phishing page designed to steal credentials.', actualDomain: 'bankk-alerts.com', displayedDomain: 'bankk-alerts.com' }
  },
  {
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
    explanation: 'This is a phishing attempt impersonating PayPal. The domain uses "paypa1" (with number 1 instead of letter l). Legitimate PayPal emails come from @paypal.com and never ask you to log in through email links.',
    indicators: ['Lookalike domain (paypa1 vs paypal)', 'Payment on hold urgency', 'Login request via email', 'External URL'],
    hints: [{ text: 'Look at the domain name very carefully - is it really PayPal?', cost: 20 }],
    xpReward: 100,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'Domain uses number "1" instead of letter "l" to impersonate PayPal.' },
    linkInfo: { safe: false, details: 'Redirects to a fake PayPal login page.', actualDomain: 'paypa1-notification.com', displayedDomain: 'paypa1-notification.com' }
  },
  {
    title: 'Microsoft Account Security Alert',
    type: 'email',
    category: 'phishing',
    difficulty: 'medium',
    content: {
      sender: 'Microsoft Account Team',
      senderEmail: 'account-security@microsoft-verify.net',
      subject: 'Security Alert: Unauthorized Sign-In Detected',
      body: 'Microsoft Account Security Alert\n\nWe detected an unauthorized sign-in attempt on your Microsoft account from:\n\nLocation: Moscow, Russia\nDevice: Unknown Windows PC\nIP: 185.234.XX.XX\nTime: March 15, 2024 03:42 AM\n\nIf this wasn\'t you, your account may be compromised. Secure your account immediately:\n\n[SECURE MY ACCOUNT]\n\nMicrosoft Account Protection',
      url: 'http://microsoft-verify.net/secure',
      buttonText: 'SECURE MY ACCOUNT',
      timestamp: '2024-03-15 03:45 AM'
    },
    correctAnswer: 'dangerous',
    explanation: 'Despite looking very professional, this is a phishing email. Microsoft uses @microsoft.com or @accountprotection.microsoft.com for security alerts, not "microsoft-verify.net". The detailed sign-in info adds false legitimacy.',
    indicators: ['Non-Microsoft domain', 'Fake sign-in details for credibility', 'Urgency to secure account', 'External verification link'],
    hints: [{ text: 'Check if the domain is actually microsoft.com', cost: 20 }],
    xpReward: 120,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'microsoft-verify.net is not a Microsoft-owned domain.' },
    linkInfo: { safe: false, details: 'Phishing page mimicking Microsoft login.', actualDomain: 'microsoft-verify.net', displayedDomain: 'microsoft-verify.net' }
  },
  {
    title: 'Netflix Subscription Expiry',
    type: 'email',
    category: 'phishing',
    difficulty: 'medium',
    content: {
      sender: 'Netflix',
      senderEmail: 'billing@netflix-renew.com',
      subject: 'Your Netflix subscription has expired',
      body: 'Hi Member,\n\nYour Netflix subscription expired on March 14, 2024.\n\nWe were unable to charge your payment method on file. To continue watching your favorite shows, please update your payment details:\n\n[UPDATE PAYMENT]\n\nAs a valued member, we\'re offering you a 30-day free extension if you update within 24 hours.\n\nNetflix Billing Department',
      url: 'http://netflix-renew.com/billing/update',
      buttonText: 'UPDATE PAYMENT',
      timestamp: '2024-03-15 11:00 AM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a phishing email. Netflix emails come from @netflix.com, not "netflix-renew.com". The "30-day free extension" is bait, and the urgency of "24 hours" creates pressure to act without thinking.',
    indicators: ['Fake Netflix domain', 'Payment update request', '24-hour urgency', 'Free extension bait', 'Generic greeting'],
    hints: [{ text: 'Netflix always sends from @netflix.com', cost: 20 }],
    xpReward: 120,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'netflix-renew.com is not owned by Netflix.' },
    linkInfo: { safe: false, details: 'Links to fake payment form to steal credit card info.', actualDomain: 'netflix-renew.com', displayedDomain: 'netflix-renew.com' }
  },
  {
    title: 'IT Department Password Reset',
    type: 'email',
    category: 'phishing',
    difficulty: 'hard',
    content: {
      sender: 'IT Support',
      senderEmail: 'it-support@company-helpdesk.com',
      subject: 'Mandatory Password Reset Required',
      body: 'Dear Employee,\n\nAs part of our quarterly security audit, all employees are required to reset their passwords by end of business today.\n\nPlease use the secure link below to reset your password:\n\n[RESET PASSWORD]\n\nYour current credentials are required for verification purposes.\n\nNote: Failure to comply will result in temporary account lockout.\n\nIT Support Department\nTicket #IT-2024-3847',
      url: 'http://company-helpdesk.com/password-reset',
      buttonText: 'RESET PASSWORD',
      timestamp: '2024-03-15 02:30 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a sophisticated spear-phishing email targeting employees. Real IT departments use internal systems for password resets, not external links. Asking for "current credentials for verification" is a major red flag — legitimate resets never require your current password via email.',
    indicators: ['External domain for internal IT', 'Asks for current credentials', 'End-of-day urgency', 'Threat of account lockout', 'Fake ticket number for credibility'],
    hints: [{ text: 'Would your real IT department use an external domain?', cost: 20 }],
    xpReward: 150,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: false, details: 'External domain pretending to be internal IT support.' },
    linkInfo: { safe: false, details: 'Credential harvesting page.', actualDomain: 'company-helpdesk.com', displayedDomain: 'company-helpdesk.com' }
  },
  {
    title: 'Apple ID Locked',
    type: 'sms',
    category: 'phishing',
    difficulty: 'easy',
    content: {
      sender: 'Apple',
      body: 'APPLE: Your Apple ID has been locked due to suspicious activity. Verify your identity within 12 hours or your account will be permanently disabled. Tap here: apple-id-verify.com/unlock',
      url: 'http://apple-id-verify.com/unlock',
      buttonText: 'Verify Identity',
      timestamp: '2024-03-15 08:30 AM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is an SMS phishing (smishing) attempt. Apple never sends SMS messages with verification links. The domain "apple-id-verify.com" is not owned by Apple (apple.com). The 12-hour deadline creates false urgency.',
    indicators: ['SMS from "Apple" with link', 'Non-Apple domain', '12-hour urgency', 'Account disable threat'],
    hints: [{ text: 'Apple communicates through the Settings app, not SMS links', cost: 20 }],
    xpReward: 100,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'Apple does not send account verification via SMS.' },
    linkInfo: { safe: false, details: 'Fake Apple verification page.', actualDomain: 'apple-id-verify.com', displayedDomain: 'apple-id-verify.com' }
  },
  {
    title: 'Tax Refund Notification',
    type: 'email',
    category: 'phishing',
    difficulty: 'medium',
    content: {
      sender: 'Income Tax Department',
      senderEmail: 'refund@incometax-gov.org',
      subject: 'Tax Refund of ₹28,450 Approved',
      body: 'Dear Taxpayer,\n\nWe are pleased to inform you that your income tax refund of ₹28,450 has been approved for the Assessment Year 2023-24.\n\nTo receive your refund, please verify your bank account details:\n\n[CLAIM REFUND]\n\nPlease note: Refund will expire in 7 days if not claimed.\n\nIncome Tax Department\nGovernment of India',
      url: 'http://incometax-gov.org/refund-claim',
      buttonText: 'CLAIM REFUND',
      timestamp: '2024-03-15 10:00 AM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a phishing email impersonating the Income Tax Department. The official domain is incometaxindia.gov.in, not "incometax-gov.org". The government processes refunds automatically through registered bank accounts and never asks to "claim" via email links.',
    indicators: ['Fake government domain', 'Bank details request', 'Refund expiry pressure', 'Unsolicited refund notification'],
    hints: [{ text: 'Check the official Income Tax domain - it ends in .gov.in', cost: 20 }],
    xpReward: 120,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'Official domain is incometaxindia.gov.in, not incometax-gov.org.' },
    linkInfo: { safe: false, details: 'Phishing page to steal bank account details.', actualDomain: 'incometax-gov.org', displayedDomain: 'incometax-gov.org' }
  },
  {
    title: 'Google Drive Shared Document',
    type: 'email',
    category: 'phishing',
    difficulty: 'hard',
    content: {
      sender: 'Google Drive',
      senderEmail: 'drive-noreply@google-docs-share.com',
      subject: 'Important Document Shared With You',
      body: 'Hi,\n\nYour colleague has shared an important document with you on Google Drive:\n\n📄 "Q4_Financial_Report_2024.pdf"\n\nThis document requires your review and signature by EOD.\n\n[OPEN DOCUMENT]\n\nYou need to sign in with your Google account to view this document.\n\nGoogle Drive Team',
      url: 'http://google-docs-share.com/view/document',
      buttonText: 'OPEN DOCUMENT',
      timestamp: '2024-03-15 01:15 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a sophisticated phishing attack using Google Drive impersonation. Google Drive notifications come from drive-shares-noreply@google.com, not "google-docs-share.com". The request to "sign in" would redirect to a fake Google login page.',
    indicators: ['Fake Google domain', 'Sign-in requirement', 'Vague "colleague" reference', 'Urgency (EOD deadline)', 'Professional formatting as disguise'],
    hints: [{ text: 'Google Drive shares come from @google.com domains', cost: 20 }],
    xpReward: 150,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'google-docs-share.com is not a Google domain.' },
    linkInfo: { safe: false, details: 'Redirects to fake Google login to steal credentials.', actualDomain: 'google-docs-share.com', displayedDomain: 'google-docs-share.com' }
  },
  {
    title: 'Delivery Package Pending',
    type: 'sms',
    category: 'phishing',
    difficulty: 'medium',
    content: {
      sender: 'FedEx',
      body: 'FedEx: Your package (Tracking: FX8847291) could not be delivered. A delivery fee of $2.99 is required. Update delivery preferences: fedex-delivery-update.com/pay',
      url: 'http://fedex-delivery-update.com/pay',
      buttonText: 'Pay & Schedule Delivery',
      timestamp: '2024-03-15 04:20 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a smishing attack. FedEx does not charge delivery fees via SMS. The domain "fedex-delivery-update.com" is not the official FedEx domain (fedex.com). The small fee ($2.99) is designed to make victims less suspicious about entering payment info.',
    indicators: ['Fake FedEx domain', 'Unexpected delivery fee', 'Payment request via SMS', 'Small amount to reduce suspicion'],
    hints: [{ text: 'FedEx uses fedex.com - check the domain', cost: 20 }],
    xpReward: 120,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'Not from official FedEx (fedex.com).' },
    linkInfo: { safe: false, details: 'Payment phishing page.', actualDomain: 'fedex-delivery-update.com', displayedDomain: 'fedex-delivery-update.com' }
  },
  {
    title: 'LinkedIn Connection Request',
    type: 'email',
    category: 'phishing',
    difficulty: 'expert',
    content: {
      sender: 'LinkedIn',
      senderEmail: 'notifications@linkedln-mail.com',
      subject: 'Rajesh Kumar, VP at Google, wants to connect',
      body: 'Hi,\n\nRajesh Kumar, VP of Engineering at Google, has sent you a connection request on LinkedIn.\n\n"I came across your profile and I\'m impressed with your work. I\'d love to connect and discuss potential opportunities at Google."\n\n[ACCEPT CONNECTION]\n[VIEW PROFILE]\n\nThis invitation will expire in 5 days.\n\nLinkedIn Notifications',
      url: 'http://linkedln-mail.com/accept',
      buttonText: 'ACCEPT CONNECTION',
      timestamp: '2024-03-15 05:00 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is an expert-level phishing attack. The domain "linkedln-mail.com" uses "ln" instead of "In" (lowercase L and n vs capital I and n). The enticing connection from a VP at Google is designed to make recipients click without checking. LinkedIn connection emails come from @linkedin.com.',
    indicators: ['Homograph domain attack (linkedln vs linkedin)', 'Enticing high-profile connection', 'External acceptance link', 'Expiry urgency'],
    hints: [{ text: 'Read the domain character by character - is it linkedin or linkedln?', cost: 20 }],
    xpReward: 200,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'linkedln-mail.com uses visual deception (ln vs In).' },
    linkInfo: { safe: false, details: 'Fake LinkedIn login page using homograph attack.', actualDomain: 'linkedln-mail.com', displayedDomain: 'linkedln-mail.com' }
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SCAM SCENARIOS (8)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    title: 'Lottery Winner Notification',
    type: 'email',
    category: 'scam',
    difficulty: 'easy',
    content: {
      sender: 'International Lottery Commission',
      senderEmail: 'winner@intl-lottery-commission.com',
      subject: 'CONGRATULATIONS! You\'ve Won $2,500,000!',
      body: 'CONGRATULATIONS!!!\n\nYou have been selected as the winner of the International Lottery Draw 2024!\n\nPrize: $2,500,000 USD\nTicket No: ILC-2024-78453\nRef: WINNER/2024/INT\n\nTo claim your prize, please contact our claims agent:\nAgent: Mr. James Williams\nEmail: claims@intl-lottery.com\nPhone: +44 7823 456789\n\nYou must pay a processing fee of $500 to receive your winnings.\n\nDon\'t miss this life-changing opportunity!\n\nInternational Lottery Commission',
      buttonText: 'CLAIM PRIZE',
      timestamp: '2024-03-15 06:00 AM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a classic advance-fee lottery scam. You cannot win a lottery you never entered. Legitimate lotteries never ask winners to pay fees. The excessive excitement, random reference numbers, and request for upfront payment are all major red flags.',
    indicators: ['Unsolicited lottery win', 'Processing fee required', 'You didn\'t enter any lottery', 'Excessive excitement/capitalization', 'Foreign contact number'],
    hints: [{ text: 'Did you ever buy a ticket for this lottery?', cost: 20 }],
    xpReward: 100,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'No legitimate lottery contacts winners via unsolicited email.' },
    linkInfo: { safe: false, details: 'Advance-fee scam.', actualDomain: 'intl-lottery-commission.com', displayedDomain: 'intl-lottery-commission.com' }
  },
  {
    title: 'Crypto Investment Opportunity',
    type: 'social',
    category: 'scam',
    difficulty: 'medium',
    content: {
      sender: 'CryptoWealth Pro',
      body: '🚀 EXCLUSIVE INVESTMENT OPPORTUNITY 🚀\n\nOur AI trading bot guarantees 300% returns in just 30 days!\n\n✅ Minimum investment: $500\n✅ Daily withdrawals\n✅ 10,000+ happy investors\n✅ Risk-free guaranteed returns\n\nJoin now and get a $100 bonus on your first deposit!\n\nLimited spots available — only 23 remaining!\n\n[JOIN NOW - START EARNING]',
      platform: 'Instagram',
      buttonText: 'JOIN NOW',
      timestamp: '2024-03-15 07:30 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a cryptocurrency investment scam. No legitimate investment can "guarantee" 300% returns. Claims of "risk-free" investing are always false. The artificial scarcity ("23 spots remaining") creates pressure to act without due diligence.',
    indicators: ['Guaranteed returns (impossible)', 'Risk-free claims', 'Artificial scarcity', 'Unrealistic percentages', 'Pressure to invest quickly'],
    hints: [{ text: 'No legitimate investment can guarantee specific returns', cost: 20 }],
    xpReward: 120,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: false, details: 'Fraudulent crypto investment scheme.' },
    linkInfo: { safe: false, details: 'Investment scam designed to steal money.' }
  },
  {
    title: 'Tech Support Call',
    type: 'popup',
    category: 'scam',
    difficulty: 'easy',
    content: {
      sender: 'Windows Security',
      body: '⚠️ CRITICAL SECURITY WARNING ⚠️\n\nYour computer has been infected with (3) viruses!\n\nTrojan.Win32.Generic\nSpyware.CookieTracker\nRansomware.CryptoLock\n\nYour personal data, banking information, and files are at immediate risk!\n\n🔴 DO NOT TURN OFF YOUR COMPUTER\n\nCall Microsoft Certified Technicians immediately:\n📞 1-800-XXX-XXXX\n\n[SCAN NOW]  [CALL SUPPORT]',
      buttonText: 'CALL SUPPORT',
      timestamp: '2024-03-15 09:00 AM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a tech support scam popup. Real antivirus software doesn\'t display browser popups asking you to call phone numbers. Microsoft never contacts users through browser alerts. These scammers want remote access to your computer or payment for fake "repairs."',
    indicators: ['Browser popup claiming infection', 'Phone number to call', 'Fake virus names', 'Don\'t turn off computer warning', 'Impersonating Microsoft'],
    hints: [{ text: 'Real antivirus software never shows popups in your browser', cost: 20 }],
    xpReward: 100,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'Fake Windows Security alert.' },
    linkInfo: { safe: false, details: 'Scam designed to get remote access to your computer.' }
  },
  {
    title: 'Romance Scam Message',
    type: 'social',
    category: 'scam',
    difficulty: 'medium',
    content: {
      sender: 'Sarah Miller',
      body: 'Hi! I found your profile and thought you seem really interesting. 😊\n\nI\'m a nurse working with a humanitarian organization overseas. I\'ve been feeling lonely and would love to get to know you.\n\nI know this might sound forward, but I feel a connection already! Can we chat privately?\n\nAlso, I\'m having some trouble with my internet bill here. The organization hasn\'t paid us this month. Could you help me with a small amount? I\'ll pay you back as soon as I return to the country. 💕',
      platform: 'Facebook',
      timestamp: '2024-03-15 08:00 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a romance scam. Key signs: a stranger claims an instant connection, shares a sympathetic backstory (nurse overseas), and quickly asks for money. Romance scammers build emotional connections before requesting financial help.',
    indicators: ['Stranger claiming instant connection', 'Sympathetic backstory', 'Working overseas', 'Asking for money early', 'Emotional manipulation'],
    hints: [{ text: 'Be wary of strangers who ask for money after building a quick emotional connection', cost: 20 }],
    xpReward: 120,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'Likely a fake profile used for romance scam.' }
  },
  {
    title: 'Gift Card Payment Request',
    type: 'sms',
    category: 'scam',
    difficulty: 'medium',
    content: {
      sender: 'Unknown',
      body: 'Hi, this is your manager. I\'m in a meeting and can\'t talk. I need you to urgently buy 5 Google Play gift cards ($100 each) for a client presentation. Scratch the backs and send me photos of the codes. I\'ll reimburse you. This is very urgent - please don\'t tell anyone.',
      timestamp: '2024-03-15 03:00 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a gift card scam impersonating a manager. No legitimate business transaction involves buying gift cards and sending photos of codes. The "don\'t tell anyone" instruction is designed to prevent the victim from verifying the request.',
    indicators: ['Impersonating authority figure', 'Gift card payment request', 'Don\'t tell anyone instruction', 'Urgency pressure', 'Can\'t talk claim'],
    hints: [{ text: 'No real business transaction requires buying gift cards and sharing codes', cost: 20 }],
    xpReward: 120,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: false, details: 'Scammer impersonating a manager.' }
  },
  {
    title: 'Job Offer Too Good To Be True',
    type: 'email',
    category: 'scam',
    difficulty: 'medium',
    content: {
      sender: 'HR Department',
      senderEmail: 'hiring@work-from-home-global.com',
      subject: 'Earn $5,000/week Working From Home!',
      body: 'Dear Job Seeker,\n\nCongratulations! Based on your resume, you have been selected for a work-from-home data entry position.\n\nSalary: $5,000/week\nHours: 2-3 hours/day\nExperience: None required\n\nTo get started, please pay a one-time training fee of $99 and provide your bank details for direct deposit setup.\n\n[APPLY NOW]\n\nPositions filling fast — respond within 24 hours!\n\nHR Department\nGlobal Work Solutions',
      buttonText: 'APPLY NOW',
      timestamp: '2024-03-14 09:00 AM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a job scam. $5,000/week for 2-3 hours of data entry with no experience is unrealistic. Legitimate employers never ask job seekers to pay training fees. Requesting bank details before any formal employment process is a major red flag.',
    indicators: ['Unrealistic salary', 'No experience required', 'Upfront fee required', 'Bank details requested', '24-hour urgency'],
    hints: [{ text: 'Legitimate employers never ask you to pay to get a job', cost: 20 }],
    xpReward: 120,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'Fraudulent job offer.' }
  },
  {
    title: 'Fake Charity Appeal',
    type: 'email',
    category: 'scam',
    difficulty: 'hard',
    content: {
      sender: 'Children\'s Relief Fund',
      senderEmail: 'donate@childrens-relief-fund.org',
      subject: 'Help Children in Need — Donate Today',
      body: 'Dear Compassionate Donor,\n\nMillions of children are suffering. Your donation can save lives.\n\nEvery $10 provides:\n• Clean water for a week\n• Nutritious meals\n• Medical care\n\nDonate now via gift card, wire transfer, or cryptocurrency:\n\n[DONATE NOW]\n\n100% of your donation goes directly to children.\n\nTax receipt will be emailed after donation.\n\nChildren\'s Relief Fund International',
      buttonText: 'DONATE NOW',
      timestamp: '2024-03-15 12:00 PM'
    },
    correctAnswer: 'suspicious',
    explanation: 'This shows signs of a fake charity scam. Legitimate charities don\'t typically request donations via gift cards, wire transfers, or cryptocurrency. The claim of "100% goes directly" is unusual, and the organization should be verified through charity watchdog sites before donating.',
    indicators: ['Unusual payment methods (gift cards, crypto)', '100% donation claim (unrealistic)', 'Unverifiable organization', 'Emotional manipulation', 'No registration number'],
    hints: [{ text: 'Check what payment methods are being requested - are they unusual?', cost: 20 }],
    xpReward: 150,
    riskLevel: 'MEDIUM',
    senderInfo: { legitimate: false, details: 'Unverified charity organization. Verify at charity watchdog sites.' }
  },
  {
    title: 'Rental Property Scam',
    type: 'email',
    category: 'scam',
    difficulty: 'hard',
    content: {
      sender: 'John Property',
      senderEmail: 'john.property.rent@gmail.com',
      subject: 'Beautiful 3BHK Apartment — ₹8,000/month',
      body: 'Hi,\n\nI have a beautiful 3BHK fully furnished apartment available in a prime location.\n\nRent: ₹8,000/month (market rate: ₹25,000)\nSecurity Deposit: ₹15,000\n\nI\'m currently overseas for work and can\'t show the apartment in person. Please transfer the security deposit via UPI and I\'ll courier the keys.\n\nI have many interested parties, so please transfer today to secure it.\n\nPhotos attached (stock photos of luxury apartment)\n\nJohn',
      timestamp: '2024-03-15 04:00 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a rental scam. The rent is suspiciously below market rate (₹8,000 vs ₹25,000). The landlord is "overseas" and can\'t show the property. Requesting deposit before viewing is a major red flag. Stock photos of luxury apartments are commonly used in such scams.',
    indicators: ['Below market rent', 'Landlord overseas', 'Deposit before viewing', 'Pressure to transfer today', 'Using generic/stock photos'],
    hints: [{ text: 'Why is the rent so much below market rate?', cost: 20 }],
    xpReward: 150,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'Gmail address for "property" rental is suspicious.' }
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SOCIAL ENGINEERING (7)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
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
    explanation: 'This is a Business Email Compromise (BEC) attack — a form of social engineering. The attacker impersonates the CEO to authorize a fraudulent wire transfer. Key red flags: urgency, secrecy request, unusual payment process, and the CEO wouldn\'t typically email such requests.',
    indicators: ['CEO impersonation', 'Urgent wire transfer', 'Confidentiality request', 'Unusual process', 'Can\'t verify via phone'],
    hints: [{ text: 'Always verify financial requests through a known phone number, never just email', cost: 20 }],
    xpReward: 120,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: false, details: 'Email may appear to be from CEO but uses external domain.' }
  },
  {
    title: 'USB Drive Found in Parking',
    type: 'notification',
    category: 'socialEngineering',
    difficulty: 'medium',
    content: {
      sender: 'System',
      body: 'SCENARIO:\n\nYou find a USB drive in the office parking lot labeled "Employee Salary List — Confidential Q4 2024".\n\nThe USB looks like it belongs to the HR department.\n\nWhat would you do?\n\n📎 The USB is sitting next to a company ID badge.',
      timestamp: '2024-03-15 10:30 AM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a classic "USB baiting" social engineering attack. Attackers leave infected USB drives in public areas with enticing labels. Plugging in an unknown USB can install malware, create backdoors, or steal data. Always hand found USBs to IT security — never plug them in.',
    indicators: ['Unknown USB drive', 'Enticing label (salary info)', 'Left in public area', 'Social engineering via curiosity', 'Potential malware delivery'],
    hints: [{ text: 'What could happen if the USB contains malware?', cost: 20 }],
    xpReward: 120,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'USB baiting attack — never plug in unknown drives.' }
  },
  {
    title: 'Pretexting Phone Call',
    type: 'notification',
    category: 'socialEngineering',
    difficulty: 'hard',
    content: {
      sender: 'System',
      body: 'SCENARIO:\n\nYou receive a phone call:\n\n"Hello, this is Priya from the IT security team. We\'re conducting an emergency audit after a data breach. I need to verify your employee ID, password, and the last 4 digits of your Aadhaar number to confirm your account hasn\'t been compromised.\n\nThis is urgent — we need to lock down affected accounts within the hour."',
      timestamp: '2024-03-15 11:15 AM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a pretexting attack — the caller creates a fake scenario (data breach) to extract sensitive information. Real IT security teams never ask for passwords over the phone. The urgency and authority claims are designed to bypass rational thinking.',
    indicators: ['Phone request for password', 'Claiming data breach urgency', 'Asking for Aadhaar digits', 'Authority impersonation', 'Time pressure'],
    hints: [{ text: 'IT teams never ask for your password — ever', cost: 20 }],
    xpReward: 150,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: false, details: 'Social engineering via pretexting.' }
  },
  {
    title: 'Tailgating Request',
    type: 'notification',
    category: 'socialEngineering',
    difficulty: 'easy',
    content: {
      sender: 'System',
      body: 'SCENARIO:\n\nYou\'re entering your office building through the secure badge-access door. A person in business attire behind you says:\n\n"Hey, I forgot my badge at home. I\'m from the 4th floor marketing team. Could you hold the door for me? I\'m already running late for a meeting with the VP."',
      timestamp: '2024-03-15 08:45 AM'
    },
    correctAnswer: 'suspicious',
    explanation: 'This is a tailgating/piggybacking attempt — a physical social engineering technique where an unauthorized person tries to follow an authorized person through a secure entrance. While the person might be legitimate, security policy should require everyone to use their own badge. Politely direct them to the front desk.',
    indicators: ['No badge', 'Claiming familiarity', 'Running late excuse', 'Name-dropping (VP)', 'Appealing to courtesy'],
    hints: [{ text: 'What would happen if everyone let people in without badges?', cost: 20 }],
    xpReward: 100,
    riskLevel: 'MEDIUM',
    senderInfo: { legitimate: false, details: 'Possible tailgating attempt — always verify identity.' }
  },
  {
    title: 'Fake Tech Support Chat',
    type: 'social',
    category: 'socialEngineering',
    difficulty: 'medium',
    content: {
      sender: 'TechSupport_Official',
      body: 'Hi! I\'m from the official customer support team. We noticed your account has been flagged for suspicious activity.\n\nTo protect your account, I need to verify your identity. Could you please share:\n\n1. Your current password\n2. The 2FA code sent to your phone\n3. Your recovery email\n\nThis is standard procedure and your information is secure with us. I can see your account name is already verified on our end.\n\n⏰ Please respond within 10 minutes before the security lock activates.',
      platform: 'Discord',
      timestamp: '2024-03-15 06:30 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a social engineering attack via chat. No legitimate support team asks for passwords or 2FA codes. The impersonation of authority ("official support team"), combined with urgency ("10 minutes") and requests for authentication credentials, are classic social engineering tactics.',
    indicators: ['Requesting password', 'Asking for 2FA code', 'Time pressure', 'Authority impersonation', 'Unsolicited support contact'],
    hints: [{ text: 'Would real support ever need your password or 2FA code?', cost: 20 }],
    xpReward: 120,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: false, details: 'Fake support account on Discord.' }
  },
  {
    title: 'Shoulder Surfing Warning',
    type: 'notification',
    category: 'socialEngineering',
    difficulty: 'easy',
    content: {
      sender: 'System',
      body: 'SCENARIO:\n\nYou\'re working at a coffee shop and need to log into your banking app. You notice someone sitting at the next table who seems to be glancing at your screen repeatedly.\n\nYou need to make an urgent transfer. What should you do?',
      timestamp: '2024-03-15 12:30 PM'
    },
    correctAnswer: 'suspicious',
    explanation: 'This is a shoulder surfing scenario — a form of social engineering where someone observes your screen or keyboard to steal sensitive information. You should use a privacy screen, shield your keyboard, or move to a more private location before entering sensitive credentials.',
    indicators: ['Public location', 'Someone watching screen', 'Entering sensitive data', 'No privacy screen'],
    hints: [{ text: 'Think about who might see your screen in a public place', cost: 20 }],
    xpReward: 100,
    riskLevel: 'MEDIUM',
    senderInfo: { legitimate: false, details: 'Potential shoulder surfing threat.' }
  },
  {
    title: 'Watering Hole Attack Scenario',
    type: 'notification',
    category: 'socialEngineering',
    difficulty: 'expert',
    content: {
      sender: 'System',
      body: 'SCENARIO:\n\nYour company\'s industry forum (which many employees regularly visit) suddenly prompts you to install a "security update" plugin before you can access the forum.\n\nThe popup says: "This site requires the latest security plugin. Install now to continue browsing. This update is recommended by your IT department."\n\nThe forum looks identical to how it normally appears.',
      timestamp: '2024-03-15 03:15 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This describes a watering hole attack — attackers compromise websites frequently visited by targets, then use them to deliver malware. The "security plugin" prompt is designed to trick users into installing malware. Legitimate websites don\'t require custom plugin installations, and IT departments communicate updates through official channels.',
    indicators: ['Unexpected plugin request', 'Claiming IT department recommendation', 'Compromised trusted website', 'Forced installation', 'Social engineering via trusted site'],
    hints: [{ text: 'Has this forum ever required a plugin installation before?', cost: 20 }],
    xpReward: 200,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: false, details: 'Possible watering hole attack.' }
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // MALICIOUS LINK (5)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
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
    explanation: 'Shortened URLs (bit.ly, tinyurl, etc.) hide the actual destination, making them dangerous. This unsolicited message with an unknown sender pushing a "deal" with urgency is a classic vector for malware distribution or phishing sites. Never click shortened URLs from unknown sources.',
    indicators: ['Shortened URL hiding destination', 'Unknown sender', 'Too-good-to-be-true deal', 'Urgency pressure', 'Excessive excitement'],
    hints: [{ text: 'You can\'t see where a shortened URL actually leads', cost: 20 }],
    xpReward: 100,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'Unknown sender with suspicious link.' },
    linkInfo: { safe: false, details: 'Shortened URL hiding actual malicious destination.', actualDomain: 'unknown (shortened)', displayedDomain: 'bit.ly' }
  },
  {
    title: 'Fake Software Update',
    type: 'popup',
    category: 'maliciousLink',
    difficulty: 'medium',
    content: {
      sender: 'System Update',
      body: '⚠️ Your Adobe Flash Player is out of date!\n\nYour current version: 18.0.0.232\nLatest version: 34.0.0.465\n\nOutdated software puts your computer at risk. Download the latest version now:\n\n[DOWNLOAD UPDATE]\n\nFile: FlashPlayer_update.exe (4.2 MB)\n\n✅ Verified by Adobe Systems',
      url: 'http://adobe-flash-updates.com/download',
      buttonText: 'DOWNLOAD UPDATE',
      timestamp: '2024-03-15 09:45 AM'
    },
    correctAnswer: 'dangerous',
    explanation: 'First, Adobe Flash Player was discontinued in December 2020 — any "update" for it is guaranteed to be malware. Second, this popup comes from "adobe-flash-updates.com", not adobe.com. Legitimate software updates come through the software itself or official websites, never through browser popups.',
    indicators: ['Flash Player is discontinued', 'Non-Adobe domain', 'Browser popup for download', '.exe file download', 'Fake "verified" claim'],
    hints: [{ text: 'Is Adobe Flash Player still being updated?', cost: 20 }],
    xpReward: 120,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: false, details: 'Adobe Flash was discontinued in 2020.' },
    linkInfo: { safe: false, details: 'Downloads malware disguised as Flash update.', actualDomain: 'adobe-flash-updates.com', displayedDomain: 'adobe-flash-updates.com' }
  },
  {
    title: 'QR Code at Restaurant',
    type: 'notification',
    category: 'maliciousLink',
    difficulty: 'hard',
    content: {
      sender: 'System',
      body: 'SCENARIO:\n\nYou\'re at a restaurant and scan a QR code on the table to see the menu. Instead of showing a menu, it opens a page that says:\n\n"To access our digital menu, please download our restaurant app and create an account with your email and phone number."\n\nThe URL in your browser shows: menu-restaurant-app.com\n\nThe QR code sticker looks like it was placed over another sticker.',
      timestamp: '2024-03-15 07:00 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This describes a QR code attack (QRjacking). Someone placed a malicious QR code over the restaurant\'s legitimate one. Real restaurant menus don\'t require app downloads or account creation. The URL doesn\'t match the restaurant\'s name, and the sticker being placed over another is a physical indicator of tampering.',
    indicators: ['QR code sticker over another', 'App download required for menu', 'Account/personal info required', 'URL doesn\'t match restaurant', 'Suspicious redirection'],
    hints: [{ text: 'Look at the QR code sticker — does it look like it was placed over something?', cost: 20 }],
    xpReward: 150,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'Tampered QR code.' },
    linkInfo: { safe: false, details: 'QR code leads to malicious site collecting personal data.', actualDomain: 'menu-restaurant-app.com', displayedDomain: 'menu-restaurant-app.com' }
  },
  {
    title: 'Fake Download Link',
    type: 'website',
    category: 'maliciousLink',
    difficulty: 'medium',
    content: {
      sender: 'FreeMoviesHD',
      body: 'WEBSITE: FreeMoviesHD.net\n\n🎬 Watch "Latest Blockbuster 2024" in HD — FREE!\n\nClick the DOWNLOAD button below:\n\n[✓ DOWNLOAD HD] ← This is actually an ad\n[✓ DOWNLOAD NOW] ← This is also an ad\n[download] ← Small text, actual download\n\nMultiple download buttons are shown. Three large green "DOWNLOAD" buttons are prominent, but they all lead to different suspicious URLs. The actual content link is a tiny text link at the bottom.',
      url: 'http://freemovieshd.net/download',
      timestamp: '2024-03-15 10:00 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a deceptive download page common on piracy sites. Multiple fake "download" buttons lead to malware, adware, or phishing sites. Even the real download may contain bundled malware. Free movie download sites are commonly used to distribute malicious software.',
    indicators: ['Multiple fake download buttons', 'Free pirated content', 'Deceptive UI design', 'Suspicious domain', 'Likely malware distribution'],
    hints: [{ text: 'Why are there multiple download buttons? Which one is real?', cost: 20 }],
    xpReward: 120,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'Piracy site with deceptive download buttons.' },
    linkInfo: { safe: false, details: 'Fake download buttons leading to malware.', actualDomain: 'freemovieshd.net', displayedDomain: 'freemovieshd.net' }
  },
  {
    title: 'Homograph URL Attack',
    type: 'email',
    category: 'maliciousLink',
    difficulty: 'expert',
    content: {
      sender: 'Google Security',
      senderEmail: 'security@google.com',
      subject: 'Security Alert: New Sign-In',
      body: 'Google Account Security Alert\n\nA new sign-in was detected on your Google Account.\n\nDevice: iPhone 14 Pro\nLocation: New Delhi, India\nTime: March 15, 2024 04:30 PM\n\nIf this was you, no action is needed.\nIf this wasn\'t you, your account may be compromised:\n\n[SECURE YOUR ACCOUNT]\n\nLink: https://accounts.gооgle.com/security\n(Note: The "o" characters in "google" are actually Cyrillic "о" characters)\n\nGoogle Security Team',
      url: 'https://accounts.gооgle.com/security',
      buttonText: 'SECURE YOUR ACCOUNT',
      timestamp: '2024-03-15 04:35 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is an International Domain Name (IDN) homograph attack — one of the most sophisticated phishing techniques. The URL appears to be "google.com" but actually uses Cyrillic "о" characters that look identical to Latin "o". This means the URL leads to a completely different website despite appearing legitimate.',
    indicators: ['Homograph/IDN attack', 'Cyrillic characters in URL', 'Visually identical to legitimate URL', 'Highly sophisticated deception', 'Requires careful character inspection'],
    hints: [{ text: 'Copy-paste the URL and check each character carefully — some characters from different alphabets look identical', cost: 20 }],
    xpReward: 200,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: false, details: 'Uses Cyrillic characters to impersonate Google domain.' },
    linkInfo: { safe: false, details: 'Homograph attack using Cyrillic characters.', actualDomain: 'gооgle.com (Cyrillic)', displayedDomain: 'google.com (appears legitimate)' }
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // CREDENTIAL THEFT (5)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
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
    explanation: 'This is a credential theft page — a fake Gmail login that looks identical to the real one. Key giveaways: the domain is "gmail-login-secure.com" (not google.com or accounts.google.com), and it uses HTTP instead of HTTPS. Any credentials entered here would be stolen.',
    indicators: ['Fake domain (not google.com)', 'No HTTPS', 'Credential harvesting page', 'Visual clone of Gmail', 'Unexpected login prompt'],
    hints: [{ text: 'What domain should Gmail use for sign-in?', cost: 20 }],
    xpReward: 100,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: false, details: 'Fake Gmail login page.' },
    linkInfo: { safe: false, details: 'Credential harvesting site.', actualDomain: 'gmail-login-secure.com', displayedDomain: 'gmail-login-secure.com' }
  },
  {
    title: 'Wi-Fi Login Portal',
    type: 'notification',
    category: 'credentialTheft',
    difficulty: 'medium',
    content: {
      sender: 'System',
      body: 'SCENARIO:\n\nYou\'re at an airport and connect to a free Wi-Fi network called "Airport_Free_WiFi".\n\nA login page appears asking you to sign in with your:\n• Google Account, OR\n• Facebook Account, OR\n• Email + Password\n\nThe page also asks for your passport number "for security verification."\n\nThe URL shows: http://airport-wifi-login.com',
      timestamp: '2024-03-15 06:00 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a rogue Wi-Fi hotspot (evil twin attack) designed to steal credentials. Legitimate airport Wi-Fi never asks for social media logins or passport numbers. The HTTP (not HTTPS) URL and the request for sensitive identity documents are major red flags.',
    indicators: ['Rogue Wi-Fi hotspot', 'Social media login request', 'Passport number request', 'HTTP (not HTTPS)', 'Unverifiable network name'],
    hints: [{ text: 'Would a real airport Wi-Fi need your passport number?', cost: 20 }],
    xpReward: 120,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: false, details: 'Possible evil twin Wi-Fi attack.' },
    linkInfo: { safe: false, details: 'Rogue captive portal for credential theft.', actualDomain: 'airport-wifi-login.com', displayedDomain: 'airport-wifi-login.com' }
  },
  {
    title: 'Survey With Login',
    type: 'email',
    category: 'credentialTheft',
    difficulty: 'medium',
    content: {
      sender: 'Customer Survey',
      senderEmail: 'survey@reward-center-global.com',
      subject: 'Complete This 30-Second Survey — Win a $500 Gift Card!',
      body: 'Congratulations! You\'ve been randomly selected to participate in our customer satisfaction survey.\n\nIt takes only 30 seconds and you could win a $500 Amazon Gift Card!\n\n[START SURVEY]\n\nTo receive your reward, you\'ll need to verify your identity by logging in with your email account.\n\n4,892 people have already claimed their reward today!\n\nTerms apply. Offer expires in 2 hours.',
      buttonText: 'START SURVEY',
      timestamp: '2024-03-14 11:00 AM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This combines a survey scam with credential theft. The "survey" is a pretext to get you to enter email credentials. No legitimate survey requires you to log in with your email account. The gift card prize, urgency, and social proof numbers are all manipulation tactics.',
    indicators: ['Login required for "survey"', 'Gift card bait', 'Artificial urgency (2 hours)', 'Fake social proof numbers', 'Unknown survey company'],
    hints: [{ text: 'Why would a survey need your email login credentials?', cost: 20 }],
    xpReward: 120,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: false, details: 'Fake survey designed to steal credentials.' }
  },
  {
    title: 'Keylogger Installation Prompt',
    type: 'popup',
    category: 'credentialTheft',
    difficulty: 'hard',
    content: {
      sender: 'Browser Extension',
      body: 'New Extension Available!\n\n"SuperType Pro — Enhanced Typing Experience"\n★★★★★ (2,847 reviews)\n\nFeatures:\n• Autocomplete for all websites\n• Password auto-fill\n• Typing speed improvement\n\nPermissions requested:\n⚠️ Read and change all your data on all websites\n⚠️ Read your browsing history\n⚠️ Manage your downloads\n\n[ADD TO BROWSER]  [CANCEL]',
      buttonText: 'ADD TO BROWSER',
      timestamp: '2024-03-15 02:00 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'This is a malicious browser extension disguised as a typing tool. The excessive permissions ("read and change all data on all websites") would allow it to function as a keylogger, capturing every password and credit card number you type. Legitimate typing tools never need such broad permissions.',
    indicators: ['Excessive permissions', 'Read all data on all websites', 'Password access capability', 'Keylogger disguise', 'Manage downloads permission'],
    hints: [{ text: 'Look at the permissions — why would a typing tool need to read all your website data?', cost: 20 }],
    xpReward: 150,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: false, details: 'Malicious extension functioning as a keylogger.' }
  },
  {
    title: 'Credential Stuffing Alert',
    type: 'notification',
    category: 'credentialTheft',
    difficulty: 'hard',
    content: {
      sender: 'System',
      body: 'SCENARIO:\n\nYou receive a legitimate email from a service you use:\n\n"We detected multiple failed sign-in attempts on your account from different locations. Your account has been temporarily locked for security.\n\nClick here to reset your password and secure your account."\n\nYou check the sender — it\'s genuinely from the service\'s official domain.\nThe link leads to the service\'s actual password reset page.\n\nHowever, you remember using the same password on multiple other accounts.',
      timestamp: '2024-03-15 08:00 PM'
    },
    correctAnswer: 'suspicious',
    explanation: 'While this particular email may be legitimate, the scenario describes a credential stuffing attack — where attackers use stolen credentials from one breach to try logging into other services. If you reuse passwords, a single breach can compromise all your accounts. Change passwords on all accounts where you used the same password and enable 2FA.',
    indicators: ['Multiple failed sign-ins', 'Password reuse vulnerability', 'Credential stuffing attack pattern', 'Multiple accounts at risk'],
    hints: [{ text: 'If this password was leaked, what other accounts used the same password?', cost: 20 }],
    xpReward: 150,
    riskLevel: 'HIGH',
    senderInfo: { legitimate: true, details: 'The email is genuine, but your password may be compromised.' }
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // PASSWORD SECURITY (5)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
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
    explanation: '"password123" is one of the most commonly breached passwords in the world. Reusing it across all accounts means a single breach compromises everything. Sharing passwords with others is also a security violation. Use unique, complex passwords for each account and a password manager to remember them.',
    indicators: ['Extremely weak password', 'Password reuse across accounts', 'Sharing password with others', 'Common password on breach lists'],
    hints: [{ text: '"password123" appears on almost every list of most common passwords', cost: 20 }],
    xpReward: 100,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: true, details: 'Real scenario about password practices.' }
  },
  {
    title: 'Password Manager Prompt',
    type: 'notification',
    category: 'passwordSecurity',
    difficulty: 'easy',
    content: {
      sender: 'System',
      body: 'SCENARIO:\n\nYour browser offers to save your password for a banking website.\n\n"Would you like Chrome to save your password for bankofamerica.com?"\n\n[Save]  [Never]\n\nYou\'re on your personal computer at home with a screen lock enabled.',
      timestamp: '2024-03-15 10:30 AM'
    },
    correctAnswer: 'safe',
    explanation: 'Using a browser\'s built-in password manager on a personal, secured computer is generally safe and recommended. Modern browsers encrypt saved passwords and require your device password to access them. This is much safer than reusing simple passwords or writing them on sticky notes.',
    indicators: ['Browser password manager', 'Personal secured device', 'Legitimate banking site', 'Screen lock enabled'],
    hints: [{ text: 'Consider whether your device is secured and personal', cost: 20 }],
    xpReward: 100,
    riskLevel: 'LOW',
    senderInfo: { legitimate: true, details: 'Browser password manager prompt.' }
  },
  {
    title: 'Security Question Weakness',
    type: 'notification',
    category: 'passwordSecurity',
    difficulty: 'medium',
    content: {
      sender: 'System',
      body: 'SCENARIO:\n\nYou\'re setting up security questions for account recovery:\n\nQ1: What is your mother\'s maiden name?\nA: (Your actual mother\'s maiden name — which is on your Facebook profile)\n\nQ2: What city were you born in?\nA: (Your actual birth city — listed on LinkedIn)\n\nQ3: What is your pet\'s name?\nA: (Your dog\'s name — you post about it on Instagram regularly)\n\nIs using truthful answers safe?',
      timestamp: '2024-03-15 11:00 AM'
    },
    correctAnswer: 'suspicious',
    explanation: 'Using truthful, easily discoverable answers to security questions is risky. Social media profiles often reveal mother\'s maiden name, birth city, and pet names. Use fictitious answers that only you would know and store them in a password manager. Better yet, use 2FA instead of security questions.',
    indicators: ['Publicly available information', 'Social media exposure', 'Easily guessable answers', 'Security questions weakness'],
    hints: [{ text: 'Could someone find these answers on your social media profiles?', cost: 20 }],
    xpReward: 120,
    riskLevel: 'MEDIUM',
    senderInfo: { legitimate: true, details: 'Security question best practices scenario.' }
  },
  {
    title: 'Two-Factor Authentication Setup',
    type: 'notification',
    category: 'passwordSecurity',
    difficulty: 'easy',
    content: {
      sender: 'System',
      body: 'SCENARIO:\n\nYour email provider recommends enabling Two-Factor Authentication (2FA):\n\n"Add an extra layer of security to your account. Even if someone knows your password, they won\'t be able to sign in without your second factor."\n\nOptions:\n• Authenticator app (Google Authenticator)\n• SMS verification code\n• Hardware security key\n\nShould you enable 2FA?',
      timestamp: '2024-03-15 09:30 AM'
    },
    correctAnswer: 'safe',
    explanation: 'Enabling 2FA from your legitimate email provider is a safe and highly recommended security practice. An authenticator app is the most secure option (SMS can be intercepted through SIM swapping). 2FA significantly reduces the risk of account compromise even if your password is stolen.',
    indicators: ['Legitimate security feature', 'Official provider recommendation', 'Extra security layer', 'Standard security practice'],
    hints: [{ text: '2FA is one of the most effective security measures available', cost: 20 }],
    xpReward: 100,
    riskLevel: 'LOW',
    senderInfo: { legitimate: true, details: 'Legitimate security recommendation.' }
  },
  {
    title: 'Password Shared on Sticky Note',
    type: 'notification',
    category: 'passwordSecurity',
    difficulty: 'medium',
    content: {
      sender: 'System',
      body: 'SCENARIO:\n\nYou notice your colleague has a sticky note on their monitor with the following written on it:\n\nServer: admin\nPassword: Company@2024\nWi-Fi: OfficeNet / Pass: open123\nVPN: sarah.j / vpn#secure!\n\nThe sticky note is visible to anyone walking by, including visitors and cleaning staff.',
      timestamp: '2024-03-15 01:30 PM'
    },
    correctAnswer: 'dangerous',
    explanation: 'Writing passwords on sticky notes visible to anyone is a severe security risk. This exposes admin server credentials, Wi-Fi passwords, and VPN credentials to anyone in the office — including visitors, contractors, and cleaning staff. This could lead to unauthorized access to company systems.',
    indicators: ['Passwords in plain sight', 'Admin credentials exposed', 'Multiple systems compromised', 'Visible to anyone', 'Physical security failure'],
    hints: [{ text: 'Who else could see this sticky note besides the owner?', cost: 20 }],
    xpReward: 120,
    riskLevel: 'CRITICAL',
    senderInfo: { legitimate: true, details: 'Real scenario about physical password security.' }
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SAFE SCENARIOS (5)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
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
    explanation: 'This is a legitimate bank transaction SMS. It follows the standard format used by SBI: shows partial account number, exact transaction amount, remaining balance, and provides the official toll-free number. It does NOT contain any links, login requests, or urgency to click anything.',
    indicators: ['Standard bank SMS format', 'Partial account number (privacy)', 'Official toll-free number', 'No links or URLs', 'Informational only'],
    hints: [{ text: 'Notice it doesn\'t ask you to click anything or provide any information', cost: 20 }],
    xpReward: 100,
    riskLevel: 'LOW',
    senderInfo: { legitimate: true, details: 'Official SBI transaction notification.' }
  },
  {
    title: 'Genuine OTP from Service',
    type: 'sms',
    category: 'safe',
    difficulty: 'easy',
    content: {
      sender: 'Google',
      body: 'G-482931 is your Google verification code. Don\'t share this code with anyone. If you didn\'t request this code, you can safely ignore this message.',
      timestamp: '2024-03-15 11:30 AM'
    },
    correctAnswer: 'safe',
    explanation: 'This is a legitimate Google OTP (One-Time Password). It follows Google\'s standard format (G- prefix), warns not to share the code, and mentions you can ignore it if you didn\'t request it. This SMS was triggered by your own action (logging in or verifying). However, never share this code with anyone who contacts you.',
    indicators: ['Standard Google OTP format', 'G- prefix', 'Warning not to share', 'Option to ignore if not requested'],
    hints: [{ text: 'Did you just try to log into your Google account? If yes, this is expected.', cost: 20 }],
    xpReward: 100,
    riskLevel: 'LOW',
    senderInfo: { legitimate: true, details: 'Official Google verification code.' }
  },
  {
    title: 'Official Software Update',
    type: 'notification',
    category: 'safe',
    difficulty: 'medium',
    content: {
      sender: 'Windows Update',
      body: 'SCENARIO:\n\nWindows Settings shows a notification:\n\n"Updates available\n\nWindows 11, version 23H2\nCumulative Update KB5034765\nSize: 856 MB\n\nThis update includes security improvements and bug fixes."\n\nThe notification appears in your Windows Settings app (not a browser popup).\n\n[Install now]  [Remind me later]',
      timestamp: '2024-03-15 08:00 AM'
    },
    correctAnswer: 'safe',
    explanation: 'This is a legitimate Windows Update notification. It appears within the Windows Settings app (not a browser popup), references a specific KB number (verifiable on Microsoft\'s website), and follows the standard update notification format. Always install security updates to protect your system.',
    indicators: ['Settings app notification (not browser)', 'Specific KB number', 'Standard Windows format', 'Security improvements included'],
    hints: [{ text: 'Where did this notification appear? Settings app vs browser makes a big difference', cost: 20 }],
    xpReward: 100,
    riskLevel: 'LOW',
    senderInfo: { legitimate: true, details: 'Official Windows Update through Settings app.' }
  },
  {
    title: 'Colleague\'s Legitimate Email',
    type: 'email',
    category: 'safe',
    difficulty: 'hard',
    content: {
      sender: 'Priya Sharma',
      senderEmail: 'priya.sharma@yourcompany.com',
      subject: 'Meeting Notes — Q4 Planning',
      body: 'Hi,\n\nAs discussed in today\'s meeting, I\'m sharing the Q4 planning notes.\n\nKey decisions:\n1. Marketing budget increase by 15%\n2. New product launch timeline — January 2025\n3. Team restructuring proposal review by Friday\n\nI\'ve attached the detailed document. Let me know if you have any questions.\n\nBest regards,\nPriya Sharma\nSenior Manager — Strategy\nYourCompany Ltd.',
      timestamp: '2024-03-15 04:00 PM'
    },
    correctAnswer: 'safe',
    explanation: 'This appears to be a legitimate internal email. The sender uses the company domain, references a real meeting that occurred, contains specific and relevant business details, and follows professional email etiquette. The content is informational with no requests for credentials or urgent action.',
    indicators: ['Company domain email', 'References actual meeting', 'Specific business details', 'Professional format', 'No suspicious requests'],
    hints: [{ text: 'Check the sender domain and consider if this matches a real colleague and meeting', cost: 20 }],
    xpReward: 120,
    riskLevel: 'LOW',
    senderInfo: { legitimate: true, details: 'Legitimate email from company colleague.' }
  },
  {
    title: 'Amazon Order Confirmation',
    type: 'email',
    category: 'safe',
    difficulty: 'medium',
    content: {
      sender: 'Amazon',
      senderEmail: 'order-update@amazon.in',
      subject: 'Your Amazon.in order #402-8847291-3847291',
      body: 'Hello,\n\nThank you for your order!\n\nOrder #402-8847291-3847291\nItem: Logitech MX Master 3S Mouse\nPrice: ₹8,495\nDelivery: March 18, 2024\nAddress: **** **** (your saved address)\n\nTrack your package in the Amazon app or at amazon.in/orders\n\nThis email was sent from a notification-only address. Please do not reply.',
      timestamp: '2024-03-15 03:30 PM'
    },
    correctAnswer: 'safe',
    explanation: 'This is a legitimate Amazon order confirmation. It comes from @amazon.in (official domain), references a specific order number, shows partial address for privacy, directs to amazon.in for tracking (not an external link), and clearly states it\'s a notification-only address. The email matches a purchase you made.',
    indicators: ['Official Amazon domain', 'Specific order number', 'Privacy-respecting (partial address)', 'Directs to amazon.in', 'No-reply notification'],
    hints: [{ text: 'Did you actually order something from Amazon recently?', cost: 20 }],
    xpReward: 120,
    riskLevel: 'LOW',
    senderInfo: { legitimate: true, details: 'Official Amazon India order confirmation.' }
  }
];

async function seedDatabase() {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cyberdefender';
    await mongoose.connect(uri);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Scenario.deleteMany({});
    console.log('Cleared existing data.');

    // Seed scenarios
    await Scenario.insertMany(scenarios);
    console.log(`✅ Seeded ${scenarios.length} scenarios.`);

    // Create demo user
    const demoUser = await User.create({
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
      ]
    });
    console.log(`✅ Created demo user: arun@demo.com / demo1234`);

    // Create admin user
    await User.create({
      name: 'Admin',
      email: 'admin@cyberdefender.com',
      password: 'admin1234',
      role: 'admin',
      level: 6,
      levelTitle: 'Security Master',
      xp: 15000,
      assessmentCompleted: true
    });
    console.log(`✅ Created admin user: admin@cyberdefender.com / admin1234`);

    console.log('\n🎉 Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();
