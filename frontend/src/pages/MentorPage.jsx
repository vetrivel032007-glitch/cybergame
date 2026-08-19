import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import { HiCpuChip, HiPaperAirplane, HiLanguage } from 'react-icons/hi2';
import './MentorPage.css';

const quickQuestions = ['What is phishing?', 'How to identify scams?', 'How to check a URL?', 'How to protect my account?', 'What is social engineering?', 'How to create a strong password?', 'What is two factor authentication?', 'What is malware?'];

export default function MentorPage() {
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Hello! I\'m Cyber Mentor, your AI cybersecurity assistant. Ask me anything about digital safety, phishing, passwords, or cyber threats. I\'m here to help you learn! 🛡️' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState('en');
  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async (question = null) => {
    const q = question || input.trim();
    if (!q || loading) return;

    setMessages(prev => [...prev, { role: 'user', text: q }]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/ai/mentor', { question: q, language });
      setMessages(prev => [...prev, {
        role: 'ai',
        text: res.data.response,
        confidence: res.data.confidence,
        source: res.data.source,
        relatedTopics: res.data.relatedTopics
      }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container mentor-page">
      <div className="mentor-header">
        <h2 className="section-title"><HiCpuChip className="accent" /> AI Cyber Mentor</h2>
        <button className="cyber-btn sm" onClick={() => setLanguage(l => l === 'en' ? 'ta' : 'en')}>
          <HiLanguage /> {language === 'en' ? 'Tamil' : 'English'}
        </button>
      </div>

      <div className="chat-container glass-card">
        <div className="chat-messages">
          {messages.map((msg, i) => (
            <motion.div key={i} className={`chat-msg ${msg.role}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              {msg.role === 'ai' && <div className="msg-avatar"><HiCpuChip /></div>}
              <div className="msg-content">
                <div className="msg-text">{msg.text}</div>
                {msg.source && <div className="msg-meta">Source: {msg.source} {msg.confidence && `• Confidence: ${msg.confidence}%`}</div>}
                {msg.relatedTopics?.length > 0 && (
                  <div className="related-topics">
                    {msg.relatedTopics.map((topic, j) => (
                      <button key={j} className="topic-btn" onClick={() => sendMessage(topic)}>{topic}</button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
          {loading && (
            <div className="chat-msg ai"><div className="msg-avatar"><HiCpuChip /></div><div className="msg-content"><div className="typing-indicator"><span></span><span></span><span></span></div></div></div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="quick-questions">
          {quickQuestions.map((q, i) => (
            <button key={i} className="quick-q-btn" onClick={() => sendMessage(q)}>{q}</button>
          ))}
        </div>

        <form className="chat-input" onSubmit={(e) => { e.preventDefault(); sendMessage(); }}>
          <input type="text" className="cyber-input" placeholder="Ask about cybersecurity..." value={input} onChange={e => setInput(e.target.value)} />
          <button type="submit" className="cyber-btn primary" disabled={loading || !input.trim()}>
            <HiPaperAirplane />
          </button>
        </form>
      </div>
    </div>
  );
}
