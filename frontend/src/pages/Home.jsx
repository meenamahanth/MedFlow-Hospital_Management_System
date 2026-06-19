import { Link, useNavigate } from 'react-router-dom';
import {
  User, Activity, Shield, Clock, ArrowRight, Award, Smile,
  ShieldAlert, LayoutDashboard, Stethoscope, Sparkles, CalendarDays,
  Receipt, HeartPulse, FileCheck2, Search, CreditCard
} from 'lucide-react';

const stats = [
  { value: '98%', label: 'Patient Satisfaction', icon: Smile, color: 'var(--primary)' },
  { value: '150+', label: 'Medical Specialists', icon: Award, color: 'var(--secondary)' },
  { value: '24/7', label: 'Active Care Support', icon: Clock, color: 'var(--accent)' },
];

const features = [
  {
    title: 'Integrated Scheduler',
    body: 'Search specialists, compare clinical availability, and reserve appointment slots from one focused workflow.',
    icon: CalendarDays,
    color: 'var(--primary)',
    tileBg: 'rgba(31, 182, 201, 0.13)',
    tileBorder: 'rgba(31, 182, 201, 0.22)',
  },
  {
    title: 'Electronic Prescriptions',
    body: 'Providers can issue structured diagnoses, medicines, notes, and printable prescription records.',
    icon: FileCheck2,
    color: 'var(--secondary)',
    tileBg: 'rgba(124, 110, 230, 0.13)',
    tileBorder: 'rgba(124, 110, 230, 0.22)',
  },
  {
    title: 'Invoice Management',
    body: 'Generate consult bills, track pending payments, and process a polished checkout simulation.',
    icon: CreditCard,
    color: 'var(--accent)',
    tileBg: 'rgba(55, 196, 147, 0.13)',
    tileBorder: 'rgba(55, 196, 147, 0.22)',
  },
];

export default function Home({ user, userType, setActiveTab }) {
  const navigate = useNavigate();

  const goToDashboard = () => {
    setActiveTab(userType === 'doctor' ? 'appointments' : 'dashboard');
    navigate(userType === 'doctor' ? '/doctor' : '/patient');
  };

  return (
    <div className="animate-fade-in" style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="ambient-field" />

      {user && (
        <div style={{
          position: 'relative',
          zIndex: 3,
          borderBottom: '1px solid var(--border-glass)',
          background: userType === 'doctor'
            ? 'linear-gradient(90deg, rgba(124,110,230,0.16), rgba(31,182,201,0.08))'
            : 'linear-gradient(90deg, rgba(31,182,201,0.15), rgba(55,196,147,0.08))',
          padding: '1rem 0',
        }}>
          <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="icon-tile" style={{
                background: userType === 'doctor'
                  ? 'linear-gradient(135deg, var(--secondary), var(--primary))'
                  : 'linear-gradient(135deg, var(--primary), var(--accent))',
                border: 'none',
              }}>
                {userType === 'doctor' ? <Stethoscope size={20} color="#fff" /> : <User size={20} color="#fff" />}
              </div>
              <div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', fontWeight: 700 }}>
                  Active {userType} session
                </span>
                <span style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {userType === 'doctor' ? `Dr. ${user.name}` : user.name}
                </span>
              </div>
            </div>
            <button onClick={goToDashboard} className="btn btn-primary" style={{ padding: '8px 18px', fontSize: '0.9rem' }}>
              <LayoutDashboard size={15} />
              Go to Dashboard
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      <section className="hero-stage">
        <div className="container hero-layout">
          <div className="hero-copy animate-reveal-soft">
            <div className="eyebrow">
              <Shield size={15} /> Connected Clinical Management Hub
            </div>

            <h1 className="hero-title shimmer-text">
              MedFlow Smart Health Platform
            </h1>

            <p className="hero-subtitle">
              A refined hospital management experience for appointments, prescriptions,
              patient records, and clinical billing. Built to feel calm, fast, and premium
              during everyday care operations.
            </p>

            {!user ? (
              <div className="hero-actions">
                <Link to="/patient" className="btn btn-primary" style={{ padding: '13px 24px', fontSize: '1rem' }}>
                  <User size={17} /> Patient Portal <ArrowRight size={16} />
                </Link>
                <Link to="/doctor" className="btn btn-secondary" style={{ padding: '13px 24px', fontSize: '1rem' }}>
                  <Activity size={17} /> Doctor Portal <ArrowRight size={16} />
                </Link>
              </div>
            ) : (
              <div className="hero-actions">
                <button onClick={goToDashboard} className="btn btn-primary" style={{ padding: '13px 24px', fontSize: '1rem' }}>
                  <Sparkles size={17} />
                  Continue to {userType === 'doctor' ? 'Doctor' : 'Patient'} Dashboard
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>

          <div className="hero-visual animate-reveal-soft" style={{ animationDelay: '0.12s' }}>
            <div className="command-center">
              <div className="metric-strip">
                <div className="mini-metric">
                  <span>Today</span>
                  <strong>42</strong>
                  <span>Visits</span>
                </div>
                <div className="mini-metric">
                  <span>Invoices</span>
                  <strong>18</strong>
                  <span>Ready</span>
                </div>
                <div className="mini-metric">
                  <span>Rx Queue</span>
                  <strong>09</strong>
                  <span>Open</span>
                </div>
              </div>

              <div className="care-card">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                  <div>
                    <span>Care Operations</span>
                    <strong>Live clinical flow</strong>
                  </div>
                  <HeartPulse size={28} color="var(--accent)" />
                </div>
                <div className="care-card-grid">
                  <div>
                    <div className="signal-line"><i style={{ '--w': '86%' }} /></div>
                    <div className="signal-line"><i style={{ '--w': '64%' }} /></div>
                    <div className="signal-line"><i style={{ '--w': '78%' }} /></div>
                  </div>
                  <div className="surface-list">
                    <div><Search size={15} color="var(--primary)" /> Specialist match</div>
                    <div><Receipt size={15} color="var(--accent)" /> Bill generated</div>
                    <div><ShieldAlert size={15} color="var(--secondary)" /> Rx verified</div>
                  </div>
                </div>
              </div>

              <div className="premium-card" style={{ padding: '1rem', display: 'grid', gap: '0.75rem' }}>
                {['09:00 AM - Cardiology consult', '10:30 AM - Prescription review', '02:00 PM - Patient follow-up'].map((item, index) => (
                  <div key={item} style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    padding: '0.85rem',
                    border: '1px solid var(--border-glass)',
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,0.035)',
                    animation: 'revealSoft 0.72s cubic-bezier(0.16, 1, 0.3, 1) both',
                    animationDelay: `${0.22 + index * 0.08}s`,
                  }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', fontWeight: 700 }}>{item}</span>
                    <span className="badge badge-info">Ready</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {!user && (
        <section className="section-band">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="eyebrow"><Sparkles size={14} /> Choose your workspace</span>
                <h2 style={{ marginTop: '1rem' }}>Purpose-built portals for every care role.</h2>
              </div>
              <p>
                Patients get a simple self-service experience while doctors get a focused clinical command center.
              </p>
            </div>

            <div className="grid-cols-2" style={{ gap: '1.5rem' }}>
              <div className="premium-card portal-card">
                <div className="card-topline">
                  <div className="icon-tile"><User size={25} color="var(--primary)" /></div>
                  <span className="badge badge-info">Patient Access</span>
                </div>
                <h2 style={{ fontSize: '1.65rem', marginBottom: '0.75rem' }}>Patient Portal</h2>
                <p>
                  Book visits, review prescriptions, track bills, and manage profile details from a polished patient workspace.
                </p>
                <div className="surface-list" style={{ marginTop: '1.5rem' }}>
                  <div><CalendarDays size={16} color="var(--primary)" /> Appointment booking</div>
                  <div><FileCheck2 size={16} color="var(--accent)" /> Prescription records</div>
                  <div><Receipt size={16} color="var(--secondary)" /> Bill payments</div>
                </div>
                <div className="section-actions">
                  <Link to="/patient" className="btn btn-primary" style={{ width: '100%' }}>
                    Access Patient Dashboard <ArrowRight size={16} />
                  </Link>
                </div>
              </div>

              <div className="premium-card portal-card" style={{ animationDelay: '0.12s' }}>
                <div className="card-topline">
                  <div className="icon-tile" style={{ background: 'rgba(124,110,230,0.13)', borderColor: 'rgba(124,110,230,0.22)' }}>
                    <Activity size={25} color="var(--secondary)" />
                  </div>
                  <span className="badge badge-pending">Clinical Access</span>
                </div>
                <h2 style={{ fontSize: '1.65rem', marginBottom: '0.75rem' }}>Doctor Portal</h2>
                <p>
                  Review appointment queues, complete consultations, issue prescriptions, and update provider availability.
                </p>
                <div className="surface-list" style={{ marginTop: '1.5rem' }}>
                  <div><Clock size={16} color="var(--secondary)" /> Schedule management</div>
                  <div><ShieldAlert size={16} color="var(--primary)" /> Clinical notes</div>
                  <div><CreditCard size={16} color="var(--accent)" /> Billing handoff</div>
                </div>
                <div className="section-actions">
                  <Link to="/doctor" className="btn btn-secondary" style={{ width: '100%', border: '1px solid rgba(124,110,230,0.34)' }}>
                    Access Doctor Dashboard <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="section-band" style={{ borderTop: '1px solid var(--border-glass)', borderBottom: '1px solid var(--border-glass)' }}>
        <div className="container">
          <div className="grid-cols-3">
            {stats.map(({ value, label, icon: Icon, color }, index) => (
              <div key={label} className="premium-card stat-card" style={{ animationDelay: `${index * 0.08}s` }}>
                <Icon size={30} color={color} style={{ marginBottom: '1rem' }} />
                <strong>{value}</strong>
                <span style={{ marginTop: '0.25rem' }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-band" style={{ paddingBottom: '7rem' }}>
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow"><Shield size={14} /> Platform capabilities</span>
              <h2 style={{ marginTop: '1rem' }}>A cleaner operating layer for daily hospital work.</h2>
            </div>
          </div>

          <div className="grid-cols-3">
            {features.map(({ title, body, icon: Icon, color, tileBg, tileBorder }, index) => (
              <div key={title} className="premium-card feature-card" style={{ animationDelay: `${index * 0.09}s` }}>
                <div className="icon-tile" style={{ marginBottom: '1.35rem', background: tileBg, borderColor: tileBorder }}>
                  <Icon size={23} color={color} />
                </div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.7rem' }}>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
