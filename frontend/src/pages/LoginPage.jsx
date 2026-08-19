import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { HiShieldCheck, HiEnvelope, HiLockClosed } from 'react-icons/hi2';
import ParticleBackground from '../components/common/ParticleBackground';
import './AuthPages.css';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.assessmentCompleted ? '/dashboard' : '/assessment');
    } catch (err) {
      const msg = err.response?.data?.error || 
                  err.response?.data?.details?.[0]?.message || 
                  (err.code === 'ERR_NETWORK' ? 'Cannot connect to backend server. Please ensure backend is running (`npm run server`).' : err.message) || 
                  'Login failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (email, password) => {
    setForm({ email, password });
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.assessmentCompleted ? '/dashboard' : '/assessment');
    } catch (err) {
      const msg = err.response?.data?.error || 
                  (err.code === 'ERR_NETWORK' ? 'Cannot connect to backend server. Please ensure backend is running (`npm run server`).' : err.message) || 
                  'Login failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <ParticleBackground />
      <motion.div className="auth-card glass-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="auth-header">
          <HiShieldCheck className="auth-logo" />
          <h1>Welcome Back</h1>
          <p>Sign in to continue your training</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label><HiEnvelope /> Email</label>
            <input type="email" className="cyber-input" placeholder="your@email.com" value={form.email}
              onChange={e => setForm({...form, email: e.target.value})} required />
          </div>
          <div className="form-group">
            <label><HiLockClosed /> Password</label>
            <input type="password" className="cyber-input" placeholder="••••••••" value={form.password}
              onChange={e => setForm({...form, password: e.target.value})} required />
          </div>
          <button type="submit" className="cyber-btn primary lg" style={{width:'100%'}} disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p className="auth-footer-text">
          Don't have an account? <Link to="/register">Create Account</Link>
        </p>
        
        <div className="demo-credentials">
          <p style={{ fontWeight: 600, color: 'var(--neon-cyan)', marginBottom: '4px' }}>⚡ Quick Demo Logins (Click to autofill):</p>
          <button type="button" className="quick-demo-btn" onClick={() => handleQuickDemo('arun@demo.com', 'demo1234')}>
            👤 Player: arun@demo.com
          </button>
          <button type="button" className="quick-demo-btn" onClick={() => handleQuickDemo('admin@cyberdefender.com', 'admin1234')}>
            🛡️ Admin: admin@cyberdefender.com
          </button>
        </div>
      </motion.div>
    </div>
  );
}
