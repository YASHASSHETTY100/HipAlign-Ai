# HipAlign AI - AI Assisted Hip X-Ray Position Validation

Production-structured full-stack medical imaging validation platform using React, Express, Prisma/PostgreSQL, and FastAPI(OpenCV).

## 1) Full project folder structure

```text
HipAlign AI/
  ai-service/
    app/main.py
    requirements.txt
    Dockerfile
  backend/
    prisma/schema.prisma
    src/
      app.ts
      server.ts
      config/
      middleware/
      routes/
      services/
      utils/
      types/
    package.json
    tsconfig.json
    Dockerfile
    .env.example
  frontend/
    src/
      App.tsx
      main.tsx
      components/
      context/
      hooks/
      lib/
      pages/
      styles/index.css
      types.ts
    package.json
    tailwind.config.ts
    postcss.config.js
    vite.config.ts
    Dockerfile
    nginx.conf
    .env.example
  docker-compose.yml
  README.md
```

## 2) Backend implementation (Node.js + Express + TypeScript)

Main capabilities:
- JWT auth (`/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`) with httpOnly cookie.
- Role model (`TECHNICIAN`, `RADIOLOGIST`, `ADMIN`) and `requireRole` middleware.
- Upload + AI analyze endpoint: `POST /api/upload-and-analyze`.
- History endpoint: `GET /api/history`.
- Multer memory upload, MIME validation, file size limits.
- Helmet + CORS + auth rate limiter.
- Structured logging with `pino-http` and request ID.
- Central error handling, no sensitive token/cookie log output.

## 3) Prisma schema (PostgreSQL)

Implemented in `backend/prisma/schema.prisma` with:
- `users`
- `patients`
- `xray_images`
- `ai_results`
- `audit_logs`

Includes:
- Foreign keys
- Indexes
- soft delete (`deletedAt`)
- timestamps (`createdAt`, `updatedAt`)
- numeric AI result fields
- annotation JSON storage

## 4) AI FastAPI service

`POST /analyze` in `ai-service/app/main.py`:
- Validates file type and size
- Decodes image with OpenCV
- Computes mock/derived measurements for:
  - obturator symmetry
  - coccyx-pubic distance
  - lesser trochanter size
- Enforces `overall_pass = all three pass`
- Returns required structured JSON plus processing time metric

## 5) Frontend implementation (React + TS + Vite)

Implemented features:
- Auth flows (login/register), protected routes.
- Dashboard actions:
  - Drag/drop image upload
  - Camera capture via MediaDevices API
- Image preview and AI processing state.
- React Query for auth/session/history/server state.
- History table for previous analyses.
- Responsive medical-style UI.

## 6) Tailwind config

`frontend/tailwind.config.ts` contains:
- medical palette (blue/teal/pass/fail)
- glass card shadow
- custom font stacks
- fail pulse animation keyframes

## 7) Animation components

Implemented with Framer Motion and canvas animation:
- page load fade/slide wrappers (`MotionPrimitives.tsx`)
- hover scale limit near 1.03 on buttons
- scan overlay animation during AI run
- metric count-up animation (`MetricCounter.tsx`)
- pass glow / fail pulse borders in annotation card
- landmarks + progressive measurement line draw on canvas
- annotation toggle and annotated image download

## 8) Dockerfiles

- `backend/Dockerfile`
- `ai-service/Dockerfile`
- `frontend/Dockerfile` (nginx static serving)

## 9) docker-compose.yml

Includes `postgres`, `ai-service`, `backend`, `frontend` services with health checks and ports.

## 10) Instructions to run locally

### Option A: Docker compose (recommended)

```bash
docker compose up --build
```

Access:
- Frontend: `http://localhost:5173`
- Backend health: `http://localhost:4000/health`
- AI health: `http://localhost:8000/health`

### Option B: Run services individually

1. Start PostgreSQL (local or docker).
2. Backend:
```bash
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:push
npm run dev
```
3. AI service:
```bash
cd ai-service
python -m venv .venv
. .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
4. Frontend:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## 11) Deployment instructions

- Build immutable images per service and push to container registry.
- Use managed PostgreSQL with TLS and private networking.
- Set production env vars:
  - Strong `JWT_SECRET`
  - `COOKIE_SECURE=true`
  - restricted `CORS_ORIGIN`
  - database credentials from secret manager
- Enable HTTPS at reverse proxy/load balancer.
- Run Prisma schema sync/migrations during deployment (`prisma db push` or migration pipeline).
- Add centralized logs/metrics and audit-log retention policy for medical compliance workflows.

## Security checklist

- Input validation on auth + patient payload + files.
- MIME + size restrictions on uploads.
- Password hashing with bcrypt.
- HttpOnly auth cookie.
- Rate limiting on auth.
- Redacted sensitive fields in logs.
- Env-driven secrets/config.

## Important note

Current AI logic is a validated mock pipeline for workflow integration. Replace with calibrated radiology-grade models and formal clinical validation before diagnostic use.
