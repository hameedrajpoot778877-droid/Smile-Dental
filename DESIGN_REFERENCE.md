# DESIGN_REFERENCE.md — Complete Design System

Single source of truth in code: `frontend/public/css/tokens.css`. This file documents it in reference form. If code and this doc ever disagree, the code wins — update this doc to match, not the other way around.

## Color palette

| Token | Hex | Role |
|---|---|---|
| `--ink` | `#16302B` | Primary text — deep pine-charcoal, deliberately not pure black |
| `--ink-soft` | `#3F5650` | Secondary/body text |
| `--porcelain` | `#FBFAF7` | Page background — tooth-enamel white, not cream |
| `--porcelain-dim` | `#F3F1EA` | Alternate section background |
| `--teal` | `#2F6F62` | Primary brand color |
| `--teal-deep` | `#1D4940` | Hover states, dark section backgrounds (footer, stats band) |
| `--teal-mist` | `#E4EFEC` | Tinted backgrounds, badges, icon wrappers |
| `--coral` | `#E8866B` | The single accent color — CTAs and highlights only, never a default UI color |
| `--coral-deep` | `#D06A4E` | CTA hover state |
| `--mist` | `#D7DDE0` | Borders, dividers |
| `--mist-dark` | `#AAB5B2` | Darker border variant (used in the illustrative before/after placeholder) |
| `--white` | `#FFFFFF` | |
| `--success` | `#2F8F5B` | Badge/status color |
| `--warning` | `#C98A2C` | Badge/status color |
| `--danger` | `#C75450` | Badge/status color, form error states |

**Rule**: no hex value should appear anywhere in the CSS outside `tokens.css`. Every other file references the custom property.

## Typography

| Role | Font | Weights used | Source |
|---|---|---|---|
| Display (headlines) | Bricolage Grotesque | 400/600/700/800 | Google Fonts |
| Body | Inter | 400/500/600/700 | Google Fonts |
| Utility/mono (labels, stats, badges) | IBM Plex Mono | 400/500 | Google Fonts |

Loaded via `<link>` tags in every HTML `<head>` (no self-hosting, no `@font-face` — acceptable for this scope, would self-host before any strict CSP/offline requirement).

### Type scale (CSS variables, rem)
`--fs-2xs: 0.6875` / `--fs-xs: 0.8125` / `--fs-sm: 0.9375` / `--fs-base: 1.0625` / `--fs-lg: 1.25` / `--fs-xl: 1.625` / `--fs-2xl: 2.25` / `--fs-3xl: 3.25` / `--fs-4xl: 4.5`

`h1`/`h2`/`h3` use `clamp()` for fluid responsive sizing rather than fixed breakpoint overrides.

### Line height
`--lh-tight: 1.1` (headings) / `--lh-snug: 1.35` / `--lh-relaxed: 1.65` (body default)

## Spacing scale (8px-based, rem)
`--sp-1: 0.5` / `--sp-2: 0.75` / `--sp-3: 1` / `--sp-4: 1.5` / `--sp-5: 2` / `--sp-6: 3` / `--sp-7: 4.5` / `--sp-8: 6` / `--sp-9: 9`

## Radius
`--radius-sm: 6px` / `--radius-md: 14px` / `--radius-lg: 28px` / `--radius-pill: 999px`

## Shadow
`--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--shadow-glass` — all defined as `rgba(22, 48, 43, ...)` (tinted with the ink color, not pure black, for a softer feel consistent with the palette).

## Grid system

No formal 12-column grid framework. Layouts use CSS Grid/Flexbox per-component:
- Container: `.container` — `max-width: 1240px`, centered, `padding: 0 24px` (16px on mobile via `var(--sp-4)`/`var(--sp-3)`)
- Services grid: 3 columns desktop → 2 tablet → 1 mobile (`.services-grid`)
- Footer grid: 4 columns desktop → 2 mobile (`.footer-grid`)
- Stats band: 4 columns desktop → 2 mobile (`.stats-grid`)
- Feature rows: 2-column alternating layout, collapsing to 1 column under 760px (`.feature-row`)

## Responsive breakpoints (used directly as `max-width` media queries, not named tokens)

| Breakpoint | Used for |
|---|---|
| 920px | Header nav collapses to mobile drawer; hero/feature-row layouts stack |
| 760px | Footer grid 4→2 columns; feature rows force single column |
| 640px | Container padding tightens; carousel slide layout stacks |
| 600px | Services grid collapses to single column |

No `min-width`-first (mobile-first) approach was used — all breakpoints are `max-width` overrides on a desktop-first base. This is a legitimate stylistic choice but worth noting if a future contributor expects mobile-first conventions.

## Icons

No icon font or icon library dependency — every icon is an inline `<svg>` with `stroke="currentColor"`, `stroke-width="1.8"` or `2`, drawn by hand per use (24x24 viewBox convention). This avoids an external icon-font network request and keeps icons themeable via `color` inheritance with zero JS.

## Buttons, forms, cards

Fully documented in `COMPONENT_MAP.md` — not duplicated here to avoid drift between the two files.

## Admin dashboard design notes

`admin/css/admin.css` reuses the same token file (`tokens.css` is shared, not duplicated) but introduces its own layout patterns (data tables, filter bars, modal forms) since the admin surface has different UI needs than the marketing site. Color palette is identical — no separate "admin theme" was introduced, by design, to keep brand consistency between the public site and the tool staff use internally.

## What's NOT in this design system

- No dark mode (explicitly deferred, see `tokens.css` comment)
- No RTL layout support
- No print stylesheet
- No icon library/font — see above
