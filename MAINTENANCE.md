# Maintenance & Launch Checklist

## Before this goes live as a real business website

Everything in this list is currently placeholder/demo content. None of it should be presented as real to actual site visitors.

| What | Where | Action needed |
|---|---|---|
| Clinic name, address, phone | Every HTML file's header/footer, plus the `Dentist` JSON-LD schema in `index.html` | Find-and-replace `Bright Smile`, `123 Placeholder Avenue`, `(555) 123-4567` across all HTML files |
| Doctor profiles | Seeded via `backend/src/seed/seed.js`, managed via admin dashboard after launch | Replace seed data or add real doctors through the admin dashboard; remove the "(placeholder)" markers from titles |
| Testimonials | Same as above | Only publish testimonials from real patients who consented to having their (first name + initial, by default) quote shown publicly |
| Smile gallery before/after photos | Admin dashboard → Gallery | The `GalleryItem` model **will not let you publish an item without `consentObtained: true`** — this is enforced in the schema, not just a UI checkbox, specifically so a real patient photo can't go live without recorded consent |
| Blog posts | Admin dashboard → Blog | The seeded post is explicitly a placeholder; write real content before publishing |
| Statistics on the homepage (years in practice, patients treated, rating, retention) | `index.html`, the `data-count-to` attributes in the stats band | These are placeholder numbers with a `visually-hidden` disclaimer in the HTML. Replace with verified figures, and remove the disclaimer once they're real |
| Google Maps embed, WhatsApp number, Google Business Profile ID | `contact.html`, footer WhatsApp links, `.env` | Add your real `GOOGLE_MAPS_API_KEY`, update `WHATSAPP_PHONE_NUMBER`, and link your real Google Business Profile |
| Default admin password | Set via `ADMIN_SEED_PASSWORD` in `.env` before first seed | Change it immediately after first login, via the admin dashboard's change-password screen |

## Day-to-day content management

Once deployed, non-technical staff can manage most content through the admin dashboard (`/admin/`) without touching code:
- **Appointments**: view, filter by status/date, confirm/cancel/mark completed, add internal notes
- **Contact inquiries**: view, mark in-progress/resolved/archived
- **Services**: edit descriptions, benefits, FAQs, pricing display text, feature/unfeature on homepage
- **Doctors**: add/edit profiles, upload photos
- **Testimonials**: approve/reject submissions before they go public (nothing shows on the public site until approved)
- **Gallery**: upload before/after pairs (consent checkbox required to publish)
- **Blog**: draft, schedule, or publish posts

## Extending the system

- **Adding a new treatment page**: just add a new `Service` document via the admin dashboard or seed script — `service-detail.html` renders any service dynamically by slug, no new HTML file needed.
- **Adding a new static page** (e.g. a careers page): copy the structure of `about.html` (header/footer markup is duplicated per-page intentionally, for SEO and no-JS resilience — don't try to extract it into a shared include without also solving server-side includes or a build step).
- **Changing the color palette**: edit `frontend/public/css/tokens.css` only — every component references the CSS variables, nothing hardcodes a hex value outside that file (check before adding new CSS, to keep this true).
- **Adding a new admin role permission boundary**: update the `authorize(...)` calls in the relevant `backend/src/routes/*.js` file — boundaries are enforced server-side, so a UI-only change is never sufficient on its own.

## Routine maintenance

- **Dependencies**: run `npm outdated --prefix backend` periodically; prioritize security patches for `jsonwebtoken`, `bcryptjs`, `mongoose`, and `helmet` specifically.
- **JWT secrets**: rotating them invalidates all active sessions (acceptable for a low-traffic clinic site) — do this if you ever suspect a leak.
- **Database backups**: if self-hosting MongoDB, set up `mongodump` on a cron schedule; if using Atlas, enable their automated backups.
- **Sitemap**: `npm run sitemap` (from the project root) regenerates `sitemap.xml` from live API data — re-run it after adding services or blog posts in bulk, or set it up as a periodic cron job in production.
- **Logs**: in production, Winston writes to `backend/logs/error.log` and `combined.log` — rotate or ship these to a log aggregator rather than letting them grow unbounded.
