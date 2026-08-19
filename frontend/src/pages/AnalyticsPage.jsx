import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LineChart, Line, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { HiChartBar, HiArrowTrendingUp, HiArrowTrendingDown } from 'react-icons/hi2';
import './AnalyticsPage.css';

const catNames = { phishing: 'Phishing', scam: 'Scam', socialEngineering: 'Social Eng.', maliciousLink: 'Malicious Link', credentialTheft: 'Credential', passwordSecurity: 'Password', safe: 'Safe' };

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [perf, setPerf] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPerf = async () => {
      try {
        const res = await api.get('/users/performance');
        setPerf(res.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchPerf();
  }, []);

  if (loading) return <div className="page-container"><div className="loading-container"><div className="spinner"></div></div></div>;

  const radarData = Object.entries(perf?.categoryBreakdown || {}).map(([cat, data]) => ({
    subject: catNames[cat] || cat, accuracy: data.accuracy, fullMark: 100
  }));

  const historyData = (user?.performanceHistory || []).map(h => ({
    date: new Date(h.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    accuracy: h.accuracy, xp: h.xp, risk: h.riskScore
  }));

  return (
    <div className="page-container analytics-page">
      <h2 className="section-title"><HiChartBar className="accent" /> Performance Analytics</h2>

      {/* Summary Cards */}
      <div className="grid-4 analytics-summary">
        <div className="stat-card"><div className="stat-content"><div className="stat-label">Strongest Skill</div><div className="stat-value" style={{color:'var(--neon-green)', fontSize:'var(--fs-md)'}}>{catNames[perf?.strongestSkill] || 'N/A'}</div></div></div>
        <div className="stat-card"><div className="stat-content"><div className="stat-label">Weakest Skill</div><div className="stat-value" style={{color:'var(--neon-red)', fontSize:'var(--fs-md)'}}>{catNames[perf?.weakestSkill] || 'N/A'}</div></div></div>
        <div className="stat-card"><div className="stat-content"><div className="stat-label">Improvement</div><div className="stat-value" style={{color: perf?.improvement >= 0 ? 'var(--neon-green)' : 'var(--neon-red)', fontSize:'var(--fs-md)'}}>{perf?.improvement >= 0 ? '+' : ''}{perf?.improvement || 0}%</div></div></div>
        <div className="stat-card"><div className="stat-content"><div className="stat-label">Avg Response</div><div className="stat-value" style={{fontSize:'var(--fs-md)'}}>{perf?.avgResponseTime || 0}s</div></div></div>
      </div>

      <div className="charts-grid">
        {/* Accuracy Over Time */}
        {historyData.length > 0 && (
          <motion.div className="glass-card chart-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h3>Accuracy Over Time</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={historyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" stroke="#5a6380" fontSize={12} />
                <YAxis stroke="#5a6380" fontSize={12} />
                <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid rgba(0,255,136,0.2)', borderRadius: '8px' }} />
                <Line type="monotone" dataKey="accuracy" stroke="#00ff88" strokeWidth={2} dot={{ fill: '#00ff88', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Category Radar */}
        {radarData.length > 2 && (
          <motion.div className="glass-card chart-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
            <h3>Category Performance</h3>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" stroke="#8892b0" fontSize={11} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#5a6380" fontSize={10} />
                <Radar dataKey="accuracy" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.2} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* XP Progression */}
        {historyData.length > 0 && (
          <motion.div className="glass-card chart-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            <h3>XP Progression</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={historyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" stroke="#5a6380" fontSize={12} />
                <YAxis stroke="#5a6380" fontSize={12} />
                <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid rgba(0,212,255,0.2)', borderRadius: '8px' }} />
                <Bar dataKey="xp" fill="#00d4ff" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Risk Score Trend */}
        {historyData.length > 0 && (
          <motion.div className="glass-card chart-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
            <h3>Risk Score Trend</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={historyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" stroke="#5a6380" fontSize={12} />
                <YAxis stroke="#5a6380" fontSize={12} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid rgba(255,68,68,0.2)', borderRadius: '8px' }} />
                <Line type="monotone" dataKey="risk" stroke="#ff4444" strokeWidth={2} dot={{ fill: '#ff4444', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>
        )}
      </div>
    </div>
  );
}
