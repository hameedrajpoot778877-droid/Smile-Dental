# KNOWN_LIMITATIONS.md

Read this before assuming anything in this project is more verified than it actually is. Organized by category; each item states the limitation plainly and, where relevant, what would resolve it.

## Verification limitations (most important category)

- **No live MongoDB instance was ever connected to this backend during development.** The build environment had no network access to download or run MongoDB. What was verified instead: the app object builds cleanly (`require('./src/app')` succeeds with dummy secrets), all 17 middleware/route layers mount without a syntax/require error, every `.js` file passes `node --check`. **This is not equivalent to a real request ever having been processed end-to-end.** No endpoint has ever actually written to or read from a database. Resolve by: standing up a real MongoDB instance (local or Atlas) and manually exercising every endpoint at least once — this is the single highest-priority remaining verification task.
- **No Lighthouse audit has ever been run.** The "90+ Lighthouse score" target from the original brief is unverified — the build follows practices generally associated with good scores, but no number has been measured. Resolve by: `npx lighthouse <url> --view` against a served instance.
- **No accessibility audit (axe, WAVE, or manual screen-reader testing) has ever been run.** WCAG 2.2 practices were followed by design (semantic HTML, keyboard operability, focus-visible styling, reduced-motion support) but never independently checked. Resolve by: running an automated scanner plus at least one manual pass with a screen reader (NVDA/VoiceOver) on the booking form and the before/after slider specifically, since those are the most interaction-heavy components.
- **No security audit, penetration test, or dependency vulnerability scan (`npm audit` or equivalent) has been run.** See SECURITY_REFERENCE.md's closing section.
- **No browser ever actually rendered any page during development.** All HTML/CSS/JS correctness checks were syntax-level (Python `html.parser` for HTML, `node --check` for JS) — no visual regression testing, no cross-browser testing, no real-device testing occurred. It is possible that a CSS layout bug exists that none of these checks would catch.

## Functional limitations

- **Admin UI is incomplete.** Services, Doctors, Testimonials, Gallery, and Blog can only be managed via direct API calls (e.g. curl/Postman) — there is no admin web UI for them yet, even though their backend endpoints are fully built and documented in API_REFERENCE.md. Only Appointments and Contacts have admin pages.
- **No real appointment-slot system.** "Preferred time" is a free-text field on the booking form, not validated against actual doctor availability — double-booking is fully possible and must be caught manually by staff reviewing the admin appointments list, not prevented by the system.
- **`window.__API_BASE_URL__` is hardcoded inline, separately, in every HTML file** (11+ copies of the same `<script>` tag). There is no single config file. Forgetting to update even one copy when deploying to a new domain will cause that specific page's dynamic content to silently fail to load (it will fetch from the wrong URL, likely hitting a CORS error visible only in the browser console).
- **Dynamic-page SEO only works for JS-executing clients.** `service-detail.html` and `blog-post.html` update their own title/meta/canonical/schema via JavaScript after the API response arrives (see SEO_REFERENCE.md). A crawler or link-preview bot that does not execute JavaScript will see only generic placeholder tags, not the specific service/post's actual metadata.
- **No test suite exists.** `jest`/`supertest` are configured but zero test files have been written.

## Content limitations

- **Every piece of clinic-identifying content is fictional placeholder data**: the clinic name, address, phone number, doctor names/bios/credentials, testimonial quotes and patient names, blog post content, and the homepage's "years in practice / patients treated / rating / retention" statistics. None of it should be presented to a real audience as factual. Full replacement checklist in `docs/MAINTENANCE.md`.
- **Gallery before/after images on the homepage are abstract SVG illustrations, not photographs**, explicitly to avoid fabricating a "real" patient photo. The actual Gallery page (`gallery.html`) is wired to display real uploaded images once an admin adds them through the (currently-API-only, see above) gallery endpoint — but no real images have ever been uploaded in this build.

## Architectural limitations (accepted trade-offs, documented, not "bugs")

- No CSS/JS bundling/minification (see PROJECT_MEMORY.md "Performance Decisions" for why this is currently an accepted trade-off, not an oversight)
- Header/footer HTML duplicated across every page rather than templated (see PROJECT_MEMORY.md "UI Decisions")
- No caching layer (Redis or similar) — fine at anticipated traffic volumes, flagged in ROADMAP.md as the first thing to add if traffic grows significantly
- File uploads go to local disk, not object storage — would block horizontal scaling to multiple backend instances (see ROADMAP.md)

## Things that depend on external services and were never tested live

- Email sending (Nodemailer/SMTP) — the code has a documented graceful-degradation path (logs instead of sending if SMTP isn't configured) but no real SMTP provider was ever connected and tested in this environment
- Google Maps embed on the contact page — requires a real `GOOGLE_MAPS_API_KEY`; never tested with a real key
- WhatsApp click-to-chat link — uses a placeholder phone number (`+15551234567`); functionally it's just a `wa.me` URL, so it will "work" but obviously dial a non-real number until updated
- Google Business Profile integration — `GOOGLE_BUSINESS_PROFILE_ID` exists as a documented env var with no code consuming it yet; this is intent, not a wired integration

## A note on how this list was produced

This list was compiled by reviewing the actual codebase and build process, not generated generically — each item reflects something specifically true about *this* build. If you find a limitation not listed here while continuing development, add it rather than assuming silence means it doesn't exist.
