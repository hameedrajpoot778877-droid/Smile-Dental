# Deployment Guide

Three paths are documented here: Docker Compose (simplest, recommended for a single VPS), manual deployment to a VPS without Docker, and notes for deploying to managed platforms.

## Option A — Docker Compose (recommended)

This spins up MongoDB, the backend API, and the Nginx-served frontend together.

```bash
# From the project root
cp backend/.env.example backend/.env
# edit backend/.env with production secrets (see INSTALLATION.md for how to generate them)
# IMPORTANT: set NODE_ENV=production in backend/.env

docker compose up -d --build
```

This builds:
- `mongo` — MongoDB 7, with a named volume so data survives container restarts
- `backend` — the Express API, built from `backend/Dockerfile`, running as a non-root user, with a healthcheck
- `frontend` — the static site served by Nginx, built from `frontend/Dockerfile`

Seed the database once the stack is up:

```bash
docker compose exec backend npm run seed
```

Frontend will be reachable on port 3000, API on port 5000 (adjust the `ports:` mappings in `docker-compose.yml` if you need different host ports, or remove them entirely and put both behind a reverse proxy — see below).

### Putting it behind a real domain + HTTPS

Docker Compose here does not include a reverse proxy or TLS termination, since that depends on your hosting choice. The straightforward approach on a single VPS:

1. Point your domain's DNS A record at the VPS IP.
2. Install Nginx (or Caddy/Traefik) **on the host**, outside the containers.
3. Reverse-proxy `yourclinic.com` → `localhost:3000` (frontend) and `api.yourclinic.com` → `localhost:5000` (backend), or proxy `/api/` paths on the same domain to the backend.
4. Use Certbot (Let's Encrypt) for free TLS certificates: `sudo certbot --nginx -d yourclinic.com -d api.yourclinic.com`.
5. Update `CLIENT_URL` in `backend/.env` to `https://yourclinic.com`, and update `window.__API_BASE_URL__` in every frontend HTML file to `https://api.yourclinic.com/api/v1`.

## Option B — Manual deployment (no Docker)

1. Provision a VPS (Ubuntu 22.04 is a safe default) with Node.js 18+ and MongoDB installed, or use MongoDB Atlas instead of self-hosting Mongo.
2. Clone the repo, `cd backend && npm install --omit=dev`.
3. Set up `backend/.env` with production secrets and `NODE_ENV=production`.
4. Run the API under a process manager so it restarts on crash/reboot:
   ```bash
   npm install -g pm2
   pm2 start server.js --name dental-api
   pm2 save
   pm2 startup     # follow the printed instructions to enable on boot
   ```
5. Serve `frontend/public` as static files via Nginx (copy `frontend/nginx.conf` as a starting point) or any static host.
6. Run `npm run seed --prefix backend` once to create the initial admin account and demo content.

## Option C — Managed platforms

- **Backend**: Render, Railway, Fly.io, or a traditional VPS all work fine for an Express + MongoDB app — they each support a `Dockerfile` directly, so `backend/Dockerfile` can usually be pointed at as-is. Set the same environment variables from `.env.example` in the platform's dashboard rather than committing a `.env` file.
- **Database**: MongoDB Atlas (free tier covers a small clinic site comfortably) is the easiest managed option — just paste the connection string into `MONGO_URI`.
- **Frontend**: Since it's plain static HTML/CSS/JS, it can be deployed to Netlify, Vercel (static mode), Cloudflare Pages, or GitHub Pages with zero build configuration — just point the deploy at `frontend/public`. Remember to update `window.__API_BASE_URL__` in each HTML file to the deployed backend's URL before deploying.

## Post-deployment checklist

- [ ] All four secrets (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET`, `CSRF_SECRET`) are long, random, and different from the example values
- [ ] `NODE_ENV=production` is set (enables stricter cookie flags, hides stack traces from error responses, switches logging to file transport)
- [ ] SMTP credentials are real, so booking/contact emails actually send
- [ ] `CLIENT_URL` matches your real frontend domain exactly (CORS will silently block requests otherwise)
- [ ] `window.__API_BASE_URL__` in every frontend HTML file points at your real, deployed API
- [ ] HTTPS is enforced on both frontend and backend domains
- [ ] The seed script has been run once, then the default admin password has been changed via the admin dashboard
- [ ] All placeholder content (testimonials, doctor bios, gallery photos, address, phone number) has been replaced with real, consented content — see [MAINTENANCE.md](MAINTENANCE.md)
- [ ] Run an actual Lighthouse audit (`npx lighthouse https://yourclinic.com --view`) and an accessibility check (axe DevTools or similar) against the live deployment — the build follows best practices for both, but neither has been measured against a real, deployed instance in this build environment
- [ ] MongoDB has authentication enabled and is not exposed to the public internet (if self-hosting Mongo rather than using Atlas)
