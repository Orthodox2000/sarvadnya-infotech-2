# 2026-12-24 — About Celebration Zone + Social Zone (award SEO pages, admin CRUD, heavy cache) and 2027 news/insights SEO pass

**Date:** 2026-12-24
**Area:** Public site — About (`app/(site)/about/*`), Celebration pages (`app/(site)/celebrations/[slug]/page.tsx`), shared data/cache (`lib/celebrations.ts`, `lib/celebrations-defaults.ts`, `lib/mongodb-utils.ts`, `lib/api-cache.ts`, `next.config.js`), API (`app/api/celebrations/route.ts`), sitemap (`app/sitemap.ts`), news seed (`scripts/seed_news.mjs`, `lib/static-site-content.ts`), Tally Insights (`lib/learn-tally-curriculum.ts`), Sara catalogue (`lib/sara-catalog.mjs`), verification scripts (`scripts/news-seed-verify.mjs`, `scripts/sara-catalog-test.mjs`), new seed (`scripts/seed_celebrations.mjs`).
**Nested admin repo:** `sarvadnya-advanced/` — `app/admin/celebrations/page.tsx`, `app/api/admin/celebrations/route.ts`, `lib/celebrations.ts`, `lib/mongodb-utils.ts`, `app/admin/AdminSidebar.tsx`, `app/admin/layout.tsx`.

## 1. Requirements and decisions

Owner asks:
1. Build a **Celebration Zone** inside **About Us** with videos, photos and posts in the style of News, editable from the admin panel and heavily cached.
2. Use `public/sarvadnya award.jpg` as the **first post** — the Tally award — and make **every award a separate link** so it can be indexed and shared publicly for SEO.
3. Add a **Social Zone** on About (not another AI/Learning navbar child — Learn with Sara is already repeated there) for social-media activity, videos, stories and audio, with content in video and audio forms as well.
4. Update the **News** section and make **Tally Insights** 2027-focused, including a **best Tally settings in 2027** article/guide with proper design, consistent structure, SEO, keywords and a full SEO audit.

Owner decisions (asked before implementation):
- **Dedicated SEO page per item** — every award/story/social post gets `/celebrations/<slug>`.
- **Admin-curated media + embeds** — uploads through the existing chunked Vercel Blob uploader, or paste YouTube/social URLs; no external social API sync.
- **Add + selectively retitle** — add 2027-focused content and retitle selected existing items; keep historical dates and proven facts.
- **Long TTL only** — no cross-repo revalidation webhook; public cache is 24 hours.

## 2. Content truth — first award wording

The owner described the award as "excellence in implementation in new technologies awarded by tally solutions". The supplied artwork `public/sarvadnya award.jpg` itself reads:

> Awarded **EXCELLENCE IN ADOPTION OF CONNECTED SERVICES** — **H1 2026-27** — to **SARVADNYA INFOTECH LLP** (Tally award, "embracing the latest Tally updates and connected technologies").

Per the repo's content-truth rule (nothing invented; on-page evidence wins), the post uses the artwork's actual award name and period. It is published as the featured first award with slug `tally-excellence-adoption-connected-services-h1-2026-27`, SEO title `Tally Excellence Award 2026-27`, and the existing on-page company facts (Tally Certified Partner since 2008, CBD Belapur, Navi Mumbai, 1,500+ businesses).

## 3. Public data model and caching

### 3.1 `lib/celebrations.ts` (new)
- `CelebrationItem` type: `slug`, `title`, `kind` (`award | story | social`), `category`, `date`/`dateIso`, `description`, `content`, `mediaType` (`none | image | video | audio | embed`), `mediaUrl`, `coverImage`, `embedUrl`, `externalUrl`, `platform`, `seoTitle`, `seoDescription`, `keywords`, `featured`, `order`, `author`, timestamps.
- Pure helpers: `slugifyCelebration()`, `youTubeEmbedUrl()` (watch / youtu.be / shorts / embed → privacy-enhanced `youtube-nocookie.com/embed/<id>`), `enrichCelebration()`, `sortCelebrations()` (awards first, featured, order, newest date, slug tie-break), `safeMediaSrc()` (URL-encodes paths with spaces if an admin pastes one; the award itself uses the clean copy `/sarvadnya-award.jpg`).

### 3.2 `lib/celebrations-defaults.ts` (new)
- Single source of the first award post. Used as a fallback only while the `celebrations` collection is empty or a DB read fails. Once the collection has rows, the DB is the source of truth so admin edits/deletes work normally.

### 3.3 `lib/mongodb-utils.ts`
- Added `CACHED_CELEBRATION_SECONDS = 60 * 60 * 24` (24 hours).
- `fetchCelebrations()` reads the shared `celebrations` collection, serialises/enriches, sorts; falls back to defaults when empty/error.
- `getCelebrations = unstable_cache(fetchCelebrations, ['public-celebrations-v1'], { revalidate: 86400, tags: ['celebrations'] })` — one cached list shared by the About zone, `/celebrations/[slug]`, `/api/celebrations` and `sitemap.xml`.
- `getCelebrationBySlug(slug)` reads from the cached list.

### 3.4 `app/api/celebrations/route.ts` (new) + cache headers
- Public read-only GET returning the cached list with `PUBLIC_CELEBRATIONS_API_CACHE`.
- `lib/api-cache.ts` gained `PUBLIC_CELEBRATIONS_API_CACHE = 'public, s-maxage=86400, stale-while-revalidate=86400'`.
- `next.config.js` gained the matching `PUBLIC_CELEBRATIONS_API_CACHE` constant and an `/api/celebrations` header rule placed after `/api/modules` so it overrides the blanket `/api/:path*` no-store rule.

## 4. About page — server-rendered zone, existing client body untouched

- `app/(site)/about/page.tsx` is now a **server component** with `export const revalidate = 86400`. It renders `<AboutClient><CelebrationZone /></AboutClient>`.
- The previous client page moved verbatim to `app/(site)/about/about-client.tsx` (`AboutClient`), accepting `children` and rendering it before `<Footer />`. Hero, leadership, gallery and their existing `/api/content?section=about` and `/api/partners?type=about` fetches are unchanged.
- `app/components/CelebrationZone.tsx` (new, server component, no client bundle):
  - Section `id="celebrations"` with teal `#006569` / `#E5F4F4` branding, `content-visibility: auto`, `scroll-mt-28`; uses `h2`/`h3`/`h4` only (About keeps its single `h1`).
  - **Awards & Recognition**: featured award large split card with the artwork, category/date, title, description and "Read the award story" link; additional awards in a responsive card grid.
  - **Social Zone**: cards for videos (`<video controls playsInline preload="none" poster>`), audio (`<audio controls preload="none">`), images and embeds (YouTube thumbnail when available, otherwise platform card); every card links to `/celebrations/<slug>`; a follow row links the four official profiles (Instagram, YouTube, LinkedIn, Facebook). If no social posts exist yet, a short follow message is shown instead of an empty grid.
  - Responsive from 360 px (single column, `min-w-0`, full-width media). Every `<img>` has a meaningful `alt`.

## 5. Dedicated SEO page — `/celebrations/[slug]`

`app/(site)/celebrations/[slug]/page.tsx` (new) mirrors `/news/[slug]`:
- `export const revalidate = 86400; export const dynamicParams = true;`
- `generateStaticParams()` from the cached `getCelebrations()` list (known slugs prerendered at build; new admin slugs render on first request).
- `generateMetadata()` via `seoMetadata({ title, description, path, keywords, image, contactSuffix: false })`; not-found branch is `noindex`.
- One `h1` (item title), breadcrumb (`About / Celebrations / item`), category/platform/date chips, description.
- Media renderer: image (contained, `max-h-[75vh]`), video (`controls playsInline preload="metadata"`), audio (teal player), embed (YouTube `youtube-nocookie` iframe — already allowed by CSP `frame-src` — else original-post card), plus "View original post" when a URL exists.
- Body renderer matches the news article (paragraphs + `- ` bullet groups).
- JSON-LD: `articleJsonLd({ ..., path: '/celebrations/<slug>' })` (uses `path`, never `slug` with a slash) + `breadcrumbJsonLd()`.
- Context CTA band and "More from the Celebration Zone" (up to 3 related items), plus `<Footer />`.
- `app/sitemap.ts` now imports `getCelebrations` and appends one entry per celebration (`lastModified` from `updatedAt`/`dateIso`, priority `0.8` for awards, `0.7` otherwise). Same cached source as the pages, so the sitemap cannot list a dead slug.

## 6. Seed scripts and live DB writes

- `scripts/seed_celebrations.mjs` (new): imports `DEFAULT_CELEBRATIONS` from `lib/celebrations-defaults.ts`, inserts by slug with `$setOnInsert`-style existence check only (never overwrites admin edits).
- `scripts/seed_news.mjs`: added the 2027 flagship article and retitled six existing posts (details §7). The seed compares title/description/date/content/tags/FAQs and updates changed fields only.
- **Live runs (shared production cluster, as requested):**
  - `node scripts/seed_celebrations.mjs` → inserted 1, skipped 0, total 1 celebration document.
  - `node scripts/seed_news.mjs` → inserted 1, updated 6, skipped 19, removed 0; total 26 news documents.
- Live read-only check confirmed the celebration row (`kind: award`, `mediaType: image`, `mediaUrl: /sarvadnya-award.jpg`, `featured: true`, `seoTitle: Tally Excellence Award 2026-27`).
- `public/sarvadnya award.jpg` is the owner's source artwork and was kept untouched. A clean-filename copy `public/sarvadnya-award.jpg` is what the media URL / og:image uses, because an og:image URL with a space (`%20`) is rejected by WhatsApp/Facebook (same reason documented at `lib/seo.ts` `OG_IMAGE_PATH`). The live row's `mediaUrl`/`coverImage` were updated to the clean path.
- `scripts/news-seed-verify.mjs` updated for the retitled DMS article; final run **39 passed / 0 failed**, including all 26 seeded slugs live, all live titles matching the seed, and all 18 ticker headlines matching the seed.

## 7. 2027 News + Tally Insights SEO pass

### 7.1 News (`scripts/seed_news.mjs`, `lib/static-site-content.ts`)
- **New article** `best-tally-settings-2027`:
  - Title: "What Are the Best Tally Settings for 2027? A Complete Setup Checklist"; SEO title: "Best Tally Settings for 2027"; date December 24, 2026; category TallyPrime Setup.
  - Content: F11 company features, F12 configuration standardisation, user access control + user roles + back-dated cut-off (same verified menu paths as the lock-data article), GST/e-Invoice readiness (TallyPrime 7.2.1 RCM/IMPS e-Invoice: voluntary 15-Dec-2026, mandatory 1-Jan-2027 for eligible purchases), pinned TSS facts (F1 > Settings > License > Manage License; Alt+R when renewal due; 1 or 2 years; no advertised discount; licence must be updated before the new date shows; ERP 9 TSS closed 16 Aug 2026), backup practice, reports/printing, a 2027 checklist and official contact details.
  - Added four FAQs, tags/keywords, link to `/contact?service=Tally%20Upgradation`, and it leads `STATIC_NEWS` (the committed ticker snapshot) with title/description byte-identical to the seed.
- **Selectively retitled six existing posts** (slugs unchanged; title + description now 2027-focused; seed updated the live docs):
  - `how-to-lock-data-in-tallyprime` → "How to Lock Data in TallyPrime in 2027 (Company, Users and Back-Dated Entries)"
  - `document-management-system-for-tally` → "How to Find Documents in Seconds in TallyPrime in 2027"
  - `tally-prime-rental-vs-perpetual-licence` → "Which TallyPrime Licence Should You Buy in 2027: Rental or Perpetual?"
  - `tallyprime-silver-gold-server-difference` → "Which TallyPrime Edition Fits Your Team in 2027: Silver, Gold or Server?"
  - `bank-statement-import-tallyprime` → "How to Import a Bank Statement into TallyPrime in 2027"
  - `excel-to-tally-import-vouchers-masters` → "How to Import Vouchers and Masters from Excel into TallyPrime in 2027"
- Ticker snapshot entries for all six were synced in `lib/static-site-content.ts`.

### 7.2 Tally Insights (`lib/learn-tally-curriculum.ts`)
- **New lesson** `best-tally-settings-2027` in section `company-masters` (order 3):
  - Title "Best Tally Settings for 2027: The Complete Setup Checklist"; `seoTitle` "Best Tally Settings for 2027" (28 chars + brand fits 60); `seoDescription` under 160; `quickAnswer`; 10 keywords; 4 FAQs; related links; module promo to the setup review.
  - Body uses markdown headings, bullets and the same verified 2027 facts (F11/F12, security, GST/e-Invoice dates, TSS pins, backup, reports) and a closing contact CTA. ASCII-only, no invented prices or ratings.
- **Section SEO**: `company-masters` description/keywords gained 2027 intent (`best tally settings 2027`, `tally settings for 2027`).
- **Selectively retitled lessons** (slug unchanged, `seoTitle` kept/updated within budget): `how-to-create-company-in-tally` "(2027 Guide)", `tally-prime-shortcuts-complete-list` "…for 2027", `tally-gst` "(2027)" with `seoTitle` "GST in Tally Prime 2027", `tally-reports-analysis` "(2027)", `tss-licensing-upgrades-cloud` "(2027)".
- **Keywords added** for 2027 intent on: shortcuts, how-to-create-company, GST, inventory, payroll, reports, integration, TSS/licensing/cloud, ERP 9 vs Tally Prime, latest version.
- **Sara catalogue** (`lib/sara-catalog.mjs`): added the new lesson to `LEARNING_LESSONS` (17 lessons; hub detail updated). `scripts/sara-catalog-test.mjs` count assertion updated 16 → 17.

## 8. Nested admin panel (`sarvadnya-advanced/`, own repo, gitignored in root)

- `lib/celebrations.ts` (new): hand-ported `CelebrationItem` type + `slugifyCelebration()`.
- `lib/mongodb-utils.ts`: added `getCelebrationsAdmin()` (uncached, newest/featured/order sort), `addCelebration()`, `updateCelebration()`, `deleteCelebration()` on the shared `celebrations` collection.
- `app/api/admin/celebrations/route.ts` (new): GET list, POST create/update (validates title, derives slug from title if blank, whitelists `kind`/`mediaType`, normalises keywords, rejects invalid ObjectId), DELETE by id (400/404 guards). Auth stays the deployment-wide middleware guard, matching `/api/admin/news`.
- `app/admin/celebrations/page.tsx` (new): full CRUD screen with fields for title, slug, kind (award/story/social), category, date, platform, description, content, media type, display order, media upload (chunked `/api/admin/upload/chunk` via `uploadFileChunked`, type `celebration`) or pasted URL, cover/poster upload, embed/external URLs, SEO title/description/keywords, featured checkbox. Shows a note that the public site cache is 24 hours (long TTL only).
- `app/admin/AdminSidebar.tsx`: new **Celebrations** entry after News (trophy icon).
- `app/admin/layout.tsx`: `PAGE_TITLES['/admin/celebrations'] = 'Celebrations'`.

## 9. Verification (revalidated after implementation)

Public repo (Node 24.21.0):
- `npm run typecheck` — exit 0.
- `npm run check:h1` — PASS (190 `.tsx` scanned, 63 H1 pages).
- `npm run check:alt` — PASS (62 image tags, 6 decorative, 26 dynamic).
- `npm run check:seo` — PASS (55 `seoMetadata()` calls, 35 with contact CTA, 14 opted out).
- `npm run check:schema` — PASS (9 rule groups; 3 `articleJsonLd()` call sites, no slash slugs).
- `npm run test:sara-catalog` — 43/43; `test:sara-local` — 53/53; `test:sara-guard` — 95/95.
- `npm run test:seo` — 18/18; `test:seo-cta` — 12/12; `security:check` — ALL PASSED.
- `npm run test:news-verify` — **39 passed / 0 failed** (live DB).
- Deterministic suites: `check:modules` 100 assertions, `check:demo`, `check:insights-svg`, `test:cart` 32/32, `test:order-status` 38/38, `test:dates` 9/9, `test:payments` 45/45, `test:payments-gateway` 26/26, `test:referral` 19/19, `test:ratings` 18/18, `test:draft-contact` 23/23, `test:careers-email` 36/36, `test:security-surface` — all PASS.
- `npm run build` — **exit 0**; build output confirms `/about` (1d ISR), `/api/celebrations`, `/celebrations/[slug]` with the award slug prerendered, `/news/best-tally-settings-2027`, and the new 2027 lesson among Tally Insights paths.
- `test:all` live-dependent `sara-test` / `api-test` were not run because the new build is not deployed yet; `sara-test` also calls the deployed site and is flaky by design.

Nested admin repo:
- `npx tsc --noEmit` — exit 0.
- `npm run build` — **exit 0**; build output lists `/admin/celebrations` (static) and `/api/admin/celebrations` (dynamic), middleware 36.7 kB.
- `npm run security:check` — ALL CHECKS PASSED; `npm run test:guard` — all pass.

## 10. Follow-up (same day) — Instagram posts added to the Social Zone

Owner supplied Instagram post/reel links for `@sarvadnyainfotech` (informative posts, not all awards) and asked for the Tally on Mobile post to link to the Tally on Mobile page.

- **How captions/media were read:** Instagram's public oEmbed endpoint (`https://www.instagram.com/api/v1/oembed/?url=<post-url>` with the public web app id header) returned each post's caption (`title`), author, media ID and `thumbnail_url`. The full public page was login-walled, so oEmbed was the working public source.
- **Durable thumbnails:** Instagram CDN thumbnail URLs expire, so each thumbnail was downloaded (640×800 or 640×1136 JPEG) into `public/celebrations/` with a clean filename (`instagram-now-live.jpg`, `instagram-tally-award.jpg`, `instagram-docs-by-ira.jpg`, `instagram-rcm-einvoice-2027.jpg`, `instagram-rcm-reel.jpg`, `instagram-tally-on-mobile.jpg`, `instagram-tally-shortcuts.jpg`, `instagram-tallyprime-7-2.jpg`, `instagram-export-invoice-pdf.jpg`).
- **Dates:** derived from each Instagram media ID's timestamp (shift 23 + the Instagram epoch), giving December 1, 11, 14, 15, 16, 18, 21, 22 and 23, 2026.
- **Data:** new `lib/celebrations-instagram.ts` exports `INSTAGRAM_POSTS` (9 posts, all `kind: 'social'`, `platform: 'Instagram'`, `mediaType: 'embed'`, ASCII-only, official site contact details instead of the retired number in some captions, links to the original post). `scripts/seed_celebrations.mjs` now seeds `DEFAULT_CELEBRATIONS + INSTAGRAM_POSTS` (insert-only). Live runs: first **5 inserted** (6 total docs), then **4 more inserted** (10 total docs); orders synced newest-first (Dec 23 → Dec 1).
- **Stable local rendering (no Instagram fetch at runtime/build):** `lib/celebrations.ts` gained `instagramEmbedUrl()`. All 9 Instagram posts have downloaded local thumbnails, and `/celebrations/[slug]` renders that local image (not an Instagram iframe) with a “View original post” link; the About cards also use the local thumbnail. Instagram's official iframe (`https://www.instagram.com/p|reel/<code>/embed/`) remains only as a fallback when an admin adds an embed with no local cover image; `next.config.js` `frame-src` allows `https://www.instagram.com` for that fallback. No Instagram API is called by the server at request or build time; the only Instagram network access in the codebase was the one-off oEmbed fetch used to create these records.
- **Tally on Mobile link:** `CelebrationItem` gained optional `link` and `linkLabel` fields (public + nested admin type/API/form). The Dec 23 post (`tally-on-mobile-live-reports-voucher-entry`) has `link: '/services/mobile-app-biz'`, `linkLabel: 'Explore Tally on Mobile'`, rendered as a CTA button on its detail page. The award detail page also links to the award's Instagram post.
- **Award cross-link:** `DEFAULT_CELEBRATIONS` award gained `externalUrl: https://www.instagram.com/p/DgziJVXNNTz/` and the live row was updated.
- **Build cache note:** the first rebuild reused the earlier 24h `unstable_cache` entry and prerendered only the award. Clearing `.next` and rebuilding prerendered all 10 celebration URLs, put all 10 in the sitemap and rendered the Instagram cards into `/about` HTML. Verified `.next/server/app/celebrations/tally-on-mobile-live-reports-voucher-entry.html` contains the Tally on Mobile CTA and the Instagram embed URL.
- **Verification (final):** root `typecheck` exit 0 · full deterministic suite PASS (all static guards + `test:demo`, `test:demo-gateway`, `test:sara-local` 53/53, `test:sara-guard` 95/95, `test:sara-catalog` 43/43, `test:seo-cta` 12/12, `test:cart` 32/32, `test:order-status` 38/38, `test:dates` 9/9, `test:payments` 45/45, `test:payments-gateway` 26/26, `test:seo` 18/18, `test:referral` 19/19, `test:ratings` 18/18, `test:draft-contact` 23/23, `test:careers-email` 36/36, `test:security-surface`, `security:check`, `test:news-verify` 39/0) · `build` exit 0 (10 celebration pages prerendered, 10 sitemap entries, About HTML carries local thumbnails, detail page uses local image + CTA) · nested `tsc --noEmit` exit 0 · nested deterministic suite PASS (`test:sara-guard` 51/51, `test:sara-topics` 22/22, `test:sara-catalog` 30/30, `test:status` 32/32, `test:guard`, `test:ui` 15/15, `test:referral` 19/19, `security:check`) · nested `build` exit 0 (`/admin/celebrations`, `/api/admin/celebrations`). Skipped only the two live-network suites (`test:api`, `test:sara`) because they call the deployed site.

## 11. Caveats / notes

- **Cache freshness:** per owner decision, no `/api/revalidate` caller was added. Admin saves appear on the public site after the 24-hour cache expires (route ISR, `unstable_cache`, CDN API cache and `/about` segment). The `celebrations` tag is still available if a manual `POST /api/revalidate` is used later.
- **Admin panel is a separate deployment/repo:** nested files are not part of the root commit; no pushes were made from either tree.
- `public/version 7-2-1.png` was already untracked before this session and was left untouched.
- The existing `/api/revalidate` route was not modified.
