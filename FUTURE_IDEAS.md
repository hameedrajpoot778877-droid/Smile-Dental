# FUTURE_IDEAS.md

Ideas intentionally postponed — not committed to the roadmap, not scoped, just captured so they aren't lost. Contrast with ROADMAP.md, which only contains phases actually planned.

## Patient-facing features
- Patient portal with appointment history (requires a new non-admin auth role — current `User` model has no patient role, see ROADMAP.md Phase 5)
- Online payment for cosmetic/elective procedures (Stripe or similar; explicit PCI-scope consideration needed, deliberately not started)
- SMS appointment reminders (Twilio or similar)
- Real-time slot-based availability calendar instead of free-text preferred date/time
- A "smile quiz" or interactive treatment-recommendation tool on the homepage
- Live chat widget (separate from the existing WhatsApp click-to-chat link)
- Patient-uploadable insurance card / ID for pre-visit paperwork

## Multi-location support
- New `Location` model; `location` reference added to `Appointment`, `Doctor` availability, and `Service` (in case pricing/availability differs by location)
- Location-aware contact page (map + hours per location) and a location-switcher in the header

## Admin/CMS enhancements
- Bulk actions in admin tables (e.g. mark multiple appointments confirmed at once)
- CSV export of appointments/contacts for offline reporting
- A simple analytics dashboard (booking conversion rate, most-requested services) — would need to start logging some additional event data not currently captured
- Drag-and-drop reordering for services/doctors/gallery items (the `order` field exists on every relevant model already; only the UI is missing)
- Rich text editor (e.g. a WYSIWYG) for blog `content` and service `description` fields, which currently expect raw HTML strings typed/pasted by an admin

## Internationalization
- Multi-language support (i18n) for local SEO in non-English-speaking markets — would touch nearly every HTML file and require restructuring how copy is stored (currently hardcoded directly in HTML, not pulled from a translatable content source)
- `hreflang` tags once multi-language exists

## Design/UX explorations
- Dark mode (deliberately deferred per a comment already in `tokens.css` — "site currently ships light-only by design")
- A more elaborate page-transition animation between internal page navigations (currently just the loading-spinner overlay, not a true shared-element transition)
- An interactive 3D or WebGL hero element (would be a significant departure from the current restrained, performance-conscious hero graphic approach — would need careful evaluation against the Lighthouse/Core Web Vitals goals before pursuing)

## Infrastructure
- Migrate file uploads from local disk to S3-compatible object storage (needed before any horizontally-scaled, multi-instance deployment — see ROADMAP.md scalability notes)
- Add a Redis caching layer in front of the public `GET /services` and `GET /testimonials` endpoints if traffic ever justifies it
- CI/CD pipeline (GitHub Actions or similar) running lint + tests + a Lighthouse check on every PR, once a test suite exists to run

## Content/marketing
- A "before you visit" patient-prep guide page
- Insurance-provider logos/partnership page
- A referral program page
