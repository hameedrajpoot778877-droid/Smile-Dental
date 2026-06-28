# TOKEN_SAVER.md — Condensed Summary (read this first if context is limited)

**What this is**: A full-stack dental clinic website. Fictional placeholder business ("Bright Smile Dental Clinic"). Vanilla HTML/CSS/JS frontend (no framework, no build step) + Node.js/Express/MongoDB backend (CommonJS). JWT auth with rotating refresh tokens. Full security middleware stack. Admin dashboard partially built.

**Status**: Backend 100% complete (8 resources: auth, appointments, contact, services, doctors, testimonials, gallery, blog). Public frontend 100% complete (11 pages). Admin frontend partial (login/dashboard/appointments/contacts done; services/doctors/testimonials/gallery/blog admin UIs NOT built — their backend APIs ARE complete and ready to wire up).

**Verification reality check**: Backend was NEVER connected to a live MongoDB. Verified only via `node --check` (syntax) and a no-DB `require()` smoke test. No Lighthouse run, no accessibility audit, no security audit, no automated tests exist. Don't claim any of these are "passing" — they've simply never been measured.

**Folder map**:
```
backend/src/{models,controllers,routes,middleware,validators,utils,seed}
frontend/public/{*.html, css/{tokens,base,components,interactive,animations,pages/*}, js/{api,nav,animations,components/*,<page>.js}, admin/}
docs/{INSTALLATION,DEPLOYMENT,ARCHITECTURE,MAINTENANCE}.md
ai-handoff/  ← 26 files, this one is the condensed entry point
```

**Backend flow**: `server.js` → `app.js` (middleware order matters, see SECURITY_REFERENCE.md) → `routes/index.js` → route → validator → controller → model. Errors always `AppError` instances or normalized Mongoose/JWT errors, caught centrally.

**Auth**: access JWT (15min, Bearer header) + refresh JWT (7day, httpOnly cookie, ALSO bcrypt-hashed and stored server-side for revocation/rotation). Roles: superadmin > admin > editor, enforced via `authorize()` middleware at route level.

**API base path**: `/api/v1`. Full endpoint list: `API_REFERENCE.md`. Full schema: `DATABASE_REFERENCE.md`.

**Design system**: signature concept = "the Arc" (dental arch curve as recurring motif — hero underline, timeline path, before/after frame). Tokens in `frontend/public/css/tokens.css` only — never hardcode a color/font elsewhere. Display font: Bricolage Grotesque. Body: Inter. Mono/utility: IBM Plex Mono. Full spec: `DESIGN_REFERENCE.md`.

**Hard rules carried from the original brief**:
1. Never redesign/simplify completed work without a concrete improvement reason.
2. Keep new code compatible with existing architecture (no framework introduction, no leaving CommonJS/Express/Mongoose, no removing security middleware).
3. All clinic-identifying content is placeholder — never present as real; flag new placeholder content clearly.
4. State verification limitations explicitly — never claim something was tested/verified if it wasn't (see above).

**Immediate next task** (unblocked, backend-ready): build `admin/services.html` + `admin/js/services.js`, copying the structural pattern from the already-complete `admin/appointments.html` + `admin/js/appointments.js`. Then repeat for doctors, testimonials, gallery, blog — same pattern each time. Full prioritized list: `TODO.md`.

**If you need more than this**: `CONTINUE_HERE.md` has the full version of everything above. `PROJECT_MEMORY.md`/`DECISIONS.md` explain *why* each choice was made — read before changing anything that seems odd, it was probably deliberate.
