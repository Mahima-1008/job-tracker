# JobTrack Security Architecture & Practices

This document summarizes the security controls implemented across the JobTrack backend and frontend.

## 1. Authentication & Session Management
- **Password Hashing**: Passwords are hashed using `bcrypt` with 12 salt rounds in `User.js` pre-save hooks. Password hashes are excluded by default (`select: false`) and stripped in `toJSON`.
- **HTTP-Only Cookies**: JWTs are stored exclusively in `httpOnly` cookies (`jobtrack_token`), never in `localStorage` or `sessionStorage`.
- **Cookie Flags**:
  - `httpOnly: true` (prevents client-side JavaScript access)
  - `secure: true` in production (`NODE_ENV=production`)
  - `sameSite: 'none'` in production for cross-site HTTPS, `'lax'` in local development
- **Production Secret Enforcement**: Startup fails fast if `NODE_ENV=production` and `JWT_SECRET` is missing, default, or shorter than 32 characters.

## 2. Authorization & Data Isolation
- All private routes (`/api/applications`, `/api/interviews`, `/api/reminders`, `/api/notes`, `/api/resumes`, `/api/ai`, `/api/analytics`) require `requireAuth`.
- Every query, update, download, and delete filters strictly by `userId: req.user._id`.
- Cross-resource links (`applicationId` on interviews/reminders/notes, `resumeId` on applications) verify ownership before saving.

## 3. Input Validation & Injection Prevention
- **Schema Validation**: All incoming request bodies are validated and stripped of unknown fields using `zod` (`validateBody` middleware).
- **NoSQL Injection Prevention**: `sanitizeNoSqlInput` middleware strips keys beginning with `$` or containing `.` from `req.body`, `req.query`, and `req.params`.
- **Regex Escaping**: Search inputs escape regex metacharacters before constructing MongoDB queries.
- **Email HTML Escaping**: Dynamic fields rendered into Nodemailer HTML templates are HTML-escaped (`escapeHtml`).

## 4. Rate Limiting, HTTP Headers & CORS
- **Helmet**: `helmet()` sets secure HTTP headers (`X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security`, `Referrer-Policy`, etc.).
- **Rate Limiting**: `express-rate-limit` limits `/api/auth/login` and `/api/auth/register` (20 requests / 15 min) and `/api/ai/*` (30 requests / 15 min).
- **CORS**: Restricted to `env.CLIENT_URL` with `credentials: true` and explicit HTTP methods/headers.
- **Request Size Limits**: JSON and URL-encoded bodies are capped at `1mb`.

## 5. File Upload Security
- Multer enforces a `MAX_FILE_SIZE_MB` (default 5 MB) limit, validates `.pdf` extension and `application/pdf` MIME type, and verifies `%PDF-` magic bytes.
- Uploaded files are stored in Cloudinary (when configured) or private `backend/uploads/` — never inside the public frontend folder — and served only through authenticated ownership-checked endpoints.

## 6. Secrets & Error Handling
- All secrets (`MONGO_URI`, `JWT_SECRET`, `SMTP_*`, `CLOUDINARY_*`, `AI_API_KEY`) live exclusively in backend environment variables (`.env`, gitignored) and are never sent to the frontend.
- Centralized `errorHandler` formats all errors consistently and suppresses stack traces outside `development` mode.
