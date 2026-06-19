<div align="center">

# 🖥️ MedFlow — Frontend

**React 19 · Vite 8 · React Router 7**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![React Router](https://img.shields.io/badge/React%20Router-7-CA4245?style=flat-square&logo=reactrouter&logoColor=white)](https://reactrouter.com/)
[![Lucide](https://img.shields.io/badge/Lucide%20Icons-1.18-F56565?style=flat-square)](https://lucide.dev/)

</div>

---

## 📋 Table of Contents

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

- [Overview](#-overview)
- [Prerequisites](#-prerequisites)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Pages & Routing](#-pages--routing)
- [Components](#-components)
- [API Layer](#-api-layer)
- [Theming](#-theming)
- [State Management](#-state-management)
- [Dev Proxy](#-dev-proxy)
- [Build & Deploy](#-build--deploy)
- [Environment Variables](#-environment-variables)

---

## 🔭 Overview

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

The MedFlow frontend is a single-page application built with **React 19** and bundled by **Vite 8**. It delivers two role-specific portals — one for patients, one for doctors — plus a public landing page. All API communication goes through a thin `api.js` service layer, and a Vite dev proxy routes `/api/*` calls to the Spring Boot backend so there are zero CORS issues during development.

Highlights at a glance:

- **Two role portals** — Patient Portal and Doctor Portal, each with tabbed navigation and full CRUD capabilities
- **Dark / Light theme** — toggled from the Navbar, persisted to `localStorage`
- **Global toast notifications** — success, error, and info toasts wired through App-level state
- **Reusable Modal** — a single generic modal component used across both portals
- **Zero external UI libraries** — custom CSS with CSS Custom Properties for theming

---

## 🧰 Prerequisites

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

| Tool | Version |
|---|---|
| Node.js | 18+ |
| npm | 9+ |

The backend must be running at `http://localhost:8080` for API calls to work (see the [Backend README](../backend/README.md)).

---

## 🚀 Getting Started

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

### 1. Navigate to the frontend directory

```bash
cd HospitalManagementSystem/frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open **`http://localhost:5173`** in your browser. Changes are reflected instantly via Vite's HMR.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Compile and bundle for production into `dist/` |
| `npm run preview` | Serve the production build locally for testing |
| `npm run lint` | Run ESLint across all source files |

---

## 📁 Project Structure

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

```
frontend/
├── public/
│   ├── favicon.svg           # App favicon
│   └── icons.svg             # Sprite sheet for UI icons
│
├── src/
│   ├── assets/
│   │   └── hero.png          # Landing page hero image
│   │
│   ├── components/
│   │   ├── Footer.jsx        # Site footer — shows context-aware links
│   │   ├── Modal.jsx         # Reusable dialog overlay
│   │   ├── Navbar.jsx        # Top navigation + theme toggle + logout
│   │   └── Toast.jsx         # Ephemeral notification banner
│   │
│   ├── pages/
│   │   ├── Home.jsx          # Public landing page
│   │   ├── PatientPortal.jsx # Patient dashboard (login + tabs)
│   │   └── DoctorPortal.jsx  # Doctor dashboard (login + tabs)
│   │
│   ├── services/
│   │   └── api.js            # Centralised fetch wrapper for all API calls
│   │
│   ├── App.jsx               # Root component — router, global state, theme
│   ├── App.css               # Base app-level styles
│   ├── index.css             # Global styles & CSS custom properties
│   └── main.jsx              # React DOM mount point
│
├── vercel.json               # Vercel SPA routing config (rewrites all to index.html)
├── vite.config.js            # Vite config — React plugin + dev proxy
└── package.json
```

---

## 🗺️ Pages & Routing

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

Routes are defined in `App.jsx` using React Router 7:

| Path | Component | Description |
|---|---|---|
| `/` | `Home` | Public landing page with CTA to both portals |
| `/patient` | `PatientPortal` | Patient login and dashboard |
| `/doctor` | `DoctorPortal` | Doctor login and dashboard |
| `*` | Redirect to `/` | Catch-all 404 redirect |

### Dynamic page titles

A `TitleManager` component (inside `App.jsx`) listens to the current route and the active tab, setting `document.title` dynamically:

```
/ → "MedFlow | Smart Health Platform"
/patient (logged out) → "MedFlow | Patient Portal"
/patient (logged in, Appointments tab) → "MedFlow | Patient Appointments"
/doctor (logged in, Prescriptions tab) → "MedFlow | Doctor Prescriptions"
```

---

## 🧩 Components

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

### `Navbar.jsx`

The top navigation bar. Responsibilities:

- Renders the app logo and primary navigation links
- Displays the logged-in user's name and role badge
- Provides a **theme toggle** button (dark ↔ light)
- Provides a **Logout** button that clears session state and `localStorage`
- Shows tab navigation when a user is logged into a portal

### `Footer.jsx`

Context-aware footer. Shows relevant portal links depending on whether a user is logged in and which role they hold.

### `Modal.jsx`

A generic dialog overlay component. Used across both portals for forms (add doctor, add patient, book appointment, etc.). Accepts:

```jsx
<Modal
  title="Add New Doctor"
  isOpen={showModal}
  onClose={() => setShowModal(false)}
>
  {/* form content */}
</Modal>
```

### `Toast.jsx`

A self-dismissing notification banner. Supports three types:

| Type | Usage |
|---|---|
| `success` | Confirmed actions (appointment booked, profile updated) |
| `error` | Failed operations (login failed, API error) |
| `info` | Neutral messages (logged out) |

Triggered via the `showToast(message, type)` callback passed down from `App.jsx`.

---

## 🔌 API Layer

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

All HTTP calls are centralized in `src/services/api.js`. It exports a single `api` object with namespaced methods:

```js
import { api } from '../services/api';

// Examples
await api.doctors.getAll();
await api.patients.login(email, password);
await api.appointments.book(patientId, doctorId, date, time, reason);
await api.prescriptions.add(appointmentId, prescriptionPayload);
await api.bills.updateStatus(billId, 'PAID');
```

### `api` object structure

```
api
├── doctors
│   ├── add(doctor)
│   ├── getAll()
│   ├── getById(id)
│   ├── findByEmail(email)
│   ├── update(id, doctor)
│   ├── delete(id)
│   └── login(email, password)
│
├── patients

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>
│   ├── add(patient)
│   ├── getAll()
│   ├── getById(id)
│   ├── findByEmail(email)
│   ├── update(id, patient)
│   ├── delete(id)
│   └── login(email, password)
│
├── appointments

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>
│   ├── book(patientId, doctorId, date, time, reason)
│   ├── getAll()
│   ├── getById(id)
│   ├── getByPatient(patientId)
│   ├── getByDoctor(doctorId)
│   ├── getByDate(date)
│   ├── updateStatus(id, status)
│   └── cancel(id)
│
├── bills

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>
│   ├── create(appointmentId, amount)
│   ├── getAll()
│   ├── getById(id)
│   ├── getByAppointment(appointmentId)
│   ├── updateStatus(id, status)
│   └── delete(id)
│
└── prescriptions

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>
    ├── add(appointmentId, prescription)
    ├── getAll()
    ├── getById(id)
    ├── getByAppointment(appointmentId)
    ├── update(id, prescription)
    └── delete(id)
```

### Error handling

The internal `request()` function throws an `Error` with the server's response text if `response.ok` is `false`. Each page/component is responsible for catching these errors and calling `showToast(err.message, 'error')`.

---

## 🎨 Theming

Themes are implemented with **CSS Custom Properties** defined in `index.css`. The active theme is driven by a class on `document.body`:

```css
/* Dark theme (default) */
:root {
  --bg-primary: #0f172a;
  --text-primary: #f1f5f9;
  /* ... */
}


<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>
/* Light theme */
body.light-theme {
  --bg-primary: #ffffff;
  --text-primary: #1e293b;
  /* ... */
}
```

Theme state is stored in `localStorage` under the key `medflow_theme` and rehydrated on page load.

---

## 🧠 State Management

There is no external state management library. All shared state lives in `App.jsx` and is passed via props:

| State | Type | Description |
|---|---|---|
| `user` | `Object \| null` | The logged-in user's data (from API) |
| `userType` | `"patient" \| "doctor" \| null` | Role of the logged-in user |
| `theme` | `"dark" \| "light"` | Current UI theme |
| `activeTab` | `string` | Active tab in the current portal |
| `toast` | `{ message, type } \| null` | Current toast notification |

Session persistence: `user`, `userType`, and `theme` are saved to and read from `localStorage` on mount.

---

## 🔀 Dev Proxy

`vite.config.js` configures a proxy so all `/api/*` requests made from the frontend are forwarded to `http://localhost:8080`:

```js
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true,
      secure: false,
    }
  }
}
```

This means the frontend code always calls `/api/doctors/all` — never `http://localhost:8080/api/doctors/all` — which keeps the code clean and avoids CORS headers during development.

---

## 🚀 Build & Deploy

### Production build

```bash
npm run build
# Output lands in dist/
```

### Deploying to Vercel

`vercel.json` contains a rewrite rule that sends all paths to `index.html`, enabling client-side routing to work correctly:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Deploy with:

```bash
npx vercel --prod
```

Remember to set your production API base URL — update `BASE_URL` in `src/services/api.js` or use an environment variable.

### Other static hosts (Netlify, GitHub Pages)

Create an equivalent redirect/rewrite rule on your host:

- **Netlify:** Add `_redirects` file: `/* /index.html 200`
- **GitHub Pages:** Requires a custom 404.html trick or use a hash router

---

## 🌍 Environment Variables

Vite exposes env variables prefixed with `VITE_` at build time.

Create `.env.local` in the `frontend/` directory:

```env
VITE_API_BASE_URL=https://your-production-api.com
```

Then update `src/services/api.js`:

```js
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';
```

The empty string default keeps the Vite proxy working in development.

---

<div align="center">
  <sub>Part of the <a href="../README.md">MedFlow Hospital Management System</a></sub>
</div>