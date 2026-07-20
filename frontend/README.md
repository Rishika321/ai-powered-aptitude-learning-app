# Vertex — Aptitude Learning App (Frontend)

A React (Vite) frontend built to match the existing Express/MongoDB backend in
`backend.zip`. Covers every route the backend exposes: auth, onboarding,
topic-wise practice, AI-adaptive recommendations, analytics, and the full
admin console (topics/subtopics CRUD, AI question generation + draft review,
user role management, AI audit log).

## Design

Visual identity is built around the idea of a geometry/aptitude instrument —
a protractor-style arc gauge (`MasteryDial`) is the signature element, used
wherever mastery is shown. Palette: cool paper background, deep navy ink,
with emerald/amber/coral reserved strictly for mastery states (strong /
medium / weak) so color always carries meaning.

## Setup

```bash
cd frontend
npm install
cp .env.example .env   # set VITE_API_BASE_URL if your backend isn't on localhost:5000
npm run dev            # runs on http://localhost:3000
```

The backend's `CLIENT_URLS` env var must include `http://localhost:3000` (its
`.env.example` already defaults to that) so CORS allows the dev server.

## Structure

```
src/
  api/client.js          One function per backend endpoint (axios + JWT interceptor)
  context/AuthContext.jsx Token/profile state, login/signup/logout
  components/             Layout (sidebar), route guards, QuestionCard, MasteryDial, Spinner
  pages/                  Login, Signup, Forgot/Reset password, Onboarding
  pages/student/          Dashboard, Practice, Recommendations, Analytics, Leaderboard
  pages/admin/            Dashboard, Topics, Questions, Analytics, Users, AiLogs
  styles/index.css        Design tokens + component styles (no CSS framework)
```

## Routing & roles

- `/login`, `/signup`, `/forgot-password`, `/reset-password` — public
- `/onboarding` — any authenticated student, first login
- `/app/*` — student area (role `student`)
- `/admin/*` — admin area (roles `admin` / `superadmin`); user promote/demote
  actions only render for `superadmin`, matching the backend's `isSuperAdmin`
  middleware

## Notes

- `submitAttempt` already returns AI-generated feedback for wrong answers, so
  `QuestionCard` shows that inline — no separate "evaluate" call needed for
  the MCQ/numeric practice flow.
- The AI study-plan and question-generation forms surface the exact error
  messages the backend returns (e.g. Gemini/validation failures) rather than
  a generic failure state.
- No component uses `localStorage`/`sessionStorage` except the JWT itself
  (required for auth persistence across reloads, same as any SPA).
