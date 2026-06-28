# TESTING_GUIDE.md

## Current state: no automated tests exist yet

`jest` and `supertest` are devDependencies and `npm test` (→ `jest --runInBand`) is wired in `backend/package.json`, but **no test files have been written**. Running `npm test` today will report "no tests found." This guide documents the intended approach for whoever writes the first tests, plus what manual/tooling-based verification has and hasn't been done so far.

## Unit testing (intended approach, not yet implemented)

- Target: pure functions and model methods that don't require a DB connection — e.g. `utils/AppError.js`'s static factories, `User` model's `comparePassword`/`setRefreshToken` methods (these do hit the DB via `.save()`, so they're really integration-level, see below), slug generation logic.
- Recommended tool: Jest (already a devDependency), no additional setup needed for pure-function tests.

## Integration testing (intended approach, not yet implemented)

- Target: full request/response cycles through Express, using `supertest` against the exported `app` (from `src/app.js`, not `server.js`, so no real network port binding is needed).
- **Requires a test database.** No persistent test MongoDB exists in this environment. Recommended: add `mongodb-memory-server` as a devDependency, spin up an in-memory MongoDB instance in a Jest `beforeAll`/`afterAll` global setup, and point `MONGO_URI_TEST` (already defined in `.env.example`/`config/index.js` for this exact purpose) at it.
- Minimum recommended first test suite:
  1. Auth flow: register (as seeded superadmin) → login → access a protected route with the token → refresh → logout → confirm the old refresh token no longer works (this directly tests the rotation/revocation property documented in SECURITY_REFERENCE.md)
  2. One full CRUD resource (Services is the simplest, no file upload involved) — create → read → update → delete, plus a validation-failure case and an unauthorized-access case
  3. The Gallery consent-enforcement rule specifically — attempt to create a `GalleryItem` with `isPublished: true, consentObtained: false` and confirm it's rejected (this is the single most important business-rule test in the codebase, per PROJECT_MEMORY.md/DECISIONS.md ADR-005)

## Manual testing (what has actually been done)

Performed during this build, all without a live database:
- `node --check` on every backend `.js` file (syntax only)
- `node -e "require('./src/app')"` with dummy environment secrets — confirms the app object builds and all 17 middleware/route layers mount without a `require()` or syntax error. **This does not exercise any actual route logic or touch a database.**
- `node --check` on every frontend `.js` file (syntax only)
- A Python `html.parser`-based pass over every `.html` file, confirming each parses without raising an exception (this catches malformed tags, but is not equivalent to HTML5 validator-level conformance checking, and does not check anything about rendered visual correctness)
- `node --check` on `scripts/generate-sitemap.js`

**Never performed**: any test that requires a running MongoDB instance, any test that actually sends an HTTP request to a running server, any browser-based rendering check (no headless browser was available in the build environment), any Lighthouse run, any accessibility scanner run.

## Lighthouse (not yet run)

Once deployed (or even just served locally via `npx serve`), run:
```bash
npx lighthouse http://localhost:3000 --view
```
Record the four category scores (Performance/Accessibility/Best Practices/SEO) in `KNOWN_LIMITATIONS.md`, replacing the current "not yet measured" language there. The build follows practices generally associated with high scores (lazy image loading where applicable, no blocking JS frameworks, semantic HTML, minimal unused CSS) but the actual number has never been measured.

## Accessibility testing (not yet run)

Recommended tools, either works:
```bash
npx @axe-core/cli http://localhost:3000
```
or the axe DevTools / WAVE browser extensions, run manually against each page. Pay particular attention to: the mobile nav drawer's focus trap behavior, the before/after slider's keyboard operability (arrow keys + Home/End, documented in COMPONENT_MAP.md but never tested with a screen reader), and the carousel's `aria-hidden` toggling on non-active slides.

## Security testing (not yet run)

`npm audit --prefix backend` has not been run in this environment (no confirmation either way — should be run and any findings resolved before production use). No penetration testing or SAST tooling has been applied. See SECURITY_REFERENCE.md's closing section for the full list of what hasn't been independently verified.

## Recommended testing order for whoever picks this up

1. `npm audit` first (fastest, catches known-vulnerable dependencies with zero new code)
2. Manual smoke test against a real local MongoDB instance (this has literally never happened — see KNOWN_LIMITATIONS.md — and is the highest-value next testing step by far)
3. First Jest/Supertest suite (auth flow + Services CRUD + Gallery consent rule, per above)
4. Lighthouse + axe against a locally-served instance
5. Repeat Lighthouse + axe against the actual deployed production URL once live, since CDN/network conditions differ from local
