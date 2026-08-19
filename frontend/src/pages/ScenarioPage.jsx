import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { HiShieldCheck, HiMagnifyingGlass, HiLightBulb, HiClock, HiPlay, HiArrowRight, HiCheckCircle, HiXCircle, HiFire, HiStar } from 'react-icons/hi2';
import './ScenarioPage.css';

export default function ScenarioPage() {
  const { user, updateUser, fetchProfile } = useAuth();
  const [scenario, setScenario] = useState(null);
  const [phase, setPhase] = useState('loading'); // loading, playing, result
  const [result, setResult] = useState(null);
  const [timer, setTimer] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showSender, setShowSender] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => { loadScenario(); return () => clearInterval(timerRef.current); }, []);

  useEffect(() => {
    if (phase === 'playing') {
      timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [phase]);

  const loadScenario = async () => {
    setPhase('loading');
    setShowHint(false); setShowSender(false); setShowLink(false);
    setHintsUsed(0); setTimer(0); setResult(null);
    try {
      const res = await api.get('/scenarios?limit=1');
      if (res.data.length > 0) { setScenario(res.data[0]); setPhase('playing'); }
    } catch (err) { console.error(err); }
  };

  const handleAnswer = async (answer) => {
    if (loading) return;
    setLoading(true);
    clearInterval(timerRef.current);
    try {
      const res = await api.post('/game/answer', {
        scenarioId: scenario._id, answer, responseTime: timer, hintsUsed
      });
      setResult(res.data);
      setPhase('result');
      fetchProfile(); // Refresh user data
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const useHint = () => { setShowHint(true); setHintsUsed(h => h + 1); };

  if (phase === 'loading') {
    return <div className="page-container"><div className="loading-container"><div className="spinner"></div><p>Loading scenario...</p></div></div>;
  }

  if (phase === 'result' && result) {
    return (
      <div className="page-container scenario-page">
        <motion.div className={`result-panel glass-card ${result.correct ? 'correct' : 'incorrect'}`} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="result-header">
            {result.correct ? <HiCheckCircle className="result-icon correct" /> : <HiXCircle className="result-icon incorrect" />}
            <h2>{result.correct ? 'Correct!' : 'Incorrect'}</h2>
          </div>
          <div className="result-meta">
            <div className="meta-item"><span className="meta-label">Threat Type</span><span className="meta-value">{result.threatType}</span></div>
            <div className="meta-item"><span className="meta-label">Risk Level</span><span className={`meta-value risk-${result.riskLevel?.toLowerCase()}`}>{result.riskLevel}</span></div>
            <div className="meta-item"><span className="meta-label">AI Confidence</span><span className="meta-value">{result.aiConfidence}%</span></div>
            <div className="meta-item"><span className="meta-label">Your Answer</span><span className="meta-value">{result.correctAnswer}</span></div>
          </div>

          <div className="result-explanation">
            <h4>Why?</h4>
            <p>{result.explanation}</p>
            {result.indicators?.length > 0 && (
              <div className="indicators-list">
                <h4>⚠️ Warning Signs Detected:</h4>
                <ul>{result.indicators.map((ind, i) => <li key={i}>{ind}</li>)}</ul>
              </div>
            )}
          </div>

          <div className="result-rewards">
            <div className="reward-item"><span className="reward-label">XP Earned</span><span className="reward-value xp">+{result.xpEarned}</span></div>
            <div className="reward-item"><span className="reward-label">Streak</span><span className="reward-value streak">{result.streak > 0 ? `🔥 ${result.streak}` : '0'}</span></div>
            <div className="reward-item"><span className="reward-label">Level</span><span className="reward-value">{result.levelTitle}</span></div>
            <div className="reward-item"><span className="reward-label">Accuracy</span><span className="reward-value">{result.accuracy}%</span></div>
          </div>

          {result.newBadges?.length > 0 && (
            <motion.div className="new-badges" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
              <h4>🏅 New Badge Earned!</h4>
              {result.newBadges.map((b, i) => (
                <div key={i} className="new-badge-item">{b.icon} {b.name} — {b.description}</div>
              ))}
            </motion.div>
          )}

          <button className="cyber-btn primary lg" onClick={loadScenario} style={{ width: '100%', marginTop: 'var(--space-lg)' }}>
            <HiArrowRight /> Next Challenge
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="page-container scenario-page">
      <div className="scenario-header">
        <h2 className="section-title"><HiShieldCheck className="accent" /> Threat Detection</h2>
        <div className="scenario-timer"><HiClock /> {timer}s</div>
      </div>

      <AnimatePresence mode="wait">
        {scenario && (
          <motion.div key={scenario._id} className="scenario-display glass-card" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="scenario-type-badge">
              {scenario.type === 'email' ? '📧 EMAIL' : scenario.type === 'sms' ? '📱 SMS' : scenario.type === 'website' ? '🌐 WEBSITE' : scenario.type === 'social' ? '💬 SOCIAL' : scenario.type === 'popup' ? '⚠️ POPUP' : '📋 SCENARIO'}
            </div>
            <h3>{scenario.title}</h3>
            
            <div className="scenario-content-box">
              {scenario.content?.sender && <div className="sc-from">From: <strong>{scenario.content.sender}</strong> {scenario.content.senderEmail && <span className="sc-email">&lt;{scenario.content.senderEmail}&gt;</span>}</div>}
              {scenario.content?.subject && <div className="sc-subject">Subject: {scenario.content.subject}</div>}
              <div className="sc-body">{scenario.content?.body}</div>
              {scenario.content?.url && <div className="sc-url">🔗 {scenario.content.url}</div>}
              {scenario.content?.buttonText && <div className="sc-fake-btn">[ {scenario.content.buttonText} ]</div>}
              {scenario.content?.platform && <div className="sc-platform">Platform: {scenario.content.platform}</div>}
            </div>

            {/* Inspect tools */}
            <div className="inspect-tools">
              {scenario.senderInfo && <button className="cyber-btn sm" onClick={() => setShowSender(!showSender)}><HiMagnifyingGlass /> Inspect Sender</button>}
              {scenario.linkInfo && <button className="cyber-btn sm" onClick={() => setShowLink(!showLink)}><HiMagnifyingGlass /> Inspect Link</button>}
              <button className="cyber-btn sm" onClick={useHint} disabled={showHint}><HiLightBulb /> Use Hint (-20 XP)</button>
            </div>

            {showSender && scenario.senderInfo && (
              <motion.div className="inspect-panel" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}>
                <h4>Sender Analysis</h4>
                <p>Legitimate: <span className={scenario.senderInfo.legitimate ? 'safe-text' : 'danger-text'}>{scenario.senderInfo.legitimate ? 'Yes' : 'No'}</span></p>
                <p>{scenario.senderInfo.details}</p>
              </motion.div>
            )}
            {showLink && scenario.linkInfo && (
              <motion.div className="inspect-panel" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}>
                <h4>Link Analysis</h4>
                <p>Safe: <span className={scenario.linkInfo.safe ? 'safe-text' : 'danger-text'}>{scenario.linkInfo.safe ? 'Yes' : 'No'}</span></p>
                {scenario.linkInfo.actualDomain && <p>Domain: {scenario.linkInfo.actualDomain}</p>}
                <p>{scenario.linkInfo.details}</p>
              </motion.div>
            )}
            {showHint && scenario.hints?.[0] && (
              <motion.div className="hint-panel" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <HiLightBulb /> {scenario.hints[0].text}
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="action-buttons">
        <button className="cyber-btn safe lg action-btn" onClick={() => handleAnswer('safe')} disabled={loading}>✅ SAFE</button>
        <button className="cyber-btn warning lg action-btn" onClick={() => handleAnswer('suspicious')} disabled={loading}>⚠️ SUSPICIOUS</button>
        <button className="cyber-btn danger lg action-btn" onClick={() => handleAnswer('dangerous')} disabled={loading}>🚨 DANGEROUS</button>
      </div>
    </div>
  );
}
