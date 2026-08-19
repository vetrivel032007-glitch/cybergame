import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ParticleBackground from '../components/common/ParticleBackground';
import { HiShieldCheck, HiClock, HiCheckCircle, HiXCircle } from 'react-icons/hi2';
import './AssessmentPage.css';

export default function AssessmentPage() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [scenarios, setScenarios] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState([]);
  const [timer, setTimer] = useState(0);
  const [phase, setPhase] = useState('intro'); // intro, playing, complete
  const [assessmentResult, setAssessmentResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.assessmentCompleted) { navigate('/dashboard'); return; }
    fetchScenarios();
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    const interval = setInterval(() => setTimer(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, [phase, currentIndex]);

  const fetchScenarios = async () => {
    try {
      const res = await api.get('/scenarios?assessment=true');
      setScenarios(res.data);
    } catch (err) {
      console.error('Failed to fetch scenarios');
    }
  };

  const handleAnswer = (answer) => {
    const scenario = scenarios[currentIndex];
    setResults(prev => [...prev, { scenarioId: scenario._id, answer, responseTime: timer, hintsUsed: 0 }]);
    
    if (currentIndex < scenarios.length - 1) {
      setCurrentIndex(i => i + 1);
      setTimer(0);
    } else {
      submitAssessment([...results, { scenarioId: scenario._id, answer, responseTime: timer, hintsUsed: 0 }]);
    }
  };

  const submitAssessment = async (allResults) => {
    setLoading(true);
    try {
      const res = await api.post('/game/assessment', { results: allResults });
      setAssessmentResult(res.data);
      updateUser({ assessmentCompleted: true, skillLevel: res.data.skillLevel });
      setPhase('complete');
    } catch (err) {
      console.error('Assessment submission failed');
    } finally {
      setLoading(false);
    }
  };

  const current = scenarios[currentIndex];
  const progress = scenarios.length > 0 ? ((currentIndex) / scenarios.length) * 100 : 0;

  if (phase === 'intro') {
    return (
      <div className="auth-page">
        <ParticleBackground />
        <motion.div className="assessment-intro glass-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <HiShieldCheck className="auth-logo" />
          <h1>Cyber Skill Assessment</h1>
          <p>You'll be presented with <strong>10 simulated cybersecurity scenarios</strong>. For each one, determine if it's:</p>
          <div className="answer-legend">
            <div className="legend-item safe"><span className="badge safe">SAFE</span> Legitimate, no threat</div>
            <div className="legend-item suspicious"><span className="badge suspicious">SUSPICIOUS</span> Potentially harmful</div>
            <div className="legend-item dangerous"><span className="badge dangerous">DANGEROUS</span> Clear cyber threat</div>
          </div>
          <p className="assessment-note">Your results will determine your initial skill level and personalize your training.</p>
          <button className="cyber-btn primary lg" onClick={() => setPhase('playing')} disabled={scenarios.length === 0}>
            {scenarios.length === 0 ? 'Loading...' : 'Begin Assessment'}
          </button>
        </motion.div>
      </div>
    );
  }

  if (phase === 'complete' && assessmentResult) {
    return (
      <div className="auth-page">
        <ParticleBackground />
        <motion.div className="assessment-results glass-card" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <h1>Assessment Complete!</h1>
          <div className="result-grid">
            <div className="result-item">
              <div className="result-label">Skill Level</div>
              <div className="result-value accent">{assessmentResult.skillLevel}</div>
            </div>
            <div className="result-item">
              <div className="result-label">Accuracy</div>
              <div className="result-value">{assessmentResult.accuracy}%</div>
            </div>
            <div className="result-item">
              <div className="result-label">Risk Score</div>
              <div className="result-value">{assessmentResult.riskScore}/100</div>
            </div>
            <div className="result-item">
              <div className="result-label">Score</div>
              <div className="result-value">{assessmentResult.totalCorrect}/{assessmentResult.totalQuestions}</div>
            </div>
          </div>
          <div className="result-categories">
            <div className="category-item">
              <span className="cat-label">Strongest:</span>
              <span className="cat-value safe">{assessmentResult.strongestCategory}</span>
            </div>
            <div className="category-item">
              <span className="cat-label">Weakest:</span>
              <span className="cat-value danger">{assessmentResult.weakestCategory}</span>
            </div>
          </div>
          <div className="result-xp">
            <span>🎉 XP Earned: +{assessmentResult.xpEarned}</span>
            <span>Level: {assessmentResult.levelTitle}</span>
          </div>
          <button className="cyber-btn primary lg" onClick={() => navigate('/dashboard')}>
            Go to Dashboard →
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <ParticleBackground />
      <div className="assessment-game" style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '700px' }}>
        <div className="assessment-header">
          <div className="assessment-progress-text">Question {currentIndex + 1} of {scenarios.length}</div>
          <div className="progress-bar"><div className="fill" style={{ width: `${progress}%` }}></div></div>
          <div className="assessment-timer"><HiClock /> {timer}s</div>
        </div>

        <AnimatePresence mode="wait">
          {current && (
            <motion.div key={currentIndex} className="scenario-card glass-card" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <div className="scenario-type-badge">
                {current.type === 'email' ? '📧' : current.type === 'sms' ? '📱' : current.type === 'website' ? '🌐' : current.type === 'social' ? '💬' : current.type === 'popup' ? '⚠️' : '📋'}
                {' '}{current.type?.toUpperCase()}
              </div>
              <h3 className="scenario-title">{current.title}</h3>
              {current.content?.sender && <div className="scenario-sender">From: <strong>{current.content.sender}</strong> {current.content.senderEmail && `<${current.content.senderEmail}>`}</div>}
              {current.content?.subject && <div className="scenario-subject">Subject: {current.content.subject}</div>}
              <div className="scenario-body">{current.content?.body}</div>
              {current.content?.url && <div className="scenario-url">🔗 {current.content.url}</div>}
              {current.content?.buttonText && <div className="scenario-fake-btn">[{current.content.buttonText}]</div>}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="assessment-actions">
          <button className="cyber-btn safe lg" onClick={() => handleAnswer('safe')}>✅ SAFE</button>
          <button className="cyber-btn warning lg" onClick={() => handleAnswer('suspicious')}>⚠️ SUSPICIOUS</button>
          <button className="cyber-btn danger lg" onClick={() => handleAnswer('dangerous')}>🚨 DANGEROUS</button>
        </div>
      </div>
    </div>
  );
}
