import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity, LogOut, User, Sun, Moon, LayoutDashboard,
  Calendar, CreditCard, FileText, Settings, PlusCircle, Stethoscope
} from 'lucide-react';

export default function Navbar({ user, userType, onLogout, theme, toggleTheme, activeTab, setActiveTab }) {
  const navigate = useNavigate();
  const [isAnimating, setIsAnimating] = useState(false);

  const handleThemeClick = () => {
    setIsAnimating(true);
    toggleTheme();
    setTimeout(() => setIsAnimating(false), 600);
  };

  const handleTabNav = (tab) => {
    setActiveTab(tab);
    navigate(userType === 'patient' ? '/patient' : '/doctor');
  };

  const patientTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'book', label: 'Book', icon: PlusCircle },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'bills', label: 'Bills', icon: CreditCard },
    { id: 'prescriptions', label: 'Prescriptions', icon: FileText },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const doctorTabs = [
    { id: 'appointments', label: 'My Appointments', icon: Calendar },
    { id: 'profile', label: 'My Profile', icon: Settings },
  ];

  const accentColor = userType === 'doctor' ? 'var(--secondary)' : 'var(--primary)';
  const tabs = userType === 'patient' ? patientTabs : doctorTabs;

  return (
    <nav
      className="glass-panel nav-shell"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: theme === 'light' ? 'rgba(255,255,255,0.86)' : 'rgba(7,17,26,0.84)',
        backdropFilter: 'blur(22px) saturate(130%)',
        WebkitBackdropFilter: 'blur(22px) saturate(130%)',
        gap: '1rem',
      }}
    >
      <Link
        to="/"
        onClick={() => {
          if (user) setActiveTab(userType === 'patient' ? 'dashboard' : 'appointments');
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.65rem',
          textDecoration: 'none',
          color: 'var(--text-primary)',
          fontWeight: 800,
          fontSize: '1.3rem',
          fontFamily: 'var(--font-heading)',
          flexShrink: 0,
        }}
      >
        <div
          className="brand-mark"
          style={{
            background: 'linear-gradient(135deg, var(--primary), var(--accent), var(--secondary))',
            padding: '8px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Activity size={17} color="#fff" />
        </div>
        <span>Med<span style={{ color: 'var(--primary)' }}>Flow</span></span>
      </Link>

      <div className="nav-center" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', flex: 1, justifyContent: 'center' }}>
        {user ? (
          tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => handleTabNav(id)}
              className={`nav-tab ${activeTab === id ? 'is-active' : ''}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.42rem',
                padding: '8px 14px 10px',
                borderRadius: '10px',
                border: 'none',
                background: activeTab === id ? `${accentColor}22` : 'transparent',
                color: activeTab === id ? accentColor : 'var(--text-secondary)',
                fontWeight: activeTab === id ? 800 : 600,
                fontSize: '0.875rem',
                cursor: 'pointer',
                transition: 'var(--transition-smooth)',
                fontFamily: 'var(--font-body)',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => {
                if (activeTab !== id) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== id) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }
              }}
            >
              <Icon size={14} />
              {label}
            </button>
          ))
        ) : (
          [
            { to: '/', label: 'Home' },
            { to: '/patient', label: 'Patient Portal' },
            { to: '/doctor', label: 'Doctor Portal' },
          ].map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="nav-tab"
              style={{
                padding: '8px 16px 10px',
                borderRadius: '10px',
                color: 'var(--text-secondary)',
                textDecoration: 'none',
                fontWeight: 700,
                fontSize: '0.9rem',
                transition: 'var(--transition-smooth)',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                e.currentTarget.style.color = 'var(--text-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
            >
              {label}
            </Link>
          ))
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
        <button
          onClick={handleThemeClick}
          className={isAnimating ? 'animate-theme-toggle' : ''}
          title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          style={{
            background: 'rgba(255,255,255,0.065)',
            border: '1px solid var(--border-glass)',
            color: 'var(--text-primary)',
            borderRadius: '50%',
            width: '38px',
            height: '38px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'var(--transition-spring)',
            outline: 'none',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.1)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        {user && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            paddingLeft: '0.75rem',
            borderLeft: '1px solid var(--border-glass)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${accentColor}, var(--accent))`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                {userType === 'doctor'
                  ? <Stethoscope size={14} color="#fff" />
                  : <User size={14} color="#fff" />}
              </div>
              <div className="nav-user-copy" style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.2 }}>
                  {userType === 'doctor' ? `Dr. ${user.name}` : user.name}
                </span>
                <span style={{ fontSize: '0.68rem', color: accentColor, textTransform: 'capitalize', fontWeight: 700 }}>
                  {userType}
                </span>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="btn btn-secondary"
              style={{ padding: '5px 10px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <LogOut size={13} /> Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
