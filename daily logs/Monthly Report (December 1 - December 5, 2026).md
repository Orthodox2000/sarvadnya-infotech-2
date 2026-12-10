# Monthly Report (December 1 - December 5, 2026)

**Period:** 2026-12-01 to 2026-12-05 (IST, month-to-date)  
**Repo:** `sarvadnya-infotech` (public site)  
**Prepared:** 2026-12-05  
**Basis:** Git history (`git log --since=2026-12-01 --until=2026-12-31 --all`), `docs/HISTORY.md`, and the current working tree. No builds/tests were run for this report; verification notes below are taken from commit/history records.

## Executive Summary

December work (month-to-date) focused on lead-capture quality, Sara/chat reliability, the Tally on Mobile free-trial funnel, TSS/SEO content updates, and admin/tracking improvements. The public-site repo recorded **7 commits** (2026-12-02 to 2026-12-04, author `orthodox2000`) touching **88 unique files** with **+5,158 / -1,691** lines.

## Quantitative Snapshot

| Metric | Value |
|---|---:|
| Commits in month window | 7 |
| Commit date range | 2026-12-02 to 2026-12-04 |
| Unique files touched | 88 |
| Insertions | 5,158 |
| Deletions | 1,691 |
| Net change | +3,467 lines |
| In-progress uncommitted work (2026-12-05) | Email signature template refresh + related docs |

## Commit Log

| Date | Commit | Summary | Scope (from git) |
|---|---|---|---|
| 2026-12-04 | `b5cbbb5` | Record the 2026-12-04 commit hashes and push scope | 2 files, +23 / -2 |
| 2026-12-04 | `9d284e7` | Send blocked submitters a rejection mail and let Sara answer in-language | 15 files, +1,398 / -361 |
| 2026-12-04 | `6eb1435` | Add honeypot anti-bot, normalize WhatsApp and finish pending SEO/TSS batch | 39 files, +1,444 / -1,219 |
| 2026-12-02 | `5d534d3` | Document the lead-graph de-stretch follow-up | 2 files, +20 / -0 |
| 2026-12-02 | `0635bc5` | Tag mail links with UTM and document admin attribution work | 9 files, +141 / -5 |
| 2026-12-02 | `0cae5bd` | Block spam contact submissions, show careers application status | 14 files, +330 / -23 |
| 2026-12-02 | `d25bb3d` | Add Tally on Mobile download page, free-trial flow and 7-day trial article | 22 files, +1,802 / -81 |

## Detailed Work Delivered

### 1. Lead Capture Quality & Anti-Spam

- **Honeypot anti-bot protection** (`6eb1435`): Added hidden `companyWebsite` honeypot (CSS-hidden, `tabIndex -1`, `aria-hidden`) to contact modal/page, quick support, report-problem, and TSS renewal forms. A filled honeypot returns generic success with no save and no email, and logs a masked-IP visitor warning.
- **Submission blocklist** (`0cae5bd`): Added blocklist with normalized contact matching. Blocked contact/email submissions are saved for audit, no team email is sent, and API returns generic success. Reported fake contact `6312969962` was blocklisted and two retroactive fake submissions were marked in the production DB during the session.
- **Blocked-submitter rejection mail** (`9d284e7`): Blocked contact/email submissions still return success and remain saved for audit, but no team copy and no CC are sent; the submitter alone receives a generic refusal via `sendBlockedSubmissionNotice()` (direct Resend, not templated, not gated by `AUTO_REPLY_ENABLED`, never mentions the blocklist).
- **Admin blocklist management** (documented 2026-12-04): Admin → Blocklist screen added for managing blocked numbers without a deploy (admin-side work documented in history; nested admin repo is separate).

### 2. Sara / Chat

- **Language-aware replies** (`9d284e7`): Added `lib/sara-language.mjs` (`detectLanguage()` from newest message using script + word-boundary Roman Hinglish detection, `buildLanguageBlock()` prompt rules, and canned Hindi/Marathi/Hinglish guard replies). Wired into both chat provider branches; Learn Sara routes non-English questions to the AI instead of the English topic card. English guard output remains byte-identical.
- **Catalogue lookup fix** (`9d284e7`): Fixed missing comma in `lib/tdl-catalog.mjs` that made `keywords` a boolean and broke every offline catalogue lookup. The defect was caught by `test:all`.
- **Seed/ops support** (`9d284e7`): Seed script applied for the two reported numbers (production DB), with history/daily log/tracker updates.

### 3. Tally on Mobile / Free-Trial Funnel

- **Service rename and dedicated download page** (`d25bb3d`): `/services/mobile-app-biz` renamed to "Tally on Mobile". CTA now opens `/services/mobile-app-biz/download` instead of an off-site link.
- **Tracking and setup flow** (`d25bb3d`): Download page uses the single owner tracking link `?SARVAD-SIWEB` (device-aware: store on mobile, connector on desktop; preserves partner attribution). Setup split into "your mobile phone, then Tally" halves with self-hosted vendor setup screenshots.
- **Trial framing/copy safety** (`d25bb3d` + 2026-12-02 follow-up): 7-day term only, no coupon code, no cost/payment wording anywhere on pages/news/ticker. "We can install it for you" opens `UnifiedContactModal` pre-filled for Tally on Mobile; every step carries WhatsApp + call support links.
- **Responsive hardening** (`d25bb3d`): Width hardening (`min-w-0`, `break-words`, `w-full sm:w-auto`) so mobile pages render without overflow at 360-1440 px.
- **Content/supporting article** (`d25bb3d`): New news article `free-trial-tally-on-mobile` ("How to Start the Free 7-Day Trial of Tally on Your Mobile Phone") plus ticker entry; seeded live (1 inserted, 24 unchanged, 25 total) and verified 39/0 per history.
- **Follow-up audit record** (2026-12-02 history): Mobile trial copy scrubbed of cost/payment-method wording, modal support path confirmed, width/modal probes passed at 360-1440 px; seed updated 1, verified 39/0, clean build 182/182.

### 4. SEO / Content / TSS Renewal

- **TSS renewal 2027 hub** (Dec 1 work, committed in `d25bb3d`): New "How to Renew TSS in 2027" article covering all three routes (TallyPrime `Alt+R`/`F9`, Tally Solutions website, and partner with GST invoice + website payment). 2027 title pass re-scoped ERP 9/offline posts instead of duplicating the hub; `/services/tss` retitled for `renew tss 2027`; ticker snapshot synced; live cluster seeded (1 inserted, 2 updated).
- **Services TSS page** (Dec 1 work): `/services/tss` gained a linear "How to Renew TSS" section with exactly two routes (inside TallyPrime via Alt+R/F9, and on our website via renewal form), no card grid; FAQ JSON-LD and cross-link label aligned.
- **Sitemap and hub titles** (Dec 1 work): Sitemap gives 2027 renewal hub 0.9 priority (other articles remain 0.7). Seven descriptive hub titles converted to action/question-first (`/news`, `/services`, `/products`, `/cloud`, `/cloud/windows`, `/cloud/tallycloudaccess`, `/modules`), all ≤60 chars including brand.
- **Metadata/TSS/UI/content batch** (`6eb1435`): Metadata/TSS copy pass on cloud, products, services, TSS and expiry checker, plus search index/curriculum text. Consent banner, site chrome, support and module CTA UI refinements. Refreshed tracked brochure PDFs.

### 5. Admin / Tracking / Operations

- **UTM tracking and dashboard** (`0635bc5`, admin work documented): Admin UTM tracking/filtering added (submissions source/medium/campaign + "UTM only" filters and export), dashboard graph relabelled and UTM campaign ranking panel added, unwanted draft/TSS-total/FAQ tiles removed while accounts + job applications promoted.
- **Mail UTM tagging** (`0635bc5`): `utmLink()` added to shared brand template so header/footer site links carry `utm_source=email`, careers welcome login CTA tagged, and Campaign (UTM) row added to internal lead email.
- **Dashboard/lead graph fixes** (`5d534d3`, `9d284e7` history): Lead-graph de-stretch follow-up documented (ResizeObserver/1:1 sparkline fix). Dashboard lead graph stuck skeleton fixed and `/api/admin/stats` cached for 60 s.
- **Careers application visibility** (`0cae5bd`): Exposed careers applications from `/api/auth/careers/me` and displayed applied positions or "no applications yet" state in IdCard/profile.
- **Tally label normalization** (`0cae5bd`): Normalized indexable Tally UI/prompt labels (e.g., Tally Main, Tally Shop) to proper case.

### 6. UX / Consistency Fixes

- **Official WhatsApp normalization** (`6eb1435`): Official WhatsApp set to `9321028664` across env example, settings, social links and module/contact pages; email templates updated.
- **Cookie/nav polish** (Dec 1 work): Cookie notice hand-drawn 20px icon (sub-pixel crumbs) replaced with legible `lucide-react` `Cookie`/`X` glyphs; navbar mega-panel `autoFocus` removed so hovering a nav item no longer scroll-jumps the sticky page.

## In Progress (Uncommitted, 2026-12-05)

- **Email signature refresh** (`email-templates/email-signature.html`): Re-themed to `#135CAE` (lighter mid-blue), with tinted background only on the services band (`#EAF1F9`) and a `2px #135CAE` bottom edge; logo band kept white; legal-footer top divider removed; brand accent bar aligned to 2px.
- **Contact visibility in signature**: Mobile row shows actual number `+91 97693 59060` (`tel:` link). Separate WhatsApp row shows the same visible number (`https://wa.me/919769359060`) instead of generic link text. Business hours added: 9:30 AM – 6:30 PM (Mon–Sat).
- **Landline display normalization**: Second landline displays `4964 7959` (display) while retaining full `tel:+912249647959`; first landline display normalized to `+022 4974 2200`.
- **Supporting docs updated in working tree**: `email-templates/README.md`, `docs/HISTORY.md`, and `docs/history/2026-12-05-email-signature-blue-services-mobile-whatsapp-hours.md`.

## Verification / Evidence Notes

- `test:all` caught the missing comma in `lib/tdl-catalog.mjs` that broke offline catalogue lookup (`9d284e7`).
- History records for the Tally on Mobile follow-up note: seed updated 1, verified 39/0, clean build 182/182; width/modal probes passed at 360-1440 px.
- News/TSS mobile-trial history notes: live seed verified (1 inserted / 24 unchanged / 25 total; 39/0 verification) for the related article batch.
- Blocklist handling was applied in production DB during the 2026-12-02 session (reported fake number blocked; two retroactive fake submissions marked).
- This report itself did not run build/test commands.

## Risks / Notes

- December 1 deliverables appear in commit `d25bb3d` (2026-12-02 commit date) but are included in this month-to-date report based on `docs/HISTORY.md`/daily logs and commit contents.
- Some items reference admin-panel work in the nested `sarvadnya-advanced/` repo (separate deployment/repo, gitignored here). Those are documented but not part of this repo's code diff.
- `secondary` remote push status is not re-verified in this report; commit messages indicate push-scope documentation, but push discipline remains per `AGENTS.md` (push only when asked).
- Working-tree changes on 2026-12-05 are not committed yet and should be reviewed/committed separately if approved.
