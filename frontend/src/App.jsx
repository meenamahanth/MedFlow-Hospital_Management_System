import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import Home from './pages/Home';
import PatientPortal from './pages/PatientPortal';
import DoctorPortal from './pages/DoctorPortal';

function TitleManager({ user, userType, activeTab }) {
  const location = useLocation();

  useEffect(() => {
    const formatTab = (tab) => {
      if (!tab) return '';
      return tab
        .split('-')
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
    };

    let title = 'MedFlow | Smart Health Platform';

    if (location.pathname === '/patient') {
      title = userType === 'patient' && user
        ? `MedFlow | Patient ${formatTab(activeTab)}`
        : 'MedFlow | Patient Portal';
    }

    if (location.pathname === '/doctor') {
      title = userType === 'doctor' && user
        ? `MedFlow | Doctor ${formatTab(activeTab)}`
        : 'MedFlow | Doctor Portal';
    }

    document.title = title;
  }, [activeTab, location.pathname, user, userType]);

  return null;
}

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('medflow_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [userType, setUserType] = useState(() => {
    return localStorage.getItem('medflow_usertype') || null;
  });

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('medflow_theme') || 'dark';
  });

  // Lifted activeTab state, default differs by user type
  const [activeTab, setActiveTab] = useState(() => {
    const ut = localStorage.getItem('medflow_usertype');
    return ut === 'doctor' ? 'appointments' : 'dashboard';
  });

  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
    localStorage.setItem('medflow_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const handleLoginSuccess = (userObj, type) => {
    setUser(userObj);
    setUserType(type);
    // Set sensible default tab per portal
    setActiveTab(type === 'doctor' ? 'appointments' : 'dashboard');
    localStorage.setItem('medflow_user', JSON.stringify(userObj));
    localStorage.setItem('medflow_usertype', type);
  };

  const handleLogout = () => {
    setUser(null);
    setUserType(null);
    setActiveTab('dashboard');
    localStorage.removeItem('medflow_user');
    localStorage.removeItem('medflow_usertype');
    showToast('Logged out successfully', 'info');
  };

  return (
    <Router>
      <div className="site-shell">
        <TitleManager user={user} userType={userType} activeTab={activeTab} />

        <Navbar
          user={user}
          userType={userType}
          onLogout={handleLogout}
          theme={theme}
          toggleTheme={toggleTheme}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        <main className="app-main">
          <Routes>
            <Route path="/" element={<Home user={user} userType={userType} setActiveTab={setActiveTab} />} />
            <Route
              path="/patient"
              element={
                <PatientPortal
                  key={userType === 'patient' && user ? `patient-${user.id}` : 'patient-guest'}
                  user={userType === 'patient' ? user : null}
                  onLoginSuccess={handleLoginSuccess}
                  showToast={showToast}
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                />
              }
            />
            <Route
              path="/doctor"
              element={
                <DoctorPortal
                  key={userType === 'doctor' && user ? `doctor-${user.id}` : 'doctor-guest'}
                  user={userType === 'doctor' ? user : null}
                  onLoginSuccess={handleLoginSuccess}
                  showToast={showToast}
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer user={user} userType={userType} activeTab={activeTab} />

        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </div>
    </Router>
  );
}

export default App;
