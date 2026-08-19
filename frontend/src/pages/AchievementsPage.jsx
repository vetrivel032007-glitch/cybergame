import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { HiTrophy } from 'react-icons/hi2';
import './AchievementsPage.css';

const ALL_BADGES = [
  { name: 'First Blood', icon: '🩸', description: 'Completed your first scenario', category: 'general' },
  { name: 'Phishing Hunter', icon: '🎣', description: 'Correctly identified 10 phishing attempts', category: 'phishing' },
  { name: 'Scam Slayer', icon: '🗡️', description: 'Correctly identified 10 scam attempts', category: 'scam' },
  { name: 'Password Guardian', icon: '🔐', description: 'Correctly handled 10 password security scenarios', category: 'passwordSecurity' },
  { name: 'Link Inspector', icon: '🔗', description: 'Correctly identified 10 malicious link attempts', category: 'maliciousLink' },
  { name: 'Social Engineering Detector', icon: '🕵️', description: 'Correctly identified 10 social engineering attempts', category: 'socialEngineering' },
  { name: 'Credential Protector', icon: '🛡️', description: 'Correctly identified 10 credential theft attempts', category: 'credentialTheft' },
  { name: 'Streak Master', icon: '🔥', description: 'Achieved a streak of 10 correct answers', category: 'general' },
  { name: 'Sharp Eye', icon: '👁️', description: 'Achieved 80% accuracy', category: 'general' },
  { name: 'Scenario Veteran', icon: '🎖️', description: 'Completed 25 scenarios', category: 'general' },
  { name: 'Risk Reducer', icon: '📉', description: 'Reduced your risk score below 30', category: 'general' },
  { name: 'Speed Demon', icon: '⚡', description: 'Answered 5 scenarios correctly in under 5 seconds', category: 'general' },
  { name: 'Perfect Detector', icon: '💎', description: 'Achieved 95% accuracy with 20+ scenarios', category: 'general' },
  { name: 'Cyber Master', icon: '👑', description: 'Achieved 90% accuracy with 50+ scenarios', category: 'general' },
];

export default function AchievementsPage() {
  const { user } = useAuth();
  const earnedNames = user?.badges?.map(b => b.name) || [];
  const earnedCount = earnedNames.length;

  return (
    <div className="page-container">
      <h2 className="section-title"><HiTrophy className="accent" /> Achievements</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-xl)' }}>
        {earnedCount} / {ALL_BADGES.length} badges earned
      </p>

      <div className="badges-grid">
        {ALL_BADGES.map((badge, i) => {
          const earned = earnedNames.includes(badge.name);
          return (
            <motion.div key={i} className={`badge-card glass-card ${earned ? 'earned' : 'locked'}`} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.03 }}>
              <div className="badge-icon">{badge.icon}</div>
              <div className="badge-name">{badge.name}</div>
              <div className="badge-desc">{badge.description}</div>
              {earned && <div className="badge earned-tag">✅ Earned</div>}
              {!earned && <div className="badge locked-tag">🔒 Locked</div>}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
