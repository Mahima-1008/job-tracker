# JobTrack

A production-ready **Job & Internship Tracking** web application built with the MERN stack, helping students and job seekers manage applications, Kanban pipelines, interview schedules, timezone-aware follow-up reminders, PDF resume versions, AI skill analysis, and real-time notifications.

---

## Features

- **Authentication & Security**: `bcrypt` password hashing, JWT in `httpOnly` cookies, Helmet headers, rate limiting, NoSQL injection sanitization, and strict per-user data isolation.
- **Job Application Pipeline**: Full CRUD with search, status filtering, date sorting, pagination, and application detail view.
- **Kanban Board**: Drag-and-drop (`@dnd-kit/core`) across `Applied`, `Interview`, `Assessment`, `Offer`, and `Rejected` columns, plus dropdown status updates.
- **Interview Calendar**: Month, Week, and Day views (`react-big-calendar`) with type filtering and linked job applications.
- **Follow-Up Reminders & Email Alerts**: Timezone-aware scheduling, overdue indicators, `node-cron` background checks, and Nodemailer SMTP delivery.
- **Notes & Interview Preparation**: Categorized notes with **Technical Prep** and **Company Research** templates, plus notes embedded inside application details.
- **Resume Version Manager**: PDF upload validation, Cloudinary or private local storage, upload progress, rename/description, download, and application linking.
- **AI Job Analysis & Resume Matching**: Extract structured skills from job descriptions and compare saved PDF resumes against job postings with Recharts visualizations.
- **Analytics Dashboard**: MongoDB aggregation pipelines powering summary metrics, status pie chart, monthly bar chart, and conversion funnel.
- **Real-Time Notifications**: Authenticated Socket.IO rooms with a live Notification Bell, unread badge, and toast alerts.

---

## Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, React Router v7, Axios, Zustand, Recharts v3, `@dnd-kit/core`, `react-big-calendar`, `socket.io-client`, `lucide-react`
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT, `bcrypt`, `zod`, `helmet`, `express-rate-limit`, `multer`, `cloudinary`, `pdf-parse`, `nodemailer`, `node-cron`, `socket.io`
- **Testing**: Vitest, Supertest, React Testing Library, `jsdom`

---

## Screenshots

| View | Preview |
|---|---|
| Dashboard & Notifications | *Add screenshot after deployment* |
| Kanban Board | *Add screenshot after deployment* |
| Interview Calendar | *Add screenshot after deployment* |
| Resume Match & Analytics | *Add screenshot after deployment* |

---

## Project Structure

```text
JobTrack/
├── API.md
├── SECURITY.md
├── render.yaml
├── backend/
│   ├── .env.example
│   ├── vitest.config.js
│   ├── tests/
│   └── src/
│       ├── config/       # db, env, mailer, socket
│       ├── controllers/  # auth, applications, interviews, reminders, notes, resumes, ai, analytics, notifications
│       ├── middleware/   # auth, error, rateLimit, sanitize, upload, validate
│       ├── models/       # Mongoose schemas
│       ├── routes/       # Express routers
│       ├── services/     # aiAnalysis, email, notification, pdf, reminderScheduler, storage
│       └── utils/        # ApiError, asyncHandler, jwt, timezone
└── frontend/
    ├── .env.example
    ├── vercel.json
    ├── vite.config.js
    └── src/
        ├── assets/
        ├── components/   # ai, applications, auth, common, interviews, kanban, notes, notifications, reminders
        ├── hooks/        # useDebounce, useSocket
        ├── layouts/      # AuthLayout, DashboardLayout, Sidebar, TopNav
        ├── pages/        # Dashboard, Applications, Kanban, Calendar, Reminders, Notes, Resume, ResumeMatch, Analytics, Settings, Login, Register, 404
        ├── services/     # Axios API modules
        ├── store/        # Zustand stores
        ├── tests/        # Vitest + RTL tests
        └── utils/        # cn, constants, formatters
```

---

## Local Setup

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or MongoDB Atlas)

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### 3. Run Automated Tests
```bash
# Backend (uses separate mongodb://localhost:27017/jobtrack_test)
cd backend && npm test

# Frontend
cd frontend && npm test
```

---

## Environment Variables

See [`backend/.env.example`](backend/.env.example) and [`frontend/.env.example`](frontend/.env.example).

- **Backend**: `PORT`, `NODE_ENV`, `CLIENT_URL`, `MONGO_URI`, `JWT_SECRET` (≥ 32 chars in production), `JWT_EXPIRES_IN`, `CLOUDINARY_*`, `SMTP_*`, `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`
- **Frontend**: `VITE_API_URL`, `VITE_SOCKET_URL`

---

## API Overview

See [`API.md`](API.md) for full endpoint documentation and [`SECURITY.md`](SECURITY.md) for security controls.

---

## Production Deployment

### 1. Database (MongoDB Atlas)
1. Create a cluster in MongoDB Atlas and a database user.
2. Copy the SRV connection string (`mongodb+srv://...`) for `MONGO_URI`.

### 2. Backend (Render)
1. Connect the repository to Render (using `render.yaml` or manual Web Service with root directory `backend`, build `npm install`, start `npm start`, health check `/api/health`).
2. Set `NODE_ENV=production`, `MONGO_URI`, a strong `JWT_SECRET` (32+ chars), `CLIENT_URL` (your Vercel URL), `CLOUDINARY_*`, `SMTP_*`, and `AI_API_KEY`.

### 3. Frontend (Vercel)
1. Import the repository in Vercel with Root Directory set to `frontend` (`frontend/vercel.json` handles SPA routing).
2. Set `VITE_API_URL=https://<your-render-service>.onrender.com/api` and `VITE_SOCKET_URL=https://<your-render-service>.onrender.com`.
3. Deploy and verify `GET /api/health` and login cookies over HTTPS.

---

## Installing JobTrack as a Progressive Web App (PWA)

JobTrack is installable as a standalone app with a web app manifest, app icons, an offline fallback page (`/offline.html`), and a service worker that caches only safe static assets (never private API responses or authentication cookies/tokens).

### Desktop (Chrome, Edge, Brave)
1. Open JobTrack in Chrome, Edge, or Brave (served over `https://` in production or `http://localhost` locally).
2. Click the **Install App** button in the JobTrack header/navbar (when supported), or click the **Install** icon in the browser's address bar.
3. Confirm **Install** to add JobTrack to your desktop applications/dock and launch it in standalone mode.

### Mobile (Android — Chrome)
1. Open JobTrack in Chrome on Android.
2. Tap **Install App** in the top navigation bar, or open the browser menu (**⋮**) and tap **Add to Home screen** / **Install app**.
3. Confirm to add the JobTrack icon to your home screen.

### Mobile (iOS / iPadOS — Safari)
1. Open JobTrack in Safari on iPhone or iPad.
2. Tap the **Share** button (square with upward arrow) in the Safari toolbar.
3. Scroll down and tap **Add to Home Screen**, then tap **Add**.
