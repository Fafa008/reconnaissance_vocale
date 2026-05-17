import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import './App.css';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { DarkModeProvider } from './context/DarkModeContext.js';
import LandingPage from './components/LandingPage';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import UploadAudio from './components/UploadAudio';
import Transcription from './components/Transcription';
import History from './components/History';
import Admin from './components/Admin';
import ThemeToggle from './components/ThemeToggle';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <DarkModeProvider>
      <Router>
        <AuthProvider>
          <AppContent sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        </AuthProvider>
      </Router>
    </DarkModeProvider>
  );
}

function AppContent({ sidebarOpen, setSidebarOpen }) {
  const isLoggedIn = !!localStorage.getItem('token');
  const location = useLocation();
  const isAuthPage = ['/login', '/register', '/'].includes(location.pathname);

  if (!isLoggedIn && isAuthPage) {
    return (
      <div className="App">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <div className="App"><LandingPage /></div>;
  }

  return (
    <div className="App app-layout">
      {sidebarOpen && (
        <div 
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className="main-content">
        <TopBar setSidebarOpen={setSidebarOpen} />
        <div className="container">
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/upload" element={<UploadAudio />} />
            <Route path="/transcription/:id" element={<Transcription />} />
            <Route path="/history" element={<History />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/" element={<Dashboard />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

function Sidebar({ sidebarOpen, setSidebarOpen }) {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { icon: '▣', label: 'Tableau de bord', path: '/dashboard' },
    { icon: '➤', label: 'Nouveau traitement', path: '/upload' },
    { icon: '✎', label: 'Transcriptions', path: '/history' },
    // 'Historique' and 'Paramètres' hidden per UX request
    { icon: '👤', label: 'Admin', path: '/admin' }
  ];

  const handleNavigation = (path) => {
    if (path !== '#') {
      navigate(path);
      setSidebarOpen(false);
    }
  };

  return (
    <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
      <div className="sidebar-brand">
        <span>♫</span> VocalTrack
      </div>
      <ul className="sidebar-menu">
        {menuItems.map((item, index) => (
          <li 
            key={index}
            className={`sidebar-menu-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => handleNavigation(item.path)}
            style={{ cursor: item.path !== '#' ? 'pointer' : 'default' }}
          >
            <span>{item.icon}</span> {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function TopBar({ setSidebarOpen }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleHamburgerClick = () => {
    const newState = !isOpen;
    setIsOpen(newState);
    setSidebarOpen(newState);
  };

  const getUserInitials = () => {
    if (!user || !user.email) return 'U';
    return user.email.substring(0, 2).toUpperCase();
  };

  return (
    <div className="top-bar">
      <button 
        className={`hamburger ${isOpen ? 'open' : ''}`}
        onClick={handleHamburgerClick}
        aria-label="Menu"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>
      <h2 style={{ margin: 0 }}>Bienvenue, {user?.email || 'Utilisateur'} 👋</h2>
      <div className="user-info">
        <ThemeToggle />
        <div className="user-avatar">{getUserInitials()}</div>
        <button className="btn btn-logout" onClick={handleLogout}>
          ⎋ Déconnexion
        </button>
      </div>
    </div>
  );
}

export default App;