# DECISIONS.md — Architecture Decision Records

Format: Problem → Alternatives considered → Decision → Trade-offs accepted.

---

## ADR-001: Frontend framework choice

**Problem**: Need a frontend stack for a 14-page, animation-heavy, SEO-critical marketing site plus an admin dashboard.

**Alternatives considered**: React (SPA), Next.js (SSR/SSG), vanilla HTML/CSS/JS.

**Decision**: Vanilla HTML/CSS/JS, no framework, no build step.

**Trade-offs accepted**: No component reuse across files at the templating level (header/footer duplicated per page) in exchange for zero hydration cost, zero build-step trust gap, and the best achievable Lighthouse baseline for a content-first site. Revisit only if the page count or shared-state complexity grows enough to outweigh this (e.g. if a true patient portal with client-side routing is added — see ROADMAP.md Phase 5).

---

## ADR-002: Auth token strategy

**Problem**: Need admin dashboard authentication that's secure, revocable, and doesn't require a server-side session store.

**Alternatives considered**: (a) Single long-lived JWT, no refresh; (b) server-side sessions (Express session + store); (c) short-lived access token + long-lived refresh token, refresh stored client-side only; (d) short-lived access token + rotating refresh token with server-side hash verification.

**Decision**: (d).

**Trade-offs accepted**: Slightly more complex implementation (refresh tokens are themselves JWTs *and* hashed server-side) in exchange for: stateless access-token verification (no DB hit per request), AND server-side revocability (logout / suspected compromise immediately invalidates the refresh token), which option (c) cannot provide and option (b) would require a session store dependency for.

---

## ADR-003: CSRF protection scope

**Problem**: Decide which routes need CSRF protection.

**Alternatives considered**: (a) CSRF on every state-changing route; (b) CSRF on no routes (rely on CORS + SameSite cookies alone); (c) CSRF only on cookie-authenticated routes.

**Decision**: (c), extended to also cover the two public unauthenticated forms (booking, contact) as spam-resistance defense-in-depth.

**Trade-offs accepted**: Admin Bearer-token routes correctly have no CSRF wrapper (it would be security theater — see PROJECT_MEMORY.md), which means a reviewer unfamiliar with the reasoning might initially flag this as "missing" protection. Documented explicitly in three places (this file, PROJECT_MEMORY.md, inline code comments) to prevent that misunderstanding from causing a regression.

---

## ADR-004: Database choice

**Problem**: Choose a database for content that's a mix of structured (appointments, users) and semi-structured/flexible (services with optional fields, blog posts, embedded FAQs) data.

**Alternatives considered**: PostgreSQL (relational), MongoDB (document).

**Decision**: MongoDB + Mongoose.

**Trade-offs accepted**: No native relational JOINs or transactions across collections (acceptable here — there's no multi-document transaction requirement in the current feature set) in exchange for schema flexibility that matches the CMS-like content shape, and direct alignment with the brief's stated technology preference.

---

## ADR-005: Gallery consent enforcement location

**Problem**: A before/after gallery item should never be publicly visible without documented patient consent. Where should that rule live?

**Alternatives considered**: (a) UI checkbox only; (b) controller-level check; (c) schema-level `pre('validate')` hook.

**Decision**: (c), in addition to a matching check in the validator layer (defense in depth, not redundancy elimination).

**Trade-offs accepted**: Slightly more code (a Mongoose hook plus a validator-layer check) in exchange for a guarantee that holds even if a future admin UI bug, a direct API call, or a careless future controller change tries to bypass it — the database itself refuses the write.

---

## ADR-006: No CSS/JS build pipeline

**Problem**: Decide whether to introduce a bundler/minifier (Webpack, Vite, esbuild) for the frontend.

**Alternatives considered**: Add a build step now; defer indefinitely; defer with an explicit revisit trigger.

**Decision**: Defer, with an explicit revisit trigger documented (significant growth in file count/size — see PROJECT_MEMORY.md "Performance Decisions" and TODO.md "Optimizations").

**Trade-offs accepted**: Slightly larger unminified payload today, in exchange for zero build tooling to maintain at the current scope, and "view source equals what ships" for easier debugging/auditing.

---

## ADR-007: Documentation structure (this handoff)

**Problem**: User explicitly requested 26 separate handoff files rather than one combined document.

**Alternatives considered**: One mega-document; 26 separate files as specified; a smaller consolidated set with cross-references.

**Decision**: Built exactly the 26 files as specified, with deliberate cross-referencing (e.g. SKILLS.md points to PROJECT_MEMORY.md for "why" rather than duplicating it) to avoid the same information being copy-pasted in five places and silently drifting out of sync over time.

**Trade-offs accepted**: Some redundancy in *structure* (e.g. both DECISIONS.md and PROJECT_MEMORY.md cover engineering choices) was accepted because the user's brief described them as serving different audiences/granularities (PROJECT_MEMORY = decision log by category; DECISIONS = formal ADR format with alternatives-considered) — kept distinct rather than merged, per the explicit file list.
