# SECURITY_REFERENCE.md

## Middleware order (from `backend/src/app.js`) — order is load-bearing, do not reshuffle without re-reading why

```
1. app.set('trust proxy', 1)        — correct req.ip behind a reverse proxy/load balancer
2. helmetMiddleware                  — security headers, including CSP, before anything else touches the request
3. corsMiddleware                    — origin allowlist check
4. express.json() / urlencoded()     — body parsing (must happen before sanitization can inspect req.body)
5. cookieParser(COOKIE_SECRET)       — signed cookie parsing
6. mongoSanitizeMiddleware            — strips $ / . operator keys from body/query/params
7. hppMiddleware                      — HTTP Parameter Pollution protection
8. xssSanitize                        — recursive string sanitization of req.body
9. compression()                      — gzip
10. morgan (piped to winston)         — request logging
11. generalLimiter (mounted on /api)  — base rate limit on all API traffic
12. express.static('/uploads')        — serves uploaded images
13. apiRoutes (mounted on /api/v1)    — every resource router, each with its own auth/rate-limit/CSRF layering
14. notFoundHandler                   — 404 catch-all
15. errorHandler                      — must be last; Express identifies error-handling middleware by arity (4 args) and position
```

## Authentication & authorization flow

**Login**: `POST /auth/login` → verify email exists + `bcrypt.compare(password)` → check `isActive` → sign access JWT (`{ sub, role }`, `JWT_ACCESS_SECRET`, 15min default) → sign refresh JWT (`{ sub }`, `JWT_REFRESH_SECRET`, 7day default) → `bcrypt.hash` the refresh token and store it on `user.refreshTokenHash` → set the *unhashed* refresh token as an httpOnly, sameSite=strict, secure-in-production cookie scoped to path `/api/v1/auth` → return `{ accessToken, user }` in the response body.

**Authenticated request**: client sends `Authorization: Bearer <accessToken>` → `middleware/auth.js`'s `protect` verifies the JWT signature + expiry → loads the `User` by `decoded.sub` (excluding password/refreshTokenHash) → checks `isActive` → attaches to `req.user` → `authorize(...roles)` checks `req.user.role` is in the allowed list for that route.

**Refresh**: client's browser automatically sends the `refreshToken` cookie → `jwt.verify()` against `JWT_REFRESH_SECRET` → load user by `decoded.sub` → `bcrypt.compare()` the cookie's raw token against the stored `refreshTokenHash` → **only if that matches** (meaning this is the *current*, non-revoked refresh token) issue a brand-new access token AND a brand-new refresh token, overwriting the stored hash (rotation) → set the new cookie.

**Logout**: `req.user.setRefreshToken(null)` (clears the stored hash server-side, so even a leaked old cookie value can never pass the `compareRefreshToken` check again) + `res.clearCookie()`.

**Why rotation matters**: if a refresh token is ever stolen (e.g. via a leaked log or a compromised client device) and used by an attacker, the legitimate user's next normal refresh call will fail (their stored hash no longer matches what they remember, because the attacker's use already rotated it) — this is a detectable signal, not a silent compromise. A pure "long-lived single refresh token" design would not have this property.

## CSRF protection

Library: `csrf-csrf` (double-submit cookie pattern, NOT the deprecated `csurf`). Flow: `GET /csrf-token` issues a token, stored as an httpOnly cookie (`csrf-token` in dev, `__Host-csrf-token` in production) AND returned in the JSON body. Client must echo the body value back as the `x-csrf-token` header on protected requests. The server compares the header value against the cookie-derived value.

**Applied to**: `POST /auth/refresh`, `POST /auth/logout` (both act on the cookie-authenticated refresh flow), `POST /appointments`, `POST /contact` (public forms, defense-in-depth against naive spam bots — see DECISIONS.md ADR-003 for why this isn't a textbook CSRF justification but was still applied).

**NOT applied to**: every Bearer-token-authenticated admin route. Rationale: CSRF exploits a browser's automatic inclusion of cookies/credentials on cross-site requests — a malicious page cannot attach a custom `Authorization: Bearer ...` header to a forged request without already having same-origin access to read the token, at which point CSRF is not the relevant threat model. Wrapping these routes in CSRF middleware would be redundant, not "extra safe."

## XSS prevention

Two layers: (1) the `xss` npm package recursively strips all HTML/JS from every string value in `req.body` (`whiteList: {}` — no tags allowed at all) as global middleware, applied to every request, after body-parsing and before any controller runs; (2) frontend never uses `innerHTML` with unescaped user-supplied content for plain text fields (testimonial quotes, contact messages, etc. are inserted via `textContent` patterns or HTML-escaped template strings where `innerHTML` is used for layout — review `js/home.js`'s testimonial rendering as the reference pattern, which interpolates `t.quote` directly into a template string; since the backend has already stripped any HTML/JS from that string at write-time, this is accepted as safe, but a defense-in-depth client-side escape would be a reasonable hardening addition — see TODO.md).

## NoSQL injection prevention

`express-mongo-sanitize` strips any key starting with `$` or containing `.` from `req.body`, `req.query`, `req.params` — prevents the classic `{ "email": { "$gt": "" } }` style operator-injection attack against Mongoose queries.

## HTTP Parameter Pollution

`hpp` middleware — prevents an attacker from sending `?status=pending&status=confirmed` to manipulate array-vs-string assumptions in query-param-driven filters (used by the appointments/contacts list endpoints).

## Rate limiting

Three `express-rate-limit` instances, all IP-keyed (`req.ip`, which is correct because of `trust proxy` being set):
- **general**: applied to all `/api` traffic, default 100 req / 15 min
- **auth**: applied to `/auth/login` and `/auth/refresh`, default 10 req / 15 min — specifically slows brute-force password guessing
- **booking**: applied to `POST /appointments` and `POST /contact`, default 20 req / 15 min — slows spam submissions without blocking a legitimate family booking multiple appointments

## Input validation

`express-validator` chains, one file per resource in `src/validators/`, run before every controller that accepts user input. Validation failures short-circuit into a single `400` response via `middleware/validate.js`, with a field-by-field `errors` array — controllers never see invalid data and never need their own validation logic.

## Secure headers (via helmet)

Custom CSP (not helmet's permissive default): `default-src 'self'`, scripts/styles allow `'unsafe-inline'` (required because of the inline `window.__API_BASE_URL__` script tags and inline `<style>` usage in a couple of admin views — see Known Limitations/TODO for centralizing this, which would also allow tightening the CSP), `img-src` allows `data:` and `https:` broadly (for any future external image embed), `frame-src` allows Google Maps embed, `object-src 'none'`. `crossOriginResourcePolicy: cross-origin` to allow the static frontend (served from a different origin/port) to load backend-served upload images.

## Password & token storage

- User passwords: bcrypt, cost factor 12, never stored or logged in plaintext, `select: false` on the schema field (never returned by default queries — must explicitly `.select('+password')`).
- Refresh tokens: bcrypt, cost factor 10 (lower than passwords since these rotate frequently and the threat model differs slightly — a deliberate, documented choice, not an oversight).
- JWT secrets: loaded from environment variables only, never hardcoded; `.env.example` includes a dev fallback string but the config loader (`src/config/index.js`) throws if any required secret is missing when `NODE_ENV=production`.

## Error handling & information disclosure

The central `errorHandler` middleware normalizes Mongoose `ValidationError`/`CastError`/duplicate-key errors, JWT errors, and Multer errors into consistent, safe messages. **Stack traces are only included in the JSON response when `NODE_ENV !== 'production'`** — this is the single most important production-readiness check to verify is actually set before any real deployment (see DEPLOYMENT_CHECKLIST.md).

## File upload security

Multer config (`middleware/upload.js`): disk storage with randomized filenames (`Date.now()-random.ext`, never the original filename, preventing path-traversal-via-filename and overwrite attacks), MIME-type allowlist (JPEG/PNG/WEBP/AVIF only), size limit from `MAX_UPLOAD_SIZE_MB` env var (default 5MB).

## What has NOT been independently security-tested

No penetration test, no automated SAST/dependency-vulnerability scan (e.g. `npm audit`, Snyk), and no live-traffic security testing has been performed against this codebase. The measures above are implemented per documented best practice but their *effectiveness in this specific configuration* has not been independently verified by a security professional or automated tool run. Recommended before production: run `npm audit` (and resolve findings), and have the auth flow specifically reviewed by someone other than its original author.
