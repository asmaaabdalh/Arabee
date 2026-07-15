---
name: Arabee auth architecture
description: How authentication and per-user progress persistence is set up in the Arabee mobile app.
---

## Auth flow
- **Provider**: Replit Auth (OIDC with PKCE) via `expo-auth-session` on mobile
- **Token storage**: `expo-secure-store` key `auth_session_token` (bearer token = session `sid`)
- **Server**: Express API at `artifacts/api-server`, `openid-client` v6

## Database tables (PostgreSQL via Drizzle)
- `users` — Drizzle schema in `lib/db/src/schema/auth.ts` (id = Replit sub claim, uuid default)
- `sessions` — sid (varchar PK), sess (jsonb), expire (timestamp). **Must NOT be dropped** — required by Replit Auth.
- `user_progress` — userId FK → users, completedLessons (text[]), xp, streak, lastStudiedDate, dailyXp, dailyXpDate

## Drizzle schema barrel
`lib/db/src/schema/index.ts` exports from `./auth` and `./user_progress`.

## API routes
- `GET /api/auth/user` — returns session user
- `POST /api/mobile-auth/token-exchange` — exchanges OIDC code for session sid
- `POST /api/mobile-auth/logout` — deletes session
- `GET /api/progress` — returns user_progress row (requires auth)
- `PUT /api/progress` — upserts user_progress row (requires auth)

## Mobile LearningContext sync strategy
On init: tries `GET /api/progress` with bearer token first; falls back to AsyncStorage.
On save: writes to AsyncStorage immediately + fires `PUT /api/progress` in background (no await).

## Key gotcha
Metro crashes watching oauth4webapi temp dirs when openid-client is installed in the monorepo.
Fix: `metro.config.js` blocklist `[/\.cache\/openid-client\/.*/, /oauth4webapi_tmp_[^/]+\/.*/]`.

**Why:** openid-client (used by api-server) drops temp directories that Metro's FallbackWatcher tries to watch, causing ENOENT crash.
