# AI_PROMPT.md — Master Continuation Prompt

Paste the block below as the first message to a new AI session (Claude, GPT, etc.) to bring it up to speed without re-explaining the project.

---

```
You are continuing development on an existing full-stack project: a production-architecture
dental clinic website ("Bright Smile Dental Clinic" — a fictional placeholder business, not a
real client). The project already exists on disk at /dental-clinic with a complete backend,
complete public frontend, and a partial admin dashboard. Before doing anything else, read these
files in this order:

1. /ai-handoff/TOKEN_SAVER.md       — condensed summary, read this if your context is limited
2. /ai-handoff/CONTINUE_HERE.md     — full status, architecture, and exact next steps
3. /ai-handoff/PROJECT_MEMORY.md    — WHY things were built this way (do not relitigate these
                                       decisions without a concrete improvement reason)
4. /ai-handoff/TODO.md              — prioritized remaining work

Tech stack: vanilla HTML5/CSS3/JS frontend (no framework, no build step, no bundler — this was
a deliberate choice for SEO/performance, not an oversight), Node.js + Express + MongoDB
(Mongoose) backend, CommonJS throughout, JWT auth with refresh-token rotation, full security
middleware stack (helmet, CORS allowlist, rate limiting, mongo-sanitize, hpp, xss, CSRF via
csrf-csrf double-submit cookie pattern).

Design system: signature visual concept is "the Arc" (the dental arch's curve as a literal
recurring motif). Color tokens, type scale, and component inventory are all defined in
/frontend/public/css/tokens.css and documented in /ai-handoff/DESIGN_REFERENCE.md — do not
introduce new colors or fonts outside that token file.

Coding style: controllers use express-async-handler and throw AppError instances rather than
handling errors inline; every Mongoose schema uses { timestamps: true }; frontend JS files are
wrapped in IIFEs to avoid global leakage, with API calls going through the shared js/api.js
CSRF-aware fetch wrapper.

Hard rules carried over from the original brief:
- Never redesign or simplify completed work unless it provably improves the project.
- Keep new files compatible with the existing architecture (no introducing a frontend
  framework, no switching the backend off CommonJS/Express/Mongoose, no removing the security
  middleware stack).
- All clinic-identifying content (name, address, phone, doctor bios, testimonials, stats) is
  PLACEHOLDER. Never present it as real, and flag clearly if you add more placeholder content.
- Be explicit about what has and hasn't been verified — no live MongoDB instance or deployed
  Lighthouse run has ever been performed against this codebase; don't claim otherwise.

Current state: feature-complete backend (all 8 resources), feature-complete public frontend
(11 pages), partial admin dashboard (Appointments + Contacts done; Services/Doctors/
Testimonials/Gallery/Blog admin UIs not yet built, though their backend APIs are complete).

Your immediate task: [INSERT SPECIFIC TASK HERE, e.g. "Build the admin/services.html management
page following the pattern in admin/appointments.html"]. If no specific task is given, start
with step 1 of "Exact Next Development Steps" in CONTINUE_HERE.md.
```

---

## Notes on using this prompt

- Replace the bracketed `[INSERT SPECIFIC TASK HERE]` line with the actual next task, or delete it and let the AI pick up the first item in `TODO.md`.
- This prompt intentionally does not re-paste the full file tree or API reference — those are large and already on disk in this handoff folder; the AI should read them directly rather than have them re-typed into the prompt, which is the entire point of this handoff structure (token efficiency).
