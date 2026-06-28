# Architecture & Design System

## Why no `.fig` file

A native Figma file can't be authored directly in this build environment — there's no tool here that outputs binary/proprietary Figma project files. What follows is the practical substitute a designer would actually need to rebuild this system in Figma: the full token spec, type scale, component inventory, and layout logic. If you have a Figma team or organization plan key, a FigJam wireframe of the page layouts can be generated on request via Figma's diagramming tool — that's a complementary deliverable, not a replacement for this spec.

## Design concept: "The Arc"

Dental clinic marketing sites default to one of a few clichés: mint-green palettes, generic tooth clip-art, stock photography of suspiciously perfect smiles. This build deliberately avoids all three. The signature element is **the dental arch's own curve** — used literally:

- As an animated underline beneath the hero headline (draws itself on page load)
- As the connective path through the treatment timeline (a real sequence, so numbering and a path both carry real information)
- As the frame around the before/after comparison slider

No fabricated stock photography of "real" patients is used anywhere — hero and feature graphics are abstract line-art SVG, and every place a real photo would normally go (doctor headshots, patient testimonial photos, before/after case photos) uses a clearly-marked placeholder (initials avatar, illustrative SVG, or an explicit "replace before launch" comment) rather than an invented image presented as real.

## Design tokens

Defined in `frontend/public/css/tokens.css`. Reproduce these exactly if rebuilding in Figma.

### Color
| Token | Hex | Use |
|---|---|---|
| `--ink` | `#16302B` | Primary text |
| `--ink-soft` | `#3F5650` | Secondary text |
| `--porcelain` | `#FBFAF7` | Page background |
| `--porcelain-dim` | `#F3F1EA` | Alternate section background |
| `--teal` | `#2F6F62` | Primary brand color |
| `--teal-deep` | `#1D4940` | Hover states, dark sections |
| `--teal-mist` | `#E4EFEC` | Tinted backgrounds, badges |
| `--coral` | `#E8866B` | Single accent — CTAs and highlights only |
| `--coral-deep` | `#D06A4E` | CTA hover |
| `--mist` | `#D7DDE0` | Borders, dividers |

### Type
- **Display**: Bricolage Grotesque (600/700/800) — headlines, used with restraint, never for body copy
- **Body**: Inter (400/500/600/700) — everything readable
- **Utility/mono**: IBM Plex Mono (400/500) — stat labels, badges, timeline markers, eyebrow labels. Chosen because it reads as clinical/precise without being cold — appropriate for a healthcare brand that wants to feel both modern and trustworthy.

Type scale (rem, see `tokens.css` for the full clamp() responsive values): 0.6875 / 0.8125 / 0.9375 / 1.0625 / 1.25 / 1.625 / 2.25 / 3.25 / 4.5

### Spacing
8px-based scale: 0.5 / 0.75 / 1 / 1.5 / 2 / 3 / 4.5 / 6 / 9 rem

### Motion
- Standard ease: `cubic-bezier(0.16, 1, 0.3, 1)` (ease-out, used for reveals/hovers)
- Durations: 180ms (micro-interactions) / 320ms (standard transitions) / 600ms (section reveals) / 1400ms (signature arc-draw)
- **Everything animated is gated behind `prefers-reduced-motion: reduce`** at the CSS level (durations collapse to 0ms) — this is not optional per-component, it's a global override.

## Component inventory

All in `frontend/public/css/components.css` and `interactive.css`:
- Buttons (primary/secondary/ghost, two sizes)
- Cards (generic + service-specific variant with hover gradient wash)
- Glassmorphism panel (used sparingly: sticky header on scroll, floating badges — not as a default surface treatment)
- Sticky header with mobile nav drawer
- Footer (4-column grid, collapses to 2 on mobile)
- Floating action stack (book now / WhatsApp / back-to-top)
- Badges (default/success/warning/danger)
- Accordion (FAQ — keyboard navigable, single or multi-open)
- Form fields with validation states
- Skeleton loading shimmer
- Testimonial carousel (touch-swipeable, autoplay with pause-on-hover/focus)
- Before/after comparison slider (pointer + keyboard accessible)
- Treatment timeline (the arc path, literally — only used because the content is a real sequence)

## Frontend architecture

**Why vanilla JS instead of a framework:** the brief allows either, and for a content-first, SEO-critical, multi-page marketing site, a framework's hydration/runtime cost works against the Lighthouse and Core Web Vitals targets rather than for them. Each page is a standalone HTML file (better for SEO crawling and for `<link rel="canonical">` correctness) sharing a common CSS/JS toolkit — no build step, so "viewing source" always reflects exactly what ships.

- `js/api.js` — single fetch wrapper, handles CSRF token retrieval/attachment for all public form submissions
- `js/animations.js` — one shared `IntersectionObserver` instance reused across every `[data-reveal]` element (deliberately not one observer per element — matters once the gallery/blog pages have dozens of cards)
- `js/components/*.js` — self-contained, no dependencies between them (accordion, carousel, before-after slider)
- `js/<page>.js` — one data-loader/handler file per dynamic page, calling the API and rendering into the static HTML shell

## Backend architecture

Layered: `routes` → `validators` (express-validator, reject bad input before it reaches business logic) → `controllers` (business logic, no Express-specific code beyond req/res) → `models` (Mongoose schemas, including business-rule validation like the gallery's consent-before-publish guard).

**Auth model**: JWT access tokens (short-lived, 15 min default) for API calls, paired with a rotating refresh token. The refresh token is itself a signed JWT (so the server can identify the user from the cookie alone) but is also hashed and stored on the user document — meaning a stolen old refresh token stops working the instant a newer one is issued, and logout invalidates it server-side immediately rather than just deleting a client-side cookie.

**Why these specific security middleware, in this order** (see `src/app.js`): helmet and CORS first (reject/shape the request before anything else touches it) → body parsing → sanitization (mongo-sanitize, hpp, custom XSS strip) → compression → logging → rate limiting → routes → 404 handler → centralized error handler last. Each layer assumes everything before it has already run.

## Data model relationships

```
Service ──< Appointment (booking references a service, optionally a doctor)
Service ──< Testimonial (optional treatment reference)
Service ──< GalleryItem (optional treatment reference)
Doctor  ──< Appointment (optional)
Doctor  ──< BlogPost (author)
User (admin/editor/superadmin) — no public-facing relationships, dashboard-only
```

Three roles exist for the admin dashboard: `superadmin` (full access, including provisioning new admin accounts), `admin` (everything except provisioning accounts), `editor` (can write blog/testimonial content, cannot delete or manage appointments' destructive actions). Role boundaries are enforced at the route level via the `authorize()` middleware, not just hidden in the UI.
