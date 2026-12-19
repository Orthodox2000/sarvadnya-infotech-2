# 2026-12-19 — TallyPrime 7.2.1 release notes + releases hub + SEO fixes

## What changed
- Added `tallyprime-releases` as the first Tally Insights section so future TallyPrime release notes can be published as lessons.
- Added lesson `tallyprime-7-2-1-release-notes` with user-supplied release notes:
  - UAE (last updated 2026-12-18): e-Invoicing setup simplified, Purchase e-Invoices download/report, Sales e-Invoices rename, F11 VAT renamed to “Enable Value Added Tax (VAT) and e-Invoicing”, VAT/e-Invoice scope options, AED conversion rate, HSN/Reverse Charge master fields, registration details view under Alt+Z (Exchange) > All VAT Options.
  - India: e-Invoice generation for purchases for unregistered dealers under RCM and IMPS (IRP exchange, IRN/Ack/QR auto-update). Dates noted as provided: voluntary 15-Dec-2026, mandatory 1-Jan-2027 for eligible purchase transactions.
  - Included backup-first upgrade checklist and TDL/TSS validation notes.
- Moved `latest-version-of-tally-prime` (7.2) under `tallyprime-releases`, refreshed copy/metadata to release-note format, and cross-linked 7.2 <-> 7.2.1.
- Routing/SEO plumbing:
  - `INSIGHTS_ENTRY_*` now points to `tallyprime-releases`.
  - `next.config.js` redirect `/tally-insights` -> `/tallyprime-releases` (301) and 301 from old 7.2 fundamentals URL to releases URL.
  - Added 7.2.1 keywords to `lib/seo.ts` site keywords.
  - Updated `lib/sara-catalog.mjs` guide links for 7.2.1 and 7.2.
- Markdown insights renderer now supports markdown images (`![]()`), used for release artwork.
- Optimized uploaded image `public/version 7-2-1.png` (735 KB) to `public/images/insights/tallyprime-7-2-1.webp` (127 KB, q=72). WebP referenced by lesson; original PNG left uncommitted.
- News seed (`scripts/seed_news.mjs`) cloud-access article refreshed for setup/FAQ/CTA intent and links to `/cloud/tallycloudaccess` (DB-backed live post still needs prod content update/reseed as appropriate).

## Verification (user requested)
- `npm run -s test:seo-links` (pass)
- `npm run -s test:sara-catalog` (pass)
- `npm run -s typecheck` (pass)
- `npm run -s build` (pass; Next 15.5.29). Initial build failures were stale `.next` ENOENT artifacts; cleaned `.next` and rebuilt successfully.

## Notes / outside repo
- Domain canonicalization (http->https, www->non-www), HSTS, GSC duplicate-URL cleanup/resubmission are Vercel/domain/GSC actions.
- Top GSC CTR-leak news pages are DB content; update live `news` records/admin content for title/meta/first-50-words/FAQ. Seed changes only affect reseed.
- Consider GA4/Clarity micro-conversion events and WhatsApp intent CTAs as follow-up product changes.

## Follow-up (same day)
- User confirmed: deployment/domain/GSC updated, clicks verified, shortcut-key PDF ignored.
- Improved `scripts/seed_news.mjs` TSS-expiry article body for CTR (direct answer first, what stops/doesn't stop, renewal steps/CTA). No DB seed executed by agent (live `MONGODB_URI`); run `node scripts/seed_news.mjs` intentionally to upsert live news content.
- No further code changes; insight content verified in code (7.2.1 UAE Dec 18 2026 notes + India RCM/IMPS dates as provided, plus 7.2 release page under releases hub).
