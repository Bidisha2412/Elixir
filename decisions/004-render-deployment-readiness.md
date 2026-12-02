# 004 — Render Deployment Readiness

## Root Cause of the Build Failure on Render
1. `.gitignore` previously contained `data/`, which is an unanchored pattern in Git. That caused `src/data/initialData.ts` to be ignored and excluded from commits pushed to GitHub.
2. When Render ran `vite build`, `src/data/initialData.ts` did not exist in the cloned repository, causing Rollup to fail with `Could not resolve "../data/initialData" from "src/App.tsx"`.

## Fixes & Production Hardening
1. **Anchored `.gitignore` (`data/` -> `/data/`)**: Ensures `src/data/initialData.ts` is tracked by Git while runtime persistence files in root `/data/` remain ignored.
2. **Restored Import Path (`src/App.tsx`)**: Fixed `from './data/initialData'` relative to `src/`.
3. **Production Runtime Dependencies (`package.json`)**: Moved `tsx` into `dependencies` and declared `"node": ">=20.0.0"` so `npm start` (`NODE_ENV=production tsx server.ts`) works on Render even when `devDependencies` are skipped or pruned.
4. **Production Express Server Hardening (`server.ts`, `server/store.ts`)**:
   - Enabled `app.set('trust proxy', 1)` for Render's reverse proxy.
   - Dynamically imported `vite` only when `NODE_ENV !== 'production'`.
   - Added a JSON `404` handler for unmatched `/api/*` paths before the SPA `index.html` fallback.
   - Added optional `DATA_DIR` environment variable support in `server/store.ts` for Render Persistent Disks.
5. **Blueprint & Environment Template (`render.yaml`, `.env.example`)**: Added `render.yaml` with `buildCommand`, `startCommand`, and `/api/health` health check path.
