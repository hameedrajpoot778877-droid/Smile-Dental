# ROADMAP.md

## Current Phase: Phase 1 complete — Backend + public frontend feature-complete; admin partial

All 8 backend resources, all 11 public-facing pages, and 2 of 7 admin views are built and pass static validation. See CONTINUE_HERE.md Section 11 for exactly what "validated" means (no live DB test has occurred).

## Phase 2 — Complete the admin dashboard (next, unblocked)

Build the 5 remaining admin management pages (Services, Doctors, Testimonials, Gallery, Blog). No backend work required — every endpoint they need already exists and is documented in API_REFERENCE.md. Each follows the same pattern as `admin/appointments.html`: a table view fed by `admin-api.js`, status/filter controls, and a modal or inline form for create/edit. Estimated to be the fastest remaining phase since it's pure UI work against a stable, complete API.

## Phase 3 — Verification

- Stand up a real MongoDB instance (local or Atlas) and manually exercise every endpoint at least once, including the full booking → admin-confirm → email-notification path
- Write the first Jest/Supertest test suite (auth flow + one full CRUD resource, minimum) — requires adding `mongodb-memory-server`
- Run a real Lighthouse audit and a real accessibility audit (axe or WAVE) against a locally-served instance, and record actual numbers in KNOWN_LIMITATIONS.md, replacing the current "not yet measured" language
- Centralize `window.__API_BASE_URL__` before attempting any real deployment (currently duplicated inline across 11+ HTML files)

## Phase 4 — Real content & deployment

- Replace every placeholder (clinic name/address/phone, doctor bios, testimonials, gallery photos with documented consent, blog posts, homepage statistics) with real, verified, consented content — full checklist already in `docs/MAINTENANCE.md`
- Deploy via one of the three documented paths in `docs/DEPLOYMENT.md` (Docker Compose / manual VPS+PM2 / managed platform)
- Re-run Lighthouse/axe against the live production URL

## Phase 5 — Long-term / scalability ideas (not committed, see FUTURE_IDEAS.md for the full unfiltered list)

- Multi-location support: the current data model assumes a single clinic; adding locations would mean a new `Location` model and a `location` reference on `Appointment`/`Doctor`/`Service` availability, plus per-location contact info on the frontend
- Patient portal: would require a new, non-admin authenticated role (the current `User` model's role enum — `superadmin`/`admin`/`editor` — has no patient-facing role) and a separate auth flow from the admin dashboard's
- SMS reminders: slots in next to the existing email-confirmation code path in `appointmentController.js`; would need a Twilio (or similar) integration and a new env-var block
- Real-time availability calendar: replacing the current free-text preferred-date/time booking field with an actual slot-booking system against doctor schedules — a meaningfully larger feature requiring a new `Availability`/`Schedule` model
- Online payment for elective/cosmetic procedures: would need a payment processor integration (Stripe is the typical default) and PCI-scope consideration, kept explicitly out of scope for this build

## Scalability notes (for whoever picks this up)

- MongoDB indexes currently chosen from anticipated access patterns (status+date on Appointment, slug lookups on Service/Doctor/BlogPost, isApproved/isPublished flags on Testimonial/GalleryItem) — re-evaluate against real query logs once there's production traffic, per TODO.md "Optimizations"
- The backend has no caching layer (no Redis, no in-memory cache) — fine at clinic-website traffic volumes; would be the first thing to add if traffic grew by an order of magnitude, starting with the public `GET /services` and `GET /testimonials` endpoints since their data changes infrequently
- File uploads go to local disk (`backend/uploads/`) via Multer — fine for a single-server deployment; would need migrating to S3-compatible object storage before any horizontally-scaled (multi-instance) deployment, since local disk storage doesn't share across instances
