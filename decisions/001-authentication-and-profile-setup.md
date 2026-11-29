# 001 — Authentication, Unique Usernames & Profile Setup

## Context
Previously, EliXR's onboarding buttons routed directly to local-only views without real account creation, sign-in, password verification, unique usernames, or profile customization.

## What Was Implemented
1. **Backend Account & Session Store (`server/store.ts`, `server.ts`)**:
   - Added JSON-backed persistence in `data/elixr-db.json` (excluded from Git via `.gitignore`).
   - Passwords are salted with 16 random bytes and hashed using Node's `crypto.scryptSync`, verified with `crypto.timingSafeEqual`.
   - Enforced normalized, case-insensitive uniqueness on both `email` and `username` (`^[a-z0-9_]{3,24}$`).
   - Added `/api/auth/check-username` for live availability feedback while typing during sign-up, plus `/api/auth/signup`, `/api/auth/login`, `/api/auth/me`, `/api/auth/logout`, and `/api/profile`.
   - Seeded a starter member (`elena@elixr.press` / `@elena_rostova`) alongside starter posts so the sanctuary feels populated immediately.

2. **Sign Up & Sign In UI (`src/components/AuthScreen.tsx`)**:
   - Unified Sign Up and Sign In page with email, password (with show/hide toggle), unique `@username` availability indicator, optional display name, and optional profile picture upload.
   - Client-side image resizing (`src/utils/imageUpload.ts`) converts uploaded profile pictures via HTML5 `<canvas>` to compact 320px JPEG data URLs so uploads work reliably without external object storage.

3. **Dedicated Profile Setup & Author Folio (`src/components/ProfileSetupScreen.tsx`, `src/components/AuthorFolio.tsx`)**:
   - Newly registered accounts (`profileCompleted === false`) are routed to a dedicated Profile Setup step to fill out **Display Name**, **Role**, **Location**, **Bio**, **About Me**, **Literary Preferences** (selectable chips + custom entries), and **Hobbies** (selectable chips + custom entries).
   - All fields—including profile picture upload, About Me, Bio, Preferences, Hobbies, and Reading Shelf—are displayed and editable in `AuthorFolio`.

## Tradeoffs
- Used a zero-dependency JSON store (`data/elixr-db.json`) instead of introducing an external database service so the app runs out-of-the-box with `npm run dev`. This can be swapped cleanly for SQLite or PostgreSQL behind `server/store.ts`.
