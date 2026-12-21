# 2026-12-21 — GSC-driven SEO/content pass + news/careers DB sync; popup GSTR-3B removed; careers apply/edit flow; contact UI redesign

**Date:** 2026-12-21
**Area:** Public site — popup (`lib/promo-popup.ts`), Tally Insights (`lib/learn-tally-curriculum.ts`), cloud/tools metadata, news (`scripts/seed_news.mjs` + live `news` collection), careers (`app/(site)/careers/*`, `app/components/careers/*`, `app/actions/careers.ts`, `app/api/auth/careers/me/route.ts`, `lib/jobs.ts`, `scripts/seed_careers.mjs`), contact (`app/(site)/contact/page.tsx`), docs/tracker.

## 1. Promo popup — GSTR-3B creative removed from rotation only

- Removed the `gstr3b.png` slide entry from `PROMO_IMAGES` in `lib/promo-popup.ts`.
- `public/promo-popup/gstr3b.png` is kept in `public/` (owner: "remove GSTR 3B creative from popup only"); `public/promo-popup/README.md` records it as not in the rotation.
- No other popup behaviour changed.

## 2. GSC Performance-on-Search report (2026-12-21 export) — read, actioned, file deleted

The owner supplied `public/sarvadnyainfotech.com-Performance-on-Search-2026-12-21.xlsx` (last 16 months, web). It was parsed read-only, the findings were turned into the changes below, and the file was deleted at the end of the session (it lived in `public/`, so leaving it would have publicly served the report).

Key findings used:

| Page / query | Impressions | Clicks | CTR | Position |
| :--- | ---: | ---: | ---: | ---: |
| `/tally-insights/shortcuts-cheat-sheet/tally-prime-shortcuts-complete-list` | 42,097 | 100 | 0.24% | 7.2 |
| `/tally-insights/vouchers-contra/vouchers-types-contra` | 22,938 | 60 | 0.26% | 6.5 |
| `/news/how-to-lock-data-in-tallyprime` | 7,314 | 127 | 1.74% | 3.1 |
| `/news/how-to-add-gst-number-in-tally-erp-9` | 3,981 | 11 | 0.28% | 5.8 |
| `/tally-insights/company-masters/masters-ledgers-groups` | 3,880 | 12 | 0.31% | 7.2 |
| `/tally-insights/gst-compliance/tally-gst` | 3,073 | 8 | 0.26% | 6.9 |
| `/news/tally-tss-expiry-meaning` | 2,951 | 9 | 0.30% | 5.8 |
| `/news/tally-cloud-access` | 2,368 | 2 | 0.08% | 10.1 |
| `/cloud/tallycloudaccess` | 1,123 | 2 | 0.18% | 6.5 |
| `/tally-insights/company-masters/how-to-create-company-in-tally` | 1,998 | 2 | 0.10% | 8.3 |
| `/tally-insights/cost-centres/cost-centre-in-tally` | 1,256 | 0 | 0.00% | 7.8 |
| `/tally-insights/shortcuts-cheat-sheet/erp9-shortcut-keys-faster-data-entry` | 1,853 | 6 | 0.32% | 7.7 |
| `/tally-insights/fundamentals-version-transitions/tally-erp9-vs-tally-prime` | 2,162 | 5 | 0.23% | 5.6 |
| `/tools/tss-expiry-checker` (`tss verify`: 438 imp, 0 clicks) | 651 | 2 | 0.31% | 6.6 |
| Queries: `tallycloudaccess` 1,092 / `tally cloud access` 771 / `tally prime shortcut keys` 674 / `tally shortcut keys` 466 / `types of voucher` 373 | | | | |

Legacy URLs (`http://` homepage, `/blog/`, `/about-us/`, `/contact-us/`, `/tally-cloud-services/`, `/tally-product-2/`, retired news slugs) already have 301/308 redirects in `middleware.ts` / `next.config.js`; GSC still shows historical hits while recrawl is pending (external action).

## 3. SEO + content updates (titles, descriptions, answers)

### Tally Insights (`lib/learn-tally-curriculum.ts`)

- **Shortcut list** — seoTitle `Tally Prime Shortcut Keys List`; description names F1-F12, voucher keys, Alt+G, Ctrl+N and the printable PDF; quick answer adds Ctrl+N / Alt+F8; keywords + FAQs added for sales voucher shortcut and shutting a company; section description no longer promises a removed download.
- **Types of vouchers** — description names every shortcut key (F4-F9, Alt+F5/F6); intro/quick answer polished; long-tail keywords added (`tally vouchers list`, `voucher in tally`, `types of voucher in accounting`, etc.).
- **Ledger master & groups** — title `Ledger Master in TallyPrime`, description/quick answer include Alt+G, Alt+C and Ctrl+Enter alter; keywords for ledger master/alter/create shortcut.
- **GST in Tally Prime** — title `GST in Tally Prime: Setup & GSTR-3B`; description spells out enable -> ledger -> invoice -> report + Alt+E export.
- **Create company** — title `How to Create a Company in Tally`; step-by-step description.
- **Tally ERP 9 vs Tally Prime** — title trimmed to `Tally ERP 9 vs Tally Prime`; description opens with "Difference between".
- **TallyPrime 7.2 / 7.2.1** — 7.2 title trimmed to `TallyPrime 7.2 Release Notes`; 7.2.1 title trimmed to `TallyPrime 7.2.1 Release Notes`; stale "7.2 is the latest version" FAQ corrected (7.2.1 is the latest release update, shipped 2026-12-19).
- **Cost centre** — title `Cost Centre in Tally Prime`; description includes F11 > Accounting Features and Cost Centre Breakup.
- **TSS, licensing & cloud** — title `TSS, Tally Licence & Cloud Access`; description opens with the TSS full form and verify path.
- **ERP 9 shortcuts** — title `Tally ERP 9 Shortcut Keys List`.
- **Bank reconciliation** — title `Bank Reconciliation in TallyPrime`.
- **Reports / Payroll / Inventory** — descriptions refreshed with the report/feature names searchers type.

### Cloud + tools

- `/cloud/tallycloudaccess` layout: title `Tally Cloud Access on AWS & Oracle`; description opens `TallyCloudAccess:`; page H1 intro includes both "Tally Cloud Access" and "TallyCloudAccess".
- `/tools/tss-expiry-checker`: title `TSS Verify: Check TSS Expiry Date`; description/keywords/H1/intro lead with "TSS verify".

### News (`scripts/seed_news.mjs` + live `news` collection + `lib/static-site-content.ts` ticker snapshot)

Updated six seeded articles and applied them to the live DB (`node scripts/seed_news.mjs` -> 6 updated, 19 unchanged, 25 total):

| Slug | Title / seoTitle / description / body change |
| :--- | :--- |
| `tally-tss-expiry-meaning` | Title `TSS Expired in Tally: What It Means and How to Renew`; seoTitle `TSS Expired in Tally: What It Means`; description answers the query in the first line; body adds verify-TSS step + link to `/tools/tss-expiry-checker`. |
| `how-to-add-gst-number-in-tally-erp-9` | Title `How to Add a GST Number in Tally ERP 9 (Step by Step)`; seoTitle `Add GST Number in Tally ERP 9`; description/body rewritten with an explicit "change GST number later" heading + link to `/tally-insights/gst-compliance/tally-gst`. |
| `tally-cloud-access` | Title `How Does Tally Cloud Access Work?`; seoTitle `Tally Cloud Access: How It Works`; description opens with both spellings; body opens with `TallyCloudAccess`. |
| `what-is-tally-capital` | Title `What Is TallyCapital and How Does the Business Loan Work?`; description names Tally Capital + TallyCapital and the loan intent; body opens with both spellings. |
| `how-to-lock-data-in-tallyprime` | seoTitle trimmed to `How to Lock Data in TallyPrime`; description adds financial year/month wording; FAQ added for locking a month/financial year. |
| `how-to-check-tss-expiry-date-tallyprime` | Description adds "verify"; body links the free TSS expiry checker. |

`lib/static-site-content.ts` ticker snapshot titles/descriptions updated for the four ticker articles (verifier requires title parity with the seed). `scripts/news-seed-verify.mjs` pinned title assertion updated. Live verification: **39 passed / 0 failed**.

## 4. Careers — SEO, content, DB sync, sign-in polish, apply/edit submission

### SEO + copy + DB

- `app/(site)/careers/layout.tsx`: title `Tally & Cloud Jobs in Navi Mumbai`; description mentions CBD Belapur roles and sign-in/saved resume; keywords expanded with Tally/cloud/support/marketing job searches.
- Careers page H1/intro rewritten ("Open roles & candidate sign-in", explains sign-in, saved resume and editing a submission); empty-state copy no longer says "on the right".
- `lib/jobs.ts` + `scripts/seed_careers.mjs` rewritten with clean, complete copy for all six roles (removed truncated `…` text, curly quotes and inconsistent wording). Added **Application Support Executive** (already live in MongoDB but missing from code) and kept **Digital Marketing Executive**; CRE title changed to `Customer Relations Executive (CRE)` (jobId stays `cre`).
- Live DB sync: `node scripts/seed_careers.mjs` -> 1 inserted (Digital Marketing Executive), 5 updated, 0 removed, 6 total. Existing `job_applications` untouched.

### Sign-in polish (inline on `/careers`)

- `AuthForms.tsx`: top Sign in / Create account segmented switch, required markers, consistent 44px inputs/focus rings, password helper, full-name required on signup, accessible labels, mobile-first padding; all auth/referral/`?ref=`/focusSignal behaviour preserved.
- `forgot-password` / `reset-password`: branded card shell, labels/autocomplete/44px controls, inline error alerts; forgot-password now checks `res.ok` before showing "sent" and links straight to the OTP step.
- `careers-client.tsx`: auth skeleton updated with the mode-switch bar to stay height-matched.

### Duplicate-application guard + "Already applied / Edit submission"

- `/api/auth/careers/me` now returns the candidate's own applications with the editable fields (`id`, profile answers, resume URL/name), one row per job (newest first; legacy duplicates collapse).
- `lib/mongodb-utils.ts`: added `findApplicationForUserJob`, `getApplicationById`, `updateApplicationById`.
- `app/actions/careers.ts` `submitApplication`:
  - accepts optional `applicationId` + `resumeChanged`; edits require the signed-in user and verify ownership (email or user_id);
  - new submissions from a signed-in candidate are rejected with `alreadyApplied` if an application for that job already exists;
  - edit with no replacement file keeps the stored resume; edit updates only editable fields + `updatedAt`; edit sends no duplicate email;
  - new submissions link `user_id` and store the account email (login identity).
- `QuickApplyModal.tsx` rebuilt: edit mode pre-fills from the existing application, heading/CTA/success copy switch to "Edit submission / Update application", email is read-only for signed-in candidates, labels wired with `htmlFor`, 44px controls, responsive single-column grids on mobile, inline error alert, modal dialog semantics + accessible close.
- `OpeningRow.tsx`: shows an "Already applied" badge and changes the CTA to "Edit submission" (outlined) when the signed-in candidate has applied; expanded-panel CTA mirrors it.
- `careers-client.tsx` + `CareersAuthProvider.tsx`: applications typed via shared `CareersApplication` in `lib/jobs.ts`; selected application passed to the modal in edit mode.

## 5. Contact page UI redesign

`app/(site)/contact/page.tsx` rebuilt for clean presentation at all widths while keeping the same data/API behaviour:

- Hero spacing/typography tightened; contact band becomes a responsive 3-column grid whose phone numbers stack (fixes the 360px nowrap overflow) with wrapping/break-words.
- Social cards responsive grid, partner verification strip, form card + office card in a `minmax(0, …)` two-column layout that collapses cleanly to one column.
- Form fields use consistent soft-filled 44px inputs with real `htmlFor`/`id` labels, autocomplete/inputMode, select chevron, accessible map iframe `title`, `sr-only` honeypot (same field/name), inline error alert instead of `alert()`, and a "Send another request" success action.
- Contact metadata description updated (CBD Belapur) and kept within the 160-char budget.

## 6. Verification

- `npm run -s typecheck` — exit 0.
- `check:h1` PASS · `check:alt` PASS · `check:seo` PASS (0 warnings after description trim) · `check:schema` PASS.
- `test:seo-cta` 12/12 · `test:careers-email` 36/36.
- `scripts/news-seed-verify.mjs` — 39 passed / 0 failed (live DB).
- Live DB checked: news 25 docs (6 updated), careers 6 docs (1 inserted, 5 updated), job_applications still 16.
- No build / dev server / push run (single-pass directive).

## 7. Pending / outside repo

- GSC: request recrawl/validation for legacy HTTP/www and old WordPress URLs; monitor CTR after title/description changes.
- `public/version 7-2-1.png` remains untracked source artwork from 2026-12-19 (WebP is the referenced asset).
- The SEO report Excel was deleted from `public/` after use, as requested.

## Files

- `lib/promo-popup.ts`, `public/promo-popup/README.md`
- `lib/learn-tally-curriculum.ts`
- `app/(site)/cloud/tallycloudaccess/layout.tsx`, `app/(site)/cloud/tallycloudaccess/page.tsx`
- `app/(site)/tools/tss-expiry-checker/page.tsx`
- `scripts/seed_news.mjs`, `scripts/news-seed-verify.mjs`, `lib/static-site-content.ts`
- `lib/jobs.ts`, `scripts/seed_careers.mjs`
- `app/(site)/careers/layout.tsx`, `app/(site)/careers/careers-client.tsx`
- `app/(site)/careers/forgot-password/page.tsx`, `app/(site)/careers/reset-password/page.tsx`
- `app/components/careers/AuthForms.tsx`, `QuickApplyModal.tsx`, `OpeningRow.tsx`, `CareersAuthProvider.tsx`
- `app/actions/careers.ts`, `app/api/auth/careers/me/route.ts`, `lib/mongodb-utils.ts`
- `app/(site)/contact/page.tsx`, `app/(site)/contact/layout.tsx`
- `docs/history/2026-12-21-gsc-seo-careers-contact.md`, `docs/HISTORY.md`, `daily logs/2026-12-21.md`, `daily logs/excel logs.csv`
