# Notes (Turbo AI Challenge)

A notes-taking app built with **Django REST Framework** (API) and **Next.js** (App Router).

## Features

- Email/password signup and login
- Default categories on signup: Random Thoughts, School, Personal
- Instant note creation, autosave edits, category-colored notes
- Category sidebar with counts and filtering
- Relative dates: Today / Yesterday / `Mon D`

## Architecture

```
safeAwait(promise) → [data, error]
        ↑
api.get|post|patch|delete(url, options)
        ↑
domain helpers (login, createNote, listNotes, …)
        ↑
Server Actions (mutations) + Server Components (reads)
```

- Django issues JWT access/refresh tokens (SimpleJWT)
- Next.js server actions store tokens in **httpOnly** cookies
- The centralized API client attaches `Authorization` from those cookies
- `"use client"` is limited to interactive islands (auth form, editor, new-note button)

Local development uses Docker Compose. Production is intended as **two separate apps** (API + frontend) with their own env vars.

## Quick start (Docker Compose / Apple Containers)

```bash
docker compose up --build
```

### Apple Containers

Apple’s `container` CLI can fail building under `/Users` when a large `node_modules` tree is present (even with `.dockerignore`). This repo builds the web image from a slim `frontend/docker-context/` folder to avoid that.

```bash
container system start
brew install container-compose   # once

./scripts/sync-web-docker-context.sh   # after package.json / lock changes
container-compose up --build
```

If builds still fail with `unable to write data to the archive`, free disk space first (builds need more than a few hundred MB free), then retry.

- Frontend: http://localhost:3000
- API: http://localhost:8000/api/health/

## Local without Docker

### API

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver 8000
```

### Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Set `API_URL=http://127.0.0.1:8000` in `frontend/.env.local`.

## Database switching

Default is a SQLite file:

```env
DATABASE_URL=sqlite:///db.sqlite3
```

For a remote Postgres database:

```env
DATABASE_URL=postgres://user@host:5432/dbname
DATABASE_TOKEN=your-password-or-provider-token
```

If the URL already embeds credentials (`postgres://user:pass@host/db`), `DATABASE_TOKEN` is optional.

## Separate deploy

| App | What to set |
|---|---|
| API | `SECRET_KEY`, `DEBUG=False`, `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `DATABASE_URL`, optional `DATABASE_TOKEN` |
| Frontend | `API_URL` (server-side base URL to the API), cookie names if customized |

Build/run each Dockerfile independently (`backend/Dockerfile`, `frontend/Dockerfile`).

## Tests

```bash
cd backend
source .venv/bin/activate
pytest
```

## Key design decisions

1. **JWT + httpOnly cookies** — keeps tokens off `localStorage` and fits RSC/server actions.
2. **safeAwait → api → domain helpers** — one error-handling path; pages/actions stay tidy.
3. **Server-first UI** — list/filter as RSC via `?category=`; client only where interaction requires it.
4. **Ownership always scoped in querysets** — notes/categories never leak across users.
5. **SQLite locally, URL/token remotely** — zero-ops for the challenge, production-ready switch.

## AI usage

Cursor (Composer) was used to:

- Turn the challenge brief + demo transcript into an implementation plan
- Scaffold Django/DRF and Next.js structure
- Implement auth, notes APIs, the `safeAwait`/API client pattern, and UI
- Split work into Conventional Commits for a reviewable history

Human guidance set stack constraints (Django + Next.js), auth/db choices, Docker vs separate deploy, and commit style.

## Demo checklist

1. Sign up → land on empty state with three categories
2. Create a note → editor opens immediately
3. Edit title/content → last edited updates; leave and confirm card preview
4. Change category → background color changes
5. Filter from sidebar → only matching notes
6. Log out / log in
