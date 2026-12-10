# Monthly Report (November 5 - December 5, 2026)

**Period:** 2026-11-05 to 2026-12-05 (IST, inclusive)  
**Repo:** `sarvadnya-infotech` (public site)  
**Prepared:** 2026-12-05  
**Basis:** Git history (`git log --since=2026-11-05 --until=2026-12-05 23:59:59 --all`), `docs/HISTORY.md`, and per-session history files under `docs/history/`. No builds/tests were run for this report; verification notes below are taken from commit/history records.

## Executive Summary

This period covers work from the company email-signature rollout (Nov 5) through anti-spam/Sara-language and Tally-on-Mobile/TSS content work in early December (Dec 5 month-to-date). The main themes were: email template/signature system, public-site UX/navigation/content updates, DMS and product-menu sales/SEO improvements, performance/CPU hardening for Vercel Fluid, Tally Insights and news/learning-content improvements, Sara/Ask-Sara reliability and behavior fixes, and lead-capture anti-spam + admin/tracking operations.

## Quantitative Snapshot

| Metric | Value |
|---|---:|
| Commits in period | 79 |
| Active commit days | 19 |
| File-change lines in git stat chunks | 934 |
| Insertions | 26,754 |
| Deletions | 9,304 |
| Net change | +17,450 lines |
| Nov 5–Nov 30 subtotal | 831 file-changes, +21,596 / -7,613 |
| Dec 1–Dec 5 subtotal | 103 file-changes, +5,158 / -1,691 |
| In-progress uncommitted work (2026-12-05) | Email signature template refresh + related docs |

### Commit Activity by Date

| Date | Commits |
|---|---:|
| 2026-11-05 | 10 |
| 2026-11-12 | 7 |
| 2026-11-13 | 2 |
| 2026-11-14 | 3 |
| 2026-11-15 | 1 |
| 2026-11-16 | 5 |
| 2026-11-17 | 5 |
| 2026-11-19 | 1 |
| 2026-11-20 | 4 |
| 2026-11-21 | 1 |
| 2026-11-23 | 2 |
| 2026-11-24 | 7 |
| 2026-11-25 | 4 |
| 2026-11-26 | 2 |
| 2026-11-27 | 2 |
| 2026-11-28 | 3 |
| 2026-11-30 | 13 |
| 2026-12-02 | 4 |
| 2026-12-04 | 3 |

## Detailed Work by Theme

### 1. Email Signature / Email Template System (Nov 5, Nov 20–21, Dec 2–5)

- **Company email signature built and iterated** (`768f2e1` through `ae6842d`, 2026-11-05): created the signature and refined layout/branding (brand-colour icons, fluid certificate row, square partner tiles, Calibri/sign-off block, two-column table layout, adaptive columns/48px gutter, anti-auto-link contact fix) with scoped CORP/CORS support for assets.
- **Licence-expiry / email template corrections** (2026-11-20 history/commits): restored classic Tally table pattern, fixed Gmail spacer-row behavior, made card width fluid (no fixed 600px / no `white-space:nowrap`), adjusted wrapper/padding/background/copy, removed masthead tagline/underlines where required, and added browser copy/paste/manual-send variant. Template corrections also removed prices where inappropriate, standardized "Team Sarvadnya" voice, and handled Facebook link policy per owner direction at the time.
- **Shared email template structure** (2026-11-20): consolidated template handling (one folder/structure for templates), added/organized licence-renewal email and related “Renew” enquiry handling, and documented Diwali-email/file handling decisions.
- **Lead acknowledgement email** (`bfd71e1`, 2026-11-21): Web Team sender, left-aligned receipt, and acknowledgement flow for enquiries.
- **Thank-you email/logo and no-CC behavior** (`c229023`, 2026-11-23): real company logo used as hosted image and CC removed from thank-you mail behavior (per history/commit).
- **Mail UTM tagging** (`0635bc5`, 2026-12-02): added `utmLink()` to shared brand template so header/footer site links carry `utm_source=email`, tagged careers welcome login CTA, and added Campaign (UTM) row to internal lead mail.
- **In-progress (uncommitted, 2026-12-05)**: email signature re-themed to `#135CAE` (lighter blue), tinted background only on services band, logo band kept white, legal-footer divider removed, Mobile/WhatsApp rows show actual number `9769359060`, landline display normalized, and business hours added (9:30 AM – 6:30 PM, Mon–Sat). Files in working tree: `email-templates/email-signature.html`, `email-templates/README.md`, `docs/HISTORY.md`, `docs/history/2026-12-05-email-signature-blue-services-mobile-whatsapp-hours.md`.

### 2. Site UX, Navigation, Branding & Public Content

- **Homepage/hero and menu copy** (`b0de7b3`, 2026-11-12): played Diwali 2026 video in hero; rephrased Solutions menu.
- **Shop/reviews UI fixes** (`e09c2df`, `c09e7aa`, `2229f86`, `9c817c6`, 2026-11-12): improved "Best Seller" badge/ribbon treatment, prevented button wrapping, adjusted card spacing, and made review rows travel left-to-right consistently.
- **Modules/gallery** (`b9c6503`, 2026-11-12): single-photo gallery renders uncropped at native ratio.
- **Greeting popup lifecycle** (2026-11-16 to 2026-11-17, 2026-11-27): replaced Diwali card with greeting popup (`er.png`/later `ev.png`), tuned timing/entry-exit behavior, fixed same-session repeat, removed old assets, tied timing to visitor session/global rule (15s delay, 6h reset) and removed overlay CTA where requested.
- **DMS / Business Boosters** (2026-11-16–17): shipped DMS route, added Business Boosters/product-bar links, fixed third-level nav rendering, and rebuilt DMS SEO around audits (3 audit articles + link-only storage facts, per history).
- **Footer/contact fixes** (2026-11-16–17): fixed dead footer social icons (raw settings map vs snake_case / URL issues per history) and separated landlines on footer.
- **Navbar/site chrome redesign rollout** (2026-11-26–11-30): ported approved chrome into site layout (`SiteChrome`), made hover panel anchor below hovered option, reworked Products hover menu (sales-focused ordering, balanced two-column layout, cloud-backup/TallyDrive naming decisions), and added missing Products hover descriptions.
- **Social/profile consistency** (`598341e`, 2026-11-30): updated official Instagram/Facebook profiles everywhere (repo fallbacks, SEO `sameAs`, footer/contact/templates/settings as recorded).
- **Cookie/nav polish** (2026-12-01 history): replaced cookie icon with legible `lucide-react` icons; removed navbar mega-panel `autoFocus` to prevent hover scroll-jump.

### 3. Performance / Vercel Fluid CPU & Caching

- **Edge/asset performance pass** (`d4b08ae`, 2026-11-19): compressed public images, self-hosted fonts, and reduced Middleware Edge CPU.
- **ISR/CDN/bot-skip** (`ff96b6e`, 2026-11-20): added ISR on hot pages, public API CDN caching, and bot-skip on `/api/identify`.
- **Region/cache hardening** (`c229023`, 2026-11-23): pinned Functions to Mumbai (`bom1`) and cached news/modules.
- **GTM + faster identify** (`ed2962a`, 2026-11-23): Google Tag Manager via `@next/third-parties`; faster `/api/identify` (post-response geo/rdns, warm geo cache, lean cold start per history).
- **Modules/Tally Insights caching** (`5e80a6c`, `917618b`, 2026-11-24): modules 6h ISR/cache + removed listing waterfall + revalidate webhook; Tally Insights 6h ISR for static curriculum routes.
- **High-traffic hands-off hardening** (`28024c2`, `537075b`, `f0642da`, 2026-11-25): static homepage chrome/content, long public caches/24h ISR/image TTL where applicable, batched `/api/identify` beacons to cut Fluid CPU, and hardened batched visitor beacons.
- **Follow-up CPU/doc records** (2026-11-25 history): tutorials API/client-fetch trim and high-traffic runbook/telemetry notes recorded.

### 4. Tally Insights / Learning / News / SEO Content

- **Learning Hub improvements** (`bfd71e1`, 2026-11-21): locally hosted MP4 tutorial + native player, opened player directly from thumbnail, and fixed admin-added learning video visibility issues (mixed `createdAt` sort + cache behavior per history).
- **Tally Insights docs/search/structure** (`fe64d03`, `8a629a9`, `5a9c4bb`, 2026-11-24; `20ab47a`, 2026-11-26): full-content guide search with lesson-scoped anchors, ERP 9 shortcuts moved to own sub-page/section, W3-style docs shell/marketing/GSC CTR/clean-layout refinements (per history), compact sidebar and scoped search polish.
- **News refresh and question-style headlines** (`92260bc`, `38040da`, 2026-11-28; `5a677e2`, `a63cebf`, 2026-11-30): refreshed ticker/seed/news content, action-first titles/tags, added support-quality article, audited full news corpus, and converted headlines to question form while keeping slugs/bodies intact (per history).
- **Tally on Mobile / 2027 TSS renewal content** (`d25bb3d`, 2026-12-01/02 history): Tally on Mobile rename + dedicated download page (`?SARVAD-SIWEB`), 7-day free-trial flow, setup screenshots, support CTA, news article/ticker entry, TSS 2027 renewal article, title/sitemap/metadata passes.
- **SEO/schema/menu sales focus** (`94ab689`, 2026-11-30): sales-focused navigation and MSME SEO; removed price-less Product node on `/products/server` and emitted real FAQ + breadcrumb markup (per history).

### 5. Sara / Ask Sara / Chat Quality

- **News/Learn-Sara teaching refresh** (`92260bc`, 2026-11-28): refreshed Learn Sara detailed teaching and kept Ask Sara short where intended; chat continuity/slow-message fixes recorded in history.
- **Ask Sara page-aware deep answers** (`e8f62c0`, 2026-11-28): chat sends current route + visible `<main>` text; "full"/"more" summarizes the exact page instead of looping clarifying questions.
- **Second-message failure and factual-safety fix** (`a496715`, `1f1d981`, 2026-11-30): fixed Groq abort misclassification/SDK retry/sleep structural 429 failure path with instant guard-checked offline fallback; blocked invented error diagnoses via deterministic factual-safety guard; verified with guard tests/typecheck/build/3-turn probes (per history). Gemini key replacement and live production verification documented.
- **Expert Support routing and tone** (`a83feb6`, 2026-11-30): kept AMC unchanged but pointed Ask/Learn help at Expert Advice (`/services/expert-advice`), added quiet help link behavior for Ask Sara, made generic/off-topic answers warmer/casual without weakening no-code/no-invented-facts guard.
- **Multilingual response support** (`9d284e7`, 2026-12-04): Sara answers in visitor language (Hindi/Marathi/Hinglish/other scripts) based on newest message; translated deterministic guard replies; English guard output kept byte-identical.
- **Catalogue matcher fix** (`9d284e7`, 2026-12-04): fixed missing comma in `lib/tdl-catalog.mjs` that broke offline catalogue lookup; defect caught by `test:all`.

### 6. Lead Capture, Careers, Admin & Tracking Operations

- **Careers draft visibility** (`180c4eb`, 2026-11-20): hid draft jobs in root GET; added copy/paste licence email support.
- **Admin dashboard simplification/readjustment** (2026-11-14–16 docs/history): important numbers first, dead modules removed, Payments module removed and dashboard cleaned; header alignment fix.
- **UTM/admin attribution** (`0635bc5`, 2026-12-02): admin UTM tracking/filtering/export, dashboard graph relabel + UTM campaign ranking panel, tile cleanup/promotion of accounts + job applications (admin-side documented), and mail UTM tagging.
- **Lead-graph follow-up** (`5d534d3`, 2026-12-02): documented ResizeObserver/1:1 sparkline de-stretch fix.
- **Spam submission controls** (`0cae5bd`, `6eb1435`, `9d284e7`, 2026-12-02/04): blocklist + honeypot + blocked-submitter rejection mail + admin blocklist management.
- **Careers application status visibility** (`0cae5bd`, 2026-12-02): `/api/auth/careers/me` exposes applications; IdCard/profile shows applied positions or "no applications yet".

### 7. Documentation / Process Hygiene

- Daily logs and CSV tracker rows were updated across multiple sessions (notably Nov 13–16 and December sessions).
- `docs/HISTORY.md` was maintained as the headline index and detailed session files were added under `docs/history/`.
- Session history was split into index + per-session detail files (`591f23f`, 2026-11-20), reducing context bloat and preserving traceability.
- Multiple commits explicitly recorded verification, deployment, and push-scope status (e.g., Nov 20 verification sweep, Nov 28 deployment record, Nov 30 pending-batch/push docs, Dec 4 push-scope record).

## Commit Log (Chronological)

| Date | Commit | Summary |
|---|---|---|
| 2026-11-05 | `768f2e1` | feat(email): company email signature + scoped CORP/CORS for its assets |
| 2026-11-05 | `6e1da4b` | fix(email-signature): brand-colour icons, fluid certificate row, square partner tiles |
| 2026-11-05 | `8e895a5` | feat(email-signature): Calibri, navbar TallyPrime+TallyCapital row, sign-off block |
| 2026-11-05 | `c797d63` | feat(email-signature): Customized Modules on Tally listed as distinguishable chips |
| 2026-11-05 | `5fa70b1` | feat(email-signature): certificate back beside the name, TallyCapital dropped, modules verbatim |
| 2026-11-05 | `912657f` | docs: log the email signature build - daily log entry (103) + Session 5 notes |
| 2026-11-05 | `99c916a` | fix(email-signature): two-column row is a table, socials under Contact, flush left |
| 2026-11-05 | `8210009` | feat(email-signature): remove the Customized Modules on Tally block |
| 2026-11-05 | `a024efa` | feat(email-signature): adaptive columns, one-line wordmark, 48px gutter |
| 2026-11-05 | `ae6842d` | fix(email-signature): stop auto-linking of the sign-off contact |
| 2026-11-12 | `b0de7b3` | feat(team): play the Diwali 2026 video in the hero; rephrase Solutions menu |
| 2026-11-12 | `e09c2df` | fix(shop): in-card "Best Seller" stamp badge + roomier shop cards |
| 2026-11-12 | `c09e7aa` | fix(shop): diagonal corner ribbon for "Best Seller"; stop card buttons wrapping |
| 2026-11-12 | `2229f86` | fix(shop): "Best Seller" ribbon is a diagonal band behind the text only |
| 2026-11-12 | `9c817c6` | feat(reviews): both rows travel left-to-right on every screen size |
| 2026-11-12 | `b9c6503` | fix(modules): single-photo gallery renders uncropped at its native ratio |
| 2026-11-12 | `24bcf2c` | chore(assets): track public/PartnerBrands/Nosky.png |
| 2026-11-13 | `bf06597` | chore: audit pass — in-range dependency updates, teal brand fix, env docs |
| 2026-11-13 | `de3c6c9` | docs(logs): daily log + CSV rows for the 2026-11-13 audit, dependency update and dashboard remake |
| 2026-11-14 | `632cfaa` | docs(history): 2026-11-14 admin dashboard readjustment |
| 2026-11-14 | `22f4610` | docs(history): admin dashboard follow-up — 14 mini tiles, payments & careers moved to the bottom |
| 2026-11-14 | `4e0eebb` | docs(logs): 2026-11-14 daily log + CSV rows 114-116 (admin dashboard readjust and follow-up) |
| 2026-11-15 | `e3e4ee8` | docs: 2026-11-15 — dashboard header alignment fix (inline last-updated caption) + daily log + CSV row 117 |
| 2026-11-16 | `633c14e` | feat(site): greeting popup replaces Diwali card - er.png, 2:1 fit, 20s for returning visitors |
| 2026-11-16 | `e52afce` | Document admin Payments module removal + dashboard cleanup (2026-11-16) |
| 2026-11-16 | `8755485` | fix(home): remove aggregate review rating from homepage and update 2026-11-16 logs |
| 2026-11-16 | `36312ad` | fix(popup): use ev.png greeting image, prevent same-session repeat, remove old assets |
| 2026-11-16 | `65c2943` | fix(popup): remove overlay CTA and document DMS route status |
| 2026-11-17 | `f57978c` | fix(site): ship DMS route to main, add Business Boosters link, tie popup timing to visitor session |
| 2026-11-17 | `fd5f983` | fix(footer): put the two landlines on separate lines without a slash |
| 2026-11-17 | `0d15e06` | fix(nav): render third-level product-bar links so DMS shows under Business Boosters |
| 2026-11-17 | `5e8c20c` | feat(popup): slow the greeting entry and give it a matching slow exit |
| 2026-11-17 | `886bf78` | fix(popup): reset session flag for repeat visits so the 20s timer always runs |
| 2026-11-19 | `d4b08ae` | perf+seo: compress public images, self-host fonts, cut Middleware Edge CPU |
| 2026-11-20 | `ff96b6e` | perf: cut Fluid CPU with ISR, public API CDN caching and bot-skip |
| 2026-11-20 | `180c4eb` | fix(careers): hide draft jobs in root GET; add copy/paste licence email |
| 2026-11-20 | `5ee1e2a` | docs: record full live verification sweep |
| 2026-11-20 | `591f23f` | docs: split session history into index + per-session detail files |
| 2026-11-21 | `bfd71e1` | Learning Hub playback, local MP4 tutorial, and lead acknowledgement |
| 2026-11-23 | `c229023` | perf: pin Functions to Mumbai (bom1), cache news/modules; thank-you email logo fix |
| 2026-11-23 | `ed2962a` | feat: Google Tag Manager via @next/third-parties; faster /api/identify |
| 2026-11-24 | `5e80a6c` | perf(modules): 6h ISR/cache, remove listing waterfall, add revalidate webhook |
| 2026-11-24 | `917618b` | perf(tally-insights): 6h ISR for static curriculum routes |
| 2026-11-24 | `c6973c7` | docs(history): index tally insights 6h ISR entry |
| 2026-11-24 | `cd4fc3a` | docs(history): ship 2026-11-24 tally insights redesign and marketing pass |
| 2026-11-24 | `fe64d03` | feat(tally-insights): full-content guide search and ERP 9 shortcuts section |
| 2026-11-24 | `8a629a9` | fix(tally-insights): move ERP 9 shortcuts to own sub-page in shortcuts section |
| 2026-11-24 | `5a9c4bb` | docs: record verification of ERP 9 shortcuts sub-page |
| 2026-11-25 | `28024c2` | perf: harden public site for sustained high traffic (static chrome, long caches, ISR) |
| 2026-11-25 | `537075b` | perf: batch /api/identify beacons to cut Fluid CPU |
| 2026-11-25 | `f0642da` | fix: harden batched visitor beacons |
| 2026-11-25 | `dbbd614` | docs: log advanced dashboard engaging teal redesign |
| 2026-11-26 | `20ab47a` | fix: shrink insights sidebar, scope guide search, polish docs shell |
| 2026-11-26 | `050cf82` | feat: port approved two-bar chrome into site layout |
| 2026-11-27 | `7418139` | docs: record botid install, six-viewport navbar verification and dual-remote push |
| 2026-11-27 | `316d285` | fix: stop mobile menu scroll jump; make greeting popup one global 15s/6h rule |
| 2026-11-28 | `92260bc` | feat: refresh news, action-first titles and detailed Learn Sara teaching |
| 2026-11-28 | `38040da` | docs: record verification and production deployment of news/Sara refresh |
| 2026-11-28 | `e8f62c0` | feat(chat): make Ask Sara page-aware with deep first-turn answers |
| 2026-11-30 | `a496715` | fix(ask-sara): second-message failure and invented error facts |
| 2026-11-30 | `1f1d981` | docs: record Gemini key replacement and live production verification |
| 2026-11-30 | `94ab689` | feat: sales-focused navigation and MSME SEO |
| 2026-11-30 | `598341e` | Update official Instagram and Facebook profiles everywhere |
| 2026-11-30 | `71a5ffe` | Anchor navbar hover panel below the hovered option |
| 2026-11-30 | `612ad4a` | Rework Products hover menu and rebrand cloud backup entry |
| 2026-11-30 | `a83feb6` | Point Sara help at Expert Support and soften casual replies |
| 2026-11-30 | `5a677e2` | Audit full news corpus and add support-quality article |
| 2026-11-30 | `a63cebf` | Convert every news headline to question form |
| 2026-11-30 | `669528b` | Rebrand TallyDrive as I Have U Cloud Backup |
| 2026-11-30 | `61706f9` | Remove I Have U name; restore TallyDrive and Cloud Backup Solution |
| 2026-11-30 | `c918121` | Document the six-commit pending batch before pushing origin |
| 2026-11-30 | `8ec0ace` | Add missing Products hover descriptions and verify with production build |
| 2026-12-02 | `d25bb3d` | Add Tally on Mobile download page, free-trial flow and 7-day trial article |
| 2026-12-02 | `0cae5bd` | Block spam contact submissions, show careers application status |
| 2026-12-02 | `0635bc5` | Tag mail links with UTM and document admin attribution work |
| 2026-12-02 | `5d534d3` | Document the lead-graph de-stretch follow-up |
| 2026-12-04 | `6eb1435` | Add honeypot anti-bot, normalize WhatsApp and finish pending SEO/TSS batch |
| 2026-12-04 | `9d284e7` | Send blocked submitters a rejection mail and let Sara answer in-language |
| 2026-12-04 | `b5cbbb5` | Record the 2026-12-04 commit hashes and push scope |

## Verification / Evidence Notes

- Verification claims in this report are based on commit messages and recorded history entries (not rerun in this session).
- Recorded verifications in history include: Tally Insights/ERP shortcuts verification (2026-11-24), news/Sara refresh production deployment verification (2026-11-28), Ask Sara guard/typecheck/build/3-turn probe verification and live production probe (2026-11-30), news corpus/question-headline seed/verification passes (2026-11-30), mobile-trial seed/verification/build pass (2026-12-02 history), and `test:all` catching the `lib/tdl-catalog.mjs` comma defect (2026-12-04).
- This report was compiled from git history and docs only.

## Risks / Notes

- Some Dec 1 deliverables are included inside the 2026-12-02 commit (`d25bb3d`) by commit date; they are included in this period based on commit content/history.
- Admin-panel work is referenced in history but lives in the separate nested `sarvadnya-advanced/` repo (gitignored here); this report’s git stats cover only `sarvadnya-infotech`.
- Working-tree changes on 2026-12-05 (email signature refresh) are uncommitted and listed separately.
- Push/deploy discipline follows repo rules: no push/deploy was performed for this report.
