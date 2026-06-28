# TODO.md

## High Priority

- [ ] Build `admin/services.html` + `admin/js/services.js` — CRUD UI for the existing, complete `/api/v1/services` admin endpoints
- [ ] Build `admin/doctors.html` + `admin/js/doctors.js` — CRUD UI + photo upload, calling `/api/v1/doctors`
- [ ] Build `admin/testimonials.html` + `admin/js/testimonials.js` — moderation queue UI (approve/reject), calling `/api/v1/testimonials/admin/all` and `/approve`
- [ ] Build `admin/gallery.html` + `admin/js/gallery.js` — before/after upload UI with the consent checkbox surfaced clearly, calling `/api/v1/gallery`
- [ ] Build `admin/blog.html` + `admin/js/blog.js` — CMS UI (draft/publish/schedule), calling `/api/v1/blog`
- [ ] Stand up a real MongoDB instance and run every endpoint at least once manually (this has never been done — see KNOWN_LIMITATIONS.md)

## Medium Priority

- [ ] Write Jest + Supertest tests for the auth flow (register/login/refresh/logout/change-password) and at least one full CRUD resource
- [ ] Add `mongodb-memory-server` as a devDependency to make those tests runnable without a persistent test DB
- [ ] Centralize `window.__API_BASE_URL__` (currently hardcoded inline in 11+ HTML files) into a single config approach — either a tiny shared `config.js` loaded before `api.js`, or a build-time injection step
- [ ] Run a real Lighthouse audit against a deployed (or even just locally-served) instance and record actual scores in `KNOWN_LIMITATIONS.md`
- [ ] Run an axe DevTools / WAVE accessibility pass against the live pages and fix any findings
- [ ] Add `nodemon.json` or equivalent to ignore the `uploads/` directory (currently any uploaded file will trigger a dev-server restart)

## Low Priority

- [ ] Unify `frontend/public/js/api.js` and `frontend/public/admin/js/admin-api.js` into one module with a mode flag, removing the conceptual duplication noted in Technical Debt
- [ ] Add pagination UI on the public Blog and Gallery pages (backend already supports `page`/`limit` query params; frontend currently fetches only the first page)
- [ ] Add a `404.html` page (referenced in `frontend/nginx.conf`'s `error_page` directive but not yet created)
- [ ] Add ESLint config file (`eslint` is a devDependency and `npm run lint` is wired, but no `.eslintrc` exists yet)

## Future Improvements

- [ ] Multi-location support (currently the data model assumes a single clinic location)
- [ ] SMS appointment reminders (Twilio or similar) — would slot in alongside the existing email confirmation flow in `appointmentController.js`
- [ ] Online payment for cosmetic/elective procedures
- [ ] Patient portal (view own appointment history) — would require a separate, non-admin authenticated role, which the current `User` model's role enum doesn't include

## Nice-to-Have Features

- [ ] Dark mode (explicitly deferred — see `tokens.css` comment: "Reserved for future dark-mode pass; site currently ships light-only by design")
- [ ] Multi-language support (i18n) for local SEO in non-English-speaking markets
- [ ] Real-time appointment availability calendar instead of free-text preferred date/time

## Bugs

- None currently known. (No live-traffic testing has occurred, so this list is necessarily incomplete — see KNOWN_LIMITATIONS.md.)

## Optimizations

- [ ] Bundle/minify CSS and JS once the file count grows enough to justify the added build complexity (not yet justified at current scope — see PROJECT_MEMORY.md "Performance Decisions")
- [ ] Add database indexes review pass once real query patterns are known from production traffic (current indexes were chosen from the schema's likely access patterns, not from measured query logs)
