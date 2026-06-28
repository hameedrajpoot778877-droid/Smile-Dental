# DATABASE_REFERENCE.md

MongoDB via Mongoose. 8 collections (pluralized lowercase by Mongoose default: `users`, `appointments`, `contacts`, `services`, `doctors`, `testimonials`, `galleryitems`, `blogposts`). All schemas use `{ timestamps: true }` (adds `createdAt`/`updatedAt` automatically — not listed per-field below).

## ER Diagram (Markdown)

```
User (admin/editor/superadmin)
  (no foreign-key relationships to other collections)

Service ──┬──< Appointment.service        (required)
          ├──< Testimonial.treatment      (optional)
          └──< GalleryItem.treatment      (optional)

Doctor ───┬──< Appointment.doctor         (optional)
          └──< BlogPost.author            (optional)
```

## Collections

### `users`
| Field | Type | Constraints | Notes |
|---|---|---|---|
| name | String | required, max 100 | |
| email | String | required, unique, lowercase, email regex | |
| password | String | required, min 8, `select: false` | bcrypt-hashed in `pre('save')`, cost factor 12 |
| role | String enum | `superadmin`/`admin`/`editor`, default `admin` | |
| isActive | Boolean | default `true` | deactivated accounts can't log in |
| refreshTokenHash | String | `select: false`, default `null` | bcrypt hash (cost 10) of the current refresh token |
| lastLoginAt | Date | | set on successful login |

No indexes beyond the unique `email`.

### `appointments`
| Field | Type | Constraints | Notes |
|---|---|---|---|
| name, email, phone | String | required | email validated by regex, max lengths 100/—/20 |
| service | ObjectId | required, ref `Service` | |
| doctor | ObjectId | optional, ref `Doctor` | |
| preferredDate | Date | required | |
| preferredTime | String | required | free text, e.g. "10:00 AM" — not a real slot system, see ROADMAP.md |
| message | String | optional, max 1000 | |
| status | String enum | pending/confirmed/completed/cancelled/no-show, default pending, indexed | |
| isNewPatient | Boolean | default `true` | |
| source | String | default `website` | reserved for future channels (phone/walk-in) |
| adminNotes | String | optional, max 2000 | |
| ipAddress | String | `select: false` | captured at creation, hidden by default in queries |

Indexes: `{ preferredDate: 1, status: 1 }`, `{ createdAt: -1 }`.

### `contacts`
| Field | Type | Constraints | Notes |
|---|---|---|---|
| name, email | String | required | |
| phone | String | optional, max 20 | |
| subject | String | required, max 150 | |
| message | String | required, max 2000 | |
| status | String enum | new/in-progress/resolved/archived, default new, indexed | |
| adminNotes | String | optional, max 2000 | |
| ipAddress | String | `select: false` | |

Index: `{ createdAt: -1 }`.

### `services`
| Field | Type | Constraints | Notes |
|---|---|---|---|
| name | String | required, max 120 | |
| slug | String | unique, indexed | auto-generated from `name` via `slugify` in `pre('save')` |
| shortDescription | String | required, max 250 | used in card previews |
| description | String | required | rich HTML, full treatment page body |
| icon | String | default `tooth` | key into a frontend icon set, not a file path |
| heroImage | String | optional | |
| gallery | [String] | | array of image paths |
| benefits | [String] | max 200 each | |
| faqs | [{question, answer}] | both required per entry, max 250/1000 | embedded subdocuments, not a separate collection |
| priceRange | String | optional | display text only, e.g. "$$ - $$$" — never an exact medical pricing claim, by design |
| durationEstimate | String | optional | e.g. "60-90 minutes" |
| isFeatured | Boolean | default `false` | controls homepage inclusion |
| isActive | Boolean | default `true` | soft-delete flag; inactive services hidden from public endpoints |
| order | Number | default `0` | manual sort order |
| seo.metaTitle, seo.metaDescription | String | max 70/160 | |

Index: `{ isActive: 1, order: 1 }`.

### `doctors`
| Field | Type | Constraints | Notes |
|---|---|---|---|
| name | String | required, max 120 | |
| slug | String | unique, indexed | auto-generated from `name` |
| title | String | required, max 150 | e.g. "Lead Orthodontist, DDS" |
| bio | String | required, max 3000 | |
| photo | String | optional | path set by upload middleware |
| specialties | [String] | max 100 each | |
| qualifications | [String] | max 200 each | comment in source: "must be admin-entered real data" |
| yearsExperience | Number | min 0, max 70 | |
| languages | [String] | max 50 each | |
| socialLinks.linkedin, socialLinks.instagram | String | optional | |
| isActive | Boolean | default `true` | |
| order | Number | default `0` | |

No additional indexes beyond unique `slug`.

### `testimonials`
| Field | Type | Constraints | Notes |
|---|---|---|---|
| patientName | String | required, max 100 | |
| patientPhoto | String | optional | |
| rating | Number | required, 1–5 | |
| treatment | ObjectId | optional, ref `Service` | |
| quote | String | required, max 1000 | |
| isApproved | Boolean | default `false`, indexed | **moderation gate — nothing public without this true** |
| isFeatured | Boolean | default `false` | |
| source | String | default `website` | website/Google/manual entry |
| order | Number | default `0` | |

Index: `{ isApproved: 1, isFeatured: 1 }`.

### `galleryitems`
| Field | Type | Constraints | Notes |
|---|---|---|---|
| title | String | required, max 150 | |
| treatment | ObjectId | optional, ref `Service` | |
| beforeImage, afterImage | String | both required | paths set by upload middleware |
| description | String | optional, max 1000 | |
| consentObtained | Boolean | required, default `false` | **enforced at the schema level, see below** |
| isPublished | Boolean | default `false`, indexed | |
| order | Number | default `0` | |

**Validation rule** (`pre('validate')` hook): if `isPublished === true` and `consentObtained === false`, the save is rejected with an error. This cannot be bypassed by any code path that calls `.save()` or `.create()` — it is a data-layer guarantee, not a UI-only check. See PROJECT_MEMORY.md and DECISIONS.md ADR-005 for the rationale.

### `blogposts`
| Field | Type | Constraints | Notes |
|---|---|---|---|
| title | String | required, max 200 | |
| slug | String | unique, indexed | auto-generated from `title` |
| excerpt | String | required, max 300 | |
| content | String | required | rich HTML from admin CMS editor |
| coverImage | String | optional | |
| author | ObjectId | optional, ref `Doctor` | |
| category | String enum | oral-health/cosmetic-dentistry/pediatric/clinic-news/patient-stories/general, default general | |
| tags | [String] | max 40 each | |
| status | String enum | draft/published/scheduled, default draft, indexed | |
| publishedAt | Date | auto-set on first transition to `published` | |
| readTimeMinutes | Number | default `4` | not auto-calculated from content length currently |
| seo.metaTitle, seo.metaDescription, seo.ogImage | String | max 70/160/— | |
| viewCount | Number | default `0` | incremented on every public `GET /blog/:slug` |

Indexes: `{ status: 1, publishedAt: -1 }`, `{ category: 1, status: 1 }`.

## Seed data

`backend/src/seed/seed.js` creates, idempotently (checks for existing records by unique field before inserting):
- 1 `User` (role `superadmin`) from `ADMIN_SEED_EMAIL`/`ADMIN_SEED_PASSWORD`/`ADMIN_SEED_NAME` env vars
- 5 `Service` documents (Dental Implants, Braces & Orthodontics, Cosmetic Dentistry, Root Canal Therapy, Teeth Whitening) — all copy explicitly marked "Placeholder" in the source
- 2 `Doctor` documents (Dr. Sample Carter, Dr. Sample Nguyen) — names and bios explicitly marked placeholder
- 2 `Testimonial` documents, pre-approved (`isApproved: true`) and featured, linked to the first two seeded services — quotes explicitly marked placeholder
- 1 `BlogPost`, status `published`, authored by the first seeded doctor — content explicitly marked placeholder

Run `npm run seed` (idempotent, safe to re-run) or `npm run seed:destroy` (wipes Service/Doctor/Testimonial/BlogPost collections only — does not touch Users/Appointments/Contacts/GalleryItems).
