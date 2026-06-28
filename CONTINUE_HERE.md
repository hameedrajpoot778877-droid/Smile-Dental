# CONTINUE_HERE.md — Primary AI/Developer Handoff

> Read this file first. It is the single source of truth for picking this project back up with zero prior context.

## 1. Project Overview

A production-architecture full-stack website for a **fictional** dental clinic ("Bright Smile Dental Clinic" — placeholder name, used consistently as a stand-in). Built as: vanilla HTML/CSS/JS frontend (no framework, no build step) + Node.js/Express/MongoDB backend + authenticated admin dashboard. All clinic-identifying content (name, address, phone, doctors, testimonials, stats) is explicitly placeholder/demo data — this is documented repeatedly throughout the repo and must not be mistaken for real business data.

Original requirements came from a multi-message brief requesting: premium animated marketing site, 14 pages, online booking, contact form, blog CMS, smile gallery with before/after comparison, testimonials carousel, admin dashboard, full security stack, SEO, accessibility (WCAG 2.2), and documentation. See `PROJECT_CONTEXT.md` for the verbatim requirement breakdown.

## 2. Current Development Status: **Feature-complete for v1.0**

All originally-scoped pages, backend endpoints, and admin views exist and pass static validation (see Section 11, Known Issues, for what "validation" means here and its limits).

## 3. Completed Features

**Backend (100% of scoped routes):**
- Auth: register (superadmin-only), login, refresh (JWT rotation), logout, get-me, change-password
- Appointments: public create, admin list/filter/paginate, get-by-id, update-status, delete, stats summary
- Contact: public create, admin list/filter, get-by-id, update, delete
- Services: public list/get-by-slug, admin list-all/create/update/delete
- Doctors: public list/get-by-slug, admin list-all/create/update/delete (with photo upload)
- Testimonials: public approved-only list, admin list-all/create/approve/update/delete
- Gallery: public published-only list, admin list-all/create/update/delete (dual before/after image upload, consent-gated publish)
- Blog: public published list/get-by-slug (increments view count), admin list-all/get-by-id/create/update/delete (cover image upload)
- Full security middleware stack (see SECURITY_REFERENCE.md)
- Seed script for demo admin + services + doctors + testimonials + blog post

**Frontend (all 14 pages + admin):**
- index.html, about.html, services.html, service-detail.html (dynamic by `?slug=`), gallery.html, testimonials.html, blog.html, blog-post.html (dynamic by `?slug=`), faq.html, contact.html, booking.html
- admin/login.html, admin/dashboard.html, admin/appointments.html, admin/contacts.html
- Shared CSS: tokens, base, components, interactive, animations + one CSS file per page in `css/pages/`
- Shared JS: api.js (CSRF-aware fetch wrapper), animations.js (IntersectionObserver engine), nav.js (header/mobile-nav/back-to-top), components/{accordion,carousel,before-after}.js
- Per-page data-loader JS: home.js, about.js, services.js, service-detail.js, gallery.js, testimonials.js, blog.js, blog-post.js, faq.js, contact.js, booking.js
- Admin JS: admin-api.js, auth-guard.js, login.js, dashboard.js, appointments.js, contacts.js, toast.js

**Infra/docs:**
- `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile` + `nginx.conf`
- `README.md`, `docs/{INSTALLATION,DEPLOYMENT,ARCHITECTURE,MAINTENANCE}.md`
- `scripts/generate-sitemap.js`, `frontend/public/{robots.txt,sitemap.xml}`
- `package.json` (root, with `concurrently`-based dev script), `.gitignore`

## 4. Remaining Tasks (not yet built — see TODO.md for full prioritization)

- Admin views for Services, Doctors, Testimonials, Gallery, and Blog management (only Appointments and Contacts admin pages exist; the backend APIs for the others are complete and ready to be wired to UI)
- Automated tests (Jest is a devDependency and `npm test` is wired in package.json, but **no test files have been written**)
- Live database integration test (never run against a real MongoDB instance in the build environment — see Known Issues)
- Real Lighthouse/axe accessibility audit against a deployed instance
- Real Figma `.fig` file (architecturally documented in `docs/ARCHITECTURE.md` instead; a FigJam wireframe can be generated via the Figma MCP tool if a team/org plan key is supplied)
- Replacing all placeholder content with real, consented clinic data before any real launch

## 5. Folder Structure

```
dental-clinic/
├── ai-handoff/              ← you are here
├── backend/
│   ├── src/
│   │   ├── config/           index.js (env loader), db.js (mongoose connect)
│   │   ├── models/            8 Mongoose schemas (see DATABASE_REFERENCE.md)
│   │   ├── controllers/       8 controller files, 1 per resource
│   │   ├── routes/            8 route files + index.js aggregator
│   │   ├── middleware/         auth, csrf, errorHandler, rateLimiter, security, upload, validate
│   │   ├── validators/         express-validator chains, 1 per resource (7 files)
│   │   ├── utils/               AppError, apiResponse, emailTemplates, logger, sendEmail
│   │   └── seed/                 seed.js
│   ├── server.js               entry point
│   ├── Dockerfile, .dockerignore
│   └── .env.example
├── frontend/
│   ├── public/
│   │   ├── *.html               11 public pages
│   │   ├── admin/                 4 HTML + css/admin.css + js/ (7 files)
│   │   ├── css/                    tokens, base, components, interactive, animations + pages/
│   │   └── js/                      api, animations, nav + components/ + 1 loader per dynamic page
│   ├── Dockerfile, nginx.conf
├── scripts/generate-sitemap.js
├── docs/                          5 human-facing markdown docs
├── docker-compose.yml, package.json, .gitignore
```

## 6. File Relationships (high level)

`server.js` → `src/app.js` (middleware wiring) → `src/routes/index.js` → per-resource route file → validator middleware → controller → model. Every controller uses `express-async-handler` to avoid try/catch boilerplate and forwards errors to the central `errorHandler` middleware via `AppError`. Frontend pages are standalone HTML (no templating); each dynamic page's `<script>` tags load `js/api.js` first, then page-specific loader JS that calls `API.get(...)` and renders into a known DOM container (e.g. `#services-grid`).

## 7. Backend Architecture

Layered: routes → validators (express-validator) → controllers (business logic) → models (Mongoose, including schema-level business rules like the Gallery's consent-before-publish guard). See `docs/ARCHITECTURE.md` "Backend architecture" section for the full rationale, and `SECURITY_REFERENCE.md` for the middleware ordering rationale.

## 8. Frontend Architecture

No framework, no bundler. Each HTML file is a complete standalone page (header/footer markup duplicated per page deliberately — better for SEO crawling, no-JS resilience, and avoids needing server-side includes). Shared behavior lives in `js/*.js` files loaded via plain `<script src>` tags, in dependency order: `api.js` → `nav.js` → `animations.js` → component scripts → page-specific loader script, always last.

## 9. API Overview

Base path: `/api/v1`. Full detail in `API_REFERENCE.md`. Summary: `/auth`, `/appointments`, `/contact`, `/services`, `/doctors`, `/testimonials`, `/gallery`, `/blog`, plus `GET /csrf-token` and `GET /health` at the root.

## 10. Database Schema

8 Mongoose models: `User`, `Appointment`, `Contact`, `Service`, `Doctor`, `Testimonial`, `GalleryItem`, `BlogPost`. Full field-by-field reference in `DATABASE_REFERENCE.md`.

## 11. Authentication & Authorization Flow

JWT access token (15 min default, `Authorization: Bearer` header) + rotating refresh token (7 day default, httpOnly cookie, itself a signed JWT, hashed copy stored on the `User` document for server-side revocation). Roles: `superadmin` > `admin` > `editor`, enforced via `authorize(...role)` middleware at the route level, never only in the UI. Full flow diagram in `SECURITY_REFERENCE.md`.

## 12. UI/UX System & Design Tokens

Signature design concept: "The Arc" (the dental arch's literal curve, used as hero underline / timeline path / before-after frame — chosen specifically to avoid generic dental-site clichés). Full token table (colors, type scale, spacing, motion timing) in `DESIGN_REFERENCE.md` and `docs/ARCHITECTURE.md`.

## 13. Animation Architecture

Single shared `IntersectionObserver` instance for all scroll reveals (performance reason: avoids one-observer-per-element on image-heavy pages). All motion gated behind `prefers-reduced-motion: reduce` at the CSS level. Full breakdown in `ANIMATION_REFERENCE.md`.

## 14. Component Hierarchy

See `COMPONENT_MAP.md` for the full inventory (buttons, cards, accordion, carousel, before/after slider, timeline, forms, admin table/toast components).

## 15. Routing Structure

Frontend: file-based, no router (e.g. `services.html`, `service-detail.html?slug=dental-implants`). Backend: Express `Router()` per resource, mounted under `/api/v1` in `src/routes/index.js`.

## 16. State Management

None on the frontend beyond DOM state and `window.__API_BASE_URL__` (a global set inline in each HTML file's `<script>` tag — **this is the #1 thing to change if deploying anywhere other than `localhost:5000`**, see Known Issues). No client-side framework state management exists or is needed at this scope.

## 17. Environment Variables

Full list with defaults in `backend/.env.example`. Critical ones: `MONGO_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET`, `CSRF_SECRET`, `CLIENT_URL`, `ADMIN_SEED_EMAIL`/`ADMIN_SEED_PASSWORD`, SMTP block, `CLINIC_NOTIFICATION_EMAIL`.

## 18. Dependencies

Backend (see `backend/package.json` for exact versions): express, mongoose, jsonwebtoken, bcryptjs, helmet, cors, csrf-csrf, express-rate-limit, express-mongo-sanitize, hpp, xss, express-validator, multer, nodemailer, slugify, winston, morgan, compression, cookie-parser, dotenv, express-async-handler. Dev: nodemon, jest, supertest, eslint. Frontend: zero npm dependencies (Google Fonts CDN only: Bricolage Grotesque, Inter, IBM Plex Mono).

## 19. Build Process

None for the frontend (static files, open directly or serve as-is). Backend: no build step (plain CommonJS), just `npm install`.

## 20. Deployment Process

See `docs/DEPLOYMENT.md` and `DEPLOYMENT_CHECKLIST.md`. Three documented paths: Docker Compose (recommended), manual VPS + PM2, managed platforms (Render/Railway/Atlas/Netlify-style static host).

## 21. Known Issues

- **Never tested against a live MongoDB instance.** The build environment had no network access to download/run MongoDB. Verification performed: backend `require()`s cleanly with all 17 middleware/route layers mounted, every `.js` file passes `node --check`, every `.html` file parses without errors. This is NOT equivalent to a real integration test — do this before trusting any endpoint in production.
- **No automated test suite exists yet** despite Jest being configured. `npm test` will currently report "no tests found."
- **No Lighthouse/axe run was performed** against a real served instance. The build follows the practices known to produce good scores, but the number itself is unverified.
- **`window.__API_BASE_URL__` is hardcoded per-HTML-file** to `http://localhost:5000/api/v1`. There are 11+ HTML files with this inline script tag; a deploy to a real domain requires updating every one of them (or refactoring to a single config file injected at build/serve time — see TODO.md).
- **Admin UI is partial**: only Appointments and Contacts have dedicated admin pages. Services/Doctors/Testimonials/Gallery/Blog can only be managed via direct API calls (e.g. Postman/curl) or by building the missing admin pages — their backend controllers and routes are complete and unblocked.

## 22. Technical Debt

- Header/footer HTML is duplicated across 11 pages rather than templated — accepted tradeoff (see DECISIONS.md), but it means any nav change must be applied manually to every file.
- No CSS/JS minification or bundling — fine at current file count/size, would need addressing if the page count or script count grows significantly.
- `frontend/public/admin/js/admin-api.js` duplicates logic conceptually similar to `frontend/public/js/api.js` (separate CSRF/token handling for admin vs public context) — could be unified into one shared module with a mode flag.

## 23. Future Roadmap

See `ROADMAP.md` for phased detail. Short version: Phase 2 = complete admin UI for remaining 5 resources; Phase 3 = automated test suite; Phase 4 = real content migration + live deployment + Lighthouse/axe verification; Phase 5 = nice-to-haves (multi-location support, online payments, SMS reminders).

## 24. Exact Next Development Steps

1. Build `admin/services.html` + `admin/js/services.js` (CRUD UI calling the already-complete `/api/v1/services` admin endpoints) — use `admin/appointments.html` as the structural template.
2. Repeat for doctors, testimonials, gallery, blog (same pattern, same template).
3. Write Jest + Supertest integration tests for at least the auth flow and one CRUD resource, using `mongodb-memory-server` (not currently a dependency — would need adding) since no persistent test DB exists in this environment.
4. Stand up a real MongoDB instance (local or Atlas) and run the full booking → admin-confirm → email flow manually once, end to end.
5. Centralize `__API_BASE_URL__` into one injected config rather than 11 inline copies, before attempting a real deployment.

## 25. Instructions for Continuing From Current State

Read `TOKEN_SAVER.md` first if context budget is tight — it's the condensed version of this entire file. Otherwise: read this file in full, then `PROJECT_MEMORY.md` for *why* things were built this way before changing anything, then `TODO.md` for what's next. Do not re-architect anything already marked complete in Section 3 without a clear improvement reason — see the user's original instruction preserved in `PROJECT_CONTEXT.md`: "Never redesign previous work unless it improves the project."
