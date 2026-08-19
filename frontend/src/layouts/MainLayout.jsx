import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { HiShieldCheck, HiHome, HiPlay, HiChatBubbleLeftRight, HiChartBar, HiTrophy, HiStar, HiUser, HiCog6Tooth, HiArrowLeftOnRectangle, HiBars3, HiXMark } from 'react-icons/hi2';
import './MainLayout.css';

export default function MainLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { path: '/dashboard', icon: <HiHome />, label: 'Dashboard' },
    { path: '/scenario', icon: <HiPlay />, label: 'Play Scenario' },
    { path: '/mentor', icon: <HiChatBubbleLeftRight />, label: 'AI Mentor' },
    { path: '/analytics', icon: <HiChartBar />, label: 'Analytics' },
    { path: '/achievements', icon: <HiTrophy />, label: 'Achievements' },
    { path: '/leaderboard', icon: <HiStar />, label: 'Leaderboard' },
    { path: '/profile', icon: <HiUser />, label: 'Profile' },
  ];

  if (user?.role === 'admin') {
    navItems.push({ path: '/admin', icon: <HiCog6Tooth />, label: 'Admin' });
  }

  const handleLogout = () => { logout(); navigate('/'); };

  const levelColors = {
    1: '#6366f1', 2: '#22d3ee', 3: '#f59e0b',
    4: '#10b981', 5: '#00ff88', 6: '#ffd700'
  };

  return (
    <div className="main-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'collapsed'} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo-container" onClick={() => navigate('/dashboard')}>
            <HiShieldCheck className="logo-icon" />
            {sidebarOpen && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="logo-text">
                <span className="logo-title">CYBER</span>
                <span className="logo-subtitle">DEFENDER</span>
              </motion.div>
            )}
          </div>
          <button className="sidebar-toggle desktop-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <HiXMark /> : <HiBars3 />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              {sidebarOpen && <span className="nav-label">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {sidebarOpen && user && (
          <div className="sidebar-footer">
            <div className="user-card">
              <div className="user-avatar" style={{ borderColor: levelColors[user.level] || '#00ff88' }}>
                {user.name?.charAt(0)?.toUpperCase()}
              </div>
              <div className="user-info">
                <div className="user-name">{user.name}</div>
                <div className="user-level" style={{ color: levelColors[user.level] }}>
                  Lv.{user.level} • {user.levelTitle || 'Cyber Rookie'}
                </div>
              </div>
            </div>
            <div className="xp-bar-container">
              <div className="xp-label">
                <span>{user.xp?.toLocaleString() || 0} XP</span>
              </div>
              <div className="progress-bar" style={{ height: '4px' }}>
                <div className="fill" style={{ width: `${Math.min(((user.xp % 1500) / 1500) * 100, 100)}%` }}></div>
              </div>
            </div>
            <button className="logout-btn" onClick={handleLogout}>
              <HiArrowLeftOnRectangle /> Logout
            </button>
          </div>
        )}
      </aside>

      {/* Mobile toggle */}
      <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
        <HiBars3 />
      </button>

      {/* Main Content */}
      <main className={`main-content ${sidebarOpen ? '' : 'expanded'}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location?.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile overlay */}
      {mobileOpen && <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />}
    </div>
  );
}
