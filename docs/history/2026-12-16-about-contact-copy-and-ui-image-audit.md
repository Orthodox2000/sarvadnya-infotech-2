# 2026-12-16 — About/Contact copy fixes + site-wide UI/image baseline audit

## What changed

- **About (`app/(site)/about/page.tsx`)**
  - Replaced person-title copy "Partner" with "Co-Founder" for both leadership cards/section comments.
  - Set names to owner-specified values: `Mrs. Suman Sawant` and `Mr. Madhukar Sawant` (defaults + rendered headings).
  - Added defensive normalization in render so legacy CMS values (`Suman Sawant`, `Pranit Sawant`, missing Mrs./Mr.) still display the requested names/titles.
  - Left certification/brand phrases unchanged (`Your Solution Partner`, `Tally Certified Partner...`) because they are not person titles.

- **Contact (`app/(site)/contact/page.tsx`)**
  - Replaced `Email Support` label with `Email`.
  - Replaced `Support Hours` label with `Working Hours`.
  - Added India country code to landline display: `+91 22-49742200 / +91 22-49647959` (tel links unchanged; already pointed to correct numbers). Numbers wrapped with `whitespace-nowrap` for small screens.

- **Audit doc (`docs/UI-IMAGE-AUDIT-BASELINE-2026-12-16.md`)**
  - Static baseline audit across 63 `app/(site)` routes: scores, evidence, quick wins ranked, order confirmed, risks/not-changed notes.

## Verification

- `npm run typecheck` — passed (exit 0).
- `npm run build` — passed (production build completed successfully; static pages generated; no dev server running during build).

## Notes

- No build/dev server was run concurrently. No lint/audit agents invoked.
- No push performed.
