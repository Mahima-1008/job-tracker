# JobTrack API Documentation

Base URL (Local): `http://localhost:5001/api`  
Authentication: HTTP-only cookie (`jobtrack_token`) issued on `/api/auth/register` and `/api/auth/login`.

All endpoints return JSON in the shape:
```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

---

## 1. Health Check
- `GET /api/health` — Public. Returns `{ success: true, message: "JobTrack API is running", database: "connected" | "disconnected" }`.

---

## 2. Authentication (`/api/auth`)
- `POST /api/auth/register` *(Rate limited)* — `{ name, email, password }` → `201` + sets `jobtrack_token` cookie.
- `POST /api/auth/login` *(Rate limited)* — `{ email, password }` → `200` + sets `jobtrack_token` cookie.
- `POST /api/auth/logout` — Clears `jobtrack_token` cookie → `200`.
- `GET /api/auth/me` *(Auth required)* — Returns authenticated user profile.
- `PATCH /api/auth/preferences` *(Auth required)* — `{ emailRemindersEnabled?, timezone? }` → updates user notification preferences.

---

## 3. Job Applications (`/api/applications`) *(Auth required)*
- `POST /api/applications` — Create application (`companyName`, `jobTitle`, `status`, `employmentType`, `applicationDate`, `location`, `salary`, `jobUrl`, `resumeId`, `jobDescription`, `notes`).
- `GET /api/applications` — Query: `page`, `limit`, `search`, `status`, `sort` (`newest` | `oldest`). Returns `{ applications, pagination, stats }`.
- `GET /api/applications/:id` — Get single application with populated `resumeId`.
- `PUT /api/applications/:id` — Update application (including `status` or `skillAnalysis`). Emits `status_changed` notification when status changes.
- `DELETE /api/applications/:id` — Delete application.

---

## 4. Interviews (`/api/interviews`) *(Auth required)*
- `POST /api/interviews` — Schedule interview (`applicationId`, `interviewTitle`, `interviewType`, `interviewDate`, `startTime`, `endTime`, `meetingLink`, `location`, `notes`). Emits `interview_created`.
- `GET /api/interviews` — Query: `interviewType`, `applicationId`, `from`, `to`. Populates `companyName` and `jobTitle`.
- `GET /api/interviews/:id` — Get interview details.
- `PUT /api/interviews/:id` — Update interview. Emits `interview_updated`.
- `DELETE /api/interviews/:id` — Delete interview.

---

## 5. Follow-Up Reminders (`/api/reminders`) *(Auth required)*
- `POST /api/reminders` — Create reminder (`title`, `description`, `reminderDate`, `reminderTime`, `timezone`, `applicationId`).
- `GET /api/reminders` — Query: `filter` (`all` | `upcoming` | `overdue` | `completed`), `applicationId`. Returns `{ reminders, counts }`.
- `PUT /api/reminders/:id` — Update reminder.
- `PATCH /api/reminders/:id/complete` — `{ completed: true | false }`.
- `DELETE /api/reminders/:id` — Delete reminder.

---

## 6. Prep Notes (`/api/notes`) *(Auth required)*
- `POST /api/notes` — Create note (`title`, `content`, `category`, `applicationId`).
- `GET /api/notes` — Query: `search`, `category`, `applicationId`.
- `GET /api/notes/:id` — Get single note.
- `PUT /api/notes/:id` — Update note.
- `DELETE /api/notes/:id` — Delete note.

---

## 7. Resumes (`/api/resumes`) *(Auth required)*
- `POST /api/resumes` — `multipart/form-data` (`file` PDF ≤ 5 MB, `resumeName`, `description`).
- `GET /api/resumes` — List user's resumes.
- `GET /api/resumes/:id` — Get resume metadata.
- `GET /api/resumes/:id/download` — Authenticated PDF download stream / Cloudinary redirect.
- `PATCH /api/resumes/:id` — Rename or update description (`{ resumeName, description }`).
- `DELETE /api/resumes/:id` — Delete resume file and clear linked `resumeId` references.

---

## 8. AI Analysis (`/api/ai`) *(Auth required, Rate limited)*
- `POST /api/ai/extract-skills` — `{ jobDescription }` → `{ technicalSkills, softSkills, requiredExperience, educationRequirements, responsibilities, keywords }`.
- `POST /api/ai/resume-match` — `{ resumeId, jobDescription }` → `{ match: { matchScore, matchedSkills, missingSkills, relevantExperience, improvementSuggestions, keywordSuggestions, disclaimer }, resume }`.

---

## 9. Analytics (`/api/analytics`) *(Auth required)*
- `GET /api/analytics/overview` — Query: `from`, `to`. Returns `{ summary, statusDistribution, applicationsByMonth, applicationsByEmploymentType, conversionFunnel }`.

---

## 10. Notifications (`/api/notifications`) *(Auth required)*
- `GET /api/notifications` — List notifications + `unreadCount`.
- `PATCH /api/notifications/:id/read` — Mark single notification read.
- `PATCH /api/notifications/read-all` — Mark all notifications read.
- `DELETE /api/notifications/:id` — Delete notification.

### Socket.IO Events
- Handshake authenticates via HTTP-only cookie `jobtrack_token` and joins `user:<userId>`.
- Server emits `notification:new` with `{ notification }`.
