# Session History — Sarvadnya Infotech

> Moved out of `AGENTS.md` on 2026-10-30 (it was 260 KB of the 354 KB file, re-injected
> into every single session). **Split again on 2026-11-20:** this file is now a compact
> **index of headlines only**; each session's full detail lives in `docs/history/<slug>.md`.
> Nothing was deleted — all prose was moved verbatim.

## How to use

- Find a session by date/headline in the index below, open its detail file.
- After a session, **add one detail file under `docs/history/` and one index row here**.
- Detail files link back here; narrative links between sessions use the detail file path.
- Operational runbook for the 2026-11-25 CPU/high-traffic work (telemetry, TTL matrix,
  deploy/rollback): [docs/HIGH-TRAFFIC-CPU-RUNBOOK.md](HIGH-TRAFFIC-CPU-RUNBOOK.md).

---

## Index (newest first)

### 2026-12

- [2026-12-24 — New Tally Insights guide "TallyPrime Edit Log vs Regular TallyPrime" with MCA audit-trail explainer, 3 examples and TallyPrime Edit Log screenshots; short companion news article seeded live (27 news docs), Sara catalogue updated to 18 lessons; per-image markdown dimensions; checks and build green](history/2026-12-24-edit-log-vs-tallyprime.md)

- [2026-12-24 — About Celebration Zone + Social Zone: first Tally award post from `sarvadnya award.jpg` with dedicated `/celebrations/<slug>` SEO pages, admin CRUD + chunked media uploads, 24h cache (long TTL only), sitemap entries; 9 owner-supplied Instagram posts added to the Social Zone (one-off oEmbed captions, downloaded local thumbnails, fully local detail rendering with original-post link, Tally on Mobile CTA; no runtime Instagram fetch); 2027 news/insights SEO pass adds `best-tally-settings-2027` article + lesson, 6 retitled news posts and 2027 keywords; live seeds + full revalidation green](history/2026-12-24-celebration-social-zone-2027-seo.md)

- [2026-12-23 — Christmas promo popup image optimised (2560×1280 / 2.0 MB → 1920×960 WebP / 188 KB) and pinned first in the carousel rotation via `alwaysFirst: true`; the other slides still shuffle behind it](history/2026-12-23-christmas-popup-first.md)

- [2026-12-21 — GSC 16-month report pass: GSTR-3B slide removed from popup rotation only; SEO titles/descriptions/content updated on Tally Insights shortcut/voucher/GST/ledger/company/TSS pages, cloud + TSS checker; 6 news articles updated in seed + live DB (25 total) with ticker sync; careers SEO/job copy synced to DB (6 roles incl. Application Support Executive, CRE renamed); careers sign-in polished, duplicate-application guard added with "Already applied / Edit submission" flow, forgot/reset password polished; contact page redesigned for all widths; report Excel deleted after use](history/2026-12-21-gsc-seo-careers-contact.md)

- [2026-12-19 — Ask Sara sales-focused/full-site catalogue + concise default + explicit language requests + price/URL/error guards; site SEO pass added LocalBusiness + HowTo schema, context-matched CTAs on insights/news, GTM phone/WhatsApp/PDF conversion events, image CLS fix and metadata trims; nested admin repo hardened (env credentials, HMAC token, page redirects, env CORS) + professional login/shell/sidebar UI + new guard/UI/SEO-CTA tests; checks + suites green](history/2026-12-19-sara-sales-seo-optimization.md)

- [2026-12-19 — TallyPrime 7.2.1 release notes added (UAE e-Invoicing + India RCM/IMPS) and new Tally Insights Releases hub for future updates; 7.2 moved under it, redirects/SEO/Sara links updated, image optimized](history/2026-12-19-tallyprime-7-2-1-release-hub-seo.md)

- [2026-12-18 — Promo popup rotation expanded with GSTR-3B banner (links to GST in Tally guide) and TallyPrime update banner (links to TSS)](history/2026-12-18-promo-popup-gstr3b-tally-update.md)

- [2026-12-18 — /report-problem submissions always failed ("Name, email, and issue details are required") because the API required an `email` field the form never sends; API now accepts the form's optional contact field and requires only the issue description](history/2026-12-18-report-problem-contact-field-validation.md)

- [2026-12-16 — About leadership names/titles updated to Mrs. Suman Sawant and Mr. Madhukar Sawant (Co-Founder), Contact labels/landline country code fixed, and site-wide UI+image baseline audit documented](history/2026-12-16-about-contact-copy-and-ui-image-audit.md)

- [2026-12-10 — Mega-menu "Loading..." pill stuck forever on `/shop` and every reopened nav panel dead to clicks: the pending veil is now armed only for a real pathname/search change, gets a 6 s safety clear, and uses `invisible` (the `dropdown-enter` opacity keyframe was overriding `opacity-0`)](history/2026-12-10-shop-nav-pending-stuck.md)

- [2026-12-10 — Single-image greeting popup replaced by an image carousel (`public/promo-popup/` 5.webp, cfa.webp, 7.webp, 8.webp plus the previous DMS card `/greeting-popup.webp`), every slide linked (container handling, CFA, Tally on WhatsApp, Tally on Mobile, DMS brochure PDF): opens 7 s after every page load on a randomly shuffled first slide (never the previous visit's), arrows + dots, auto-advance 5 s with the hover pause limited to mouse/pen, auto-close 10 s; after a manual arrow/dot click it stays 30 s and advances every 10 s; no cooldown — each visit triggers it](history/2026-12-10-promo-popup-carousel.md)
- [2026-12-10 — Tally on Mobile hero artwork replaced with the owner's "tallyonmobile bg" (942×1093, pre-encoded to the 92 KB `public/tally-on-mobile-hero.webp`), box matched to the real portrait ratio with the transparent-corner artwork sitting on the hero background](history/2026-12-10-tally-on-mobile-hero-artwork.md)

- [2026-12-07 — Productbar mega-menu closes on route change (no lingering hover/open state after SPA nav) and nav links show a small pending spinner during slow transitions; mobile drawer also closes on route change; Tally on Mobile hero headline refocused on controlling orders and the sales team from mobile](history/2026-12-07-navbar-hover-close-loading-and-mobile-headline.md)

- [2026-12-05 — Email signature re-themed to `#135CAE` (tinted background only on the services band with no top border, logo band stays white), the legal line is removed, social icons moved under the addresses in the brand column, Mobile + WhatsApp rows both show the actual number `9769359060`, and the business-hours line (9:30 AM – 6:30 PM, Mon–Sat) is added](history/2026-12-05-email-signature-blue-services-mobile-whatsapp-hours.md)

- [2026-12-04 — Blocked contacts now get a generic rejection email (submitter only, no team copy/CC), an Admin → Blocklist screen manages numbers without a deploy, the dashboard lead graph's stuck skeleton is fixed and `/api/admin/stats` cached for 60 s, Sara answers in the visitor's language (Hindi/Marathi/Hinglish/other scripts detected from the newest message, with translated deterministic guard replies), and `test:all` caught a missing comma in the shop catalogue that had broken the offline matcher (`keywords` was `true`)](history/2026-12-04-blocklist-rejection-admin-graph-and-sara-language.md)

- [2026-12-02 — Admin UTM tracking/filtering added (submissions source/medium/campaign + "UTM only" filters and export), dashboard graph relabelled and a UTM campaign ranking panel added, unwanted draft/TSS-total/FAQ tiles removed while accounts + job applications were promoted, and mail templates now tag every site link with `utm_source=email` (brand header/footer, careers login CTA) plus a UTM row in internal lead mail](history/2026-12-02-admin-utm-tracking-dashboard-and-mail-utm.md)

- [2026-12-02 — Hidden honeypot anti-bot field added across public forms/APIs (silent reject, no save/email), official WhatsApp normalized to 9321028664, and pending SEO/TSS/UI/template/brochure batch documented and build-verified](history/2026-12-02-pending-batch-honeypot-whatsapp-seo.md)

- [2026-12-02 — Submission blocklist guards contact/email forms (blocked numbers saved for audit, no email, generic success), careers /me and IdCard show applied positions or "no applications yet" after account creation/apply, and indexable all-caps Tally UI/prompt labels normalized to proper case; reported fake number 6312969962 blocklisted and two fake submissions marked in prod DB](history/2026-12-02-blocklist-careers-status-and-tally-caps.md)

- [2026-12-02 — Mobile trial copy scrubbed of all cost/payment-method wording (only the 7-day term remains), "We can install it for you" now opens the pre-filled site form, every setup step carries WhatsApp/call support, and both mobile pages pass width + modal probes at 360-1440 px; seed updated 1, verified 39/0, clean build 182/182](history/2026-12-02-mobile-trial-wording-modal-and-width-audit.md)

- [2026-12-01 — Cookie notice's hand-drawn 20px icon (sub-pixel crumbs) replaced with legible `lucide-react` `Cookie`/`X` glyphs, and the navbar mega panel's `autoFocus` removed so hovering a nav item no longer scroll-jumps the sticky page](history/2026-12-01-cookie-icon-and-nav-hover-scroll.md)

- [2026-12-01 — `/services/tss` gains a linear "How to Renew TSS" section with exactly two routes (inside TallyPrime via Alt+R/F9, and on our website via the renewal form), no card grid; FAQ JSON-LD and cross-link label aligned](history/2026-12-01-tss-renewal-2027-article-and-news-title-pass.md#9-services-tss-linear-two-route-renewal-steps)

- [2026-12-01 — Sitemap gives the 2027 renewal hub 0.9 priority (all other articles stay 0.7), and seven descriptive hub titles become action/question-first (`/news`, `/services`, `/products`, `/cloud`, `/cloud/windows`, `/cloud/tallycloudaccess`, `/modules`), all ≤60 chars incl. brand](history/2026-12-01-tss-renewal-2027-article-and-news-title-pass.md#8-follow-up-same-day-sitemap--actionquestion-title-pass)

- [2026-12-01 — New "How to Renew TSS in 2027" article covering all three routes (TallyPrime `Alt+R`/`F9`, the Tally Solutions website, and a partner with GST invoice + website payment), plus a 2027 title pass that re-scopes the ERP 9 and offline posts instead of duplicating the hub, retitles `/services/tss` for `renew tss 2027`, syncs the ticker snapshot, and seeds the live cluster (1 inserted, 2 updated)](history/2026-12-01-tss-renewal-2027-article-and-news-title-pass.md)

- [2026-12-01 — Tally on Mobile page renamed and given a dedicated download page built around the single tracking link `?SARVAD-SIWEB` (device-aware: store on a mobile phone, connector on desktop). The flow is framed as claiming the 7-day free trial (7-day term, no coupon; account creation starts it): two halves "your mobile phone, then Tally", five self-hosted setup screenshots, trial chips/FAQs, and a news article `free-trial-tally-on-mobile` ("How to Start the Free 7-Day Trial of Tally on Your Mobile Phone") seeded live (1 inserted, 24 unchanged, 25 total) and verified 39/0; unverifiable claims removed](history/2026-12-01-tally-on-mobile-rename-and-download-page.md)

### 2026-11

- [2026-11-30 — Products hover gaps fixed: Silver, Gold, Tally Cloud Access, TallyDrive and TallyCapital had no `description` in the nav catalogue, so lifted rows rendered a bare label and an empty block; added short on-page-grounded one-liners so both columns read as a consistent list](history/2026-11-30-products-hover-missing-descriptions-fixed.md)
- [2026-11-30 — All six pending commits documented as one inventory (`612ad4a` → `61706f9`) and pushed to `origin` only; I Have U withdrawn net of the batch, final names TallyDrive / Cloud Backup Solution, news verification 39/0; unrelated WhatsApp/brochure edits left uncommitted](history/2026-11-30-all-pending-commits-documented-and-pushed-origin.md)
- [2026-11-30 — "I Have U" removed at owner request (not a product): real names restored — TallyDrive for the paid product, Cloud Backup Solution for the service page; kept whole-computer + AES-256 copy and no-pricing wording, news article retitled "Why Do Mumbai Businesses Need Cloud Backup?"; seed 3 updates, verification 39/0](history/2026-11-30-ihaveu-name-removed.md)
- [2026-11-30 — TallyDrive rebranded as "I Have U Cloud Backup": whole-computer backup (Tally data + local files) led by AES-256/RBAC/MFA encryption, no pricing copy on the backup page, menu label stays Cloud Backup Solution, all public mentions and SEO/Sara/news copy updated while slugs, SKUs, IDs and checkout stay unchanged; seed 3 updates, verification 39/0](history/2026-11-30-ihaveu-backup-rebrand.md)
- [2026-11-30 — All 23 live news headlines converted to question form (How to / What / Why / Which, matching "How to Lock Data in TallyPrime"): visible titles + SERP titles rewritten, 15 ticker headlines synced, slugs and bodies untouched; verifier now compares live and ticker titles, seeded 20 updates, 39/0 pass](history/2026-11-30-all-news-headlines-question-style.md)
- [2026-11-30 — Official WhatsApp number is 9321028664 everywhere: env + live settings + Vercel Production/Preview, app fallbacks and all UI/email/news CTA copy decoupled from the support mobile, six brochure PDFs patched, live news/learning content scrubbed; no push/deploy yet](history/2026-11-30-official-whatsapp-number-everywhere.md)
- [2026-11-30 — News corpus fully audited: three owner-requested posts (Server, HRMS, new support article) were in the seed array/ticker but missing in the live DB; seeded and verified 37/0. Added the support-quality article (15-minute average response, 150+ daily resolutions), extended the read-only verifier to check every seed and ticker slug, and supplied an owner-ready paragraph for today](history/2026-11-30-news-corpus-validation-and-support-article.md)
- [2026-11-30 — Sara keeps AMC unchanged but points Ask/Learn help at the Expert Advice service: AMC-support recommendations replaced with Expert Support (/services/expert-advice), a quiet help link appended to the bottom of every Ask Sara reply (not Learn), generic/off-topic answers made warmer and more casual without weakening the no-code/no-invented-facts guard; guard regression updated](history/2026-11-30-sara-expert-support-and-casual-replies.md)
- [2026-11-30 — Products hover is the only centred panel: left "Tally Products" with Silver/Gold/Server (server is a Tally product), HRMS, Customized Ready Modules and TSS; right "Do More with Tally" with Cloud Backup Solution (replacing TallyDrive Backup, linking to full-system incremental cloud backup from 10 GB) and CRM Implementation last; balanced columns and 1400px cap remove the ragged gutters](history/2026-11-30-products-hover-centred-two-column-cloud-backup.md)
- [2026-11-30 — Navbar mega panel now opens below the hovered option instead of in the header centre; left edge measured from the trigger and clamped so right-hand items never overflow](history/2026-11-30-navbar-hover-panel-below-trigger.md)
- [2026-11-30 — Official Instagram (`sarvadnyainfotech`) and Facebook (LLP company page) profiles everywhere: repo fallbacks, SEO `sameAs`, footer, contact, all four email templates and both live settings clusters; Facebook email icon linked again, superseding the 2026-11-20 "no link" ruling because the old URL was wrong](history/2026-11-30-official-social-profiles-everywhere.md)
- [2026-11-30 — Products menu sales focus (Server first, TSS/Mobile/HRMS/CRM/Ready modules), premium expert-advice service, working About Us hover and scrollable mobile drawer; Product-snippet error on /products/server fixed by removing the price-less Product node and emitting real FAQ + breadcrumb markup instead of invented ratings; MSME-targeted Server/HRMS news, ticker, metadata keywords and accurate sitemap priorities/lastmod](history/2026-11-30-products-menu-sales-focus-and-server-schema.md)
- [2026-11-30 — Ask Sara second message fixed end-to-end: Groq abort misclassification, SDK 30 s Retry-After sleep and structural 429 removed as failure paths (instant guard-checked offline answer instead of 503); invented error diagnoses blocked by a deterministic factual-safety guard; verified (83 guard tests, typecheck, build, 3-turn API probe at 1.4/1.5/0.4 s) and pushed origin; owner-supplied Gemini key added to local env and Vercel Production/Preview, production redeployed and live 3-turn probe passed at 2.8/1.6/1.7 s with no invented facts](history/2026-11-30-sara-second-message-abort-and-invented-error-facts.md)
- [2026-11-28 — Ask Sara reversed to deep, page-aware answers: chat sends the current route + visible `<main>` text, "full"/"more" now summarises the exact page instead of looping clarifying questions; guard length-nudge made opt-in](history/2026-11-28-ask-sara-deep-page-aware-answers.md)
- [2026-11-28 — News refreshed in ticker + seed (generic posts retired, bank/Excel import posts added), action-first titles/tags, Learn Sara detailed teaching, Ask Sara short, chat resumes in-session and slow/fourth-message fixes; verified (typecheck/build/test:all/UI), live seed applied, stale news assertion corrected, pushed both remotes and deployed](history/2026-11-28-news-refresh-sara-teaching-and-chat-continuity.md)
- [2026-11-27 — Mobile drawer scroll-jump fixed (overlay + body lock); greeting popup moved to ONE global rule: 15 s delay, show time recorded, reset after 6 h for everyone](history/2026-11-27-mobile-drawer-scroll-jump-and-global-greeting-timing.md)
- [2026-11-27 — `botid@1.5.13` installed but not wired, new `SiteChrome` navbar verified at six widths with all links valid, pushed to both remotes](history/2026-11-27-botid-install-navbar-verification-and-push.md)
- [2026-11-26 — Dynamic social links for the email signature and other templates via fixed `/api/social-links` route, with baked-in fallback hrefs](history/2026-11-26-dynamic-email-social-links-api.md)
- [2026-11-26 — New chrome design preview ported to the whole site: `SiteChrome` replaces NewsFeed + Navbar + Productbar, 25px news bar, merged hover menus, real cart/search; 14-width parity verified](history/2026-11-26-demo-new-chrome-design-preview.md)
- [2026-11-26 — `/demo` main page stripped to the three chrome bars; checkout harness left intact](history/2026-11-26-demo-stripped-to-site-chrome.md)
- [2026-11-26 — Tally Insights: lesson-scoped search with exact-match anchors, AI Overview cleanup, brand selection and glassmorphic active nav](history/2026-11-26-scoped-guide-search-ai-summary-and-selection-polish.md)
- [2026-11-26 — Tally Insights: compact 230px icon-free light-teal sidebar (titles only, still smaller text), regular-weight body text, gradient page titles](history/2026-11-26-tally-insights-admin-style-sidebar-and-gradient-titles.md)
- [2026-11-25 — Advanced dashboard: engaging teal redesign adapted from SmartIQ (style only, rules intact)](history/2026-11-25-advanced-dashboard-engaging-teal-redesign.md)
- [2026-11-25 — Batched `/api/identify` beacons: fewer Fluid calls, complete section data, bounded retries](history/2026-11-25-batched-identify-beacons.md)
- [2026-11-25 — Email signature: two addresses, smaller logos, relabelled marks, Our Services above logos, full width, `email_footer` UTM](history/2026-11-25-email-signature-address-and-partner-strip.md)
- [2026-11-25 — High-traffic hands-off window: long public caches, 24 h ISR, image TTL, enrichment kill-switch](history/2026-11-25-high-traffic-hands-off-cache-hardening.md)
- [2026-11-25 — Fluid CPU follow-up: gate `/api/tutorials` fetches, 5-minute cache, insights already static](history/2026-11-25-fluid-cpu-tutorials-api-and-client-fetch-trim.md)
- [2026-11-25 — Static homepage chrome/content: snapshot arrays kill per-page Mongo reads and client `/api/*` waterfall](history/2026-11-25-static-homepage-chrome-cpu-mitigation.md)
- [2026-11-24 — Tally Insights: full-content search bar + separate ERP 9 shortcuts page (owner-corrected placement)](history/2026-11-24-tally-insights-full-content-search-and-erp9-shortcuts-section.md)
- [2026-11-24 — Tally Insights: marketing layer + GSC-driven keywords](history/2026-11-24-tally-insights-marketing-layer-and-gsc-keywords.md)
- [2026-11-24 — Tally Insights: one flex container, no viewport-driven hydration swap](history/2026-11-24-tally-insights-single-flex-container-hydration-fix.md)
- [2026-11-24 — Tally Insights: W3-style docs shell, clean layout and GSC CTR pass](history/2026-11-24-tally-insights-w3-docs-clean-layout-and-gsc-ctr-pass.md)
- [2026-11-24 — Tally Insights: 6h ISR for static curriculum](history/2026-11-24-tally-insights-6h-isr-static-curriculum-cache.md)
- [2026-11-24 — Modules: 6h cache/ISR, no client waterfall, on-demand revalidate webhook](history/2026-11-24-modules-6h-cache-isr-no-client-waterfall-revalidate-webhook.md)
- [2026-11-23 — Google Tag Manager via `@next/third-parties`: deferred loader, production-only, CSP allowlisted](history/2026-11-23-google-tag-manager-via-next-third-parties.md)
- [2026-11-23 — `/api/identify` fast path: post-response geo/rdns, warm geo cache, lean cold start](history/2026-11-23-identify-beacon-fast-path-after-and-warm-geo-cache.md)
- [2026-11-23 — Fluid CPU: pin both deployments to Mumbai (`bom1`) and cache news/modules at the data layer](history/2026-11-23-fluid-cpu-mumbai-region-and-news-modules-data-cache.md)
- [2026-11-23 — Thank-you email: real company logo as a hosted image, zero CC](history/2026-11-23-thank-you-logo-and-no-cc.md)
- [2026-11-21 — Admin-added learning video invisible: mixed `createdAt` sort + 1-hour edge cache](history/2026-11-21-admin-added-learning-video-invisible-mixed-createdat-sort-and-edge-cache.md)
- [2026-11-21 — Learning Hub: locally hosted MP4 tutorial + native player, inserted through the admin API](history/2026-11-21-learning-hub-local-mp4-tutorial-native-player.md)
- [2026-11-21 — Learning Hub: clicking a video opens the player directly](history/2026-11-21-learning-hub-video-thumbnail-opens-player-directly.md)
- [2026-11-21 — Lead acknowledgement email: Web Team sender, left-aligned receipt, fires for every enquiry](history/2026-11-21-lead-acknowledgement-email-web-team-left-aligned.md)
- [2026-11-20 (signature scrollbar) — horizontal bar in received mail traced to padding on a 100%-width table cell](history/2026-11-20-email-signature-horizontal-scrollbar.md)
- [2026-11-20 (shared brand header/footer) — tagline gone, no person name in footer, all template triggers on current routes](history/2026-11-20-shared-email-header-footer-current-routes.md)
- [2026-11-20 — One folder for every email template, plus the licence-renewal email and "Renew" enquiries](history/2026-11-20-one-folder-for-every-email-template-plus-the-licence-renewal-ema.md)
- [2026-11-20 (follow-up) — Diwali email file, no Facebook anywhere, and a copy of the real Tally eDM](history/2026-11-20-follow-up-diwali-email-file-no-facebook-anywhere-and-a-copy-of-t.md)
- [2026-11-20 (follow-up) — Vercel Fluid CPU: ISR on the two hot pages, public API CDN caching, bot-skip on /api/identify](history/2026-11-20-follow-up-vercel-fluid-cpu-isr-on-the-two-hot-pages-public-api-c.md)
- [2026-11-20 (template corrections) — no prices, Team Sarvadnya, Facebook unlinked](history/2026-11-20-template-corrections-no-prices-team-sarvadnya-facebook-unlinked.md)
- [2026-11-20 (browser copy/paste variant) — licence-expiry email for manual sending](history/2026-11-20-browser-copy-paste-variant-licence-expiry-email-for-manual-sendi.md)
- [2026-11-20 (card finishing) — less rounding + top/bottom breathing room](history/2026-11-20-card-finishing-less-rounding-top-bottom-breathing-room.md)
- [2026-11-20 (final wrapper) — owner supplies the exact gap-control shell](history/2026-11-20-final-wrapper-owner-supplies-the-exact-gap-control-shell.md)
- [2026-11-20 (Gmail spacer rows) — vertical gap must be a real row, not padding](history/2026-11-20-gmail-spacer-rows-vertical-gap-must-be-a-real-row-not-padding.md)
- [2026-11-20 (main template) — spacer rows on `license-expiry-email.html`, the outer-table padding problem](history/2026-11-20-spacer-rows-on-license-expiry-html-the-outer-table-padding-problem.md)
- [2026-11-20 (fluid card) — no fixed 600px, no `white-space:nowrap`](history/2026-11-20-fluid-card-width-no-fixed-600px-no-nowrap.md)
- [2026-11-20 (outer wrapper) — cap at 680px, 12px side padding](history/2026-11-20-outer-wrapper-capped-680px-and-12px-side-padding.md)
- [2026-11-20 — revert external edits to `license-expiry-email.html`; white background](history/2026-11-20-revert-external-edits-and-white-background.md)
- [2026-11-20 — classic Tally table pattern restored on `license-expiry-email.html`](history/2026-11-20-classic-tally-table-pattern-restored.md)
- [2026-11-20 — teal background, name placeholder, new copy above the CTA](history/2026-11-20-teal-background-name-placeholder-and-new-expiry-copy.md)
- [2026-11-20 — no underline on email links](history/2026-11-20-no-underline-on-email-links.md)
- [2026-11-20 — remove the masthead tagline](history/2026-11-20-masthead-tagline-removed.md)
- [2026-11-20 — classic Tally table settings on `email-signature.html`](history/2026-11-20-signature-classic-table-settings.md)
- [2026-11-20 — signature: white background, left aligned](history/2026-11-20-signature-white-background-left-aligned.md)
- [2026-11-20 — signature card border removed](history/2026-11-20-signature-card-border-removed.md)
- [2026-11-19 — Edge Fluid CPU root cause, fonts self-hosted, public images compressed](history/2026-11-19-edge-fluid-cpu-root-cause-fonts-self-hosted-public-images-compre.md)
- [2026-11-17 — DMS route shipped to main, Business Boosters link, popup timing follows the admin visitor session](history/2026-11-17-dms-route-shipped-to-main-business-boosters-link-popup-timing-fo.md)
- [2026-11-17 (second session) — DMS SEO rebuilt around audits: 3 audit articles + link-only storage facts](history/2026-11-17-second-session-dms-seo-rebuilt-around-audits-3-audit-articles-li.md)
- [2026-11-16 — Greeting popup replaces the Diwali card: one 2:1 artwork, immediate for new visitors, 20 s for returning ones](history/2026-11-16-greeting-popup-replaces-the-diwali-card-one-2-1-artwork-immediat.md)
- [2026-11-16 (second session) — Admin panel simplified: the Payments module removed, dashboard cleaned](history/2026-11-16-second-session-admin-panel-simplified-the-payments-module-remove.md)
- [2026-11-16 (third session) — Document Management System page + popup launch link + product-bar entry](history/2026-11-16-third-session-document-management-system-page-popup-launch-link.md)
- [2026-11-16 (fourth session) — Footer social icons dead: raw settings map vs snake_case, and the Facebook URL](history/2026-11-16-fourth-session-footer-social-icons-dead-raw-settings-map-vs-snak.md)
- [2026-11-16 (fifth session) — Homepage reviews: remove computed aggregate rating display (corrective)](history/2026-11-16-fifth-session-homepage-reviews-remove-computed-aggregate-rating.md)
- [2026-11-16 (sixth session) — Greeting popup: use `ev.png`, fix same-session repeat, remove unused old images](history/2026-11-16-sixth-session-greeting-popup-use-ev-png-fix-same-session-repeat.md)
- [2026-11-16 (seventh session) — Greeting popup overlay CTA removed; DMS link target confirmed in source](history/2026-11-16-seventh-session-greeting-popup-overlay-cta-removed-dms-link-targ.md)
- [2026-11-15 — Admin dashboard header: the "last updated" caption is inline, so Refresh sits back on the line](history/2026-11-15-admin-dashboard-header-the-last-updated-caption-is-inline-so-ref.md)
- [2026-11-14 — Admin dashboard readjusted: important numbers first, dead modules removed](history/2026-11-14-admin-dashboard-readjusted-important-numbers-first-dead-modules.md)
- [2026-11-14 — Admin dashboard follow-up: 14 mini tiles above the fold, payments & careers moved to the bottom](history/2026-11-14-admin-dashboard-follow-up-14-mini-tiles-above-the-fold-payments.md)
- [2026-11-13 — Basic two-repo audit, in-range dependency updates, admin dashboard remake](history/2026-11-13-basic-two-repo-audit-in-range-dependency-updates-admin-dashboard.md)
- [2026-11-12 — Solutions menu wording + the /team hero becomes a video slot (Diwali 2026)](history/2026-11-12-solutions-menu-wording-the-team-hero-becomes-a-video-slot-diwali.md)
- [2026-11-12 (follow-up) — `/shop` card "Best Seller" tag → in-card stamp badge](history/2026-11-12-follow-up-shop-card-best-seller-tag-in-card-stamp-badge.md)
- [2026-11-12 (follow-up 2) — `/shop` "Best Seller" → diagonal corner ribbon; card buttons no longer wrap](history/2026-11-12-follow-up-2-shop-best-seller-diagonal-corner-ribbon-card-buttons.md)
- [2026-11-12 (follow-up 3) — `/shop` "Best Seller" ribbon: band behind the text only](history/2026-11-12-follow-up-3-shop-best-seller-ribbon-band-behind-the-text-only.md)
- [2026-11-12 (follow-up 4) — Homepage review wall: both rows now marquee on every screen size](history/2026-11-12-follow-up-4-homepage-review-wall-both-rows-now-marquee-on-every.md)
- [2026-11-12 (follow-up 5) — Module detail: a single gallery photo renders uncropped at its native ratio](history/2026-11-12-follow-up-5-module-detail-a-single-gallery-photo-renders-uncropp.md)
- [2026-11-12 (follow-up 4) — module pages: "On the ground" photo rendered at full width, uncropped](history/2026-11-12-follow-up-4-module-pages-on-the-ground-photo-rendered-at-full-wi.md)
- [2026-11-05 — Diwali greeting popup (temporary): first visit only, 5 seconds, square card fits every screen](history/2026-11-05-diwali-greeting-popup-temporary-first-visit-only-5-seconds-squar.md)
- [2026-11-05 (2nd pass) — Diwali popup: no timeout, lighter backdrop, page scroll locked](history/2026-11-05-2nd-pass-diwali-popup-no-timeout-lighter-backdrop-page-scroll-lo.md)
- [2026-11-05 (3rd pass) — Diwali popup: wide artwork above `md`, square below](history/2026-11-05-3rd-pass-diwali-popup-wide-artwork-above-md-square-below.md)
- [2026-11-05 (4th pass) — Diwali popup: pre-optimised WebP assets + a first-visit `<head>` preload](history/2026-11-05-4th-pass-diwali-popup-pre-optimised-webp-assets-a-first-visit-he.md)
- [2026-11-05 (5th pass) — Company email signature: repo-root `email-signature.html` + scoped CORP/CORS for its assets](history/2026-11-05-5th-pass-company-email-signature-repo-root-email-signature-html.md)
- [2026-11-05 (6th pass) — Signature: real brand-colour icons, fluid certificate+name row, square partner tiles, one type scale](history/2026-11-05-6th-pass-signature-real-brand-colour-icons-fluid-certificate-nam.md)
- [2026-11-05 (7th pass) — Signature: Calibri, navbar-matched TallyPrime + TallyCapital row, left-aligned partner strip, "Best regards" sign-off](history/2026-11-05-7th-pass-signature-calibri-navbar-matched-tallyprime-tallycapita.md)
- [2026-11-05 (8th pass) — Signature: short "Customized Modules on Tally" list as distinguishable chips](history/2026-11-05-8th-pass-signature-short-customized-modules-on-tally-list-as-dis.md)
- [2026-11-05 (9th pass) — Signature: TallyCertificate back on the brand row, TallyCapital dropped, modules list restored verbatim as pointers](history/2026-11-05-9th-pass-signature-tallycertificate-back-on-the-brand-row-tallyc.md)
- [2026-11-05 (10th pass) — Signature: sign-off contact is plain text, not tel:/mailto: links](history/2026-11-05-10th-pass-signature-sign-off-contact-is-plain-text-not-tel-mailt.md)
- [2026-11-05 (11th pass) — Signature: sign-off flush left, socials under Contact, two columns rebuilt as a table (fixes the sent-email stacking + overflow)](history/2026-11-05-11th-pass-signature-sign-off-flush-left-socials-under-contact-tw.md)
- [2026-11-05 (12th pass) — Signature: "Customized Modules on Tally" block removed](history/2026-11-05-12th-pass-signature-customized-modules-on-tally-block-removed.md)
- [2026-11-05 (13th pass) — Signature: hybrid columns, one-line wordmark, wider gutter, 590px](history/2026-11-05-13th-pass-signature-hybrid-columns-one-line-wordmark-wider-gutte.md)
- [2026-11-05 (14th pass) — Signature: sign-off contact cannot be auto-linked, green restored](history/2026-11-05-14th-pass-signature-sign-off-contact-cannot-be-auto-linked-green.md)
- [2026-11-04 — `/diwali.png` allowed to load on other origins (CORS + CORP override)](history/2026-11-04-diwali-png-allowed-to-load-on-other-origins-cors-corp-override.md)
- [2026-11-04 — Careers email: silent resume saves, per-category CC ticks, one brand across every template, and the referrer named in the welcome mail](history/2026-11-04-careers-email-silent-resume-saves-per-category-cc-ticks-one-bran.md)
- [2026-11-03 — WhatsApp / social share preview: the thumbnail's real source found, and switched to the video thumbnail](history/2026-11-03-whatsapp-social-share-preview-the-thumbnail-s-real-source-found.md)
- [2026-11-03 — SEO click plan: the 3-November GSC export, query-first titles on 27 URLs, and the news-title updater](history/2026-11-03-seo-click-plan-the-3-november-gsc-export-query-first-titles-on-2.md)
- [2026-11-03 — Website thumbnail finalised as the share image; the shortcut lesson re-targeted at its own 68 queries](history/2026-11-03-website-thumbnail-finalised-as-the-share-image-the-shortcut-less.md)
- [2026-11-03 — Belapur cannibalisation retired with a 301 (owner-approved)](history/2026-11-03-belapur-cannibalisation-retired-with-a-301-owner-approved.md)
- [2026-11-03 — Six vertical-solution module pages: real brochure content, one flat template, six simulators](history/2026-11-03-six-vertical-solution-module-pages-real-brochure-content-one-fla.md)
- [2026-11-03 — Module pages verified end to end; a new consistency guard; the container simulator moved onto the shared shell](history/2026-11-03-module-pages-verified-end-to-end-a-new-consistency-guard-the-con.md)
- [2026-11-03 — Lock article gains the two targeted locking modules; vouchers lesson answers "Standardize Voucher Entry"; module page alignment and the md-gated simulator](history/2026-11-03-lock-article-gains-the-two-targeted-locking-modules-vouchers-les.md)
- [2026-11-03 — Vouchers lesson validated line by line against Tally's own "Vouchers in TallyPrime" page](history/2026-11-03-vouchers-lesson-validated-line-by-line-against-tally-s-own-vouch.md)
- [2026-11-02 — Google preferred sources + both 7.2 spellings](history/2026-11-02-google-preferred-sources-both-7-2-spellings.md)
- [2026-11-02 — TSS serial number format locked to 9 digits starting with 7](history/2026-11-02-tss-serial-number-format-locked-to-9-digits-starting-with-7.md)
- [2026-11-02 — Modules: individual pages, "More Details" → real routes, CTR-focused SEO + sitemap, modal commented](history/2026-11-02-modules-individual-pages-more-details-real-routes-ctr-focused-se.md)

### 2026-10

- [Last Updated — 2026-10-31 — module brochures served as real PDFs + script/repo cleanup](history/2026-10-31-last-updated-module-brochures-served-as-real-pdfs-script-repo-cl.md)
- [Last Updated — 2026-10-31 — careers email](history/2026-10-31-last-updated-careers-email.md)
- [Last Updated — 2026-10-30 — context-surface reduction](history/2026-10-30-last-updated-context-surface-reduction.md)
- [34. 2026-10-29 — metadata rewritten for clicks + claude-seo P0, then Ask Sara's answer quality enforced in **code**](history/2026-10-29-metadata-rewritten-for-clicks-claude-seo-p0-then-ask-sara-s-answ.md)
- [Last Updated — 2026-10-29 — §34 new](history/2026-10-29-last-updated-34-new.md)
- [33. 2026-10-27 — Ask Sara repaired at the root (dead AI + canned greetings) · two-sided transcripts · chat drafts gated on a real email · GSC failed-index cleanup](history/2026-10-27-ask-sara-repaired-at-the-root-dead-ai-canned-greetings-two-sided.md)
- [31. 2026-10-26 — GSC structured-data cleanup + a line-by-line factual audit of all 22 news posts and all 16 Tally Insights lessons](history/2026-10-26-gsc-structured-data-cleanup-a-line-by-line-factual-audit-of-all.md)
- [32. 2026-10-26/27 — Ratings: delete every hand-typed star count · Sara SEO layers 1–2 · visitor analytics correctness](history/2026-10-26-27-ratings-delete-every-hand-typed-star-count-sara-seo-layers-1.md)
- [29. 2026-10-23 (seventh session) — `/shop`: the full Tally solution catalogue (107 items) + Ask Sara / search / nav / sitemap wiring](history/2026-10-23-seventh-session-shop-the-full-tally-solution-catalogue-107-items.md)
- [30. 2026-10-23 (eighth session) — Homepage reviews: curated Google reviews **held**, current ones stay](history/2026-10-23-eighth-session-homepage-reviews-curated-google-reviews-held-curr.md)
- [27. 2026-10-22 — Tally Insights knowledge hub: sidebar + search + real server-rendered tables + filled curriculum](history/2026-10-22-tally-insights-knowledge-hub-sidebar-search-real-server-rendered.md)
- [28. 2026-10-22 (third session) — Ask Sara is a **business consultant, not a programmer**: never code, always asks first](history/2026-10-22-third-session-ask-sara-is-a-business-consultant-not-a-programmer.md)
- [22. 2026-10-17 (second session) — Careers account UI, Vercel Blob store migration, resume-upload fix](history/2026-10-17-second-session-careers-account-ui-vercel-blob-store-migration-re.md)
- [23. 2026-10-17 (continued) — Full nested port to `sarvadnya-advanced` + Vercel upload-limit review](history/2026-10-17-continued-full-nested-port-to-sarvadnya-advanced-vercel-upload-l.md)
- [24. 2026-10-17 (third session) — Razorpay go-LIVE (mode-aware, fail-closed) + cart webhook + nested admin visitor rework](history/2026-10-17-third-session-razorpay-go-live-mode-aware-fail-closed-cart-webho.md)
- [25. 2026-10-17 (fourth session) — ₹1 live payment-trial item (TEMPORARY)](history/2026-10-17-fourth-session-1-live-payment-trial-item-temporary.md)
- [26. 2026-10-17 (fifth session) — ₹1-trial UPI QR never renders / mobile UPI never opens GPay: **Razorpay account-side (UPI + Netbanking broken)** — documented only, **NO code change**](history/2026-10-17-fifth-session-1-trial-upi-qr-never-renders-mobile-upi-never-open.md)
- [21. 2026-10-16/17 — Careers referral system (member referral codes)](history/2026-10-16-17-careers-referral-system-member-referral-codes.md)
- [20. 2026-10-15 — Logo asset replaced (both repos) + repository licensing & GitHub metadata](history/2026-10-15-logo-asset-replaced-both-repos-repository-licensing-github-metad.md)
- [18. 2026-10-13 — Search-Console keyword batch: 4 new blog posts + site-wide invisible SEO metadata](history/2026-10-13-search-console-keyword-batch-4-new-blog-posts-site-wide-invisibl.md)
- [17. 2026-10-12 — GSC 404 redirects, SEO/a11y audits, ONE analytics mount, cart per-transaction limits, Ask Sara homepage promo](history/2026-10-12-gsc-404-redirects-seo-a11y-audits-one-analytics-mount-cart-per-t.md)
- [16. 2026-10-09 — Prod `/api/identify` 500, news ticker speed, Zoho removal + first-party capture](history/2026-10-09-prod-api-identify-500-news-ticker-speed-zoho-removal-first-party.md)
- [15. 2026-10-07 — Tally Solutions partner verification + redirect/404 health + performance plan](history/2026-10-07-tally-solutions-partner-verification-redirect-404-health-perform.md)

