# JobTrack 🚀

A production-quality **Job & Internship Tracking** web application for students and job seekers.

## Features (Roadmap)

| Phase | Feature | Status |
|-------|---------|--------|
| 1 | Project scaffolding, folder structure, health API | ✅ Done |
| 2 | Authentication (JWT, bcrypt, HTTP-only cookies) | 🔜 |
| 3 | Application pipeline (CRUD, Kanban, filters) | 🔜 |
| 4 | Interviews & email reminders (Nodemailer) | 🔜 |
| 5 | Resume manager (Multer uploads) | 🔜 |
| 6 | Job prep workspace (notes, checklists) | 🔜 |
| 7 | Real-time updates (Socket.IO) & analytics (Recharts) | 🔜 |

## Tech Stack

**Frontend** — React 19 · Vite 6 · Tailwind CSS v4 · React Router v7 · Axios · Zustand · Recharts v3

**Backend** — Node.js · Express · MongoDB · Mongoose · JWT · bcrypt · Socket.IO · Nodemailer · Multer · Zod

## Project Structure

```
JobTrack/
├── backend/      # Express REST API
│   └── src/
│       ├── config/       # DB, env, mailer, socket config
│       ├── controllers/  # Route handlers
│       ├── middleware/   # Auth, error, upload, validation
│       ├── models/       # Mongoose schemas
│       ├── routes/       # Express routers
│       ├── services/     # Email, socket, scheduler
│       └── utils/        # ApiError, asyncHandler, jwt helpers
└── frontend/     # React + Vite SPA
    └── src/
        ├── assets/       # Global CSS (Tailwind)
        ├── components/   # Reusable UI components
        ├── hooks/        # Custom React hooks
        ├── layouts/      # Page shell layouts
        ├── pages/        # Route-level page components
        ├── services/     # Axios API service layer
        ├── store/        # Zustand global state
        └── utils/        # Constants & formatters
```

## Getting Started

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas)

### Backend

```bash
cd backend
cp .env.example .env     # fill in MONGO_URI, JWT_SECRET, etc.
npm install
npm run dev              # http://localhost:5001
```

### Frontend

```bash
cd frontend
cp .env.example .env     # VITE_API_URL=http://localhost:5001/api
npm install
npm run dev              # http://localhost:5173
```

### Verify API

```bash
curl http://localhost:5001/api/health
# {"success":true,"message":"JobTrack API is running"}
```

## Environment Variables

### Backend (`backend/.env`)
| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5001) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing JWTs |
| `JWT_EXPIRES_IN` | Token expiry (e.g. `7d`) |
| `CLIENT_URL` | Frontend URL for CORS |
| `SMTP_*` | Nodemailer SMTP config (Phase 4) |

### Frontend (`frontend/.env`)
| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base URL |
| `VITE_SOCKET_URL` | Backend Socket.IO URL |

## License
MIT
