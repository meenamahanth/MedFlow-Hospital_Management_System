import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import Modal from '../components/Modal';
import { 
  Activity, CheckCircle, Clock,
  Users, CheckSquare, XCircle, Settings, Search, Eye, EyeOff, Printer, ShieldCheck, Sparkles
} from 'lucide-react';

export default function DoctorPortal({ user, onLoginSuccess, showToast, activeTab }) {
  // activeTab and setActiveTab are lifted to App.jsx and passed via Navbar
  
  // Auth state
  const [isRegistering, setIsRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [authForm, setAuthForm] = useState({
    email: '', password: '', name: '', specialization: '', department: '', phoneNumber: '', availableTime: ''
  });

  // Clinical data states
  const [appointments, setAppointments] = useState([]);
  
  // Search state
  const [searchPatientName, setSearchPatientName] = useState('');
  const [searchDate, setSearchDate] = useState('');

  // Complete Appointment modal state
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [completionForm, setCompletionForm] = useState({
    diagnosis: '', medicines: '', notes: '', consultationFee: 50.0
  });
  const [isSubmittingCompletion, setIsSubmittingCompletion] = useState(false);

  // Issued Rx Viewer State
  const [selectedRx, setSelectedRx] = useState(null);
  const [rxList, setRxList] = useState([]);

  // Edit Profile form state
  const [profileForm, setProfileForm] = useState(() => ({
    name: user?.name || '',
    phoneNumber: user?.phoneNumber || '',
    specialization: user?.specialization || '',
    department: user?.department || '',
    availableTime: user?.availableTime || '',
  }));

  const loadDoctorData = useCallback(async () => {
    if (!user?.id) return;
    try {
      const appts = await api.appointments.getByDoctor(user.id);
      setAppointments(appts);

      const allRx = await api.prescriptions.getAll();
      const docRx = allRx.filter(r => r.appointment && r.appointment.doctor && r.appointment.doctor.id === user.id);
      setRxList(docRx);
    } catch (err) {
      console.error("Error loading doctor appointments", err);
    }
  }, [user]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDoctorData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadDoctorData]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isRegistering) {
        await api.doctors.add(authForm);
        showToast('Doctor profile created successfully! Please sign in.', 'success');
        setIsRegistering(false);
      } else {
        const msg = await api.doctors.login(authForm.email, authForm.password);
        if (msg === "Doctor login success") {
          const doctorObj = await api.doctors.findByEmail(authForm.email);
          onLoginSuccess(doctorObj, 'doctor');
          showToast(`Welcome back, Dr. ${doctorObj.name}!`, 'success');
        } else {
          showToast('Invalid credentials.', 'error');
        }
      }
    } catch (err) {
      showToast(err.message || 'Authentication failed.', 'error');
    }
  };

  const handleCancelAppointment = async (apptId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await api.appointments.cancel(apptId);
      showToast('Appointment cancelled successfully', 'success');
      loadDoctorData();
    } catch (err) {
      showToast(err.message || 'Failed to cancel appointment.', 'error');
    }
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    if (!completionForm.diagnosis || !completionForm.medicines) {
      showToast('Diagnosis and Medicines are required.', 'error');
      return;
    }
    setIsSubmittingCompletion(true);
    try {
      // 1. Create prescription
      await api.prescriptions.add(selectedAppt.id, {
        diagnosis: completionForm.diagnosis,
        medicines: completionForm.medicines,
        notes: completionForm.notes,
        prescriptionDate: new Date().toISOString().split('T')[0]
      });

      // 2. Create invoice/bill
      await api.bills.create(selectedAppt.id, parseFloat(completionForm.consultationFee));

      // 3. Mark appointment COMPLETED
      await api.appointments.updateStatus(selectedAppt.id, 'COMPLETED');

      showToast('Appointment completed. Prescription & Bill generated successfully!', 'success');
      setSelectedAppt(null);
      setCompletionForm({ diagnosis: '', medicines: '', notes: '', consultationFee: 50.0 });
      loadDoctorData();
    } catch (err) {
      showToast(err.message || 'Failed to complete appointment.', 'error');
    } finally {
      setIsSubmittingCompletion(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const updatedDoctor = await api.doctors.update(user.id, {
        ...user,
        ...profileForm
      });
      onLoginSuccess(updatedDoctor, 'doctor');
      showToast('Profile updated successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    }
  };

  const triggerPrintRx = () => {
    window.print();
  };

  // Filter appointments
  const filteredAppointments = appointments.filter(appt => {
    const patientMatches = !searchPatientName || appt.patient.name.toLowerCase().includes(searchPatientName.toLowerCase());
    const dateMatches = !searchDate || appt.appointmentDate === searchDate;
    return patientMatches && dateMatches;
  });

  // Login layout
  if (!user) {
    return (
      <div className="auth-page animate-fade-in">
        <div className="container auth-layout">
          <div className="auth-copy animate-reveal-soft">
            <span className="eyebrow"><ShieldCheck size={14} /> Provider workspace</span>
            <h1 className="gradient-text">Clinical operations with less friction.</h1>
            <p>
              Review schedules, complete consultations, issue prescriptions, and hand off billing from a focused doctor console.
            </p>
            <div className="auth-highlights">
              <div><Clock size={18} color="var(--secondary)" /> Appointment queue management</div>
              <div><CheckCircle size={18} color="var(--accent)" /> Consultation completion workflow</div>
              <div><Eye size={18} color="var(--primary)" /> Prescription record review</div>
            </div>
          </div>

        <div className="glass-panel auth-card animate-reveal-soft" style={{ animationDelay: '0.1s' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div className="auth-icon" style={{ background: 'rgba(124, 110, 230, 0.13)', borderColor: 'rgba(124, 110, 230, 0.22)' }}>
              <Activity size={24} color="var(--secondary)" />
            </div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {isRegistering ? 'Doctor Registration' : 'Doctor Sign In'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              {isRegistering ? 'Register as a specialist provider' : 'Sign in to access patient schedules'}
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
                    placeholder="e.g. Dr. Arthur Dent"
                    required 
                    value={authForm.name} 
                    onChange={e => setAuthForm({...authForm, name: e.target.value})}
                  />
                </div>
                <div className="form-group form-grid-2">
                  <div>
                    <label className="form-label">Specialization</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. Cardiology"
                      required 
                      value={authForm.specialization} 
                      onChange={e => setAuthForm({...authForm, specialization: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="form-label">Department</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. Cardiovascular"
                      required 
                      value={authForm.department} 
                      onChange={e => setAuthForm({...authForm, department: e.target.value})}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    required 
                    value={authForm.phoneNumber} 
                    onChange={e => setAuthForm({...authForm, phoneNumber: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Available Hours</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Mon-Fri 09:00 - 17:00"
                    required 
                    value={authForm.availableTime} 
                    onChange={e => setAuthForm({...authForm, availableTime: e.target.value})}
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

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', background: 'linear-gradient(135deg, var(--secondary), var(--primary))' }}>
              {isRegistering ? 'Register Specialist' : 'Sign In'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>
              {isRegistering ? 'Already registered?' : 'Specialist not registered?'}
            </span>{' '}
            <button 
              onClick={() => setIsRegistering(!isRegistering)} 
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--secondary)',
                fontWeight: 600,
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              {isRegistering ? 'Sign In' : 'Register Specialist'}
            </button>
          </div>
        </div>
        </div>
      </div>
    );
  }

  // Doctor Dashboard Layout
  return (
    <div className="container portal-page animate-fade-in">
      <div className="portal-header animate-reveal-soft">
        <div>
          <span className="portal-kicker" style={{ color: 'var(--secondary)' }}><Activity size={14} /> Doctor Portal</span>
          <h1 className="portal-title">
            Welcome, Dr. {user.name}
          </h1>
          <p className="portal-subtitle">
            Review schedules, complete visits, and keep provider details current from one clinical command center.
          </p>
        </div>
        <div className="portal-status">
          <Sparkles size={16} color="var(--accent)" />
          Active provider workspace
        </div>
      </div>

      {/* APPOINTMENTS TAB */}
      {activeTab === 'appointments' && (
        <div className="workspace-stack">
          {/* Statistics summary */}
          <div className="grid-cols-3">
            <div className="glass-panel stat-panel">
              <div className="stat-icon" style={{ background: 'rgba(124, 110, 230, 0.13)', borderColor: 'rgba(124, 110, 230, 0.22)' }}>
                <Clock size={24} color="var(--secondary)" />
              </div>
              <div>
                <span className="stat-label">Practice Specialty</span>
                <h3 className="stat-value">{user.specialization}</h3>
              </div>
            </div>
            <div className="glass-panel stat-panel">
              <div className="stat-icon">
                <Users size={24} color="var(--primary)" />
              </div>
              <div>
                <span className="stat-label">Active Patients Scheduled</span>
                <h3 className="stat-value">
                  {appointments.filter(a => a.status === 'BOOKED').length} Scheduled
                </h3>
              </div>
            </div>
            <div className="glass-panel stat-panel">
              <div className="stat-icon" style={{ background: 'rgba(55, 196, 147, 0.13)', borderColor: 'rgba(55, 196, 147, 0.22)' }}>
                <CheckCircle size={24} color="var(--accent)" />
              </div>
              <div>
                <span className="stat-label">Completed Consultations</span>
                <h3 className="stat-value">
                  {appointments.filter(a => a.status === 'COMPLETED').length} Cases
                </h3>
              </div>
            </div>
          </div>

          {/* Search/Filters */}
          <div className="glass-panel filter-bar">
            <div className="filter-label" style={{ color: 'var(--secondary)' }}>
              <Search size={18} /> Filter Log:
            </div>
            <input 
              type="text" 
              className="form-input" 
              placeholder="Search patient name..." 
              style={{ flex: 1, minWidth: '200px', padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}
              value={searchPatientName}
              onChange={e => setSearchPatientName(e.target.value)}
            />
            <input 
              type="date" 
              className="form-input" 
              style={{ flex: 1, minWidth: '200px', padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}
              value={searchDate}
              onChange={e => setSearchDate(e.target.value)}
            />
            {(searchPatientName || searchDate) && (
              <button 
                onClick={() => { setSearchPatientName(''); setSearchDate(''); }} 
                className="btn btn-secondary" 
                style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
              >
                Clear
              </button>
            )}
          </div>

          {/* Appointments list */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div className="panel-heading">
              <h2>Clinical Appointment Log</h2>
            </div>
            {filteredAppointments.length === 0 ? (
              <div className="empty-state">
                No scheduled appointments match the query parameters.
              </div>
            ) : (
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Patient Name</th>
                      <th>Contact Info</th>
                      <th>Scheduled Date</th>
                      <th>Slot Time</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAppointments.map(appt => {
                      // Find if prescription exists for completed appointments
                      const matchedRx = rxList.find(rx => rx.appointment && rx.appointment.id === appt.id);
                      
                      return (
                        <tr key={appt.id}>
                          <td style={{ fontWeight: 600 }}>{appt.patient.name}</td>
                          <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            <div>{appt.patient.email}</div>
                            <div>{appt.patient.phoneNumber}</div>
                          </td>
                          <td>{appt.appointmentDate}</td>
                          <td>{appt.appointmentTime}</td>
                          <td style={{ maxWidth: '200px' }}>{appt.reason}</td>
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
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button 
                                  onClick={() => setSelectedAppt(appt)} 
                                  className="btn btn-accent" 
                                  style={{ padding: '4px 8px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '2px' }}
                                >
                                  <CheckSquare size={12} /> Complete
                                </button>
                                <button 
                                  onClick={() => handleCancelAppointment(appt.id)} 
                                  className="btn btn-danger" 
                                  style={{ padding: '4px 8px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '2px' }}
                                >
                                  <XCircle size={12} /> Cancel
                                </button>
                              </div>
                            )}
                            {appt.status === 'COMPLETED' && matchedRx && (
                              <button 
                                onClick={() => setSelectedRx(matchedRx)} 
                                className="btn btn-secondary" 
                                style={{ padding: '4px 8px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '2px' }}
                              >
                                <Eye size={12} /> Rx Record
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MANAGE PROFILE TAB */}
      {activeTab === 'profile' && (
        <div className="glass-panel" style={{ padding: '2.5rem', maxWidth: '600px', margin: '0 auto' }}>
          <div className="panel-heading">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Settings size={20} /> Update Provider Profile
            </h2>
          </div>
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
                <label className="form-label">Practice Specialization</label>
                <input 
                  type="text" 
                  className="form-input" 
                  required 
                  value={profileForm.specialization} 
                  onChange={e => setProfileForm({ ...profileForm, specialization: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Hospital Department</label>
                <input 
                  type="text" 
                  className="form-input" 
                  required 
                  value={profileForm.department} 
                  onChange={e => setProfileForm({ ...profileForm, department: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Contact Phone Number</label>
              <input 
                type="text" 
                className="form-input" 
                required 
                value={profileForm.phoneNumber} 
                onChange={e => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Available Care Hours</label>
              <input 
                type="text" 
                className="form-input" 
                required 
                value={profileForm.availableTime} 
                onChange={e => setProfileForm({ ...profileForm, availableTime: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', background: 'linear-gradient(135deg, var(--secondary), var(--primary))' }}>
              Save Profile Updates
            </button>
          </form>
        </div>
      )}

      {/* COMPLETE APPOINTMENT & PRESCRIBE MODAL */}
      <Modal 
        isOpen={!!selectedAppt} 
        onClose={() => setSelectedAppt(null)} 
        title={selectedAppt ? `Complete Consultation: ${selectedAppt.patient.name}` : ''}
      >
        {selectedAppt && (
          <form onSubmit={handleCompleteSubmit}>
            {/* Patient Demographic Summary Card */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-glass)',
              borderRadius: '8px',
              padding: '0.75rem 1rem',
              marginBottom: '1.25rem',
              fontSize: '0.85rem',
              color: 'var(--text-secondary)'
            }}>
              <span style={{ fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>Patient Demographics</span>
              Age: {selectedAppt.patient.age} • Gender: {selectedAppt.patient.gender} • Blood Group: {selectedAppt.patient.bloodGroup}
              {selectedAppt.patient.address && <div>Address: {selectedAppt.patient.address}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Diagnosis</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Acute Migraine / Seasonal Allergies"
                required
                value={completionForm.diagnosis}
                onChange={e => setCompletionForm({ ...completionForm, diagnosis: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Medicines & Dosages</label>
              <textarea 
                className="form-input" 
                rows="3"
                placeholder="e.g. Sumatriptan 50mg (1 tab at onset), Ibuprofen 400mg (1 tab Q8H PRN)"
                required
                value={completionForm.medicines}
                onChange={e => setCompletionForm({ ...completionForm, medicines: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Additional Instructions / Clinical Notes</label>
              <textarea 
                className="form-input" 
                rows="2"
                placeholder="e.g. Avoid bright lights, increase hydration, return if pain persists."
                value={completionForm.notes}
                onChange={e => setCompletionForm({ ...completionForm, notes: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Consultation & Billing Fee ($)</label>
              <input 
                type="number" 
                step="0.01"
                className="form-input" 
                required
                value={completionForm.consultationFee}
                onChange={e => setCompletionForm({ ...completionForm, consultationFee: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', background: 'linear-gradient(135deg, var(--accent), var(--primary))' }} disabled={isSubmittingCompletion}>
              {isSubmittingCompletion ? 'Finalizing Case File...' : 'Issue Prescription & Bill'}
            </button>
          </form>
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
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)' }}>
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

            {/* Actions button */}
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
