import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { HiStar, HiTrophy } from 'react-icons/hi2';
import './LeaderboardPage.css';

const levelColors = { 1: '#6366f1', 2: '#22d3ee', 3: '#f59e0b', 4: '#10b981', 5: '#00ff88', 6: '#ffd700' };

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState({ leaderboard: [], userRank: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/leaderboard?limit=50');
        setData(res.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <div className="page-container"><div className="loading-container"><div className="spinner"></div></div></div>;

  const top3 = data.leaderboard.slice(0, 3);
  const rest = data.leaderboard.slice(3);
  const podiumOrder = [1, 0, 2]; // 2nd, 1st, 3rd

  return (
    <div className="page-container leaderboard-page">
      <h2 className="section-title"><HiStar className="accent" /> Global Leaderboard</h2>
      {data.userRank && <p className="your-rank">Your Rank: <span className="accent">#{data.userRank}</span></p>}

      {/* Podium */}
      {top3.length >= 3 && (
        <div className="podium">
          {podiumOrder.map(idx => {
            const p = top3[idx];
            const heights = ['180px', '220px', '150px'];
            const medals = ['🥈', '🥇', '🥉'];
            return (
              <motion.div key={idx} className={`podium-item rank-${idx + 1}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}>
                <div className="podium-medal">{medals[idx]}</div>
                <div className="podium-avatar" style={{ borderColor: levelColors[p.level] }}>{p.name?.charAt(0)}</div>
                <div className="podium-name">{p.name}</div>
                <div className="podium-xp">{p.xp?.toLocaleString()} XP</div>
                <div className="podium-acc">{p.accuracy}%</div>
                <div className="podium-base" style={{ height: heights[podiumOrder.indexOf(idx)] }}></div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Table */}
      <div className="lb-table glass-card">
        <div className="lb-header">
          <span>Rank</span><span>Player</span><span>Level</span><span>XP</span><span>Accuracy</span><span>Scenarios</span>
        </div>
        {data.leaderboard.map((p, i) => (
          <motion.div key={i} className={`lb-row ${p.id === user?.id ? 'current-user' : ''}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}>
            <span className="lb-rank">#{p.rank}</span>
            <span className="lb-name">{p.name}</span>
            <span className="lb-level" style={{ color: levelColors[p.level] }}>Lv.{p.level}</span>
            <span className="lb-xp">{p.xp?.toLocaleString()}</span>
            <span className="lb-acc">{p.accuracy}%</span>
            <span className="lb-scenarios">{p.completedScenarios}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
