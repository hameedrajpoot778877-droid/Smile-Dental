# PROJECT_MEMORY.md — Engineering Decisions & Rationale

Each entry: decision → reason. If revisiting any of these, understand the reason first.

## UI Decisions

- **Vanilla JS, no framework** → Multi-page, SEO-critical, content-first marketing site. A framework's hydration/runtime cost works against Lighthouse/Core Web Vitals targets here, not for them. Also means "view source" always shows exactly what ships, with no build-step trust gap.
- **Header/footer markup duplicated per HTML page, not templated** → No server-side templating engine was introduced (would add a build/render step the brief didn't ask for), and client-side `fetch`-and-inject of a shared header would cause a flash-of-missing-nav and hurt no-JS resilience and crawlability. Accepted tradeoff: nav changes must be applied to every file. Documented as technical debt.
- **One CSS file per page (`css/pages/*.css`) plus shared base files** → keeps page-specific layout rules (e.g. the hero grid on Home) out of the global components file, so editing one page's layout can't accidentally affect another's.

## UX Decisions

- **Floating "Book Now" button on every page, not just nav link** → booking is the primary conversion action for a clinic site; reduces friction from any entry point.
- **Treatment timeline uses a literal connecting path + numbered steps** → numbering/sequence visuals were deliberately *not* used elsewhere (e.g. not used for the services grid) because the design-system guidance flagged numbered markers as a generic AI-design tell unless the content is a genuine sequence. The timeline genuinely is one; the services list isn't.
- **Before/after slider on the homepage uses an illustrative SVG placeholder, not a fabricated "real" photo** → fabricating a photo and presenting it as a real patient's before/after would be dishonest; an abstract illustration with an explicit "this is illustrative" note in a visually-hidden paragraph was the honest choice.

## Backend Decisions

- **express-async-handler everywhere instead of manual try/catch** → removes repetitive boilerplate and guarantees no controller can ever swallow an error silently; every thrown error reaches the central handler.
- **AppError class with static factory methods (`AppError.notFound()`, etc.)** → keeps controllers declarative and ensures every operational error carries a correct, intentional HTTP status code rather than defaulting to 500.
- **Centralized error handler normalizes Mongoose/JWT/Multer errors** → so controllers never need to know the shape of a Mongoose `ValidationError` or a `CastError`; one place translates all of them into the same response envelope.

## Database Decisions

- **MongoDB/Mongoose over a relational DB** → content here (services, blog posts, gallery items with optional fields, FAQs as embedded subdocuments) is naturally document-shaped and benefits from schema flexibility (e.g. adding a new optional service field doesn't require a migration). Also directly matches the brief's stated preference.
- **Slugs auto-generated via `slugify` in a `pre('save')` hook** on Service/Doctor/BlogPost → avoids requiring admin users to hand-author URL-safe slugs, while still allowing the field to exist and be queried directly.
- **GalleryItem has a schema-level `pre('validate')` guard refusing to publish without `consentObtained: true`** → this was made a *data-layer* rule, not just a UI checkbox, specifically so no code path (including a future admin UI bug, or a direct API call) can publish a real patient photo without recorded consent. This is the single most deliberate security/ethics decision in the schema layer.
- **Testimonials require explicit `isApproved` before appearing publicly** → prevents any submitted/seeded quote from going live without a human reviewing it first.

## API Decisions

- **All routes mounted under `/api/v1`** → versioning from day one, even though there's only one version, so a future v2 doesn't require restructuring.
- **Consistent response envelope (`{ success, data, message, meta }`) via `apiResponse.js` helpers** → frontend code never needs per-endpoint-shaped parsing logic.
- **Admin-only sub-routes nested under the resource path (e.g. `/services/admin/all`) rather than a separate `/admin/*` API namespace** → kept resource logic colocated in one route file per resource rather than splitting public/admin concerns across two parallel route trees.

## Animation Decisions

- **Single shared `IntersectionObserver` instance for all `[data-reveal]` elements** → one observer is reused and `unobserve()`d per element after it fires, rather than instantiating one observer per element — matters once pages like Gallery/Blog have dozens of cards; avoids needless memory/CPU overhead.
- **All durations collapse to 0ms under `prefers-reduced-motion: reduce`, enforced as a CSS custom-property override, not a per-component JS check** → guarantees no component can forget to respect the setting, since the duration variables themselves go to zero globally.
- **Arc-draw animation uses `stroke-dashoffset` + `pathLength: 1`** → makes the "draw-on" effect resolution-independent (doesn't need the actual path length calculated in JS).

## Security Decisions

- **JWT access + rotating refresh token, refresh token hashed server-side** → a stolen old refresh token stops working the instant a new one is issued; logout invalidates server-side immediately rather than relying solely on client-side cookie deletion.
- **CSRF protection (double-submit cookie via `csrf-csrf`) applied only to cookie-authenticated routes (refresh/logout) and public unauthenticated form POSTs (booking/contact)** → Bearer-token-authenticated admin routes are NOT wrapped in CSRF middleware, because a forged cross-site request cannot attach a custom `Authorization` header — wrapping them would have been redundant, not "more secure."
- **Public booking/contact forms also require a CSRF token despite having no session to forge** → defense-in-depth against naive automated spam (the bot has to fetch a token first), not a textbook CSRF threat-model justification — documented as such so a future reviewer doesn't misunderstand the reasoning.
- **express-mongo-sanitize + hpp + custom xss-strip middleware run in that specific order, after body-parsing and before any route handler** → each assumes the previous one already ran; reordering them would reintroduce the exact injection classes they're meant to close.

## Performance Decisions

- **No CSS/JS bundling or minification** → file count and total size are small enough at this scope that the added build complexity wasn't justified; flagged in Technical Debt for revisit if the project grows.
- **`compression()` middleware enabled backend-wide; gzip enabled in the Nginx config for static assets** → covers both API JSON responses and static frontend assets without needing a CDN.
- **Images use `loading="lazy"` where applicable on the frontend and Multer is limited to JPEG/PNG/WEBP/AVIF only** → keeps upload sizes and page weight bounded without a separate image-optimization pipeline.

## SEO Decisions

- **One canonical URL + Open Graph + Twitter Card block per page, hand-written, not generated** → at 11 pages, generation tooling would be more complexity than it saves; revisit if the page count grows substantially.
- **`scripts/generate-sitemap.js` queries live Service/BlogPost data rather than a hand-maintained sitemap** → so newly added services/posts are automatically included without remembering to hand-edit `sitemap.xml`.
- **`robots.txt` disallows `/admin/` and `/booking.html`** → admin pages have no SEO value and shouldn't be indexed; the booking page was excluded to avoid search engines indexing a transactional form page over the informational pages that should rank.

## Accessibility Decisions

- **Focus-visible styling applied globally via `:focus-visible` rather than per-component** → guarantees no interactive element is ever missed.
- **Accordion, carousel, and before/after slider all support full keyboard operation (arrow keys, Home/End where relevant), not just mouse/touch** → required for WCAG 2.2 operability, and these three components are exactly the ones a generic component library would most likely ship mouse-only.
