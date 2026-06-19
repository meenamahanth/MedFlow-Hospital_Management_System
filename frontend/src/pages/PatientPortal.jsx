import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import Modal from '../components/Modal';
import { 
  User, CreditCard, Heart, Plus, Phone, MapPin,
  Droplet, Eye, EyeOff, CalendarDays, Receipt, Search, Printer, ShieldCheck, Sparkles
} from 'lucide-react';

const CLINICAL_SLOTS = [
  "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", 
  "11:30 AM", "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM"
];

export default function PatientPortal({ user, onLoginSuccess, showToast, activeTab, setActiveTab }) {
  // activeTab and setActiveTab are lifted to App.jsx and passed via Navbar
  
  // Auth state
  const [isRegistering, setIsRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [authForm, setAuthForm] = useState({
    email: '', password: '', name: '', phoneNumber: '', address: '', age: '', gender: 'Male', bloodGroup: 'O+'
  });
  
  // Doctors and details list
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [bills, setBills] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  
  // Search & Filters for Doctor scheduler
  const [searchSpecialty, setSearchSpecialty] = useState('');
  const [searchDept, setSearchDept] = useState('');

  // Booking Form State
  const [bookingForm, setBookingForm] = useState({
    doctorId: '', date: '', time: '', reason: ''
  });
  
  // Edit Profile form state
  const [profileForm, setProfileForm] = useState(() => ({
    name: user?.name || '',
    phoneNumber: user?.phoneNumber || '',
    address: user?.address || '',
    age: user?.age || '',
    gender: user?.gender || 'Male',
    bloodGroup: user?.bloodGroup || 'O+',
  }));

  // Detailed Rx slip modal state
  const [selectedRx, setSelectedRx] = useState(null);

  // Payment Modal State
  const [selectedBill, setSelectedBill] = useState(null);
  const [paymentForm, setPaymentForm] = useState({
    cardNumber: '', expiry: '', cvc: '', nameOnCard: ''
  });
  const [paymentStep, setPaymentStep] = useState('input'); // input, loading, success
  const [isPaying, setIsPaying] = useState(false);

  const loadDashboardData = useCallback(async () => {
    if (!user?.id) return;
    try {
      const docs = await api.doctors.getAll();
      setDoctors(docs);

      const appts = await api.appointments.getByPatient(user.id);
      setAppointments(appts);

      const allBills = await api.bills.getAll();
      const patientBills = allBills.filter(b => b.appointment && b.appointment.patient && b.appointment.patient.id === user.id);
      setBills(patientBills);

      const allPrescriptions = await api.prescriptions.getAll();
      const patientPrescripts = allPrescriptions.filter(p => p.appointment && p.appointment.patient && p.appointment.patient.id === user.id);
      setPrescriptions(patientPrescripts);
    } catch (err) {
      console.error("Error loading patient portal data", err);
    }
  }, [user]);

  // Load Dashboard Data when logged in
  useEffect(() => {
    const timer = setTimeout(() => {
      loadDashboardData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadDashboardData]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isRegistering) {
        const payload = {
          ...authForm,
          age: parseInt(authForm.age) || 0
        };
        await api.patients.add(payload);
        showToast('Account registered successfully! Please sign in.', 'success');
        setIsRegistering(false);
      } else {
        const msg = await api.patients.login(authForm.email, authForm.password);
        if (msg === "Patient login success") {
          const patientObj = await api.patients.findByEmail(authForm.email);
          onLoginSuccess(patientObj, 'patient');
          showToast(`Welcome back, ${patientObj.name}!`, 'success');
        } else {
          showToast('Invalid credentials.', 'error');
        }
      }
    } catch (err) {
      showToast(err.message || 'Authentication failed.', 'error');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const updatedPatient = await api.patients.update(user.id, {
        ...user,
        ...profileForm,
        age: parseInt(profileForm.age) || 0
      });
      onLoginSuccess(updatedPatient, 'patient');
      showToast('Profile updated successfully!', 'success');
      setActiveTab('dashboard');
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    }
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!bookingForm.doctorId || !bookingForm.date || !bookingForm.time || !bookingForm.reason) {
      showToast('Please fill out all fields and select a slot', 'error');
      return;
    }
    try {
      await api.appointments.book(
        user.id,
        bookingForm.doctorId,
        bookingForm.date,
        bookingForm.time,
        bookingForm.reason
      );
      showToast('Appointment booked successfully!', 'success');
      setBookingForm({ doctorId: '', date: '', time: '', reason: '' });
      loadDashboardData();
      setActiveTab('appointments');
    } catch (err) {
      showToast(err.message || 'Failed to book appointment.', 'error');
    }
  };

  const handleCancelAppointment = async (apptId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await api.appointments.cancel(apptId);
      showToast('Appointment cancelled successfully', 'success');
      loadDashboardData();
    } catch (err) {
      showToast(err.message || 'Failed to cancel appointment.', 'error');
    }
  };

  const handlePayBill = async (e) => {
    e.preventDefault();
    if (!paymentForm.cardNumber || !paymentForm.expiry || !paymentForm.cvc || !paymentForm.nameOnCard) {
      showToast('Please fill card details', 'error');
      return;
    }
    
    // Animate checking out in stages
    setPaymentStep('loading');
    setIsPaying(true);
    
    try {
      // 1. Authorizing step animation delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // 2. Perform backend update
      await api.bills.updateStatus(selectedBill.id, 'PAID');
      
      // 3. Show Success Checkmark step animation delay
      setPaymentStep('success');
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      showToast('Payment completed successfully!', 'success');
      setSelectedBill(null);
      setPaymentForm({ cardNumber: '', expiry: '', cvc: '', nameOnCard: '' });
      setPaymentStep('input');
      loadDashboardData();
    } catch {
      showToast('Payment checkout failed.', 'error');
      setPaymentStep('input');
    } finally {
      setIsPaying(false);
    }
  };

  const triggerPrintRx = () => {
    window.print();
  };

  // Filter doctor list
  const filteredDoctors = doctors.filter(doc => {
    const specialtyMatches = !searchSpecialty || doc.specialization.toLowerCase().includes(searchSpecialty.toLowerCase());
    const deptMatches = !searchDept || doc.department.toLowerCase().includes(searchDept.toLowerCase());
    return specialtyMatches && deptMatches;
  });

  // If not logged in, render the Auth Form
  if (!user) {
    return (
      <div className="auth-page animate-fade-in">
        <div className="container auth-layout">
          <div className="auth-copy animate-reveal-soft">
            <span className="eyebrow"><ShieldCheck size={14} /> Patient care access</span>
            <h1 className="gradient-text">Your clinical journey, organized beautifully.</h1>
            <p>
              Book appointments, review prescriptions, manage bills, and keep personal health information ready for every visit.
            </p>
            <div className="auth-highlights">
              <div><CalendarDays size={18} color="var(--primary)" /> Real-time appointment scheduling</div>
              <div><Receipt size={18} color="var(--accent)" /> Billing and payment tracking</div>
              <div><Eye size={18} color="var(--secondary)" /> Prescription records in one place</div>
            </div>
          </div>

        <div className="glass-panel auth-card animate-reveal-soft" style={{ animationDelay: '0.1s' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div className="auth-icon">
              <User size={24} color="var(--primary)" />
            </div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {isRegistering ? 'Create Patient Account' : 'Patient Sign In'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              {isRegistering ? 'Register for clinical medical portals' : 'Sign in to schedule and check appointments'}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit}>
            {isRegistering && (
              <>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    required 
                    value={authForm.name} 
                    onChange={e => setAuthForm({...authForm, name: e.target.value})}
                  />
                </div>
                <div className="form-group form-grid-2">
                  <div>
                    <label className="form-label">Age</label>
                    <input 
                      type="number" 
                      className="form-input" 
                      required 
                      value={authForm.age} 
                      onChange={e => setAuthForm({...authForm, age: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="form-label">Gender</label>
                    <select 
                      className="form-input" 
                      style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                      value={authForm.gender} 
                      onChange={e => setAuthForm({...authForm, gender: e.target.value})}
                    >
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>
                <div className="form-group form-grid-2">
                  <div>
                    <label className="form-label">Phone Number</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      required 
                      value={authForm.phoneNumber} 
                      onChange={e => setAuthForm({...authForm, phoneNumber: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="form-label">Blood Group</label>
                    <select 
                      className="form-input" 
                      style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                      value={authForm.bloodGroup} 
                      onChange={e => setAuthForm({...authForm, bloodGroup: e.target.value})}
                    >
                      <option>O+</option>
                      <option>O-</option>
                      <option>A+</option>
                      <option>A-</option>
                      <option>B+</option>
                      <option>B-</option>
                      <option>AB+</option>
                      <option>AB-</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    required 
                    value={authForm.address} 
                    onChange={e => setAuthForm({...authForm, address: e.target.value})}
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input 
                type="email" 
                className="form-input" 
                required 
                value={authForm.email} 
                onChange={e => setAuthForm({...authForm, email: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative', width: '100%' }}>
                <input 
                  type={showPassword ? "text" : "password"} 
                  className="form-input" 
                  style={{ width: '100%', paddingRight: '2.5rem' }}
                  required 
                  value={authForm.password} 
                  onChange={e => setAuthForm({...authForm, password: e.target.value})}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-secondary)',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    outline: 'none'
                  }}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
              {isRegistering ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>
              {isRegistering ? 'Already have an account?' : "Don't have an account?"}
            </span>{' '}
            <button 
              onClick={() => setIsRegistering(!isRegistering)} 
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--primary)',
                fontWeight: 600,
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              {isRegistering ? 'Sign In' : 'Register Now'}
            </button>
          </div>
        </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container portal-page animate-fade-in">
      <div className="portal-header animate-reveal-soft">
        <div>
          <span className="portal-kicker"><User size={14} /> Patient Portal</span>
          <h1 className="portal-title">
            Welcome, {user.name}
          </h1>
          <p className="portal-subtitle">
            Manage bookings, prescriptions, bills, and personal details from one calm workspace.
          </p>
        </div>
        <div className="portal-status">
          <Sparkles size={16} color="var(--accent)" />
          Active patient workspace
        </div>
      </div>

      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div className="workspace-stack">
          {/* Dashboard Stats */}
          <div className="grid-cols-3">
            <div className="glass-panel stat-panel">
              <div className="stat-icon" style={{ background: 'rgba(55, 196, 147, 0.13)', borderColor: 'rgba(55, 196, 147, 0.22)' }}>
                <Heart size={24} color="var(--accent)" />
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Blood Type & Age</span>
                <h3 style={{ color: 'var(--text-primary)', fontSize: '1.15rem', marginTop: '0.15rem' }}>{user.bloodGroup} • {user.age} Years</h3>
              </div>
            </div>
            <div className="glass-panel stat-panel">
              <div className="stat-icon">
                <CalendarDays size={24} color="var(--primary)" />
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Total Appointments</span>
                <h3 style={{ color: 'var(--text-primary)', fontSize: '1.15rem', marginTop: '0.15rem' }}>{appointments.length} Booked</h3>
              </div>
            </div>
            <div className="glass-panel stat-panel">
              <div className="stat-icon" style={{ background: 'rgba(124, 110, 230, 0.13)', borderColor: 'rgba(124, 110, 230, 0.22)' }}>
                <Receipt size={24} color="var(--secondary)" />
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Outstanding Invoices</span>
                <h3 style={{ color: 'var(--text-primary)', fontSize: '1.15rem', marginTop: '0.15rem' }}>
                  {bills.filter(b => b.paymentStatus === 'PENDING').length} Pending
                </h3>
              </div>
            </div>
          </div>

          <div className="grid-cols-2" style={{ gridTemplateColumns: '3fr 2fr', gap: '2rem' }}>
            {/* Appointments panel */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <div className="panel-heading">
                <h3 style={{ color: 'var(--text-primary)', fontSize: '1.2rem', fontWeight: 600 }}>Upcoming Schedule</h3>
                <button onClick={() => setActiveTab('book')} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                  <Plus size={14} /> Book New
                </button>
              </div>
              {appointments.filter(a => a.status === 'BOOKED').slice(0, 3).length === 0 ? (
                <div className="empty-state">
                  No upcoming appointments. Schedule one now!
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {appointments.filter(a => a.status === 'BOOKED').slice(0, 3).map(appt => (
                    <div key={appt.id} className="record-card" style={{
                      background: 'rgba(255, 255, 255, 0.02)',
                      border: '1px solid var(--border-glass)',
                      borderRadius: '10px',
                      padding: '1rem 1.25rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}>
                      <div>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>Dr. {appt.doctor.name}</span>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                          {appt.appointmentDate} • {appt.appointmentTime}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                          Reason: {appt.reason}
                        </div>
                      </div>
                      <button onClick={() => handleCancelAppointment(appt.id)} className="btn btn-danger" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
                        Cancel
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Profile Info Card */}
            <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="panel-heading" style={{ marginBottom: 0 }}>
                <h3 style={{ color: 'var(--text-primary)', fontSize: '1.2rem', fontWeight: 600 }}>Profile Card</h3>
                <button onClick={() => setActiveTab('profile')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.75rem' }}>Edit</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Phone size={16} color="var(--primary)" />
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Contact</div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{user.phoneNumber}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <MapPin size={16} color="var(--primary)" />
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Address</div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{user.address}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Droplet size={16} color="var(--primary)" />
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Blood Group</div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{user.bloodGroup}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BOOK APPOINTMENT TAB */}
      {activeTab === 'book' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Doctor search filters */}
          <div className="glass-panel filter-bar">
            <div className="filter-label">
              <Search size={18} /> Filter Specialist:
            </div>
            <input 
              type="text" 
              className="form-input" 
              placeholder="Search Specialty (e.g. Cardiology)..." 
              style={{ flex: 1, minWidth: '200px', padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}
              value={searchSpecialty}
              onChange={e => setSearchSpecialty(e.target.value)}
            />
            <input 
              type="text" 
              className="form-input" 
              placeholder="Search Department (e.g. Cardiovascular)..." 
              style={{ flex: 1, minWidth: '200px', padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}
              value={searchDept}
              onChange={e => setSearchDept(e.target.value)}
            />
            {(searchSpecialty || searchDept) && (
              <button 
                onClick={() => { setSearchSpecialty(''); setSearchDept(''); }} 
                className="btn btn-secondary" 
                style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
              >
                Clear
              </button>
            )}
          </div>

          <div className="glass-panel" style={{ padding: '2.5rem', maxWidth: '650px', margin: '0 auto', width: '100%' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Book Clinical Appointment</h2>
            <form onSubmit={handleBookAppointment}>
              <div className="form-group">
                <label className="form-label">Select Specialist Doctor</label>
                <select 
                  className="form-input"
                  style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                  value={bookingForm.doctorId}
                  onChange={e => setBookingForm({ ...bookingForm, doctorId: e.target.value })}
                  required
                >
                  <option value="">Choose a Doctor...</option>
                  {filteredDoctors.map(doc => (
                    <option key={doc.id} value={doc.id}>
                      Dr. {doc.name} - {doc.specialization} ({doc.department}) [Hours: {doc.availableTime}]
                    </option>
                  ))}
                </select>
                {filteredDoctors.length === 0 && doctors.length > 0 && (
                  <span style={{ fontSize: '0.85rem', color: 'var(--danger)', marginTop: '0.5rem' }}>
                    No doctors match the filters. Try clearing search fields.
                  </span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Appointment Date</label>
                <input 
                  type="date" 
                  className="form-input"
                  min={new Date().toISOString().split('T')[0]}
                  value={bookingForm.date}
                  onChange={e => setBookingForm({ ...bookingForm, date: e.target.value })}
                  required 
                />
              </div>

              {/* Time Slots Pick Chips */}
              <div className="form-group">
                <label className="form-label">Select Consultation Time Slot</label>
                <div className="slot-grid">
                  {CLINICAL_SLOTS.map(slot => (
                    <button
                      key={slot}
                      type="button"
                      className={`slot-chip ${bookingForm.time === slot ? 'active' : ''}`}
                      onClick={() => setBookingForm({ ...bookingForm, time: slot })}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
                <input type="hidden" required value={bookingForm.time} />
              </div>

              <div className="form-group">
                <label className="form-label">Reason for Visit</label>
                <textarea 
                  className="form-input" 
                  rows="3"
                  placeholder="Describe your health symptoms or reason for visit..."
                  value={bookingForm.reason}
                  onChange={e => setBookingForm({ ...bookingForm, reason: e.target.value })}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                Schedule Appointment
              </button>
            </form>
          </div>
        </div>
      )}

      {/* APPOINTMENTS TAB */}
      {activeTab === 'appointments' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Your Scheduled Visits</h2>
          {appointments.length === 0 ? (
            <div className="empty-state">
              No appointments found. Use the booking tab to create one.
            </div>
          ) : (
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Doctor</th>
                    <th>Date</th>
                    <th>Time Slot</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map(appt => (
                    <tr key={appt.id}>
                      <td style={{ fontWeight: 600 }}>Dr. {appt.doctor.name}</td>
                      <td>{appt.appointmentDate}</td>
                      <td>{appt.appointmentTime}</td>
                      <td>{appt.reason}</td>
                      <td>
                        <span className={`badge ${
                          appt.status === 'BOOKED' ? 'badge-info' : 
                          appt.status === 'COMPLETED' ? 'badge-success' : 'badge-danger'
                        }`}>
                          {appt.status}
                        </span>
                      </td>
                      <td>
                        {appt.status === 'BOOKED' && (
                          <button onClick={() => handleCancelAppointment(appt.id)} className="btn btn-danger" style={{ padding: '4px 8px', fontSize: '0.75rem' }}>
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* BILLS TAB */}
      {activeTab === 'bills' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Invoices & Billing History</h2>
          {bills.length === 0 ? (
            <div className="empty-state">
              No bills found. Bills are generated upon appointment completion.
            </div>
          ) : (
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Invoice ID</th>
                    <th>Doctor Visited</th>
                    <th>Billing Date</th>
                    <th>Total Amount</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bills.map(bill => (
                    <tr key={bill.id}>
                      <td>#INV-0{bill.id}</td>
                      <td>Dr. {bill.appointment.doctor.name}</td>
                      <td>{bill.billDate || bill.appointment.appointmentDate}</td>
                      <td style={{ fontWeight: 600, color: 'var(--primary)' }}>${bill.totalAmount.toFixed(2)}</td>
                      <td>
                        <span className={`badge ${bill.paymentStatus === 'PAID' ? 'badge-success' : 'badge-pending'}`}>
                          {bill.paymentStatus}
                        </span>
                      </td>
                      <td>
                        {bill.paymentStatus !== 'PAID' && (
                          <button 
                            onClick={() => { setSelectedBill(bill); setPaymentStep('input'); }} 
                            className="btn btn-accent" 
                            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                          >
                            Pay Bill
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* PRESCRIPTIONS TAB */}
      {activeTab === 'prescriptions' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Medical Prescriptions</h2>
          {prescriptions.length === 0 ? (
            <div className="empty-state">
              No prescriptions found. Once doctors prescribe treatment during completed visits, details will show here.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {prescriptions.map(presc => (
                <div key={presc.id} className="glass-panel rx-card animate-scale-up" style={{
                  padding: '1.5rem 2rem',
                  border: '1px solid var(--border-glass)',
                  background: 'rgba(255, 255, 255, 0.01)',
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    borderBottom: '1px solid var(--border-glass)',
                    paddingBottom: '0.75rem',
                    marginBottom: '1rem',
                  }}>
                    <div>
                      <h3 style={{ color: 'var(--text-primary)', fontSize: '1.15rem' }}>Dr. {presc.appointment.doctor.name}</h3>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{presc.appointment.doctor.specialization}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 500 }}>
                        Date: {presc.prescriptionDate || presc.appointment.appointmentDate}
                      </span>
                      <button 
                        onClick={() => setSelectedRx(presc)}
                        className="btn btn-secondary" 
                        style={{ padding: '4px 8px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Eye size={12} /> View Rx
                      </button>
                    </div>
                  </div>
                  <div className="rx-body-grid">
                    <div>
                      <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Diagnosis</h4>
                      <p style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{presc.diagnosis}</p>
                    </div>
                    <div>
                      <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Medicines & Dosages</h4>
                      <p style={{ color: 'var(--accent)', fontWeight: 600 }}>{presc.medicines}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* EDIT PATIENT PROFILE TAB */}
      {activeTab === 'profile' && (
        <div className="glass-panel" style={{ padding: '2.5rem', maxWidth: '600px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Update Personal Profile</h2>
          <form onSubmit={handleUpdateProfile}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input 
                type="text" 
                className="form-input" 
                required 
                value={profileForm.name} 
                onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
              />
            </div>

            <div className="form-group form-grid-2">
              <div>
                <label className="form-label">Age</label>
                <input 
                  type="number" 
                  className="form-input" 
                  required 
                  value={profileForm.age} 
                  onChange={e => setProfileForm({ ...profileForm, age: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Gender</label>
                <select 
                  className="form-input" 
                  style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                  value={profileForm.gender} 
                  onChange={e => setProfileForm({ ...profileForm, gender: e.target.value })}
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
            </div>

            <div className="form-group form-grid-2">
              <div>
                <label className="form-label">Phone Number</label>
                <input 
                  type="text" 
                  className="form-input" 
                  required 
                  value={profileForm.phoneNumber} 
                  onChange={e => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Blood Group</label>
                <select 
                  className="form-input" 
                  style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                  value={profileForm.bloodGroup} 
                  onChange={e => setProfileForm({ ...profileForm, bloodGroup: e.target.value })}
                >
                  <option>O+</option>
                  <option>O-</option>
                  <option>A+</option>
                  <option>A-</option>
                  <option>B+</option>
                  <option>B-</option>
                  <option>AB+</option>
                  <option>AB-</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Residential Address</label>
              <input 
                type="text" 
                className="form-input" 
                required 
                value={profileForm.address} 
                onChange={e => setProfileForm({ ...profileForm, address: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
              Save Profile Updates
            </button>
          </form>
        </div>
      )}

      {/* BILL CHECKOUT SIMULATED MODAL */}
      <Modal isOpen={!!selectedBill} onClose={() => { if(!isPaying) setSelectedBill(null); }} title="Simulate Invoice Payment">
        {selectedBill && (
          <div>
            {paymentStep === 'input' && (
              <form onSubmit={handlePayBill}>
                <div style={{
                  background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(14, 165, 233, 0.1))',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  padding: '1.25rem',
                  marginBottom: '1.5rem',
                  textAlign: 'center',
                }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Amount Due</span>
                  <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', margin: '0.25rem 0' }}>
                    ${selectedBill.totalAmount.toFixed(2)}
                  </h2>
                  <span style={{ color: 'var(--text-primary)', fontSize: '0.85rem' }}>Invoice #INV-0{selectedBill.id} for Dr. {selectedBill.appointment.doctor.name}</span>
                </div>

                {/* Premium Credit Card UI Mockup */}
                <div className="glass-panel animate-scale-up" style={{
                  background: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '16px',
                  padding: '1.5rem',
                  height: '180px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  marginBottom: '1.5rem',
                  position: 'relative',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'rgba(255, 255, 255, 0.6)', letterSpacing: '0.1em' }}>MEDFLOW CLINICAL BANK</span>
                    <CreditCard size={32} color="var(--primary)" />
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 500, color: '#ffffff', letterSpacing: '0.15em', fontFamily: 'monospace' }}>
                    {paymentForm.cardNumber ? paymentForm.cardNumber.replace(/(\d{4})/g, '$1 ').trim() : '•••• •••• •••• ••••'}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: '0.6rem', color: 'rgba(255, 255, 255, 0.4)', textTransform: 'uppercase' }}>Cardholder</div>
                      <div style={{ fontSize: '0.85rem', color: '#ffffff', fontWeight: 500 }}>
                        {paymentForm.nameOnCard || 'NAME SURNAME'}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.6rem', color: 'rgba(255, 255, 255, 0.4)', textTransform: 'uppercase' }}>Expires</div>
                      <div style={{ fontSize: '0.85rem', color: '#ffffff', fontWeight: 500 }}>
                        {paymentForm.expiry || 'MM/YY'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Name on Card</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Jane Doe"
                    required
                    value={paymentForm.nameOnCard}
                    onChange={e => setPaymentForm({ ...paymentForm, nameOnCard: e.target.value.toUpperCase() })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Card Number</label>
                  <input 
                    type="text" 
                    maxLength="16"
                    className="form-input" 
                    placeholder="4111222233334444"
                    required
                    value={paymentForm.cardNumber}
                    onChange={e => setPaymentForm({ ...paymentForm, cardNumber: e.target.value.replace(/\D/g, '') })}
                  />
                </div>

                <div className="form-group form-grid-2">
                  <div>
                    <label className="form-label">Expiry Date</label>
                    <input 
                      type="text" 
                      maxLength="5"
                      className="form-input" 
                      placeholder="MM/YY"
                      required
                      value={paymentForm.expiry}
                      onChange={e => setPaymentForm({ ...paymentForm, expiry: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">CVV</label>
                    <input 
                      type="password" 
                      maxLength="3"
                      className="form-input" 
                      placeholder="•••"
                      required
                      value={paymentForm.cvc}
                      onChange={e => setPaymentForm({ ...paymentForm, cvc: e.target.value.replace(/\D/g, '') })}
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                  Pay ${selectedBill.totalAmount.toFixed(2)}
                </button>
              </form>
            )}

            {paymentStep === 'loading' && (
              <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                <div style={{
                  border: '4px solid rgba(14, 165, 233, 0.1)',
                  borderTop: '4px solid var(--primary)',
                  borderRadius: '50%',
                  width: '50px',
                  height: '50px',
                  animation: 'spin 1s linear infinite',
                  margin: '0 auto 1.5rem auto'
                }} />
                <style>{`
                  @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                  }
                `}</style>
                <h3 style={{ color: 'var(--text-primary)', fontSize: '1.2rem', marginBottom: '0.5rem' }}>Authorizing Transaction</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Verifying card details with secure gateway...</p>
              </div>
            )}

            {paymentStep === 'success' && (
              <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                <div className="checkmark-circle">
                  <div className="checkmark-draw" />
                </div>
                <h3 style={{ color: 'var(--accent)', fontSize: '1.35rem', fontWeight: 750, marginTop: '1.5rem', marginBottom: '0.5rem' }}>Payment Successful!</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Your clinical account has been credited.</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* COMPREHENSIVE OFFICIAL RX SLIP MODAL */}
      <Modal isOpen={!!selectedRx} onClose={() => setSelectedRx(null)} title="Official E-Prescription Slip">
        {selectedRx && (
          <div className="print-rx-only" style={{ padding: '1rem' }}>
            {/* Clinical Letterhead */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '2px solid #0f172a',
              paddingBottom: '1rem',
              marginBottom: '1.5rem',
            }}>
              <div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  MEDFLOW HEALTH GROUP
                </h2>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  100 Clinical Parkway, Suite 500 • Support: (555) 019-9922
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--secondary)' }}>Rx Receipt</span>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Receipt No: #RX-0{selectedRx.id}</div>
              </div>
            </div>

            {/* General Demographics Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-glass)',
              borderRadius: '8px',
              padding: '1rem',
              marginBottom: '1.5rem',
            }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>PATIENT</span>
                <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{selectedRx.appointment.patient.name}</span>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                  Age: {selectedRx.appointment.patient.age} • Gender: {selectedRx.appointment.patient.gender} • Blood Group: {selectedRx.appointment.patient.bloodGroup}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>PRESCRIBER</span>
                <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Dr. {selectedRx.appointment.doctor.name}</span>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                  Specialty: {selectedRx.appointment.doctor.specialization} ({selectedRx.appointment.doctor.department})
                </div>
              </div>
            </div>

            {/* Diagnosis & Medicines */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2rem' }}>
              <div>
                <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.35rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '2px' }}>
                  Diagnosis / Clinical Impression
                </h4>
                <p style={{ fontSize: '1rem', color: 'var(--text-primary)', fontWeight: 600 }}>{selectedRx.diagnosis}</p>
              </div>

              <div>
                <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.35rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '2px' }}>
                  Rx - Prescribed Medicines & Dosages
                </h4>
                <p style={{ fontSize: '1.1rem', color: 'var(--accent)', fontWeight: 700, whiteSpace: 'pre-line', lineHeight: '1.6' }}>
                  {selectedRx.medicines}
                </p>
              </div>

              {selectedRx.notes && (
                <div>
                  <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.35rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '2px' }}>
                    Special Guidance Instructions
                  </h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>{selectedRx.notes}</p>
                </div>
              )}
            </div>

            {/* Footer / Signature Block */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginTop: '3rem',
              borderTop: '1px solid var(--border-glass)',
              paddingTop: '1rem',
            }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Prescription Date</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                  {selectedRx.prescriptionDate || selectedRx.appointment.appointmentDate}
                </div>
              </div>
              <div style={{ textAlign: 'right', width: '200px' }}>
                <div style={{ fontStyle: 'italic', fontFamily: 'serif', fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '4px' }}>
                  Dr. {selectedRx.appointment.doctor.name.split(' ').pop()}
                </div>
                <div style={{ borderTop: '1px dashed var(--text-muted)', fontSize: '0.7rem', color: 'var(--text-muted)', paddingTop: '4px' }}>
                  Authorized Clinical Signature
                </div>
              </div>
            </div>

            {/* Actions button (visible in browser but hidden during print) */}
            <div className="no-print" style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button onClick={triggerPrintRx} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                <Printer size={16} /> Print Prescription
              </button>
              <button onClick={() => setSelectedRx(null)} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
