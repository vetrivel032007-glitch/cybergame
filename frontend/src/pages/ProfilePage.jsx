import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { HiUser, HiShieldCheck, HiPencil } from 'react-icons/hi2';
import './ProfilePage.css';

const catNames = { phishing: 'Phishing', scam: 'Scam', socialEngineering: 'Social Engineering', maliciousLink: 'Malicious Link', credentialTheft: 'Credential Theft', passwordSecurity: 'Password Security', safe: 'Safe Detection' };
const levelColors = { 1: '#6366f1', 2: '#22d3ee', 3: '#f59e0b', 4: '#10b981', 5: '#00ff88', 6: '#ffd700' };

export default function ProfilePage() {
  const { user, fetchProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');

  const handleSave = async () => {
    try {
      await api.put('/users/profile', { name });
      await fetchProfile();
      setEditing(false);
    } catch (err) { console.error(err); }
  };

  return (
    <div className="page-container profile-page">
      <h2 className="section-title"><HiUser className="accent" /> Profile</h2>

      <div className="profile-grid">
        <motion.div className="glass-card profile-main" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="profile-avatar-lg" style={{ borderColor: levelColors[user?.level] || '#00ff88' }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          {editing ? (
            <div className="edit-name">
              <input className="cyber-input" value={name} onChange={e => setName(e.target.value)} />
              <button className="cyber-btn primary sm" onClick={handleSave}>Save</button>
              <button className="cyber-btn sm" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          ) : (
            <div className="profile-name-row">
              <h3>{user?.name}</h3>
              <button className="edit-btn" onClick={() => setEditing(true)}><HiPencil /></button>
            </div>
          )}
          <p className="profile-email">{user?.email}</p>
          <div className="profile-level" style={{ color: levelColors[user?.level] }}>
            Level {user?.level} — {user?.levelTitle}
          </div>
          <div className="profile-badges-count">
            <HiShieldCheck /> {user?.badges?.length || 0} Badges Earned
          </div>
          <div className="profile-stats">
            <div><span className="ps-label">XP</span><span className="ps-value">{user?.xp?.toLocaleString()}</span></div>
            <div><span className="ps-label">Score</span><span className="ps-value">{user?.score}</span></div>
            <div><span className="ps-label">Accuracy</span><span className="ps-value">{user?.accuracy}%</span></div>
            <div><span className="ps-label">Risk</span><span className="ps-value">{user?.riskScore}/100</span></div>
            <div><span className="ps-label">Streak</span><span className="ps-value">{user?.streak}</span></div>
            <div><span className="ps-label">Best Streak</span><span className="ps-value">{user?.bestStreak}</span></div>
            <div><span className="ps-label">Scenarios</span><span className="ps-value">{user?.completedScenarios}</span></div>
            <div><span className="ps-label">Skill Level</span><span className="ps-value">{user?.skillLevel}</span></div>
          </div>
        </motion.div>

        <motion.div className="glass-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          <h3 className="section-title" style={{ fontSize: 'var(--fs-md)' }}>Category Breakdown</h3>
          <div className="profile-categories">
            {Object.entries(user?.categoryPerformance || {}).filter(([_, v]) => v.total > 0).map(([cat, perf]) => {
              const acc = perf.total > 0 ? Math.round((perf.correct / perf.total) * 100) : 0;
              return (
                <div key={cat} className="pcat-item">
                  <div className="pcat-header"><span>{catNames[cat]}</span><span style={{ color: acc >= 70 ? 'var(--neon-green)' : acc >= 50 ? 'var(--neon-orange)' : 'var(--neon-red)' }}>{acc}%</span></div>
                  <div className="progress-bar"><div className="fill" style={{ width: `${acc}%` }}></div></div>
                  <div className="pcat-detail">{perf.correct}/{perf.total} correct</div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
