# COMPONENT_MAP.md

No component framework is used — "components" here means reusable CSS class patterns + their paired JS behavior modules. Each entry: what it is, where it's defined, how to use it, configuration surface.

## Buttons
- **Defined in**: `css/components.css`
- **Classes**: `.btn` (base) + one of `.btn-primary` / `.btn-secondary` / `.btn-ghost`, optionally `.btn-block` or `.btn-sm`
- **Usage**: `<a class="btn btn-primary" href="booking.html">Book Now</a>` — works on `<a>` or `<button>`
- **Config surface**: none (pure CSS), color comes entirely from `tokens.css`

## Cards
- **Defined in**: `css/components.css`
- **Classes**: `.card` (generic) or `.card-service` (adds icon slot + hover gradient wash), `.card-icon` for the icon wrapper
- **Usage**: see any `<article class="card card-service">` block in `index.html`'s services grid
- **Config surface**: none structural; content is whatever's placed inside

## Sticky header / mobile nav
- **Defined in**: `css/components.css` (`.site-header`, `.nav-links`, `.nav-toggle`) + `js/nav.js`
- **Behavior**: `js/nav.js` toggles `.is-scrolled` on `.site-header` past 24px scroll, toggles `.is-open` on `.nav-links` for mobile, manages `aria-expanded`, traps body scroll while menu open, closes on Escape or link click
- **Required markup**: exact class names above; `js/nav.js` does a `document.querySelector` for each, so renaming any class breaks the behavior silently (no error thrown, the feature just stops working)

## Accordion (FAQ)
- **Defined in**: `css/components.css` (`.accordion-item/-trigger/-icon/-panel/-panel-inner`) + `js/components/accordion.js`
- **Markup contract**: documented in a comment at the top of `accordion.js` — requires `aria-controls`/`aria-expanded` on the trigger matching an `id` on the panel
- **Config surface**: `data-accordion-mode="multi"` on the wrapping `[data-accordion]` element allows multiple panels open at once (default is single-open/accordion-style)
- **Keyboard support**: ArrowUp/ArrowDown move focus between triggers within the same accordion root

## Testimonial carousel
- **Defined in**: `css/interactive.css` (`.carousel*`) + `js/components/carousel.js`
- **Markup contract**: documented in a comment at the top of `carousel.js`
- **Config surface**: `data-autoplay="6000"` (ms) on the `[data-carousel]` root; omit for no autoplay
- **Behavior**: pause-on-hover/focus, touch swipe (50px threshold), arrow-key navigation, dot indicators auto-generated from slide count
- **Re-init hook**: `window.__initCarousels__()` — call after dynamically injecting new slide markup (used by `js/home.js`)

## Before/after slider
- **Defined in**: `css/interactive.css` (`.ba-slider*`) + `js/components/before-after.js`
- **Markup contract**: documented in a comment at the top of `before-after.js`; requires `role="slider"` + `aria-valuemin/max/now` for accessibility
- **Behavior**: Pointer Events drag, keyboard arrow keys (5% steps), Home/End jump to 0/100
- **Config surface**: none beyond the two image sources (before/after)

## Treatment timeline
- **Defined in**: `css/interactive.css` (`.timeline*`) — no JS component, purely CSS + a static SVG path for the connecting line
- **Usage**: only on `index.html` currently; the SVG path coordinates are hand-tuned to the 4-step layout and would need adjusting if the step count changes
- **Why no JS**: the only "interactivity" is a hover state on `.timeline-marker`, handled entirely by `:hover`/`.is-active` CSS — no behavior needed

## Form fields
- **Defined in**: `css/components.css` (`.field`, `.field label/input/select/textarea`, `.field.has-error`, `.error-text`)
- **Usage**: every form on `contact.html` and `booking.html`
- **Validation pattern**: client-side validation (if any) toggles `.has-error` on the `.field` wrapper and populates the `.error-text` span; server-side validation errors from `express-validator` are mapped to the same fields by the page's loader JS (`js/contact.js`/`js/booking.js`)

## Skeleton loading state
- **Defined in**: `css/components.css` (`.skeleton`, shimmer keyframe)
- **Usage**: placeholder blocks shown before async content loads (e.g. the 3 skeleton cards in `index.html`'s `#services-grid` before `js/home.js` replaces them)
- **Pattern**: always paired with a real container that gets its `innerHTML` replaced once data arrives — never a separate overlay

## Floating action stack
- **Defined in**: `css/components.css` (`.floating-stack`, `.fab`, `.fab-book`, `.fab-whatsapp`, `.fab-top`)
- **Usage**: identical markup block repeated at the bottom of every public page (`.fab-top` back-to-top, `.fab-whatsapp` click-to-chat, `.fab-book` sticky booking CTA)
- **Behavior**: `.fab-top` visibility toggled by `js/nav.js` past 480px scroll; click scrolls to top via `window.scrollTo({behavior:'smooth'})`

## Badges
- **Defined in**: `css/components.css` (`.badge`, `.badge-success/-warning/-danger`)
- **Usage**: status indicators in the admin tables (`admin/appointments.html`, `admin/contacts.html`) — e.g. a `pending` appointment renders with `.badge` default, `confirmed` with `.badge-success`

## Admin-specific components
- **Defined in**: `admin/css/admin.css` (not yet documented in DESIGN_REFERENCE.md in full detail — see that file's admin section)
- **Toast notifications**: `admin/js/toast.js` exposes a simple `showToast(message, type)` function used by every admin action (create/update/delete success or failure feedback)
- **Auth guard**: `admin/js/auth-guard.js` is not a visual component but a behavioral one — runs on every protected admin page, redirects to `login.html` if no valid access token is found in memory/sessionStorage

## Components that do NOT yet exist (needed for TODO.md Phase 2)
- Admin data table/CRUD-form pattern for Services/Doctors/Testimonials/Gallery/Blog — `admin/appointments.html` is the closest existing template to copy from, since it already implements the table + status-filter + inline-update pattern these five pages will need
