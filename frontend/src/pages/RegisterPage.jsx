import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { HiShieldCheck, HiUser, HiEnvelope, HiLockClosed } from 'react-icons/hi2';
import ParticleBackground from '../components/common/ParticleBackground';
import './AuthPages.css';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const getPasswordStrength = (pw) => {
    let s = 0;
    if (pw.length >= 6) s++; if (pw.length >= 10) s++;
    if (/[A-Z]/.test(pw)) s++; if (/[0-9]/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    return s;
  };

  const strength = getPasswordStrength(form.password);
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
  const strengthColors = ['', '#ff4444', '#ff9500', '#ffd700', '#00d4ff', '#00ff88'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/assessment');
    } catch (err) {
      const msg = err.response?.data?.error || 
                  err.response?.data?.details?.[0]?.message || 
                  (err.code === 'ERR_NETWORK' ? 'Cannot connect to backend server. Please ensure backend is running (`npm run server`).' : err.message) || 
                  'Registration failed';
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
          <h1>Join Cyber Defender</h1>
          <p>Create your account to start training</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label><HiUser /> Full Name</label>
            <input type="text" className="cyber-input" placeholder="Your Name" value={form.name}
              onChange={e => setForm({...form, name: e.target.value})} required />
          </div>
          <div className="form-group">
            <label><HiEnvelope /> Email</label>
            <input type="email" className="cyber-input" placeholder="your@email.com" value={form.email}
              onChange={e => setForm({...form, email: e.target.value})} required />
          </div>
          <div className="form-group">
            <label><HiLockClosed /> Password</label>
            <input type="password" className="cyber-input" placeholder="Min 6 characters" value={form.password}
              onChange={e => setForm({...form, password: e.target.value})} required minLength={6} />
            {form.password && (
              <div className="password-strength">
                <div className="strength-bar">
                  <div className="strength-fill" style={{ width: `${(strength/5)*100}%`, background: strengthColors[strength] }}></div>
                </div>
                <span style={{ color: strengthColors[strength] }}>{strengthLabels[strength]}</span>
              </div>
            )}
          </div>
          <div className="form-group">
            <label><HiLockClosed /> Confirm Password</label>
            <input type="password" className="cyber-input" placeholder="Re-enter password" value={form.confirmPassword}
              onChange={e => setForm({...form, confirmPassword: e.target.value})} required />
          </div>
          <button type="submit" className="cyber-btn primary lg" style={{width:'100%'}} disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer-text">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </motion.div>
    </div>
  );
}
