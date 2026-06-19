<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />

<div align="center">
  <h1>
    <img src="https://readme-typing-svg.demolab.com?font=Righteous&weight=900&size=50&duration=3000&pause=1500&center=true&vCenter=true&width=1200&lines=Welcome+to+MedFlow;Transforming+Healthcare+Delivery;Connect+Patients+and+Doctors+Seamlessly;Efficient+Appointment+Booking;Prescription+Management+Made+Easy;Streamline+Hospital+Operations;Empower+Your+Medical+Practice&color=0EA5E9&color2=FF6B6B&color3=4ECDC4&color4=FFE66D&color5=95E1D3&color6=C06C84&color7=6C567B" alt="Animated Typing SVG" />
  </h1>
</div>

<div align="center">

<img src="https://img.shields.io/badge/MedFlow-Hospital%20Management%20System-0ea5e9?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0xMiAyQzYuNDggMiAyIDYuNDggMiAxMnM0LjQ4IDEwIDEwIDEwIDEwLTQuNDggMTAtMTBTMTcuNTIgMiAxMiAyek0xNyAxM2gtNHY0aC0ydi00SDd2LTJoNFY3aDJ2NGg0djJ6Ii8+PC9zdmc+" alt="MedFlow" />

# 🏥 MedFlow — Hospital Management System

**A full-stack web application for modern hospital operations**

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.0-6DB33F?style=flat-square&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org/)
[![Java](https://img.shields.io/badge/Java-17-ED8B00?style=flat-square&logo=openjdk&logoColor=white)](https://www.oracle.com/java/)
[![MySQL](https://img.shields.io/badge/MySQL-Aiven%20Cloud-4479A1?style=flat-square&logo=mysql&logoColor=white)](https://dev.mysql.com/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
<br/>

_MedFlow streamlines clinical workflows by connecting patients and doctors through dedicated portals — enabling appointment booking, prescription management, and billing from a single modern interface._

[✨ Features](#-features) · [🏗️ Architecture](#️-architecture) · [🚀 Quick Start](#-quick-start) · [📁 Project Structure](#-project-structure) · [🤝 Contributing](#-contributing)

</div>

## ✨ Features

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

| Module | Capability |
|---|---|
| 🩺 **Doctor Portal** | Register, log in, manage profile, view appointments, write prescriptions, generate bills |
| 👤 **Patient Portal** | Register, log in, browse doctors, book appointments, view prescriptions & bills |
| 📅 **Appointments** | Book, update status (`BOOKED → COMPLETED / CANCELLED`), filter by date, doctor, or patient |
| 💊 **Prescriptions** | Create and manage prescriptions linked to completed appointments |
| 🧾 **Billing** | Generate bills per appointment, track payment status |
| 🌙 **Dark / Light Mode** | System-wide theme toggle persisted across sessions |
| 🔒 **Security** | Spring Security with CORS configured for the React dev proxy |

---

## 🏗️ Architecture

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

```
┌─────────────────────────────────────────────────────┐
│                     Browser                         │
│                                                     │
│   ┌─────────────────────────────────────────────┐   │
│   │         React 19  +  Vite 8                 │   │
│   │    (Patient Portal / Doctor Portal / Home)  │   │
│   └──────────────┬──────────────────────────────┘   │
│                  │ /api/* (Vite dev proxy)           │
└──────────────────┼──────────────────────────────────┘
                   │ HTTP REST (JSON)
┌──────────────────▼──────────────────────────────────┐
│           Spring Boot 4.1 · Port 8080               │
│                                                     │
│   Controllers → Services → Repositories (JPA)      │
│                                                     │
│    Doctor  Patient  Appointment  Bill  Prescription │
└──────────────────┬──────────────────────────────────┘
                   │ JDBC / Hibernate
┌──────────────────▼──────────────────────────────────┐
│         MySQL  (Aiven Cloud / local)                │
└─────────────────────────────────────────────────────┘
```

> **Development proxy:** Vite forwards all `/api/*` requests to `http://localhost:8080`, so the frontend calls the backend without CORS issues during local development.

---

## 🚀 Quick Start

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

### Prerequisites

| Tool | Version |
|---|---|
| Java JDK | 17+ |
| Maven | 3.9+ (or use included `mvnw`) |
| Node.js | 18+ |
| npm | 9+ |
| MySQL | 8.0+ (or use the pre-configured Aiven Cloud instance) |

### 1 — Clone the repository

```bash
git clone https://github.com/your-org/HospitalManagementSystem.git
cd HospitalManagementSystem
```

### 2 — Start the backend

```bash
cd backend
cp .env.example .env          # fill in your DB credentials
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```

The API will be live at **`http://localhost:8080`**.

### 3 — Start the frontend

```bash
cd ../frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

> Both servers must be running simultaneously. The Vite dev server proxies `/api` to the Spring Boot server automatically.

---

## 📁 Project Structure

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

```
HospitalManagementSystem/
├── backend/                  # Spring Boot REST API
│   ├── src/
│   │   └── main/
│   │       ├── java/com/srgec/hospital/
│   │       │   ├── config/           # Security & CORS
│   │       │   ├── controller/       # REST endpoints
│   │       │   ├── dto/              # Data Transfer Objects
│   │       │   ├── entity/           # JPA entities
│   │       │   ├── exception/        # Global error handler
│   │       │   ├── repo/             # Spring Data repositories
│   │       │   └── service/          # Business logic
│   │       └── resources/
│   │           └── application.properties
│   ├── .env                  # DB credentials (git-ignored)
│   └── pom.xml
│
├── frontend/                 # React + Vite SPA
│   ├── public/
│   ├── src/
│   │   ├── components/       # Navbar, Footer, Modal, Toast
│   │   ├── pages/            # Home, PatientPortal, DoctorPortal
│   │   ├── services/         # api.js — centralised fetch wrapper
│   │   ├── App.jsx           # Router + global state
│   │   └── main.jsx
│   ├── vite.config.js        # Dev proxy config
│   └── package.json
│
└── README.md                 # ← you are here
```

---

## 🌐 API Overview

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

All endpoints are prefixed with `/api`.

| Resource | Base Path |
|---|---|
| Doctors | `/api/doctors` |
| Patients | `/api/patients` |
| Appointments | `/api/appointments` |
| Bills | `/api/bills` |
| Prescriptions | `/api/prescriptions` |

See the [Backend README](./backend/README.md) for the complete endpoint reference.

---

## 🛠️ Tech Stack

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

### Backend
- **Spring Boot 4.1** — application framework
- **Spring Data JPA / Hibernate** — ORM & database access
- **Spring Security** — authentication layer
- **Spring Validation** — bean validation (`@NotBlank`, `@Email`, etc.)
- **MySQL Connector/J** — JDBC driver
- **dotenv-java 3.0** — `.env` file support
- **Maven** — build & dependency management

### Frontend
- **React 19** — UI library
- **React Router DOM 7** — client-side routing
- **Vite 8** — dev server & bundler
- **Lucide React** — icon set
- **CSS Custom Properties** — theming (dark / light mode)

---

## ⚙️ Environment Variables

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

Create `backend/.env` (already git-ignored):

```env
url=jdbc:mysql://<host>:<port>/<database>?ssl-mode=REQUIRED
username=<db_username>
password=<db_password>
```

The values are injected via `dotenv-java` and referenced in `application.properties` as `${url}`, `${username}`, `${password}`.

---

## 🤝 Contributing

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to your branch: `git push origin feature/your-feature`
5. Open a Pull Request

Please follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

<div align="center">
  <sub>Built with ❤️ by Madireddy Meena Mahanth Harinadh</sub>
</div>

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />