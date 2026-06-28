# FILE_INDEX.md

Every project file (excluding `node_modules`, lockfiles, and generated assets), grouped by area.

## Root

| Path | Purpose | Depends on | Notes |
|---|---|---|---|
| `README.md` | Project overview, quick start, honest limitations | — | First file a human should read |
| `package.json` | Root convenience scripts (`dev`, `seed`, `sitemap`) | `concurrently` | No real "root app" — just orchestration |
| `docker-compose.yml` | Full-stack orchestration: mongo + backend + frontend | `backend/Dockerfile`, `frontend/Dockerfile` | |
| `.gitignore` | Excludes node_modules, .env, uploads, logs | — | |

## Backend — config

| Path | Purpose | Depends on | Notes |
|---|---|---|---|
| `backend/server.js` | Entry point: connects DB, starts HTTP server, graceful shutdown | `src/app.js`, `src/config/db.js` | Run via `npm start`/`npm run dev` |
| `backend/src/app.js` | Express app assembly, middleware order | every middleware + `src/routes` | The single most important file to read for backend flow |
| `backend/src/config/index.js` | Centralized env var loader with dev fallbacks | `dotenv` | Throws on missing required vars only in production |
| `backend/src/config/db.js` | Mongoose connect/disconnect with logging | `mongoose`, `utils/logger` | |

## Backend — models

| Path | Purpose | Depends on | Notes |
|---|---|---|---|
| `models/User.js` | Admin/editor/superadmin accounts | `bcryptjs` | Password hashing + refresh-token-hash methods live here |
| `models/Appointment.js` | Booking requests | refs `Service`, `Doctor` | Status enum: pending/confirmed/completed/cancelled/no-show |
| `models/Contact.js` | Contact form submissions | — | Status enum: new/in-progress/resolved/archived |
| `models/Service.js` | Treatment catalog (Implants, Braces, etc.) | `slugify` | Embedded FAQs subdocument array |
| `models/Doctor.js` | Doctor/team profiles | `slugify` | |
| `models/Testimonial.js` | Patient reviews | refs `Service` (optional) | `isApproved` gate before public display |
| `models/GalleryItem.js` | Before/after case photos | refs `Service` (optional) | `pre('validate')` hook blocks publish without `consentObtained` |
| `models/BlogPost.js` | CMS blog posts | refs `Doctor` (author), `slugify` | draft/published/scheduled status |

## Backend — controllers (1:1 with models, business logic)

| Path | Purpose | Related files |
|---|---|---|
| `controllers/authController.js` | register/login/refresh/logout/getMe/changePassword | `models/User.js`, `middleware/auth.js` |
| `controllers/appointmentController.js` | create/list/get/updateStatus/delete/stats | `models/Appointment.js`, `models/Service.js`, `utils/sendEmail.js` |
| `controllers/contactController.js` | create/list/get/update/delete | `models/Contact.js`, `utils/sendEmail.js` |
| `controllers/serviceController.js` | public+admin CRUD for services | `models/Service.js` |
| `controllers/doctorController.js` | public+admin CRUD for doctors | `models/Doctor.js`, `middleware/upload.js` |
| `controllers/testimonialController.js` | public list + admin moderation CRUD | `models/Testimonial.js` |
| `controllers/galleryController.js` | public list + admin CRUD (dual image upload) | `models/GalleryItem.js`, `middleware/upload.js` |
| `controllers/blogController.js` | public list/detail + admin CRUD | `models/BlogPost.js`, `middleware/upload.js` |

## Backend — routes (1:1 with controllers, wires validators + auth)

`routes/authRoutes.js`, `appointmentRoutes.js`, `contactRoutes.js`, `serviceRoutes.js`, `doctorRoutes.js`, `testimonialRoutes.js`, `galleryRoutes.js`, `blogRoutes.js` — each mounts its corresponding controller behind the matching validator and `protect`/`authorize` middleware where admin-only. `routes/index.js` aggregates all of them under `/api/v1`, plus `/csrf-token` and `/health`.

## Backend — middleware

| Path | Purpose | Notes |
|---|---|---|
| `middleware/auth.js` | `protect` (JWT verify) + `authorize(...roles)` | Used on every admin route |
| `middleware/csrf.js` | Double-submit CSRF token issue + verify | Wraps refresh/logout + public booking/contact |
| `middleware/errorHandler.js` | Central error normalizer + 404 handler | Last two `app.use()` calls in `app.js` |
| `middleware/rateLimiter.js` | Three tiers: general/auth/booking | Values configurable via env |
| `middleware/security.js` | helmet, CORS allowlist, mongo-sanitize, hpp, xss-strip | Order-sensitive — see PROJECT_MEMORY.md |
| `middleware/upload.js` | Multer config (disk storage, type/size limits) | Used by doctor/gallery/blog routes |
| `middleware/validate.js` | express-validator result → AppError bridge | Used after every validator chain |

## Backend — validators

One file per resource (`appointmentValidator.js`, `authValidator.js`, `blogValidator.js`, `contactValidator.js`, `doctorValidator.js`, `galleryValidator.js`, `serviceValidator.js`, `testimonialValidator.js`) — each exports `express-validator` chains consumed by the matching route file.

## Backend — utils

| Path | Purpose |
|---|---|
| `utils/AppError.js` | Operational error class with static factories (`.notFound()`, `.badRequest()`, etc.) |
| `utils/apiResponse.js` | `sendSuccess`/`sendError` response envelope helpers |
| `utils/emailTemplates.js` | Inline-styled HTML email templates (booking confirmation, admin notifications) |
| `utils/logger.js` | Winston logger, console in dev / file in production |
| `utils/sendEmail.js` | Nodemailer wrapper, logs instead of failing if SMTP not configured |

## Backend — seed

`src/seed/seed.js` — creates demo admin user + 5 services + 2 doctors + 2 testimonials + 1 blog post. Supports `--destroy` flag to wipe seeded content. **All seeded content is explicitly placeholder.**

## Frontend — public pages

| Path | Purpose | Key JS dependency |
|---|---|---|
| `index.html` | Homepage: hero, stats, services grid, timeline, before/after preview, testimonials | `js/home.js` |
| `about.html` | Clinic story + team grid | `js/about.js` |
| `services.html` | Full treatment grid | `js/services.js` |
| `service-detail.html` | Dynamic single-treatment page, reads `?slug=` | `js/service-detail.js` |
| `gallery.html` | Before/after case grid | `js/gallery.js` |
| `testimonials.html` | Full testimonial list | `js/testimonials.js` |
| `blog.html` | Blog post list | `js/blog.js` |
| `blog-post.html` | Dynamic single post, reads `?slug=` | `js/blog-post.js` |
| `faq.html` | Full FAQ accordion | `js/components/accordion.js` (no separate loader — static content) |
| `contact.html` | Contact form + map | `js/contact.js` |
| `booking.html` | Appointment booking form | `js/booking.js` |

## Frontend — admin

| Path | Purpose | Status |
|---|---|---|
| `admin/login.html` + `admin/js/login.js` | Admin login form | Complete |
| `admin/dashboard.html` + `admin/js/dashboard.js` | Stats overview (appointment counts, upcoming) | Complete |
| `admin/appointments.html` + `admin/js/appointments.js` | Appointment management table | Complete |
| `admin/contacts.html` + `admin/js/contacts.js` | Contact inquiry management table | Complete |
| `admin/js/admin-api.js` | Admin-context fetch wrapper (Bearer token handling) | Complete |
| `admin/js/auth-guard.js` | Redirects to login if no valid access token | Complete |
| `admin/js/toast.js` | Shared toast notification helper | Complete |
| `admin/services.html`, `doctors.html`, `testimonials.html`, `gallery.html`, `blog.html` | Management UIs for those resources | **Not yet built** — see TODO.md |

## Frontend — shared CSS

`css/tokens.css` (design tokens — single source of truth for colors/type/spacing/motion), `base.css` (reset + a11y primitives), `components.css` (buttons/cards/nav/footer/accordion/forms), `interactive.css` (carousel/before-after/timeline), `animations.css` (reveal/arc-draw/counter/parallax keyframes), `css/pages/*.css` (one per page, layout-specific only).

## Frontend — shared JS

`js/api.js` (CSRF-aware fetch wrapper for public pages), `js/nav.js` (sticky header, mobile nav, back-to-top, page-loader fade), `js/animations.js` (IntersectionObserver engine: reveals, arc-draw, counters, parallax), `js/components/{accordion,carousel,before-after}.js` (self-contained, no cross-dependencies).

## Scripts & docs

`scripts/generate-sitemap.js` — regenerates `sitemap.xml` from live Service/BlogPost data. `docs/{ARCHITECTURE,DEPLOYMENT,INSTALLATION,MAINTENANCE}.md` — human-facing guides (see README.md for which to read first). `frontend/public/robots.txt`, `sitemap.xml` — static SEO files, the latter regenerable via the script above.
