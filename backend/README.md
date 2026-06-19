<div align="center">

# ⚙️ MedFlow — Backend

**Spring Boot REST API · Java 17 · MySQL**

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.0-6DB33F?style=flat-square&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-17-ED8B00?style=flat-square&logo=openjdk&logoColor=white)](https://www.oracle.com/java/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat-square&logo=mysql&logoColor=white)](https://dev.mysql.com/)
[![Maven](https://img.shields.io/badge/Maven-3.9-C71A36?style=flat-square&logo=apachemaven&logoColor=white)](https://maven.apache.org/)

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
- [Configuration](#-configuration)
- [Data Model](#-data-model)
- [API Reference](#-api-reference)
- [Security](#-security)
- [Exception Handling](#-exception-handling)
- [Running Tests](#-running-tests)
- [Deployment](#-deployment)

---

## 🔭 Overview

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

The MedFlow backend is a RESTful API built with **Spring Boot 4.1** and **Java 17**. It exposes five domain resources — Doctors, Patients, Appointments, Prescriptions, and Bills — backed by a **MySQL** database accessed via **Spring Data JPA / Hibernate**.

Key design decisions:

- **DTO projection** — `DoctorDTO` and `PatientDTO` strip the password field from all API responses.
- **Bean Validation** — `@Valid` on request bodies enforces constraints at the controller layer.
- **Global Exception Handler** — a single `@ControllerAdvice` class formats all error responses consistently.
- **dotenv-java** — database credentials live in a `.env` file and are never committed to source control.

---

## 🧰 Prerequisites

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

| Tool | Minimum Version |
|---|---|
| Java JDK | 17 |
| Maven | 3.9 (or use the included `mvnw` wrapper) |
| MySQL | 8.0 (or a compatible cloud instance) |

---

## 🚀 Getting Started

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

### 1. Clone and navigate

```bash
git clone https://github.com/your-org/HospitalManagementSystem.git
cd HospitalManagementSystem/backend
```

### 2. Configure environment

Copy the example env file and populate it:

```bash
cp .env.example .env
```

```env
# backend/.env
url=jdbc:mysql://<host>:<port>/<database>?ssl-mode=REQUIRED
username=<db_username>
password=<db_password>
```

> **Never commit `.env` to version control.** It is already listed in `.gitignore`.

### 3. Run the application

```bash
# Unix / macOS
./mvnw spring-boot:run

# Windows
mvnw.cmd spring-boot:run
```

The server starts on **`http://localhost:8080`**.

### 4. Verify it's running

```bash
curl http://localhost:8080/api/doctors/all
# Expected: [] (empty array if no doctors registered yet)
```

---

## 📁 Project Structure

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

```
backend/
├── src/
│   ├── main/
│   │   ├── java/com/srgec/hospital/
│   │   │   ├── HospitalManagementSystemApplication.java   # Entry point
│   │   │   ├── config/
│   │   │   │   ├── SecurityConfig.java                    # Spring Security + CORS
│   │   │   │   └── WebConfig.java                         # Additional web config
│   │   │   ├── controller/
│   │   │   │   ├── AppointmentController.java
│   │   │   │   ├── BillController.java
│   │   │   │   ├── DoctorController.java
│   │   │   │   ├── PatientController.java
│   │   │   │   └── PrescriptionController.java
│   │   │   ├── dto/
│   │   │   │   ├── DoctorDTO.java                         # Password-safe doctor view
│   │   │   │   └── PatientDTO.java                        # Password-safe patient view
│   │   │   ├── entity/
│   │   │   │   ├── Appointment.java
│   │   │   │   ├── Bill.java
│   │   │   │   ├── Doctor.java
│   │   │   │   ├── Patient.java
│   │   │   │   └── Prescription.java
│   │   │   ├── exception/
│   │   │   │   └── GlobalExceptionHandler.java
│   │   │   ├── repo/
│   │   │   │   ├── AppointmentRepository.java
│   │   │   │   ├── BillRepository.java
│   │   │   │   ├── DoctorRepository.java
│   │   │   │   ├── PatientRepository.java
│   │   │   │   └── PrescriptionRepository.java
│   │   │   └── service/
│   │   │       ├── AppointmentService.java
│   │   │       ├── BillService.java
│   │   │       ├── DoctorService.java
│   │   │       ├── PatientService.java
│   │   │       └── PrescriptionService.java
│   │   └── resources/
│   │       └── application.properties
│   └── test/
│       └── java/com/srgec/hospital/
│           └── HospitalManagementSystemApplicationTests.java
├── .env                  # DB credentials — git-ignored
├── .env.example          # Template — safe to commit
├── mvnw / mvnw.cmd       # Maven wrapper
└── pom.xml
```

---

## ⚙️ Configuration

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

### `application.properties`

```properties
spring.application.name=HospitalManagementSystem

# Injected from .env via dotenv-java
spring.datasource.url=${url}
spring.datasource.username=${username}
spring.datasource.password=${password}
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

server.port=8080
```

> `ddl-auto=update` means Hibernate automatically creates or alters tables to match your entities on startup. Switch to `validate` in production.

### Key Dependencies (`pom.xml`)

| Dependency | Purpose |
|---|---|
| `spring-boot-starter-data-jpa` | ORM / database access |
| `spring-boot-starter-webmvc` | REST controllers |
| `spring-boot-starter-security` | Authentication & CORS |
| `spring-boot-starter-validation` | Bean validation |
| `spring-boot-starter-thymeleaf` | Template engine (reserved) |
| `spring-boot-devtools` | Hot reload during development |
| `mysql-connector-j` | MySQL JDBC driver |
| `dotenv-java 3.0` | `.env` file support |

## 📡 API Reference

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

All routes are prefixed with `/api`. All request/response bodies are `application/json`.

---

### 🩺 Doctors — `/api/doctors`

| Method | Endpoint | Description | Request Body | Response |
|---|---|---|---|---|
| `POST` | `/add` | Register a new doctor | `Doctor` JSON | `201 DoctorDTO` |
| `GET` | `/all` | List all doctors | — | `200 DoctorDTO[]` |
| `GET` | `/{id}` | Get doctor by ID | — | `200 DoctorDTO` |
| `GET` | `/find/{email}` | Find doctor by email | — | `200 DoctorDTO` or `404` |
| `PUT` | `/update/{id}` | Update doctor profile | `Doctor` JSON (partial) | `200 DoctorDTO` |
| `DELETE` | `/delete/{id}` | Remove a doctor | — | `200 "Doctor deleted successfully"` |
| `POST` | `/login` | Authenticate a doctor | `{ email, password }` | `200 "Doctor login success"` or `401` |

**Example — Register a doctor:**

```json
POST /api/doctors/add
{
  "name": "Dr. Ananya Sharma",

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>
  "email": "ananya@hospital.com",
  "password": "secret123",
  "specialization": "Cardiology",
  "department": "Cardiac Care",
  "phoneNumber": "9876543210",
  "availableTime": "09:00 - 17:00"
}
```

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

---

### 👤 Patients — `/api/patients`

| Method | Endpoint | Description | Request Body | Response |
|---|---|---|---|---|
| `POST` | `/add` | Register a new patient | `Patient` JSON | `201 PatientDTO` |
| `GET` | `/all` | List all patients | — | `200 PatientDTO[]` |
| `GET` | `/{id}` | Get patient by ID | — | `200 PatientDTO` |
| `GET` | `/find/{email}` | Find patient by email | — | `200 PatientDTO` or `404` |
| `PUT` | `/update/{id}` | Update patient profile | `Patient` JSON (partial) | `200 PatientDTO` |
| `DELETE` | `/delete/{id}` | Remove a patient | — | `200 "Patient deleted successfully"` |
| `POST` | `/login` | Authenticate a patient | `{ email, password }` | `200 "Patient login success"` or `401` |

**Example — Register a patient:**

```json
POST /api/patients/add
{
  "name": "Ravi Kumar",

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>
  "email": "ravi@example.com",
  "password": "pass123",
  "phoneNumber": "9123456789",
  "address": "12 MG Road, Bangalore",
  "age": 34,
  "gender": "Male",
  "bloodGroup": "O+"
}
```

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" alt="animated gif" />
</div>

---

### 📅 Appointments — `/api/appointments`

| Method | Endpoint | Description | Query Params | Response |
|---|---|---|---|---|
| `POST` | `/book` | Book a new appointment | `patientId`, `doctorId`, `appointmentDate`, `appointmentTime`, `reason` | `201 Appointment` |
| `GET` | `/all` | List all appointments | — | `200 Appointment[]` |
| `GET` | `/{id}` | Get appointment by ID | — | `200 Appointment` |
| `GET` | `/patient/{patientId}` | Appointments for a patient | — | `200 Appointment[]` |
| `GET` | `/doctor/{doctorId}` | Appointments for a doctor | — | `200 Appointment[]` |
| `GET` | `/date/{date}` | Appointments on a date (`yyyy-MM-dd`) | — | `200 Appointment[]` |
| `PUT` | `/status/{id}` | Update appointment status | `status` (`BOOKED`\|`COMPLETED`\|`CANCELLED`) | `200 Appointment` |
| `PUT` | `/cancel/{id}` | Cancel an appointment | — | `200 Appointment` |

**Example — Book an appointment:**

```
POST /api/appointments/book
  ?patientId=3
  &doctorId=1
  &appointmentDate=2026-07-15
  &appointmentTime=10:30
  &reason=Chest%20pain%20checkup
```

---

### 💊 Prescriptions — `/api/prescriptions`

| Method | Endpoint | Description | Request Body | Response |
|---|---|---|---|---|
| `POST` | `/add/{appointmentId}` | Add a prescription to an appointment | `Prescription` JSON | `201 Prescription` |
| `GET` | `/all` | List all prescriptions | — | `200 Prescription[]` |
| `GET` | `/{id}` | Get prescription by ID | — | `200 Prescription` |
| `GET` | `/appointment/{id}` | Prescription for a given appointment | — | `200 Prescription` |
| `PUT` | `/update/{id}` | Update a prescription | `Prescription` JSON | `200 Prescription` |
| `DELETE` | `/delete/{id}` | Delete a prescription | — | `200 String` |

---

### 🧾 Bills — `/api/bills`

| Method | Endpoint | Description | Query Params | Response |
|---|---|---|---|---|
| `POST` | `/create` | Create a bill for an appointment | `appointmentId`, `amount` | `201 Bill` |
| `GET` | `/all` | List all bills | — | `200 Bill[]` |
| `GET` | `/{id}` | Get bill by ID | — | `200 Bill` |
| `GET` | `/appointment/{id}` | Bill for a given appointment | — | `200 Bill` |
| `PUT` | `/status/{id}` | Update bill payment status | `status` | `200 Bill` |
| `DELETE` | `/delete/{id}` | Delete a bill | — | `200 String` |

---

## 🔒 Security

Spring Security is configured in `SecurityConfig.java`:

- All `/api/**` endpoints are **permitted without authentication** during the development phase.
- CSRF is disabled (appropriate for stateless REST APIs consumed by a SPA).
- CORS is open to `http://localhost:5173` (the Vite dev server) — tighten this to your production domain before deploying.

> **Production note:** Before going live, introduce JWT or session-based authentication and restrict CORS to your actual domain.

---

## 🚨 Exception Handling

`GlobalExceptionHandler` (`@ControllerAdvice`) intercepts:

| Exception | HTTP Status |
|---|---|
| `EntityNotFoundException` / custom not-found | `404 Not Found` |
| `MethodArgumentNotValidException` (bean validation) | `400 Bad Request` |
| Generic `Exception` | `500 Internal Server Error` |

All error responses return a structured JSON body with a message field.

---

## 🧪 Running Tests

```bash
./mvnw test
```

The test suite uses `spring-boot-starter-data-jpa-test`, `spring-boot-starter-webmvc-test`, and the application context loader.

---

## 🚢 Deployment

### Build a production JAR

```bash
./mvnw clean package -DskipTests
java -jar target/HospitalManagementSystem-0.0.1-SNAPSHOT.jar
```

### Environment variables in production

Set `url`, `username`, and `password` as OS environment variables or inject them via your hosting platform (Railway, Render, AWS Elastic Beanstalk, etc.). The application picks them up the same way it reads from `.env` locally.

### Recommended production changes

- Set `spring.jpa.hibernate.ddl-auto=validate`
- Restrict CORS origins to your production frontend URL
- Enable HTTPS on the server
- Add JWT authentication

---

<div align="center">
  <sub>Part of the <a href="../README.md">MedFlow Hospital Management System</a></sub>
</div>