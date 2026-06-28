# CHANGELOG.md

Format loosely follows [Keep a Changelog](https://keepachangelog.com/); semantic versioning intent: MAJOR for breaking API/schema changes, MINOR for new features, PATCH for fixes.

## [1.0.0] — Initial feature-complete build (2026-06-27)

### Added
- Backend: full Express/MongoDB API across 8 resources (auth, appointments, contact, services, doctors, testimonials, gallery, blog) with complete security middleware stack (helmet, CORS allowlist, tiered rate limiting, CSRF, NoSQL-injection/XSS/HPP protection, centralized error handling)
- JWT authentication with rotating, server-revocable refresh tokens; 3-tier role system (superadmin/admin/editor)
- Frontend: 11 public pages (Home, About, Services, Service Detail, Gallery, Testimonials, Blog, Blog Post, FAQ, Contact, Booking) — fully responsive, animated (scroll reveals, signature arc-draw motif, counters, parallax, carousel, before/after slider, accordion)
- Admin dashboard: login, stats overview, Appointments management, Contacts management
- Full SEO implementation: per-page meta/OG/Twitter tags, JSON-LD structured data (Dentist/LocalBusiness, BreadcrumbList, dynamically-injected MedicalProcedure/FAQPage/Article schema on dynamic pages), sitemap generator script, robots.txt
- Docker Compose orchestration (MongoDB + backend + Nginx-served frontend), standalone Dockerfiles for both services
- Documentation: README, docs/{INSTALLATION,DEPLOYMENT,ARCHITECTURE,MAINTENANCE}.md
- Seed script for demo content (clearly marked placeholder)

### Known gaps at this version (see KNOWN_LIMITATIONS.md / TODO.md for full detail)
- Admin UI missing for Services/Doctors/Testimonials/Gallery/Blog (backend complete, frontend not built)
- Zero automated tests written
- Never tested against a live MongoDB instance
- No Lighthouse/axe audit performed
- `window.__API_BASE_URL__` hardcoded per-file rather than centrally configured

### Fixed during this build (not a post-release fix, noted for transparency)
- `authController.js`'s refresh-token flow was drafted incorrectly on the first attempt (no mechanism to identify the user from an opaque refresh token cookie) and was caught and rewritten before being considered complete — see DEVELOPMENT_LOG.md Phase 1 and PROJECT_MEMORY.md for the corrected design.
- Several stray empty directories (literal folder names like `{css,js}`, artifacts of a shell brace-expansion mistake during scaffolding) were identified and removed during final project validation; no deliverable files were affected.

## [Unreleased]

Nothing merged yet. See TODO.md "High Priority" for what's expected to land first (the five remaining admin UI pages).
