const BASE_URL = import.meta.env.VITE_API_BASE_URL || ''; // Empty locally uses Vite proxy; Vercel should use Render API URL

const request = async (url, options = {}) => {
  const headers = new Headers({
    'Content-Type': 'application/json',
    ...options.headers,
  });

  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed with status ${response.status}`);
  }

  // Handle cases where response might be plain text (e.g. login success)
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return response.json();
  }
  return response.text();
};

export const api = {
  // Doctors API
  doctors: {
    add: (doctor) => request('/api/doctors/add', { method: 'POST', body: JSON.stringify(doctor) }),
    getAll: () => request('/api/doctors/all'),
    getById: (id) => request(`/api/doctors/${id}`),
    findByEmail: (email) => request(`/api/doctors/find/${email}`),
    update: (id, doctor) => request(`/api/doctors/update/${id}`, { method: 'PUT', body: JSON.stringify(doctor) }),
    delete: (id) => request(`/api/doctors/delete/${id}`, { method: 'DELETE' }),
    login: (email, password) => request('/api/doctors/login', { 
      method: 'POST', 
      body: JSON.stringify({ email, password }) 
    }),
  },

  // Patients API
  patients: {
    add: (patient) => request('/api/patients/add', { method: 'POST', body: JSON.stringify(patient) }),
    getAll: () => request('/api/patients/all'),
    getById: (id) => request(`/api/patients/${id}`),
    findByEmail: (email) => request(`/api/patients/find/${email}`),
    update: (id, patient) => request(`/api/patients/update/${id}`, { method: 'PUT', body: JSON.stringify(patient) }),
    delete: (id) => request(`/api/patients/delete/${id}`, { method: 'DELETE' }),
    login: (email, password) => request('/api/patients/login', { 
      method: 'POST', 
      body: JSON.stringify({ email, password }) 
    }),
  },

  // Appointments API
  appointments: {
    book: (patientId, doctorId, date, time, reason) => {
      const params = new URLSearchParams({
        patientId,
        doctorId,
        appointmentDate: date,
        appointmentTime: time,
        reason,
      });
      return request(`/api/appointments/book?${params.toString()}`, { method: 'POST' });
    },
    getAll: () => request('/api/appointments/all'),
    getById: (id) => request(`/api/appointments/${id}`),
    getByPatient: (patientId) => request(`/api/appointments/patient/${patientId}`),
    getByDoctor: (doctorId) => request(`/api/appointments/doctor/${doctorId}`),
    getByDate: (date) => request(`/api/appointments/date/${date}`),
    updateStatus: (id, status) => request(`/api/appointments/status/${id}?status=${status}`, { method: 'PUT' }),
    cancel: (id) => request(`/api/appointments/cancel/${id}`, { method: 'PUT' }),
  },

  // Bills API
  bills: {
    create: (appointmentId, amount) => {
      const params = new URLSearchParams({ appointmentId, amount });
      return request(`/api/bills/create?${params.toString()}`, { method: 'POST' });
    },
    getAll: () => request('/api/bills/all'),
    getById: (id) => request(`/api/bills/${id}`),
    getByAppointment: (appointmentId) => request(`/api/bills/appointment/${appointmentId}`),
    updateStatus: (id, status) => request(`/api/bills/status/${id}?status=${status}`, { method: 'PUT' }),
    delete: (id) => request(`/api/bills/delete/${id}`, { method: 'DELETE' }),
  },

  // Prescriptions API
  prescriptions: {
    add: (appointmentId, prescription) => request(`/api/prescriptions/add/${appointmentId}`, {
      method: 'POST',
      body: JSON.stringify(prescription)
    }),
    getAll: () => request('/api/prescriptions/all'),
    getById: (id) => request(`/api/prescriptions/${id}`),
    getByAppointment: (appointmentId) => request(`/api/prescriptions/appointment/${appointmentId}`),
    update: (id, prescription) => request(`/api/prescriptions/update/${id}`, {
      method: 'PUT',
      body: JSON.stringify(prescription)
    }),
    delete: (id) => request(`/api/prescriptions/delete/${id}`, { method: 'DELETE' }),
  },
};
