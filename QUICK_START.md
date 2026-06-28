# QUICK_START.md

One page. Install, run, develop, build, deploy — minimum steps.

## Install

```bash
cd backend
npm install
cp .env.example .env
# edit .env: at minimum set MONGO_URI and four random secrets
# (JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, COOKIE_SECRET, CSRF_SECRET)
# generate each with: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Run (development)

```bash
# Terminal 1 — make sure MongoDB is running, then:
npm run seed          # creates demo admin + services + doctors + testimonials + 1 blog post
npm run dev           # API at http://localhost:5000

# Terminal 2:
cd ../frontend/public
npx serve . -l 3000   # site at http://localhost:3000
```

Admin login: `/admin/login.html`, credentials from `ADMIN_SEED_EMAIL`/`ADMIN_SEED_PASSWORD` in `.env`.

## Develop

- Backend code: `backend/src/{models,controllers,routes,middleware,validators,utils}` — see `ai-handoff/DEPENDENCY_MAP.md` for how they connect, `ai-handoff/API_REFERENCE.md` for every endpoint's exact contract.
- Frontend code: `frontend/public/{*.html, css/, js/}` — no build step, edit and refresh. See `ai-handoff/COMPONENT_MAP.md` for reusable patterns and `ai-handoff/DESIGN_REFERENCE.md` for the token system (never hardcode a color/font outside `tokens.css`).
- After changing backend code, `npm run dev` (nodemon) auto-restarts.
- After adding/removing services or blog posts in bulk, run `npm run sitemap` (from project root) to regenerate `sitemap.xml`.

## Build

No build step exists for either side — backend is plain CommonJS, frontend is plain static files. "Building" means nothing more than `npm install`.

## Deploy

Fastest path — Docker Compose, from the project root:
```bash
cp backend/.env.example backend/.env   # fill with PRODUCTION secrets, set NODE_ENV=production
docker compose up -d --build
docker compose exec backend npm run seed
```
Frontend on port 3000, API on port 5000. Then put a real reverse proxy + HTTPS in front (see `ai-handoff/DEPLOYMENT_CHECKLIST.md` for the full sequence, or `docs/DEPLOYMENT.md` for the narrative version with two alternative deployment paths).

## Before treating any of this as production-ready

Read `ai-handoff/KNOWN_LIMITATIONS.md` — most importantly: this has never been tested against a live database, and every piece of clinic content is fictional placeholder data that must be replaced (`docs/MAINTENANCE.md` has the exact checklist).

## Where to go next

- Picking up development with no prior context? Read `ai-handoff/TOKEN_SAVER.md` (condensed) or `ai-handoff/CONTINUE_HERE.md` (full).
- Want to know why something was built a certain way before changing it? `ai-handoff/PROJECT_MEMORY.md` and `ai-handoff/DECISIONS.md`.
- Need the exact next task? `ai-handoff/TODO.md` "High Priority."
