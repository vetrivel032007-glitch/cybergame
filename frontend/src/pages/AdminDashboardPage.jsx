import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import { HiCog6Tooth, HiUsers, HiShieldCheck, HiExclamationTriangle, HiPlus, HiPencil, HiTrash } from 'react-icons/hi2';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import './AdminDashboardPage.css';

const COLORS = ['#00ff88', '#00d4ff', '#ff9500', '#a855f7', '#ff3e8e', '#ffd700', '#4d7cff'];
const catNames = { phishing: 'Phishing', scam: 'Scam', socialEngineering: 'Social Eng.', maliciousLink: 'Malicious Link', credentialTheft: 'Credential', passwordSecurity: 'Password', safe: 'Safe' };

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [scenarioForm, setScenarioForm] = useState({ title: '', type: 'email', category: 'phishing', difficulty: 'medium', correctAnswer: 'dangerous', body: '', explanation: '', xpReward: 100 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/stats');
        setStats(res.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  const handleCreateScenario = async (e) => {
    e.preventDefault();
    try {
      await api.post('/scenarios', {
        title: scenarioForm.title,
        type: scenarioForm.type,
        category: scenarioForm.category,
        difficulty: scenarioForm.difficulty,
        content: { body: scenarioForm.body },
        correctAnswer: scenarioForm.correctAnswer,
        explanation: scenarioForm.explanation,
        xpReward: scenarioForm.xpReward,
        indicators: [],
        hints: []
      });
      setShowForm(false);
      setScenarioForm({ title: '', type: 'email', category: 'phishing', difficulty: 'medium', correctAnswer: 'dangerous', body: '', explanation: '', xpReward: 100 });
    } catch (err) { console.error(err); }
  };

  if (loading) return <div className="page-container"><div className="loading-container"><div className="spinner"></div></div></div>;

  const threatData = (stats?.threatDistribution || []).map(t => ({ name: catNames[t._id] || t._id, value: t.count }));
  const mistakeData = (stats?.commonMistakes || []).map(m => ({ name: catNames[m._id] || m._id, count: m.count }));

  return (
    <div className="page-container admin-page">
      <h2 className="section-title"><HiCog6Tooth className="accent" /> Admin Dashboard</h2>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: 'var(--space-xl)' }}>
        <div className="stat-card"><div className="stat-icon" style={{ background: 'rgba(0,255,136,0.12)', color: '#00ff88' }}><HiUsers /></div><div className="stat-content"><div className="stat-label">Total Users</div><div className="stat-value">{stats?.totalUsers || 0}</div></div></div>
        <div className="stat-card"><div className="stat-icon" style={{ background: 'rgba(0,212,255,0.12)', color: '#00d4ff' }}><HiUsers /></div><div className="stat-content"><div className="stat-label">Active Users</div><div className="stat-value">{stats?.activeUsers || 0}</div></div></div>
        <div className="stat-card"><div className="stat-icon" style={{ background: 'rgba(255,215,0,0.12)', color: '#ffd700' }}><HiShieldCheck /></div><div className="stat-content"><div className="stat-label">Avg Accuracy</div><div className="stat-value">{stats?.avgAccuracy || 0}%</div></div></div>
        <div className="stat-card"><div className="stat-icon" style={{ background: 'rgba(255,68,68,0.12)', color: '#ff4444' }}><HiExclamationTriangle /></div><div className="stat-content"><div className="stat-label">Scenarios</div><div className="stat-value">{stats?.totalScenarios || 0}</div></div></div>
      </div>

      <div className="admin-grid">
        {/* Threat Distribution */}
        {threatData.length > 0 && (
          <div className="glass-card">
            <h3>Threat Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={threatData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, value }) => `${name}: ${value}`}>
                  {threatData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid rgba(0,255,136,0.2)', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Common Mistakes */}
        {mistakeData.length > 0 && (
          <div className="glass-card">
            <h3>Most Common Mistakes</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={mistakeData}>
                <XAxis dataKey="name" stroke="#5a6380" fontSize={11} />
                <YAxis stroke="#5a6380" fontSize={11} />
                <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid rgba(255,68,68,0.2)', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="#ff4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* High Risk Users */}
      {stats?.highRiskUsers?.length > 0 && (
        <div className="glass-card" style={{ marginTop: 'var(--space-xl)' }}>
          <h3>⚠️ High Risk Users</h3>
          <div className="risk-users-list">
            {stats.highRiskUsers.map((u, i) => (
              <div key={i} className="risk-user-row">
                <span>{u.name}</span><span>{u.email}</span>
                <span style={{ color: 'var(--neon-red)' }}>Risk: {u.riskScore}</span>
                <span>Accuracy: {u.accuracy}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scenario Management */}
      <div className="glass-card" style={{ marginTop: 'var(--space-xl)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
          <h3>Scenario Management</h3>
          <button className="cyber-btn primary sm" onClick={() => setShowForm(!showForm)}><HiPlus /> Add Scenario</button>
        </div>

        {showForm && (
          <motion.form className="scenario-form" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} onSubmit={handleCreateScenario}>
            <div className="form-row">
              <div className="form-group"><label>Title</label><input className="cyber-input" value={scenarioForm.title} onChange={e => setScenarioForm({...scenarioForm, title: e.target.value})} required /></div>
              <div className="form-group"><label>Type</label><select className="cyber-input" value={scenarioForm.type} onChange={e => setScenarioForm({...scenarioForm, type: e.target.value})}><option value="email">Email</option><option value="sms">SMS</option><option value="website">Website</option><option value="social">Social</option><option value="popup">Popup</option><option value="notification">Notification</option></select></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Category</label><select className="cyber-input" value={scenarioForm.category} onChange={e => setScenarioForm({...scenarioForm, category: e.target.value})}><option value="phishing">Phishing</option><option value="scam">Scam</option><option value="socialEngineering">Social Engineering</option><option value="maliciousLink">Malicious Link</option><option value="credentialTheft">Credential Theft</option><option value="passwordSecurity">Password Security</option><option value="safe">Safe</option></select></div>
              <div className="form-group"><label>Difficulty</label><select className="cyber-input" value={scenarioForm.difficulty} onChange={e => setScenarioForm({...scenarioForm, difficulty: e.target.value})}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option><option value="expert">Expert</option></select></div>
              <div className="form-group"><label>Correct Answer</label><select className="cyber-input" value={scenarioForm.correctAnswer} onChange={e => setScenarioForm({...scenarioForm, correctAnswer: e.target.value})}><option value="safe">Safe</option><option value="suspicious">Suspicious</option><option value="dangerous">Dangerous</option></select></div>
            </div>
            <div className="form-group"><label>Scenario Content</label><textarea className="cyber-input" rows="4" value={scenarioForm.body} onChange={e => setScenarioForm({...scenarioForm, body: e.target.value})} required /></div>
            <div className="form-group"><label>Explanation</label><textarea className="cyber-input" rows="3" value={scenarioForm.explanation} onChange={e => setScenarioForm({...scenarioForm, explanation: e.target.value})} required /></div>
            <button type="submit" className="cyber-btn primary">Create Scenario</button>
          </motion.form>
        )}
      </div>
    </div>
  );
}
