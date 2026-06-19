import { useEffect, useState } from 'react';
import { Activity, CalendarDays, ShieldCheck, Stethoscope, User } from 'lucide-react';

export default function Footer({ user, userType, activeTab }) {
  const [now, setNow] = useState(() => new Date());
  const isPortalSession = Boolean(user && userType);
  const currentYear = now.getFullYear();
  const portalLabel = userType === 'doctor' ? 'Doctor workspace' : userType === 'patient' ? 'Patient workspace' : 'Public access';
  const displayName = userType === 'doctor' ? `Dr. ${user?.name}` : user?.name;

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <footer className={isPortalSession ? 'site-footer compact-footer' : 'site-footer'}>
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="brand-mark footer-mark">
            <Activity size={17} color="#fff" />
          </div>
          <span>MedFlow</span>
        </div>

        <div className="footer-status">
          {isPortalSession ? (
            <>
              {userType === 'doctor' ? <Stethoscope size={15} color="var(--secondary)" /> : <User size={15} color="var(--primary)" />}
              <span>{portalLabel}</span>
              <strong>{displayName}</strong>
              <span className="footer-pill">{activeTab}</span>
            </>
          ) : (
            <>
              <ShieldCheck size={15} color="var(--accent)" />
              <span>&copy; {currentYear} MedFlow</span>
              <strong>Digital clinical excellence</strong>
            </>
          )}
        </div>

        <div className="footer-clock">
          <CalendarDays size={14} color="var(--accent)" />
          {now.toLocaleDateString([], { month: 'short', day: 'numeric' })} - {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </footer>
  );
}
