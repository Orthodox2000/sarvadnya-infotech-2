# 2026-12-19 — Sara sales/full-site knowledge + accuracy guards; SEO, schema, CTA and GTM micro-conversion pass

## Ask
Owner asked to:
1. Go through the site for optimisation, code management, stability, image workings, proper function, SEO and Google tags; check today's changes; document in daily log/CSV.
2. Make Ask Sara more refined/simple but meaningful, sales-focused, full-site aware, multi-language, accurate always, without triggering emails.
3. Use the 3-month GSC performance report (Sep 18–Dec 17, 2026) to suggest focus points for more visitors and sales.

## Sara changes (previous two turns in this session)
| File | Change |
| :--- | :--- |
| `app/api/chat/route.ts` | Ask Sara prompt tuned to concise-by-default (2-5 sentences / up to 5 bullets; depth on request/page need), sales-consultant framing, `SITE KNOWLEDGE — YOU KNOW THE WHOLE WEBSITE` block, expanded site map (CRM, DMS, Tools, TSS Expiry Checker, etc.), clear next-step CTA guidance. No-code / factual-safety / price / off-topic rules preserved. |
| `lib/sara-catalog.mjs` + `.d.mts` | Added CRM Solution (`/products/crm`), Expert Advice (`/services/expert-advice`), Document Management System (`/modules/document-management`), and site resources (Smart Suggest, Tutorials, TSS Expiry Checker, Capabilities, Do More, News, Report a Problem). New generated prompt group for free tools/resources. |
| `lib/sara-topics.ts` | Offline fallback answers for CRM, Expert Advice, DMS, Tutorials, Smart Suggest, TSS Expiry Checker; fixed misroutes: "garment shop, billing is slow" no longer hits error reply; "staff changes rates in sales invoice" routes to rate-control add-ons, not price; "tss expiry" routes to checker before perishable-stock "expiry". |
| `lib/sara-language.mjs` | Explicit language requests in Latin script (`answer in Hindi`, `marathi madhe`, `reply in Gujarati`) detected case-insensitively and win over English detection. |
| `lib/sara-guard.mjs` + `.d.mts` | Added `hasQuotedPrice()` guard (quoted product price -> neutral pricing redirect; statutory thresholds/loan amounts excluded), `sanitizeButtonUrls()` guard (invented URLs stripped to label; real static/anchor/dynamic URLs kept), refined unknown-error safety (bare error + long guessed checklist blocked; contextual safe answer allowed), and "keep it interesting" real-question CTA preservation. New action `fixed-button-markup`. |
| `scripts/sara-*-test.mjs` | Added trial cases: sales prompt/site map, price guard, statutory/loan exceptions, language requests, error context, invented URL stripping, CRM/Expert Advice/DMS/resource suggestions. |

## SEO / conversion / tracking / stability changes (this turn)
| File | Change |
| :--- | :--- |
| `app/layout.tsx` | Mounted existing `localBusinessJsonLd()` alongside Organization + WebSite JSON-LD. No rating/unverified fields. |
| `lib/seo.ts` | Added `howToJsonLd()` builder (built only from visible steps). |
| `app/(site)/tally-insights/[section]/[lesson]/page.tsx` | Emits HowTo JSON-LD from the first worked example with >=2 steps; renders a section-specific "Next step" CTA aside above the generic CTA. |
| `lib/insights-cta.ts` (new) | Section -> commercial/learning CTA map (releases/TSS -> `/services/tss`; GST -> `/products`; inventory -> `/modules`; HRMS -> `/hrms`; integration -> `/services/tdl` + `/products/crm`; etc.). All paths real site routes. |
| `lib/news-utils.ts` + `app/(site)/news/[slug]/page.tsx` | Added `getNewsCta()` mapping article slug/title/tags/category to a relevant product/service page; renders as an extra CTA button. |
| `app/components/ConversionTracker.tsx` (new) + `app/(site)/layout.tsx` | Delegated click listener pushes GA4/GTM `conversion_click` dataLayer events for phone (`tel:`), WhatsApp (`wa.me`/`api.whatsapp.com`) and PDF clicks; no PII, no UI. |
| `app/components/TallyInsights/MarkdownBody.tsx` | Markdown images now carry intrinsic width/height (1122x1402, matches 7.2.1 release WebP) to reduce CLS. |
| `app/(site)/products/tallydrive/layout.tsx`, `app/(site)/services/mobile-app-biz/download/layout.tsx` | Trimmed descriptions so `check:seo` is clean (<=160 chars incl. suffix). |
| `lib/learn-tally-curriculum.ts` | Vouchers guide SERP title changed to "Types of Vouchers in TallyPrime" to match the broad query cluster from the GSC report. |

## Verified already present (so the Gemini report items are not missing code)
- `middleware.ts`: 301 http->https + www->apex (single hop), legacy 410s, `/modules?id=` 301, admin 404.
- `next.config.js`: HSTS + CSP headers, `/about-us` -> `/about`, `/tally-product-2` -> `/products`, `/tally-insights` -> `/tally-insights/tallyprime-releases` (today's intentional change), `/tally-insights/fundamentals-version-transitions/latest-version-of-tally-prime` -> releases URL.
- `lib/seo.ts`: self-referencing canonical via `seoMetadata()`, OG/Twitter images, Organization/LocalBusiness/WebSite/Article/Breadcrumb/FAQ/Product builders.
- `app/layout.tsx`: GTM via `@next/third-parties` (production only, `GTM-NNQDM334` fallback + env override); `app/(site)/layout.tsx`: Vercel Analytics + Speed Insights.
- `MarkdownBody.tsx`: responsive insights tables (mobile cards + overflow-x-auto).
- Asset audit: all referenced `/images`, `/assets/images`, `/brochures`, `/promo-popup` files exist; `public/images/insights/tallyprime-7-2-1.webp` is 1122x1402.

## Verification (final rerun — all valid)
Root:
- `npm run -s typecheck` — clean.
- `npm run -s build` — PASS (exit 0, Next 15.5.29, middleware 34.8 kB).
- `check:schema` PASS (9 rule groups) · `check:seo` PASS (0 warnings) · `check:h1` PASS · `check:alt` PASS · `check:demo` PASS · `check:dms-prices` PASS · `check:insights-svg` PASS · `check:modules` PASS (100) · `test:security-surface` PASS · `security:check` ALL PASSED.
- `test:sara-guard` 95/95 · `test:sara-local` 53/53 · `test:sara-catalog` 43/43 · `test:seo-cta` 12/12 · `test:cart` 32/32 · `test:order-status` 38/38 · `test:dates` 9/9 · `test:payments` 45/45 · `test:payments-gateway` 26/26 · `test:seo` 18/18 · `test:referral` 19/19 · `test:ratings` 18/18 · `test:draft-contact` 23/23 · `test:careers-email` 36/36 · `test:demo` 28/28 · `test:demo-gateway` 23/23 · `test:demo-guard` 9/9.
- `git -c core.whitespace=cr-at-eol diff --check` clean.
- Not run (live/DB/mail): `test:sara` (deployed LLM), `test:api` (live server), `test:email`, `test:news-verify`. No emails/DB writes/seeds.

Nested `sarvadnya-advanced/`:
- `npm run typecheck` clean · `npm run build` PASS (exit 0, middleware 36.7 kB) · `security:check` ALL PASSED.
- `test:guard` all pass · `test:ui` 15/15 · `test:status` 32/32 · `test:referral` 19/19 · `test:sara-guard` 51/51 · `test:sara-topics` 22/22 · `test:sara-catalog` 30/30 · `git diff --check` clean.
- Not run (dev server/live DB/network): `test:api`, `test:sara`, `test:email`, `test:accounts`, `test:visitors`, `test:blocked`.

## Nested admin repo (`sarvadnya-advanced/`) — security, UI, tests

Handled in the nested repo under its own `AGENTS.md` (detail in `sarvadnya-advanced/daily logs/2026-12-19.md`, nested `AGENTS.md` §31, nested tracker row `19-12-26`):

- **Security**: env-driven timing-safe admin credentials (`lib/admin-credentials.ts`, bcrypt hash support, fail-closed; no hardcoded password); HMAC-SHA256 signed 24h session token in `lib/admin-guard.ts` (legacy key-embedding tokens rejected, parity verified against `node:crypto`); middleware redirects unauthenticated `/admin/*` pages to `/admin/login` (authenticated login → `/admin`), adds `Cache-Control: no-store`, env-driven `ADMIN_ALLOWED_ORIGINS` CORS with no credentials header; cookie `httpOnly`/`secure`/`sameSite: strict`/`priority: high`; `.env.example` updated. **Production env action required**: set `ADMIN_USERNAME`, `ADMIN_PASSWORD` or `ADMIN_PASSWORD_HASH`, `ADMIN_ALLOWED_ORIGINS`; rotate old password.
- **UI**: rebuilt login page, admin shell (skip link, main landmark, top bar with page title + secure badge + view website), sidebar accessibility/active state/sign-out state, dashboard cache note/version.
- **Tests**: extended nested `admin-guard-test.mjs` + `security-audit.mjs`; new `admin-ui-test.mjs` (`test:ui`, wired into `test:all`). All nested deterministic suites + typecheck + security check green; no build/dev/DB/email/push.

## Root test coverage addition

- `scripts/seo-cta-test.mjs` (`npm run test:seo-cta`, wired into root `test:all`) — 12 checks covering section/news CTAs, HowTo/LocalBusiness schema, ConversionTracker mount and markdown image dimensions. `lib/news-utils.ts` switched to `import type { NewsItem }` so plain-Node tests can import it.

## Pending / outside repo
- GSC recrawl/validation for duplicate HTTP/www, `/about-us`, `/tally-product-2`; monitor CTR after title/description edits.
- Live news DB reseed (`node scripts/seed_news.mjs`) or admin edits for TSS expiry / cloud access / GST article copy (seed changes only affect reseed).
- `public/version 7-2-1.png` remains untracked source artwork (WebP is the referenced asset).
- Full production build to be run by deploy pipeline.
