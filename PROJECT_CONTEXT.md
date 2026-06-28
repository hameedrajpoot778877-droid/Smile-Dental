# PROJECT_CONTEXT.md

## Original Client Requirements (verbatim intent, condensed)

The client requested a "premium, modern, responsive website for a dental clinic" comparable to leading international healthcare brands, built as a custom full-stack JavaScript application (not a template), with explicit instructions across several follow-up messages:

1. Initial brief: full-stack JS dental clinic site — HTML5/CSS3/JS frontend, Node.js+Express backend, MongoDB database, with an extensive feature list (see Functional Requirements below) and a 14-page sitemap.
2. Follow-up: "Backend is backbone... do not simplify it or replace it with placeholders because of its size... work exactly like a senior software development agency... continue building until the entire project is complete."
3. Follow-up: explicit phase-by-phase, no-pause, no-summarization generation instructions with a "Next Files to Generate" checklist convention.
4. Follow-up (this handoff): comprehensive AI/developer handoff documentation under `/ai-handoff/`.

## Project Objectives

- Ship a believable, premium-feeling marketing site for a dental practice that could pass as a real client deliverable, structurally and visually.
- Demonstrate full-stack production patterns (auth, validation, security, CMS, file upload) rather than a static demo.
- Produce documentation thorough enough that the project is maintainable by someone (human or AI) who wasn't present for its creation.

## Functional Requirements (as specified)

- Pages: Home, About, Services (+ Implants/Braces/Cosmetic/Root Canal/Whitening detail), Smile Gallery, Testimonials, Blog, FAQ, Contact, Book Appointment
- Online appointment booking with email confirmation
- Contact form with email notification to clinic
- WhatsApp click-to-chat integration
- Google Maps integration (contact page)
- Admin dashboard: appointment management, inquiry management, blog CMS, gallery management, service management, doctor profile management
- Animations: scroll reveals, hero entrance sequence, counters, before/after slider, treatment timeline, testimonial carousel, FAQ accordion, floating action buttons, back-to-top, glassmorphism accents, parallax
- Full responsive support: phones, tablets, laptops, desktops, large screens

## Non-Functional Requirements (as specified)

- 90+ Lighthouse target (not independently verified in this build — see KNOWN_LIMITATIONS.md)
- WCAG 2.2 practices: semantic HTML, keyboard nav, ARIA, reduced-motion support, visible focus states
- Advanced SEO: structured data, Open Graph, Twitter Cards, sitemap, robots.txt, canonical URLs, local SEO readiness
- Security: input validation, rate limiting, CSRF protection, XSS protection, secure auth, env-based secrets, centralized error handling

## Constraints

- Build environment has no network access beyond a small package-registry allowlist (npm/pip/etc.) — no ability to install or run MongoDB, no ability to run a live Lighthouse audit against a deployed instance, no ability to fetch real stock photography (and doing so would have been inappropriate anyway — see Design Philosophy).
- No real clinic exists behind this project — every identifying detail is necessarily fictional/placeholder.
- A native Figma `.fig` binary cannot be authored by this tooling; the architecture doc serves as the practical substitute.

## Business Goals

Not a real business — this is a portfolio-grade reference implementation. The implied business goals it's built to *simulate* serving: patient acquisition via search/local SEO, reduced no-shows via a clear booking flow, reduced front-desk phone load via self-service booking and FAQ, and trust-building via transparent treatment/pricing information.

## User Personas (implied, not separately researched/validated)

- **New patient researching providers**: anxious about cost and pain, wants clear treatment explanations and real reviews before committing — addressed via the FAQ, treatment timeline, and testimonials sections.
- **Existing patient booking a follow-up**: wants speed, not persuasion — addressed via the dedicated booking page and floating "Book Now" button on every page.
- **Front-desk staff (admin user)**: needs to triage incoming appointment requests and contact inquiries quickly — addressed via the admin dashboard's status filters and notes fields.

## Design Philosophy

Deliberately avoids the three AI-generated-design clichés (warm-cream+serif+terracotta; near-black+neon-accent; broadsheet hairline-rule). Signature concept is "The Arc" — the dental arch's own curve, used as a structural/animated motif rather than decoration. No fabricated stock photography of "real" patients/doctors anywhere — placeholders are honest placeholders (initials avatars, abstract SVG), never images presented as real when they aren't. Full rationale in `docs/ARCHITECTURE.md` and `PROJECT_MEMORY.md`.

## Coding Standards

- CommonJS (`require`/`module.exports`) throughout the backend — no ESM, no TypeScript, matching the brief's plain-JS stack choice.
- Controllers use `express-async-handler`; never raw `try/catch` boilerplate per route.
- Errors are always thrown as `AppError` instances (or let Mongoose/JWT errors propagate, since the central handler normalizes them) — controllers never call `res.status().json()` directly for error paths.
- All Mongoose schemas use `{ timestamps: true }`.
- Frontend JS is vanilla ES2015+, wrapped in IIFEs (`(() => { ... })()`) per file to avoid leaking globals, with the sole intentional exception of `window.__API_BASE_URL__` and the few explicit `window.__initX__` hooks used for cross-file re-initialization (e.g. `window.__initCarousels__`).

## Naming Conventions

- Backend files: `camelCase.js` for controllers/routes/middleware/utils, `PascalCase.js` for Mongoose models (matching the exported model name).
- Mongo collections: pluralized lowercase via Mongoose default (`users`, `appointments`, `services`, etc.).
- CSS: kebab-case classes, BEM-ish where nesting matters (`.carousel-track`, `.carousel-slide`), CSS custom properties prefixed `--` and defined only in `tokens.css`.
- Frontend pages: kebab-case `.html` filenames matching their nav label (`service-detail.html`, `blog-post.html`).

## Folder Conventions

See `CONTINUE_HERE.md` Section 5 for the full tree. Rule of thumb: backend mirrors a standard MVC-ish layering (`models/controllers/routes/middleware/validators/utils`); frontend mirrors the public site structure 1:1 with no nested page folders (flat `public/*.html`), with `admin/` as the one nested exception since it's a distinct application surface.
