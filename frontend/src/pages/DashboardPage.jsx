import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { HiPlay, HiShieldCheck, HiChartBar, HiFire, HiBolt, HiTrophy, HiCpuChip, HiExclamationTriangle, HiCheckBadge, HiArrowTrendingUp } from 'react-icons/hi2';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      const res = await api.post('/ai/recommend');
      setRecommendations(res.data.recommendations || []);
    } catch (err) { console.error(err); }
  };

  const stats = [
    { icon: <HiBolt />, label: 'Level', value: `${user?.level || 1}`, sub: user?.levelTitle, color: '#a855f7', bg: 'rgba(168,85,247,0.12)' },
    { icon: <HiArrowTrendingUp />, label: 'XP', value: (user?.xp || 0).toLocaleString(), color: '#00ff88', bg: 'rgba(0,255,136,0.12)' },
    { icon: <HiCheckBadge />, label: 'Accuracy', value: `${user?.accuracy || 0}%`, color: '#00d4ff', bg: 'rgba(0,212,255,0.12)' },
    { icon: <HiExclamationTriangle />, label: 'Risk Score', value: `${user?.riskScore || 50}`, color: user?.riskScore > 60 ? '#ff4444' : user?.riskScore > 35 ? '#ff9500' : '#00ff88', bg: user?.riskScore > 60 ? 'rgba(255,68,68,0.12)' : 'rgba(0,255,136,0.12)' },
    { icon: <HiFire />, label: 'Streak', value: user?.streak || 0, color: '#ff9500', bg: 'rgba(255,149,0,0.12)' },
    { icon: <HiShieldCheck />, label: 'Completed', value: user?.completedScenarios || 0, color: '#4d7cff', bg: 'rgba(77,124,255,0.12)' },
    { icon: <HiChartBar />, label: 'Score', value: user?.score || 0, color: '#ffd700', bg: 'rgba(255,215,0,0.12)' },
    { icon: <HiTrophy />, label: 'Badges', value: user?.badges?.length || 0, color: '#ff3e8e', bg: 'rgba(255,62,142,0.12)' },
  ];

  const mission = user?.dailyMission;
  const missionProgress = mission ? Math.min((mission.progress / mission.target) * 100, 100) : 0;

  return (
    <div className="page-container dashboard-page">
      {/* Welcome */}
      <motion.div className="welcome-section" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div>
          <h1 className="welcome-title">Welcome back, <span className="accent">{user?.name || 'Defender'}</span></h1>
          <p className="welcome-sub">Your cybersecurity training dashboard</p>
        </div>
        <button className="cyber-btn primary" onClick={() => navigate('/scenario')}>
          <HiPlay /> Play Scenario
        </button>
      </motion.div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((s, i) => (
          <motion.div key={i} className="stat-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div className="stat-content">
              <div className="stat-label">{s.label}</div>
              <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
              {s.sub && <div className="stat-sub">{s.sub}</div>}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="dashboard-grid">
        {/* Today's Mission */}
        <motion.div className="glass-card mission-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h3 className="section-title"><HiFire className="accent" /> Today's Mission</h3>
          <p className="mission-desc">{mission?.description || 'Complete 5 scenarios today'}</p>
          <div className="mission-progress">
            <div className="progress-bar"><div className="fill" style={{ width: `${missionProgress}%` }}></div></div>
            <span className="mission-count">{mission?.progress || 0}/{mission?.target || 5}</span>
          </div>
          {mission?.completed && <div className="badge safe" style={{ marginTop: '8px' }}>✅ Mission Complete!</div>}
        </motion.div>

        {/* AI Recommendation */}
        <motion.div className="glass-card rec-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h3 className="section-title"><HiCpuChip className="accent" /> AI Recommendations</h3>
          {recommendations.length > 0 ? (
            <div className="rec-list">
              {recommendations.slice(0, 3).map((rec, i) => (
                <div key={i} className={`rec-item priority-${rec.priority}`}>
                  <div className="rec-title">{rec.title}</div>
                  <div className="rec-desc">{rec.description}</div>
                  {rec.difficulty && <span className="badge info">{rec.difficulty}</span>}
                </div>
              ))}
            </div>
          ) : (
            <p className="rec-empty">Complete more scenarios to get personalized recommendations.</p>
          )}
        </motion.div>
      </div>

      {/* Category Performance */}
      {user?.categoryPerformance && (
        <motion.div className="glass-card category-overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h3 className="section-title"><HiChartBar className="accent" /> Category Performance</h3>
          <div className="category-bars">
            {Object.entries(user.categoryPerformance).filter(([_, v]) => v.total > 0).map(([cat, perf]) => {
              const acc = perf.total > 0 ? Math.round((perf.correct / perf.total) * 100) : 0;
              const catNames = { phishing: 'Phishing', scam: 'Scam', socialEngineering: 'Social Engineering', maliciousLink: 'Malicious Link', credentialTheft: 'Credential Theft', passwordSecurity: 'Password Security', safe: 'Safe Detection' };
              return (
                <div key={cat} className="cat-bar-item">
                  <div className="cat-bar-header">
                    <span className="cat-name">{catNames[cat] || cat}</span>
                    <span className="cat-acc" style={{ color: acc >= 70 ? 'var(--neon-green)' : acc >= 50 ? 'var(--neon-orange)' : 'var(--neon-red)' }}>{acc}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="fill" style={{ width: `${acc}%`, background: acc >= 70 ? 'var(--gradient-safe)' : acc >= 50 ? 'var(--gradient-warning)' : 'var(--gradient-danger)' }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
