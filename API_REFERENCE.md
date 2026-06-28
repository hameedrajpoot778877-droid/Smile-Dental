# API_REFERENCE.md

Base path: `/api/v1`. All responses use the envelope `{ success: boolean, data?, message?, errors?, meta? }`. Auth via `Authorization: Bearer <accessToken>` header for admin routes; refresh/logout use an httpOnly `refreshToken` cookie instead.

## Meta

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/csrf-token` | none | Returns `{ csrfToken }`. Frontend calls this once, then sends the value back as `x-csrf-token` header on protected public POSTs and on `/auth/refresh`/`/auth/logout` |
| GET | `/health` | none | `{ success: true, message: "API is healthy", timestamp }` |

## Auth (`/auth`)

| Method | Path | Auth | Body | Notes |
|---|---|---|---|---|
| POST | `/login` | none (rate-limited: `authLimiter`) | `{ email, password }` | Returns `{ accessToken, user }`, sets `refreshToken` httpOnly cookie |
| POST | `/refresh` | refreshToken cookie + CSRF header | — | Rotates refresh token, returns new `{ accessToken }` |
| POST | `/logout` | Bearer + CSRF header | — | Revokes stored refresh token hash, clears cookie |
| GET | `/me` | Bearer | — | Returns current user (no password/refreshTokenHash) |
| PATCH | `/change-password` | Bearer | `{ currentPassword, newPassword }` | |
| POST | `/register` | Bearer, role `superadmin` only | `{ name, email, password, role? }` | No public self-registration exists anywhere |

## Appointments (`/appointments`)

| Method | Path | Auth | Body/Query | Notes |
|---|---|---|---|---|
| POST | `/` | none (rate-limited: `bookingLimiter`, CSRF) | `{ name, email, phone, service, doctor?, preferredDate, preferredTime, message?, isNewPatient? }` | `service` must be a valid, active Service ObjectId. Sends confirmation email to patient + notification to `CLINIC_NOTIFICATION_EMAIL` if set |
| GET | `/` | Bearer, `superadmin`/`admin`/`editor` | query: `status?, from?, to?, page?, limit?` | Paginated, populates `service`/`doctor` names |
| GET | `/stats/summary` | Bearer, `superadmin`/`admin` | — | `{ byStatus: {...counts}, upcomingCount }` |
| GET | `/:id` | Bearer, `superadmin`/`admin`/`editor` | — | |
| PATCH | `/:id/status` | Bearer, `superadmin`/`admin` | `{ status, adminNotes? }` | status must be one of the enum values |
| DELETE | `/:id` | Bearer, `superadmin`/`admin` | — | |

## Contact (`/contact`)

| Method | Path | Auth | Body/Query | Notes |
|---|---|---|---|---|
| POST | `/` | none (rate-limited, CSRF) | `{ name, email, phone?, subject, message }` | Sends admin notification email |
| GET | `/` | Bearer, all 3 roles | query: `status?, page?, limit?` | |
| GET | `/:id` | Bearer, all 3 roles | — | |
| PATCH | `/:id` | Bearer, `superadmin`/`admin` | `{ status?, adminNotes? }` | |
| DELETE | `/:id` | Bearer, `superadmin`/`admin` | — | |

## Services (`/services`)

| Method | Path | Auth | Body/Query | Notes |
|---|---|---|---|---|
| GET | `/` | none | query: `featured?` (`true` filters to `isFeatured`) | Only `isActive: true` returned |
| GET | `/admin/all` | Bearer, all 3 roles | — | Includes inactive services. **Route order note**: this must stay defined before `/:slug` in the route file or Express will treat "admin" as a slug value |
| GET | `/:slug` | none | — | 404 if inactive or not found |
| POST | `/` | Bearer, `superadmin`/`admin` | full Service fields (see DATABASE_REFERENCE.md) | |
| PUT | `/:id` | Bearer, `superadmin`/`admin` | partial/full Service fields | |
| DELETE | `/:id` | Bearer, `superadmin`/`admin` | — | |

## Doctors (`/doctors`)

| Method | Path | Auth | Body/Query | Notes |
|---|---|---|---|---|
| GET | `/` | none | — | Only `isActive: true` |
| GET | `/admin/all` | Bearer, all 3 roles | — | |
| GET | `/:slug` | none | — | |
| POST | `/` | Bearer, `superadmin`/`admin` | multipart form, field `photo` (file) + Doctor fields | |
| PUT | `/:id` | Bearer, `superadmin`/`admin` | multipart form, `photo` optional | |
| DELETE | `/:id` | Bearer, `superadmin`/`admin` | — | |

## Testimonials (`/testimonials`)

| Method | Path | Auth | Body/Query | Notes |
|---|---|---|---|---|
| GET | `/` | none | query: `featured?` | Only `isApproved: true` |
| GET | `/admin/all` | Bearer, all 3 roles | query: `status?` (`pending`/`approved`) | |
| POST | `/` | Bearer, all 3 roles (editors can add, e.g. from a transcribed Google review) | `{ patientName, rating, quote, treatment? }` | Created with `isApproved: false` unless explicitly set |
| PATCH | `/:id/approve` | Bearer, `superadmin`/`admin` | `{ isApproved }` | |
| PUT | `/:id` | Bearer, `superadmin`/`admin` | full Testimonial fields | |
| DELETE | `/:id` | Bearer, `superadmin`/`admin` | — | |

## Gallery (`/gallery`)

| Method | Path | Auth | Body/Query | Notes |
|---|---|---|---|---|
| GET | `/` | none | query: `treatment?` (Service ObjectId) | Only `isPublished: true` |
| GET | `/admin/all` | Bearer, all 3 roles | — | |
| POST | `/` | Bearer, `superadmin`/`admin` | multipart form, fields `beforeImage` + `afterImage` (both required files) + `{ title, treatment?, description?, consentObtained, isPublished? }` | **Will reject `isPublished: true` without `consentObtained: true`** at both the validator and schema level |
| PUT | `/:id` | Bearer, `superadmin`/`admin` | multipart form, image fields optional on update | |
| DELETE | `/:id` | Bearer, `superadmin`/`admin` | — | |

## Blog (`/blog`)

| Method | Path | Auth | Body/Query | Notes |
|---|---|---|---|---|
| GET | `/` | none | query: `category?, tag?, page?, limit?` | Only `status: published` and `publishedAt <= now`; `content` field excluded from list response |
| GET | `/admin/all` | Bearer, all 3 roles | query: `status?` | All statuses |
| GET | `/admin/:id` | Bearer, all 3 roles | — | Fetch by ObjectId (for editing before a final slug exists) |
| GET | `/:slug` | none | — | Increments `viewCount`, full post with `content` |
| POST | `/` | Bearer, all 3 roles | multipart form, field `coverImage` (file, optional) + BlogPost fields | |
| PUT | `/:id` | Bearer, all 3 roles | multipart form, `coverImage` optional | |
| DELETE | `/:id` | Bearer, `superadmin`/`admin` only | — | Editors can write but not delete posts |

## Error responses (all endpoints)

```json
{ "success": false, "message": "Human-readable summary", "errors": [{ "field": "email", "message": "..." }] }
```
`errors` array present only for validation failures (400). In non-production mode, 500-level unhandled errors also include a `stack` field — never present when `NODE_ENV=production`.

## Validation example (POST /appointments with bad data)

Request:
```json
{ "name": "", "email": "not-an-email", "phone": "123", "service": "invalid-id", "preferredDate": "2020-01-01", "preferredTime": "" }
```
Response (400):
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "name", "message": "Name is required" },
    { "field": "email", "message": "A valid email is required" },
    { "field": "phone", "message": "Please provide a valid phone number" },
    { "field": "service", "message": "Invalid service selected" },
    { "field": "preferredDate", "message": "Preferred date cannot be in the past" },
    { "field": "preferredTime", "message": "Preferred time is required" }
  ]
}
```

## Rate limits (see SECURITY_REFERENCE.md for full rationale)

| Tier | Default window | Default max | Applies to |
|---|---|---|---|
| general | 15 min | 100 req/IP | all `/api/*` traffic |
| auth | 15 min | 10 req/IP | `/auth/login`, `/auth/refresh` |
| booking | 15 min | 20 req/IP | `POST /appointments`, `POST /contact` |

All three are configurable via `.env` (`RATE_LIMIT_*`, `AUTH_RATE_LIMIT_MAX`, `BOOKING_RATE_LIMIT_MAX`).
