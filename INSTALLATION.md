# Installation Guide

This guide walks through setting up the project from a fresh clone to a running local instance.

## Prerequisites

- Node.js 18 or later (`node -v` to check)
- npm 9 or later (ships with Node 18)
- MongoDB 6+ running locally, OR a MongoDB Atlas connection string, OR Docker (see [DEPLOYMENT.md](DEPLOYMENT.md) for the Docker path)
- An SMTP account if you want booking/contact emails to actually send (SendGrid, Mailgun, Amazon SES, or even a Gmail account with an App Password all work). Without this, emails are logged to the console instead of sent — booking still works, you just won't get a real email.

## 1. Install backend dependencies

```bash
cd backend
npm install
```

This installs Express, Mongoose, the security middleware (helmet, express-rate-limit, express-mongo-sanitize, hpp, csrf-csrf, xss), auth libraries (jsonwebtoken, bcryptjs), email (nodemailer), file uploads (multer), and dev tooling (nodemon, jest, eslint).

## 2. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and set, at minimum:

| Variable | What to set it to |
|---|---|
| `MONGO_URI` | `mongodb://localhost:27017/dental_clinic` for local Mongo, or your Atlas connection string |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET`, `CSRF_SECRET` | Long random strings. Generate one with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` — run it four times for four different secrets. **Never reuse the same value across these.** |
| `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD` | Credentials for the admin account the seed script will create |
| `CLIENT_URL` | `http://localhost:3000` for local dev (must match wherever you serve the frontend, for CORS) |

SMTP and Google Maps/WhatsApp values are optional for local development — leave them blank and the relevant features degrade gracefully (emails log to console instead of sending; the map/WhatsApp links still render but won't be "live" without a real API key/number).

## 3. Start MongoDB

If you don't already have MongoDB running:

```bash
mongod --dbpath ./data   # any local folder you want Mongo to store data in
```

Or use MongoDB Atlas (cloud, free tier available) and paste the connection string into `MONGO_URI` instead — skip this step.

## 4. Seed demo content

```bash
npm run seed
```

This creates:
- One admin user (`superadmin` role) using `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD`
- Five demo services (Implants, Braces, Cosmetic, Root Canal, Whitening) — **placeholder copy**, replace via the admin CMS
- Two demo doctor profiles — **placeholder bios**, replace with real credentials
- Two demo testimonials — **placeholder quotes**, replace with real, consented reviews
- One demo blog post

To wipe seeded content and start over: `npm run seed:destroy`

## 5. Run the API

```bash
npm run dev
```

You should see:
```
MongoDB connected: localhost/dental_clinic
Dental clinic API running in development mode on port 5000
```

Verify it's alive: open `http://localhost:5000/api/v1/health` in a browser — you should get `{"success":true,"message":"API is healthy",...}`.

## 6. Serve the frontend

The frontend is static HTML/CSS/JS — no build step. Two options:

**Option A — just open the file:**
Double-click `frontend/public/index.html`, or open it via `File > Open` in your browser. Most things work, but some browsers restrict `fetch()` calls from `file://` URLs — if the services grid or testimonials don't load, use Option B instead.

**Option B — serve it (recommended):**
```bash
cd frontend/public
npx serve . -l 3000
```
Then visit `http://localhost:3000`.

## 7. Log into the admin dashboard

Go to `http://localhost:3000/admin/login.html` and sign in with the `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` you set in step 2.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Services/testimonials never load on the homepage (skeletons stay forever) | Backend isn't running, or `window.__API_BASE_URL__` in the HTML `<script>` tag doesn't match where the API is actually running |
| `403` or CORS errors in the browser console | `CLIENT_URL` in `.env` doesn't match the URL you're loading the frontend from |
| Booking/contact form submission fails immediately | CSRF token fetch failing — check the backend is reachable and `/api/v1/csrf-token` returns 200 |
| Admin login always fails | Re-run `npm run seed` to confirm the admin user exists, and double-check `ADMIN_SEED_EMAIL`/`PASSWORD` match what you're typing |
