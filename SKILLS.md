# SKILLS.md — Technologies Used & Why

## Languages
- **JavaScript (CommonJS, backend / ES2015+, frontend)** — the brief specified a JS full stack; CommonJS chosen for the backend over ESM for maximum compatibility with the npm ecosystem without needing `"type": "module"` configuration friction.
- **HTML5 / CSS3** — semantic markup throughout (`<header>`, `<nav>`, `<main>`, `<footer>`, `<article>` where applicable) for both SEO and accessibility.

## Backend framework & libraries
- **Express 4** — minimal, unopinionated, the de facto standard for the requested stack; mature middleware ecosystem covers every security requirement without custom code.
- **Mongoose 8** — schema layer over MongoDB; chosen over the raw driver specifically so business rules (slug generation, consent-before-publish, password hashing) could live as schema hooks/methods rather than scattered across controllers.
- **jsonwebtoken** — JWT signing/verification for both access and refresh tokens.
- **bcryptjs** — password and refresh-token hashing. Pure-JS (`bcryptjs`, not `bcrypt`) chosen specifically to avoid native-module compilation issues across deployment targets (Docker Alpine images, serverless platforms, etc.).
- **helmet** — security headers (CSP, HSTS, X-Content-Type-Options, etc.) in one call.
- **cors** — origin allowlist enforcement.
- **csrf-csrf** — modern, maintained double-submit-cookie CSRF library (the older `csurf` package is deprecated/unmaintained).
- **express-rate-limit** — tiered rate limiting (general/auth/booking).
- **express-mongo-sanitize** — strips `$`/`.` operator keys from input to block NoSQL injection.
- **hpp** — HTTP Parameter Pollution protection.
- **xss** — custom recursive string sanitization for all incoming request bodies.
- **express-validator** — declarative input validation chains at the route boundary.
- **multer** — multipart file upload handling (doctor photos, gallery before/after pairs, blog covers).
- **nodemailer** — SMTP-agnostic email sending (works with SendGrid/Mailgun/SES/Gmail interchangeably).
- **slugify** — URL-safe slug generation for services/doctors/blog posts.
- **winston** — structured logging (console in dev, file transport in production).
- **morgan** — HTTP request logging, piped into winston.
- **compression** — gzip response compression.
- **cookie-parser** — signed cookie parsing for the refresh token.
- **dotenv** — `.env` file loading.
- **express-async-handler** — eliminates repetitive try/catch in async route handlers.

## Frontend (zero npm dependencies, intentionally)
- **No framework** — see PROJECT_MEMORY.md "UI Decisions" for the full rationale (SEO/performance tradeoff for a multi-page content site).
- **Native browser APIs only**: `IntersectionObserver` (scroll reveals), `fetch` (API calls), Pointer Events (before/after slider drag), CSS custom properties (design tokens), CSS `prefers-reduced-motion`/`prefers-contrast` media queries.
- **Google Fonts (CDN, not npm)**: Bricolage Grotesque (display), Inter (body), IBM Plex Mono (utility/data labels).

## Design patterns used
- **MVC-ish layering on the backend** (model/controller/route, with an added validator layer express doesn't have natively).
- **Factory pattern** for `AppError` (`AppError.notFound()`, `.badRequest()`, etc.) instead of `new Error()` scattered everywhere.
- **Module pattern (IIFE)** on every frontend JS file to avoid global namespace pollution.
- **Observer pattern** via a single shared `IntersectionObserver` for all scroll-triggered animations (see ANIMATION_REFERENCE.md).
- **Strategy-via-config**: rate limiter tiers, upload subdirectories, and CSRF protection are all applied via small factory functions (`buildLimiter()`, `intoSubdir()`) rather than copy-pasted middleware instances.

## Architecture patterns
- **Layered/N-tier backend architecture** (routes → validators → controllers → models).
- **Token rotation auth pattern** (short-lived access token + long-lived, rotating, server-revocable refresh token) rather than long-lived single tokens or server-side sessions.
- **Static multi-page architecture** on the frontend rather than SPA — deliberate, not a limitation (see PROJECT_MEMORY.md).

## Build & deployment tools
- **Docker** (multi-stage backend Dockerfile, Nginx-based frontend Dockerfile) — chosen for reproducible deployment across any Docker-capable host.
- **Docker Compose** — local/single-VPS orchestration of mongo + backend + frontend together.
- **Nginx** — static file serving + gzip + cache headers for the frontend container.
- **PM2** (documented, not bundled) — recommended process manager for non-Docker VPS deployment, per `docs/DEPLOYMENT.md`.
- **nodemon** — dev-time auto-restart for the backend.

## Security practices
See `SECURITY_REFERENCE.md` for the full breakdown — summary: JWT rotation, bcrypt hashing, helmet headers, CORS allowlist, tiered rate limiting, CSRF double-submit, NoSQL injection sanitization, HPP protection, recursive XSS stripping, centralized error handling with no stack-trace leakage in production, environment-variable-based secrets with a documented `.env.example`.

## Testing tools (configured, not yet used)
- **Jest** + **supertest** are devDependencies and `npm test` is wired in `package.json`, but **no test files exist yet** — see TODO.md and TESTING_GUIDE.md. Adding `mongodb-memory-server` would be needed to run integration tests without a persistent test database.

## Why each major technology was selected (cross-reference)
For the full "why," not just "what," see `PROJECT_MEMORY.md` and `docs/ARCHITECTURE.md` — this file intentionally stays a flat reference list; the reasoning lives in those two documents to avoid duplicating it in three places.
