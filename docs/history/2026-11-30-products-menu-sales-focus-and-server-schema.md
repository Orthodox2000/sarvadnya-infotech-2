# 2026-11-30 — Products menu sales focus, working About Us dropdown, scrollable mobile menu, honest Product-schema fix

## Owner request

1. Highlight **TallyPrime Server**; grow sales of Server, Customized Ready modules, HRMS and the
   mobile application, then ease into CRM.
2. Move **TSS** and **Tally on Mobile** from Services into Products.
3. Add **HRMS** and **CRM** to Products.
4. Add **"Expert advise on optimum usage of Tally"** to Services: a premium consulting service
   with no standard pricing, scoped from the customer requirement and shared scenario.
5. Fix the **About Us** dropdown vanishing as the pointer travels toward it, and make the mobile
   menu scroll smoothly in its own scrollbar.
6. Focus on **server SEO** — Search Console reports a Product-snippet error on products/server.
   The owner pasted Google's rule: a `Product` node needs `offers`, `review` **or**
   `aggregateRating`, and offered to "ask a question or generate random data".

## What shipped

- `lib/product-nav.ts`
  - Products now leads with **TallyPrime Server**, followed by TallyPrime Products, TSS Renewal,
    Tally on Mobile, HRMS Solution, CRM Solution, Customized Ready Modules and Do More with Tally.
    Old URLs are unchanged; HRMS was promoted out of the nested "Do More" group.
  - Services lost TSS and Mobile; gained **Expert Advice on Optimum Tally Usage** (`/services/expert-advice`).
- `app/components/SiteChrome.tsx` (the live chrome — `Navbar.tsx`/`Productbar.tsx` are dead)
  - Products panel heading is now "Products & Solutions".
  - Added hover intent: a 180 ms close timer on the header's `mouseleave`, cancelled on trigger
    `mouseenter`/`focus` and on panel `mouseenter`. The centred panel is narrower than the header,
    so the right-hand About Us trigger could leave the header before reaching it and the old
    immediate `mouseleave` erased the panel mid-journey.
  - Mobile drawer gained `.mobile-nav-scroll` (6 px teal thumb on a light track — the global
    `.custom-scrollbar` thumb is white-on-white here) plus `scroll-smooth` and `overscroll-contain`.
- New indexable destinations, both one-`h1`, teal-only, 360 px-safe, with metadata layouts:
  - `app/(site)/products/crm/page.tsx` + `layout.tsx`
  - `app/(site)/services/expert-advice/page.tsx` + `layout.tsx`
  Both route to the existing `/contact` form with a prefilled service/message; no price, rating or
  product feature was invented.
- `app/sitemap.ts` lists both new URLs.

## The SEO decision — no random data

Google's requirement is real, but the site's hard rule is that **ratings are computed, never typed**
and **nothing invented**. Per-product reviews do not exist and TallyPrime Server has no published
price (Contact Sales only). Generating random reviews or a hand-typed rating would be fake social
proof and would also break `check:schema`. Therefore `/products/server`:

- no longer emits a bare `Product` node (that was the GSC error);
- emits `faqPageJsonLd()` over the eight FAQs already visible on the page, and
  `breadcrumbJsonLd()` matching the visible breadcrumb.

`Product` markup can return to this page only with a real price or real attributable product
reviews. The other priced product pages keep their DB-backed `offers`.

## Follow-up owner request (same day) — news, sitemap accuracy and MSME keywords

The owner then asked for a TallyPrime Server news feed and an HRMS news item, with HRMS copy
covering 20+ employee PF registration, salary slips, inconsistent attendance, sales-visit tracking
and expenses, automatic PF/deductions, attendance-based slips, GPS tagging and office geofencing.
Server copy had to use **only** facts already on `/products/server`. Both articles were to target
MSMEs with the Search Console forms the owner listed (`tally hrms`, `tally hr software`,
`employee cash advances with tally integration`, `payroll features in tally prime`,
`tallyprime server`, `free tdl for tally prime`, `Sarvadnya Technologies`).

Shipped:

- `scripts/seed_news.mjs` gained two idempotent, ASCII-only posts:
  - `/news/tallyprime-server-for-msme-teams` — sourced strictly from the live Server page
    (concurrent threads, downtime-free backups/reports, admin console, isolated client crashes,
    hidden data files, one-hour install, no dedicated physical server, 10 free TVUs on virtual
    desktops). No price and no rating.
  - `/news/tally-hrms-software-for-msme` — owner-supplied PF/geofencing/GPS/payroll facts,
    written as a simple MSME headline. Both posts carry visible FAQ blocks that feed
    `faqPageJsonLd()`; tags carry the exact GSC query forms.
- `lib/static-site-content.ts` leads the committed news ticker with both new slugs. They stay in
  step with the seed, so the ticker cannot link to a missing article after the seed is run.
- `lib/seo.ts` now merges the sales keywords (`TallyPrime Server`, `Tally HRMS`,
  `Tally HR software`, `MSME Tally software`, `Sarvadnya Technologies`,
  `free TDL for TallyPrime`) into every `seoMetadata()` page.
- `/products/server`, `/hrms`, `/products/crm` and `/services/expert-advice` have action-first,
  MSME-targeted metadata; the two newer pages also emit matching breadcrumb JSON-LD. A missing
  `const` on the CRM CTA URL was caught and fixed in the same pass.
- `app/sitemap.ts` accuracy pass: every static route was checked against `app/(site)/**/page.tsx`
  and all exist, including the four added earlier. The new news posts enter via the existing DB
  loop once seeded. Fake `lastModified: new Date()` values were removed from static, section,
  lesson and guide entries; articles use their real DB date or none. Server, HRMS, Products,
  Services, CRM and Expert Advice are prioritised at 0.9.
- `next.config.js` redirect audit: `/tally-server-9-2` already 301s to `/products/server`; no
  legacy HRMS route exists in the repo, and the new news slugs are new URLs, not replacements, so
  no new redirect was invented.

## Verification

The owner explicitly asked to check the sitemap and SEO, so the static guards were run once:

- `node --check scripts/seed_news.mjs` — PASS.
- `npm run check:seo` — PASS (3 pre-existing title-length warnings remain on Cloud, Modules and
  Products; all warnings introduced by this pass were shortened and cleared).
- `npm run check:schema` — PASS (9 rule groups; no fake price or rating).
- `npm run check:h1` — PASS (61 rendered H1s).
- `npm run test:seo` — PASS (18 assertions).

No build/typecheck/dev server was run, per the standing single-turn instruction. Still needs a
live check of the About Us hover path on desktop, the mobile drawer scrollbar at 360 px, a fresh
URL Inspection on `/products/server`, and a production `node scripts/seed_news.mjs` run before the
two new ticker headlines resolve.
