# DEPLOYMENT_CHECKLIST.md

This is the step-by-step checklist version; narrative explanation lives in `docs/DEPLOYMENT.md`. Use this file to literally check boxes during a real deployment.

## Local

- [ ] `cd backend && npm install`
- [ ] `cp backend/.env.example backend/.env` and fill in every value (see INSTALLATION.md if unsure what a value should be)
- [ ] MongoDB running locally OR `MONGO_URI` pointed at Atlas
- [ ] `npm run seed --prefix backend`
- [ ] `npm run dev --prefix backend` — confirm `http://localhost:5000/api/v1/health` returns 200
- [ ] `npx serve frontend/public -l 3000` (or open `index.html` directly) — confirm homepage loads and services grid populates (not stuck on skeleton)
- [ ] Log into `/admin/login.html` with seeded credentials

## Staging (recommended before production)

- [ ] Deploy using the same path you intend for production (Docker Compose / VPS+PM2 / managed platform) but pointed at a separate staging MongoDB database
- [ ] Set `NODE_ENV=production` even on staging, to test the production error-handling/cookie-flag behavior before it matters
- [ ] Use real (but test-mode, if available) SMTP credentials and confirm a booking/contact submission actually sends an email
- [ ] Run through every public page manually on both desktop and a real mobile device
- [ ] Run through the full admin flow: log in, view an appointment, change its status, view a contact, mark it resolved
- [ ] Run `npx lighthouse <staging-url> --view` and record the actual scores somewhere (this has never been done in the build environment — see KNOWN_LIMITATIONS.md)
- [ ] Run an accessibility scan (axe DevTools browser extension, or `npx @axe-core/cli <staging-url>`) and fix any critical/serious findings

## Production — Docker Compose path

- [ ] `cp backend/.env.example backend/.env`, fill with **production** secrets (long random strings, generated fresh — never reuse staging/dev secrets)
- [ ] `NODE_ENV=production` in `backend/.env`
- [ ] `docker compose up -d --build`
- [ ] `docker compose exec backend npm run seed` (once)
- [ ] Immediately log into the admin dashboard and change the seeded admin password
- [ ] Set up a host-level reverse proxy (Nginx/Caddy/Traefik) + Certbot for HTTPS — Docker Compose here does not include TLS termination, see `docs/DEPLOYMENT.md`
- [ ] Point DNS at the server
- [ ] Update `CLIENT_URL` in `backend/.env` to the real HTTPS domain, restart the backend container

## Production — manual VPS path

- [ ] Node.js 18+, MongoDB (or Atlas connection string), installed on the VPS
- [ ] `npm install --omit=dev --prefix backend`
- [ ] `backend/.env` configured with production secrets, `NODE_ENV=production`
- [ ] `pm2 start backend/server.js --name dental-api && pm2 save && pm2 startup`
- [ ] Nginx serving `frontend/public` as static files (use `frontend/nginx.conf` as a starting point)
- [ ] `npm run seed --prefix backend` (once)

## Production — managed platform path

- [ ] Backend deployed via its Dockerfile to Render/Railway/Fly.io (or equivalent), env vars set in the platform dashboard (not committed)
- [ ] Database on MongoDB Atlas, connection string in `MONGO_URI`
- [ ] Frontend deployed as a static site (Netlify/Vercel-static/Cloudflare Pages) pointed at `frontend/public`
- [ ] **Critical, easy to forget**: `window.__API_BASE_URL__` is hardcoded inline in every HTML file's `<script>` tag — update it in all 11+ files to the real deployed backend URL before deploying the frontend. There is currently no single config file for this (see TODO.md "centralize-api-base-url-config").

## Universal pre-launch checklist (applies to any deployment path)

- [ ] All four secrets (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET`, `CSRF_SECRET`) are long, random, unique, and different from `.env.example`'s placeholder values
- [ ] `CLIENT_URL` exactly matches the real frontend origin (scheme + host + port) — CORS fails silently otherwise
- [ ] SMTP credentials are real and tested
- [ ] HTTPS enforced on both frontend and backend
- [ ] Seeded admin password has been changed
- [ ] All placeholder business content replaced — full checklist in `docs/MAINTENANCE.md`
- [ ] `sitemap.xml` regenerated against production data (`npm run sitemap`) after content is real
- [ ] `robots.txt`'s `Sitemap:` line and every page's canonical/OG URL updated from the placeholder domain to the real one
- [ ] MongoDB has authentication enabled and is not publicly exposed (if self-hosted; Atlas handles this by default)
- [ ] Run `npm audit --prefix backend` and resolve any high/critical findings
- [ ] Lighthouse and accessibility audits actually run against the live URL (not just "should pass based on practices used" — see KNOWN_LIMITATIONS.md)
