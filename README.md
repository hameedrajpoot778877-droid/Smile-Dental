# Bright Smile Dental Clinic — Full-Stack Website

A production-architecture website for a dental clinic: animated marketing site, appointment booking, contact handling, blog CMS, smile gallery, and an authenticated admin dashboard — built on a custom Node.js/Express/MongoDB backend with a hand-built, framework-free HTML/CSS/JS frontend.

> **This is a demo build for a fictional clinic ("Bright Smile").** All clinic content — name, address, phone number, doctor bios, testimonials, blog posts, and statistics — is clearly-labeled placeholder content. Replace it with real, consented data before using this for an actual business. See [docs/MAINTENANCE.md](docs/MAINTENANCE.md) for what to swap out before launch.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | HTML5, CSS3, vanilla JS (no framework) | Best achievable Lighthouse/Core Web Vitals score for a content-first marketing site; no hydration cost, no build step required to view it |
| Backend | Node.js + Express | Matches the brief; mature middleware ecosystem for the security stack required |
| Database | MongoDB + Mongoose | Flexible schema fits CMS-style content (services, blog, gallery) well; trivial to scale via Atlas |
| Auth | JWT (access + rotating refresh tokens) | Stateless access tokens for the admin dashboard, with server-side revocation via refresh token hashing |
| Email | Nodemailer (SMTP-agnostic) | Works with SendGrid, Mailgun, SES, or a personal SMTP account interchangeably |

## Project structure

```
dental-clinic/
├── backend/                 Express API
│   ├── src/
│   │   ├── config/           env + DB connection
│   │   ├── models/           Mongoose schemas
│   │   ├── controllers/      business logic
│   │   ├── routes/           route definitions
│   │   ├── middleware/       auth, security, rate limiting, errors
│   │   ├── validators/       express-validator chains
│   │   ├── utils/             email, logger, response helpers
│   │   └── seed/              sample/demo data
│   ├── server.js
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   └── public/                static site (open index.html directly, or serve it)
│       ├── *.html             one file per page
│       ├── css/                 tokens, base, components, animations, per-page styles
│       ├── js/                   API client, animation engine, per-page data loaders
│       └── admin/                 admin dashboard (login, dashboard, management pages)
├── scripts/
│   └── generate-sitemap.js     regenerates sitemap.xml from live API data
├── docs/                       installation, deployment, architecture, maintenance guides
└── docker-compose.yml          full stack: MongoDB + backend + frontend
```

## Quick start (local development)

```bash
# 1. Install backend dependencies
cd backend
npm install

# 2. Configure environment
cp .env.example .env
# edit .env: set a real MONGO_URI if not running Mongo locally,
# and strong random values for JWT_ACCESS_SECRET / JWT_REFRESH_SECRET / COOKIE_SECRET / CSRF_SECRET

# 3. Start MongoDB (if running locally and not via Docker)
mongod --dbpath /your/data/path

# 4. Seed demo content (services, a demo admin user, sample doctors/testimonials/blog post)
npm run seed

# 5. Start the API
npm run dev          # nodemon, auto-restarts on change
# API now running at http://localhost:5000

# 6. Serve the frontend (separate terminal)
cd ../frontend/public
npx serve .          # or just open index.html directly in a browser
```

Admin login: whatever `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` you set in `.env` before running `npm run seed`. Log in at `frontend/public/admin/login.html`.

For Docker-based setup and production deployment, see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
For a guided first-time setup, see [docs/INSTALLATION.md](docs/INSTALLATION.md).
For the design system and architectural decisions, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
For what to update before going live and how to keep the site maintained, see [docs/MAINTENANCE.md](docs/MAINTENANCE.md).

## Honest limitations of this build

- **No live database was available in the build environment**, so the backend was verified by static analysis and a no-DB smoke test (the app loads, all routes mount, no syntax errors) rather than a live end-to-end request/response test against MongoDB. Run `npm run dev` against a real MongoDB instance and exercise each endpoint before trusting it in production.
- **No automated Lighthouse/axe run was performed.** The build follows the practices that produce high Lighthouse/Core Web Vitals scores (no render-blocking JS frameworks, lazy-loaded images, minimal CSS, semantic HTML, prefers-reduced-motion support), but "90+" is a target to verify yourself with Chrome DevTools or `npx lighthouse`, not a guaranteed, tested number.
- **No native Figma `.fig` file was generated.** Figma's design files aren't something this environment can author directly; see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full design-token specification, which is the practical equivalent a designer would use to rebuild the system in Figma. A FigJam wireframe can be generated on request if you provide a Figma team/org plan key.
- **All clinic-identifying content is placeholder.** Testimonials, doctor names/bios, gallery photos, blog posts, address, and phone number are fictional and clearly marked as such in the seed data and HTML comments. Do not publish this site without replacing them with real, consented content.
