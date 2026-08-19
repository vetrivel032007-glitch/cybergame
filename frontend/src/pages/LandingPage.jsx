import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiShieldCheck, HiPlay, HiCpuChip, HiAcademicCap, HiChartBar, HiTrophy, HiLockClosed, HiEye, HiUserGroup, HiBolt } from 'react-icons/hi2';
import ParticleBackground from '../components/common/ParticleBackground';
import './LandingPage.css';

const stats = [
  { value: '45+', label: 'Threat Scenarios' },
  { value: '7', label: 'Cyber Skills' },
  { value: '10K+', label: 'Players Trained' },
  { value: '94%', label: 'Detection Accuracy' },
];

const features = [
  { icon: <HiCpuChip />, title: 'AI-Powered Learning', desc: 'Machine learning models analyze your performance and adapt challenges to your skill level in real-time.' },
  { icon: <HiEye />, title: 'Realistic Simulations', desc: 'Practice with realistic phishing emails, SMS messages, social engineering attacks, and malicious websites — all safely simulated.' },
  { icon: <HiChartBar />, title: 'Personalized Training', desc: 'AI identifies your weakest areas and creates a custom training plan to maximize your cybersecurity awareness.' },
  { icon: <HiTrophy />, title: 'Gamified Experience', desc: 'Earn XP, level up, collect badges, and compete on leaderboards. Learning cybersecurity has never been this engaging.' },
];

const steps = [
  { num: '01', title: 'Take Assessment', desc: 'Complete an initial cybersecurity assessment to determine your skill level.' },
  { num: '02', title: 'Train with AI', desc: 'Practice detecting threats in realistic simulated scenarios with AI guidance.' },
  { num: '03', title: 'Level Up', desc: 'Earn XP, badges, and climb the ranks as your detection skills improve.' },
  { num: '04', title: 'Stay Protected', desc: 'Apply real-world cybersecurity skills to protect yourself and your organization.' },
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      <ParticleBackground />

      {/* Hero */}
      <section className="hero">
        <motion.div className="hero-content" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="hero-badge">
            <HiShieldCheck /> AI-POWERED CYBERSECURITY TRAINING
          </div>
          <h1 className="hero-title">
            <span className="title-accent">CYBER</span>
            <span className="title-main">DEFENDER</span>
          </h1>
          <p className="hero-tagline">Learn. Detect. Defend.</p>
          <p className="hero-subtitle">
            An AI-powered cybersecurity game that trains you to recognize digital threats before they become real-world risks.
          </p>
          <div className="hero-buttons">
            <button className="cyber-btn primary lg" onClick={() => navigate('/register')}>
              <HiPlay /> Start Training
            </button>
            <button className="cyber-btn lg" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>
              Explore Features
            </button>
          </div>
        </motion.div>

        <motion.div className="hero-stats" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}>
          {stats.map((stat, i) => (
            <div key={i} className="hero-stat">
              <div className="stat-number">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="section how-it-works">
        <h2 className="section-heading">How It Works</h2>
        <div className="steps-grid">
          {steps.map((step, i) => (
            <motion.div key={i} className="step-card glass-card" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <div className="step-num">{step.num}</div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="section features-section">
        <h2 className="section-heading">Powered by AI & Machine Learning</h2>
        <div className="features-grid">
          {features.map((feat, i) => (
            <motion.div key={i} className="feature-card glass-card" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <div className="feature-icon">{feat.icon}</div>
              <h3>{feat.title}</h3>
              <p>{feat.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="section cta-section">
        <motion.div className="cta-content glass-card" initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}>
          <HiLockClosed className="cta-icon" />
          <h2>Ready to Become a Cyber Defender?</h2>
          <p>Join thousands of users who have improved their cybersecurity awareness through AI-powered training.</p>
          <button className="cyber-btn primary lg" onClick={() => navigate('/register')}>
            <HiBolt /> Start Free Training
          </button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-logo">
            <HiShieldCheck /> CYBER DEFENDER
          </div>
          <p>© 2024 Cyber Defender. An educational cybersecurity awareness platform.</p>
          <p className="footer-note">All scenarios are simulated. No real threats are used.</p>
        </div>
      </footer>
    </div>
  );
}
