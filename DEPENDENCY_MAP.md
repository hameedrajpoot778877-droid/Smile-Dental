# DEPENDENCY_MAP.md

## Backend module dependency flow

```
server.js
  └─> src/app.js
        ├─> src/config/index.js          (env vars, loaded first, no dependencies on other src/ files)
        ├─> src/config/db.js             (depends on config/index.js, utils/logger.js)
        ├─> src/middleware/security.js    (depends on config/index.js for CORS allowlist + CSP)
        ├─> src/middleware/rateLimiter.js (depends on config/index.js for thresholds)
        ├─> src/middleware/csrf.js        (depends on config/index.js for secret/cookie name)
        ├─> src/middleware/errorHandler.js (depends on config/index.js for isProduction flag, utils/logger.js)
        └─> src/routes/index.js
              ├─> authRoutes.js        -> authController.js     -> models/User.js
              ├─> appointmentRoutes.js -> appointmentController.js -> models/Appointment.js, models/Service.js, utils/sendEmail.js
              ├─> contactRoutes.js     -> contactController.js   -> models/Contact.js, utils/sendEmail.js
              ├─> serviceRoutes.js     -> serviceController.js   -> models/Service.js
              ├─> doctorRoutes.js      -> doctorController.js    -> models/Doctor.js, middleware/upload.js
              ├─> testimonialRoutes.js -> testimonialController.js -> models/Testimonial.js
              ├─> galleryRoutes.js     -> galleryController.js   -> models/GalleryItem.js, middleware/upload.js
              └─> blogRoutes.js        -> blogController.js      -> models/BlogPost.js, middleware/upload.js
```

Every route file also imports `middleware/auth.js` (for `protect`/`authorize`) and its matching file in `src/validators/` plus `middleware/validate.js`. Every controller imports `utils/apiResponse.js` (for `sendSuccess`) and `utils/AppError.js` (for thrown errors), and is wrapped in `express-async-handler`.

`models/Appointment.js` and `models/Testimonial.js` and `models/GalleryItem.js` each hold a `ref: 'Service'` — these are the only cross-model Mongoose references besides `BlogPost.author` (`ref: 'Doctor'`) and `Appointment.doctor` (`ref: 'Doctor'`). No model depends on `User` except indirectly through the auth layer (admin actions are attributed to `req.user`, not stored as a foreign key on the resources themselves — there's no "createdBy" field anywhere in the current schema).

## Frontend script load order (per page, enforced by `<script>` tag order in each HTML file)

```
1. window.__API_BASE_URL__ inline script (sets the global config value)
2. js/api.js              (defines window.API — no dependency on anything else)
3. js/nav.js               (depends on DOM elements existing: .site-header, .nav-toggle, etc.)
4. js/animations.js        (depends on DOM elements with [data-reveal], [data-count-to], etc.)
5. js/components/*.js      (each self-contained, no dependency on each other or on api.js)
6. js/<page>.js            (the page-specific loader — depends on window.API from api.js,
                             and on window.__initCarousels__ from carousel.js if the page
                             injects carousel markup dynamically, e.g. js/home.js)
```

`js/home.js` is the one file with an explicit cross-component dependency: after fetching testimonials and injecting carousel slide markup, it calls `window.__initCarousels__()` (exposed by `js/components/carousel.js`) to re-initialize carousel behavior on the newly-injected DOM, since the carousel's own `DOMContentLoaded` listener already fired before the API response arrived.

## Admin frontend dependency flow

```
admin/login.html    -> admin/js/login.js     -> admin/js/admin-api.js (no auth-guard, this IS the login page)
admin/dashboard.html -> admin/js/auth-guard.js (redirects if unauthenticated) -> admin/js/dashboard.js -> admin/js/admin-api.js
admin/appointments.html -> admin/js/auth-guard.js -> admin/js/appointments.js -> admin/js/admin-api.js, admin/js/toast.js
admin/contacts.html     -> admin/js/auth-guard.js -> admin/js/contacts.js     -> admin/js/admin-api.js, admin/js/toast.js
```

`admin/js/admin-api.js` is conceptually parallel to `frontend/public/js/api.js` but handles Bearer-token attachment (from in-memory/sessionStorage-held access token, not a cookie) instead of CSRF-token attachment — they are NOT the same file and were never meant to be shared as-is (see PROJECT_MEMORY.md / Technical Debt for the unification idea).

## Service interactions (external)

- **MongoDB**: every controller, via Mongoose models. Connection lifecycle owned by `src/config/db.js`, invoked once at startup by `server.js`.
- **SMTP provider** (user-configured): `utils/sendEmail.js`, called only from `appointmentController.js` (confirmation + admin notification) and `contactController.js` (admin notification). No other file touches email.
- **Google Maps** (frontend only, API key from env, never touches the backend): embedded on `contact.html`.
- **WhatsApp** (frontend only, `wa.me` link, phone number from a hardcoded value mirrored from `.env`'s `WHATSAPP_PHONE_NUMBER` — **not currently injected automatically**, it's manually kept in sync in each HTML file's footer/floating-button markup. Flagged here since it's an easy thing to forget to update.

## API request flow (frontend to backend, single example: booking)

```
booking.html (form) 
  -> js/booking.js: on submit, calls API.post('/appointments', formData)
    -> js/api.js: getCsrfToken() first (GET /api/v1/csrf-token), then POST with x-csrf-token header
      -> backend: bookingLimiter -> csrfProtection -> createAppointmentValidator -> validate -> appointmentController.createAppointment
        -> Service.findById() check -> Appointment.create() -> sendEmail() x2 (confirmation + admin notify) -> sendSuccess()
```
