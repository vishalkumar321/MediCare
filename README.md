<div align="center">

# MediTrack
**Personal Health Records & Prescription Manager**

[![Live Demo](https://img.shields.io/badge/Live_Demo-medi--care--delta--seven.vercel.app-10b981?style=for-the-badge&logo=vercel)](https://medi-care-delta-seven.vercel.app)
[![Backend API](https://img.shields.io/badge/Backend_API-Render-3b82f6?style=for-the-badge&logo=render)](https://medicare-9j5o.onrender.com)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgresql.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

</div>

---

## Table of Contents
- [Overview](#overview)
- [Live Demo](#live-demo)
- [Features](#features)
- [System Design & Architecture](#system-design--architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started (Local Setup)](#getting-started-local-setup)
- [Environment Variables](#environment-variables)
- [API Overview](#api-overview)
- [Security Considerations](#security-considerations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

---

## Overview

Carrying bulky physical folders of medical reports to every doctor visit is cumbersome, and crucial medical history is easily lost or forgotten when spread across multiple family members. MediTrack solves this by providing a unified, secure digital vault for your entire family's health data. It allows users to effortlessly track medications, store lab reports, configure health reminders, and instantly generate expiring view-only links for healthcare professionals. 

MediTrack is designed for anyone managing personal or family healthcare, caregivers looking after elderly parents, and parents keeping track of their children's vaccination and medical records.

---

## Live Demo

- **Frontend Application**: [https://medi-care-delta-seven.vercel.app](https://medi-care-delta-seven.vercel.app)
- **Backend API Base URL**: [https://medicare-9j5o.onrender.com/api](https://medicare-9j5o.onrender.com/api)
- **Health Check Endpoint**: [https://medicare-9j5o.onrender.com/api/health](https://medicare-9j5o.onrender.com/api/health)

> **Note:** The backend is hosted on Render's free tier. It may take 30-50 seconds to wake up upon the first request if it has been idle.

---

## Features

### Auth & Security
* JWT with access token (15 min) + refresh token (7 days) in httpOnly cookie
* Password strength validation with indicator
* Rate limiting: 5 failed attempts per 15 minutes
* Helmet.js security headers
* Role-based access control (User, Admin)

### Family Profile Management
* Create and manage multiple family member profiles
* Relations: Self, Spouse, Parent, Child, Sibling
* Blood group and date of birth tracking

### Health Records
* Upload PDF, JPG, PNG reports (max 5MB)
* Record types: Prescription, Lab Report, Scan, Vaccination, Discharge Summary
* Filter by type, date range, search by title or doctor
* Soft delete (medical data never hard deleted)

### Medication & Reminders
* Add medications with dosage and frequency
* In-app reminder notifications via cron job
* Active and past medication history

### Temporary Share Link
* Generate expiring token-based share link
* Configurable expiry (6h, 12h, 24h, 48h)
* Max access count (1-10 times)
* Doctor sees records + active medications, no download, no owner contact info
* Auto-revoke on expiry or max access reached

### Audit Trail
* Immutable log of every action
* Actor, action, timestamp, IP address
* Visible on Security & Activity page

### Admin Dashboard
* View all users and system-wide stats
* Deactivate/reactivate user accounts
* View audit logs across all users

---

## System Design & Architecture

```text
    Client (React)  ───────→  Express API  ───────→  PostgreSQL (Neon)
                                   │
                                   ↓
                         Cron Jobs (node-cron)
                                   │
                                   ↓
                         In-app Notifications
```

### Auth Flow
* **Login** → User authenticates and receives an access token (stored securely in memory) + a refresh token (stored in an `httpOnly` cookie).
* **API Requests** → Every protected request sends the access token in the `Authorization: Bearer` header.
* **Token Refresh** → On receiving a `401 Unauthorized` response, the frontend auto-calls `/auth/refresh` silently to fetch a new access token, then transparently retries the original request.
* **Logout** → Clears the cookie and blacklists the refresh token to terminate the session.

### Share Token Flow
* The user generates a share token which is stored in the database alongside its specific expiry time and maximum allowed access count.
* A doctor opens the `/shared/:token` route.
* The system performs an atomic check to verify the token's validity (expiry + access count).
* If valid, the read-only dashboard displaying medical records and active medications is rendered.

### Reminder Flow
* A `node-cron` job runs every minute on the server.
* It checks the database for pending reminders where the `scheduled_time` is less than or equal to the current time.
* The system marks these reminders as `SENT` and creates an in-app notification payload.
* The frontend seamlessly polls `/api/notifications` every 30 seconds to fetch and display the latest alerts.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React.js, Tailwind CSS |
| **Backend** | Node.js, Express.js |
| **Database** | PostgreSQL (Neon) |
| **ORM** | Prisma |
| **Auth** | JWT, bcrypt |
| **Scheduler** | node-cron |
| **Security** | Helmet.js, express-rate-limit |
| **Validation** | express-validator |
| **Deployment** | Vercel (FE), Render (BE), Neon (DB) |

---

## Project Structure

**Backend:**
```text
src/
├── config/
├── middleware/
├── models/         # (Prisma schema)
├── controllers/
├── services/
├── routes/
├── jobs/
└── utils/
```

**Frontend:**
```text
src/
├── components/
├── pages/
├── context/
├── hooks/
└── utils/
```

---

## Getting Started (Local Setup)

### Prerequisites
- Node.js v18+
- PostgreSQL instance or Neon account
- Git

### Backend Setup
```bash
# Clone the repository
git clone https://github.com/vishalkumar321/meditrack.git
cd meditrack/backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Fill in your values in .env

# Run Prisma migrations
npx prisma migrate dev

# Seed the database (optional)
npx prisma db seed

# Start development server
npm run dev
```

### Frontend Setup
```bash
cd ../frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api

# Start development server
npm run dev
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | Neon PostgreSQL connection string | `postgresql://...` |
| `JWT_ACCESS_SECRET` | Secret for access tokens | `your-secret-key` |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens | `your-secret-key` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:5173` |
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment type | `development` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |

---

## API Overview

**Auth:**
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/refresh`

**Family:**
- `GET /api/family`
- `POST /api/family`
- `PUT /api/family/:id`
- `DELETE /api/family/:id`

**Records:**
- `GET /api/records/:memberId`
- `POST /api/records/:memberId`
- `PUT /api/records/:recordId`
- `DELETE /api/records/:recordId`

**Medications:**
- `GET /api/medications/:memberId`
- `POST /api/medications/:memberId`
- `PUT /api/medications/:medicationId`

**Share:**
- `POST /api/share`
- `GET /api/share`
- `DELETE /api/share/:tokenId`
- `GET /api/shared/:token` *(public, no auth required)*

**Admin:**
- `GET /api/admin/users`
- `PUT /api/admin/users/:id/deactivate`
- `GET /api/admin/audit-logs`

---

## Security Considerations

Security is a primary focus of MediTrack to protect sensitive health data:
- **Token Security:** JWT access tokens are stored entirely in React component memory rather than `localStorage` to mitigate Cross-Site Scripting (XSS) risks. Refresh tokens are secured in an `httpOnly`, `SameSite=Strict` cookie, effectively mitigating Cross-Site Request Forgery (CSRF).
- **Rate Limiting:** Critical endpoints like authentication routes are protected by robust rate limiting to thwart brute-force credential stuffing attacks.
- **Header Hardening:** Helmet.js is utilized to enforce secure HTTP headers and protect against common web vulnerabilities.
- **File Validation:** All uploaded medical reports undergo strict file signature (magic byte) validation, ensuring files are genuinely what their extensions claim they are.
- **Atomic Operations:** Shared access links rely on atomic database transactions, preventing race conditions that could otherwise be exploited to bypass maximum access limits.
- **Audit Trails & Data Retention:** Comprehensive, append-only audit logs track all sensitive actions permanently. Medical records utilize a soft-delete mechanism so that crucial history is never permanently lost due to accidental deletions.

---

## Roadmap

- [x] JWT authentication with refresh tokens
- [x] Family profile management
- [x] Health record upload and management
- [x] Medication tracking with reminders
- [x] Temporary share links with expiry
- [x] Audit trail
- [x] Admin dashboard
- [ ] Email notifications for reminders
- [ ] OCR for extracting text from uploaded reports
- [ ] Mobile app (React Native)
- [ ] Doctor portal with verified accounts
- [ ] Integration with health APIs (ABDM)

---

## Contributing

Contributions are always welcome!

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit changes (`git commit -m 'Add your feature'`)
4. Push to branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## License

Distributed under the [MIT License](https://opensource.org/licenses/MIT).

---

## Author

**Vishal Kumar**
- GitHub: [github.com/vishalkumar321](https://github.com/vishalkumar321)
- LinkedIn: [linkedin.com/in/vishal4518](https://linkedin.com/in/vishal4518)
- LeetCode: [leetcode.com/u/vishal4518](https://leetcode.com/u/vishal4518)
- Email: [vishalkumargupta4546@gmail.com](mailto:vishalkumargupta4546@gmail.com)
