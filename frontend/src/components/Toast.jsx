import { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose, duration = 4500 }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const icons = {
    success: <CheckCircle size={20} style={{ color: '#10b981', flexShrink: 0 }} />,
    error: <AlertCircle size={20} style={{ color: '#ef4444', flexShrink: 0 }} />,
    info: <Info size={20} style={{ color: '#0ea5e9', flexShrink: 0 }} />,
  };

  const borderColors = {
    success: '#10b981',
    error: '#ef4444',
    info: '#0ea5e9',
  };

  return (
    <div 
      className="glass-panel animate-scale-up" 
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        padding: '14px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        borderLeft: `4px solid ${borderColors[type]}`,
        minWidth: '320px',
        maxWidth: '450px',
        background: 'linear-gradient(145deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02)), var(--bg-glass)',
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      {icons[type]}
      <div style={{ flex: 1, fontSize: '0.925rem', fontWeight: 700, color: 'var(--text-primary)' }}>
        {message}
      </div>
      <button 
        onClick={onClose} 
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-muted)',
          cursor: 'pointer',
          padding: '2px',
          display: 'flex',
          alignItems: 'center',
          transition: 'color 0.2s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
      >
        <X size={16} />
      </button>
    </div>
  );
}
