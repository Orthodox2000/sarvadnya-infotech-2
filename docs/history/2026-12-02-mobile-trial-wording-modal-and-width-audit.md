# 2026-12-02 — Mobile trial wording scrub, install modal, step support lines, width audit

Owner, two messages: *"remove this cost and payment-method line, remove those mentions everywhere, and
ensure all widths are stable and render properly"* then *"we can get it installed, open modal form and
fill for biz, also ensure below each step mention support contact details for quick contact if stuck"*,
followed by *"then document all and update daily log and csv then run build test and push main"*.

## 1. Cost and payment-method wording removed

The earlier free-trial pass had repeated the vendor's cost figure and payment-method line on the service
page, the download page and the news article. All of it is now gone; the only term our copy states is
**7 days**. The connector account still starts the trial, and "No coupon code" remains because it is a
process fact, not a price.

- `app/(site)/services/mobile-app-biz/download/page.tsx` — the trial chips are now **7 days** and
  **No coupon code**; both FAQs were rewritten (the trial simply ends after 7 days and the visitor
  decides then); the two inline CHANGE comments no longer repeat the removed claims.
- `app/(site)/services/mobile-app-biz/page.tsx` — the line under the hero CTAs is now
  `7-day free trial · How the trial works`; the CHANGE comment was updated.
- `scripts/seed_news.mjs` — the `free-trial-tally-on-mobile` description, its two money-related FAQ
  answers and two body paragraphs were rewritten. Description length is now 145 characters.
- `lib/static-site-content.ts` — the matching ticker description was kept byte-identical to the seed.

Verified with a case-insensitive grep for the removed phrasing across both pages, the seed and the ticker:
zero matches. The built pages are also checked by the probe below.

## 2. "We can install it for you" now opens the form

New client component `app/(site)/services/mobile-app-biz/download/install-cta.tsx`:

- Renders the secondary button with the same styling and full-width mobile behaviour as before.
- Opens the site-wide `UnifiedContactModal` with `type="enquire"`, `prefillService="Tally on Mobile"`
  and `prefillDetails="Please install Tally on Mobile for my business."`, so the visitor lands on a
  filled form instead of leaving the page for `/contact`.
- The old `HELP_URL` constant was removed from the page; the modal is the only handler.

## 3. Support contact under every step

`StepList` now renders a compact line under each step body:

`Stuck? WhatsApp +91 93210 28664 · Call 022 49647959`

The WhatsApp entry links to `https://wa.me/919321028664` in a new tab; the phone entry is a `tel:`
link. Both are wrapped in `flex flex-wrap` so the line never overflows at 360 px. The download page has
seven steps (3 mobile-phone + 4 Tally), so the probe expects at least seven WhatsApp links and finds eight
(the eighth is the same number elsewhere on the page).

## 4. Width and render audit

The service page and the download page were served from a clean production build on
`http://127.0.0.1:4321` and checked at **360, 390, 768, 1024, 1280 and 1440 px** with Puppeteer
(`/usr/bin/google-chrome`). For each width the probe asserted:

- `document.documentElement.scrollWidth === window.innerWidth` (zero horizontal overflow).
- No unclipped element wider than the viewport (the ticker marquee is intentionally clipped).
- No removed cost/payment wording in `document.body.innerText`.
- On the download page, at 360 px and 1280 px: the install button opens the modal, the service and
  details fields are pre-filled, and the open modal itself does not overflow.
- No unexpected 4xx responses or page errors (local Vercel insights requests excluded).

Result: **12/12 PASS — ALL WIDTH + MODAL PROBES PASSED**. The layout hardening that made this stable:
`min-w-0` on the step `<li>` and screenshot `<figure>`, `break-words` on step bodies, FAQ answers and
the trial strip, `min-w-0` on the hero text column and analytics text column, and `w-full sm:w-auto` on
the two hero buttons.

## 5. Seed, build, documentation

- `node scripts/seed_news.mjs` — inserted 0, updated 1, skipped 24, removed 0; 25 documents total.
- `node scripts/news-seed-verify.mjs` — 39 passed / 0 failed.
- The dev server that was already running in this tree was stopped by PID before the build (never run
  dev and build together). `.next` was removed and a clean `npm run build` ran:
  **compiled successfully in 32.8s, 182/182 static pages, lint and type checks clean, exit 0.**
- `docs/HISTORY.md` headline added; `daily logs/2026-12-02.md` created; `daily logs/excel logs.csv`
  row (187) added.
- Pushed to `origin` and `secondary` as requested (`git push origin main && git push secondary main`).

## Files

- `app/(site)/services/mobile-app-biz/download/page.tsx`
- `app/(site)/services/mobile-app-biz/download/install-cta.tsx` (new)
- `app/(site)/services/mobile-app-biz/page.tsx`
- `scripts/seed_news.mjs`
- `lib/static-site-content.ts`
- `docs/HISTORY.md`, `docs/history/2026-12-02-mobile-trial-wording-modal-and-width-audit.md`
- `daily logs/2026-12-02.md`, `daily logs/excel logs.csv`
