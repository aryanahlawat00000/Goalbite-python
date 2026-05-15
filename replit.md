# Smart Diet Planner (Goalbite)

A full-stack diet planning app. The React/Vite frontend uses Firebase Auth + Firestore for auth and all user data. The API backend (FastAPI/Python) handles only OTP-based email verification before account creation.

## Run & Operate

- Frontend: `pnpm --filter @workspace/smart-diet-planner run dev` (port 21922, served at `/`)
- Backend: `cd artifacts/api-server && python -m uvicorn backend.main:app --host 0.0.0.0 --port 8080 --reload` (port 8080, served at `/api`)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite, Tailwind CSS, Wouter (routing), Firebase v11, Recharts
- Backend: Python 3.11, FastAPI, Uvicorn (replaces Express)
- No database — all data stored in Firebase/Firestore

## Where things live

- `artifacts/smart-diet-planner/src/` — React frontend (pages, components, contexts, lib)
- `artifacts/smart-diet-planner/src/lib/firebase.ts` — Firebase config (reads `VITE_FIREBASE_*` secrets)
- `artifacts/smart-diet-planner/src/lib/firestoreService.ts` — all Firestore reads/writes
- `artifacts/api-server/backend/main.py` — FastAPI app entry point
- `artifacts/api-server/backend/otp_store.py` — in-memory OTP store (TTL 5 min, max 5 attempts)
- `artifacts/api-server/backend/email_service.py` — SMTP email via smtplib
- `artifacts/api-server/requirements.txt` — Python dependencies

## Architecture decisions

- Backend migrated from Express (Node.js) to FastAPI (Python) — identical API surface
- OTP store is in-memory (no DB needed); OTPs hash with SHA-256
- When SMTP env vars are absent the server runs in demo mode and logs the OTP (safe for dev)
- All user data (profiles, diet plans, progress) lives in Firestore — backend is stateless
- Firebase setup banner shown in-app when `VITE_FIREBASE_*` secrets are missing

## Product

- Landing page, Sign Up (with OTP email verification), Sign In, Forgot Password
- Dashboard with macro/calorie overview
- Diet Planner with dietary filters (All / Vegetarian / Vegan / Jain) and ingredient preferences
- Progress tracking charts
- User profile management

## User preferences

- Backend language: Python (FastAPI) — do not revert to Node.js/Express

## Gotchas

- Firebase secrets (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`) must be added as Replit Secrets for auth + data to work
- SMTP secrets (`SMTP_EMAIL`, `SMTP_PASS`) must be added for real OTP emails; without them the app logs OTP to the console (demo mode)
- `SMTP_PASS` for Gmail must be a 16-character App Password (not your regular password); 2-Step Verification must be enabled

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
