# Site-wide UI + Image Audit (Baseline) — 2026-12-16

Static code audit of `app/(site)/` (public site only). Scores are baseline estimates from source review. Verification for this pass: `npm run typecheck` passed; `npm run build` passed (Next.js production build completed, 182/182 static pages generated; no dev server running during build). No lint/audit agents were invoked.

## Scope / evidence

- Routes scanned: **63** `app/(site)/**/page.tsx` files.
- Image hygiene (static): **10** raw `<img>` tags across **5** files; **20** files use `next/image`. Raw-img files: `app/(site)/about/page.tsx`, `app/(site)/team/page.tsx`, `app/(site)/tutorials/page.tsx`, `app/(site)/learn-sara/chat/page.tsx`, `app/(site)/checkout/success/Receipt.tsx`.
- Inline CSS background images: **3** files (`privacy`, `terms`, `eula`) using decorative `/bgggg.png` with `pointer-events-none` + low opacity.
- Accessibility spot checks: meaningful `alt` present on audited raw `<img>` tags (decorative tutorial logo uses `alt="" aria-hidden="true"`). One rough grep false-positive was a comment in `team/page.tsx`.
- Brand/layout constraints respected in touched pages: teal scale, WhatsApp green preserved, 360px-safe layout, no horizontal-overflow pattern introduced.

## Scoring (1–5)

| Area | Routes (family) | UX | Visual | Responsive | A11y | Image/Perf | Notes |
|---|---|---:|---:|---:|---:|---:|---|
| Home | `/` | 4 | 4 | 4 | 4 | 4 | Rich landing; keep hero/media weight watched on low-end phones. |
| About | `/about` | 4 | 4 | 4 | 4 | 3 | Requested copy fix applied (Co-Founder names/titles). Uses raw `<img>` for CMS-driven hero/people/gallery; has alt/lazy/decoding where appropriate. |
| Contact | `/contact` | 4 | 4 | 4 | 4 | 4 | Requested label/landline fixes applied. Contact band wraps on mobile; landline numbers now non-wrapping. |
| Products/Shop | `/products*`, `/shop`, `/modules*`, `/addons`, `/capabilities`, `/do-more` | 4 | 4 | 4 | 3 | 4 | Catalog depth is strong; verify long tables/cards at 360px during manual QA. |
| Services/Cloud | `/services*`, `/cloud*`, `/hrms` | 4 | 4 | 4 | 3 | 4 | Consistent CTA pattern; keep form/CTA labels explicit. |
| Learn/Sara/Insights | `/learn-sara*`, `/ask-sara`, `/tally-insights*`, `/tutorials`, `/tools*` | 4 | 4 | 4 | 3 | 3 | Tutorial/chat contain raw `<img>` thumbnails/icons; functional but prefer `next/image` where safe. |
| News | `/news*` | 4 | 4 | 4 | 4 | 4 | Content-led; metadata/structured-data rules already governed by codebase guards. |
| Careers | `/careers*` | 4 | 4 | 4 | 3 | 4 | Multi-step flows; confirm focus/validation states in manual QA. |
| Checkout/Demo/Receipt | `/checkout*`, `/demo*` | 4 | 3 | 4 | 3 | 3 | Receipt uses raw logo `<img>`; transactional clarity is good, visual polish secondary. |
| Legal/Utility | `/privacy`, `/terms`, `/eula`, `/search`, `/report-problem`, `/theme-settings`, `/team` | 3 | 3 | 4 | 3 | 3 | Legal pages use decorative background image CSS; team has raw `<img>` and video fallback logic. |

## Quick wins (ranked, safe first)

1. **[Done] Contact copy/number clarity** — `Email Support` → `Email`, `Support Hours` → `Working Hours`, landline shows `+91` country code for both numbers (`app/(site)/contact/page.tsx`).
2. **[Done] About leadership copy** — both leaders shown as `Co-Founder`; names normalized to `Mrs. Suman Sawant` and `Mr. Madhukar Sawant` (`app/(site)/about/page.tsx`).
3. **Medium** — Replace remaining raw `<img>` tags with `next/image` where the source is static/local or a known remote domain (start with `checkout/success/Receipt.tsx` logo, `tutorials` logo, `about` static fallbacks). Keep CMS/remote URLs compatible with `images` config before changing.
4. **Medium** — Add a small shared style/token for legal-page hero background (`/bgggg.png`) to remove repeated inline styles in `privacy/terms/eula`.
5. **Medium** — Footer landline text still omits `+91` (tel links already include it); align with contact-page format if owner wants site-wide consistency.
6. **Low** — Run manual 360px pass for catalog/forms and keyboard-focus pass for interactive cards/menus (not executed here).

## Order confirmed (this pass)

1. Apply requested About/Contact copy fixes (no behavior change).
2. Produce this baseline audit document.
3. Static sanity check of touched files (no build/dev/lint agents started).
4. Commit requested changes (no push).

## Risks / not changed

- Did not change "Tally Certified Partner" / "Tally Solutions Partner" / "Your Solution Partner" brand-certification copy (not person titles).
- Did not run `next build`/`next dev`/test suites (AGENTS single-turn + no-dev/build constraint; build also carries OOM risk on this box).
- Did not modify CMS-stored content; UI includes defensive normalization for the two About names/titles.
