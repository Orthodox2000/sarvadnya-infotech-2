# 2026-12-10 — Greeting card becomes a rotating image popup carousel

## Request

Owner: "add a randomised image in popup modal … at least 4 images … on every new visit show a
different image or a carousel with side buttons, closes automatically after 10 seconds or user
closing, auto change in 5 seconds … same images aren't visible in viewport in multiple visits …
create folder so I can copy-paste images … for now have the same current image renamed multiple
ways to test."

## What shipped

- `public/promo-popup/` — the drop-in image folder, plus `README.md` with the format rules.
  `promo-1.webp` … `promo-4.webp` were four copies of the previous greeting artwork used to test
  rotation; they were replaced the same day by the owner's real set (see "Update" below).
- `lib/promo-popup.ts` — image manifest, every timing, storage keys, the pure rotation helper
  `pickPromoStart()`, and `buildPromoPreloadScript()` (the rotation-aware `<head>` preload).
- `app/components/PromoPopup.tsx` — the client carousel dialog. Replaces `GreetingPopup.tsx`.
- `app/(site)/layout.tsx` — `<GreetingPopup />` mount replaced by `<PromoPopup />`.
- `app/layout.tsx` — `buildGreetingPreloadScript` / `#greeting-preload` replaced by
  `buildPromoPreloadScript` / `#promo-preload`.
- Deleted `app/components/GreetingPopup.tsx` and `lib/greeting-popup.ts`. `public/greeting-popup.webp`
  is kept as the untouched master for the four test copies.

## Behaviour

| Event | Result |
| :--- | :--- |
| Landing | Wait `PROMO_DELAY_MS` (7 s), then open. `/checkout` and `/demo` never open it. |
| Open | Starts on a random image; the rest of the line-up is shuffled behind it. |
| Every 5 s | Advance to the next image (`PROMO_SLIDE_MS`). Pauses while the pointer is over the card. |
| After 10 s | Close itself (`PROMO_DISPLAY_MS`), with the normal exit animation. |
| Close / Escape / backdrop | Close immediately. |
| Arrows / dots | Manual navigation; from that click auto-advance is 10 s and auto-close 30 s. |
| Reload / page load | A new visit: the card is shown again after the 7 s delay (one card per page load). |
| Client-side navigation (no reload) | The mounted component does not re-run its reveal effect, so no second card in that SPA session; a full page load shows it again. |

## Random line-up design (why consecutive visits differ)

- `PROMO_IMAGES` is shuffled on every visit (`shufflePromoOrder()`), so the card no longer always
  opens on the same banner.
- The `<head>` script must choose the first slide while parsing (it preloads exactly one image),
  so it picks a random index, skips `svd_promo_2026_last`, and publishes the index on
  `window.__svdPromoStart`. The component starts on that index and shuffles the rest, so the
  preloaded URL is always the visible first slide.
- `pickPromoStart`/`PROMO_CURSOR_KEY`/`promoAdvanceStep` were removed with the old deterministic
  cursor — the only persisted rotation state is the last starting `src`.
- Repeat visits are **not** gated: there is no cooldown (Update 5 removed it), so every page load
  schedules the card 7 s after landing. Only the in-memory ref prevents a second card in the same
  page load.
- Blocked storage cannot break the page: reads/writes are wrapped and the popup still shows; only
  the "don't reuse the last visit's first image" memory is unavailable.

## Stability notes

- Reveal is mount-only. The timer is cleared on unmount; the effect re-checks the skip path at
  reveal time because the visitor can navigate during the 7 s.
- Auto-close and auto-advance are separate effects. A manual slide change resets only the advance
  interval (`advanceEpoch`), never the 10 s close budget.
- `close()` is idempotent via `closeTimerRef`; `prefers-reduced-motion` skips the exit wait and
  disables auto-advance.
- Page scroll is locked while open and restored on close and unmount; the scrollbar-width padding
  swap prevents the page jumping sideways.
- Focus moves to the close button on open; Tab is trapped inside the dialog; Escape closes; arrow
  keys navigate.
- Slides are `object-contain` inside the old `w-[min(90vw,160vh,56rem)] aspect-[2/1]` box, so a
  replacement with a different aspect ratio letterboxes instead of cropping.
- Images render `unoptimized` so the `<head>` preload URL and the `<img>` URL are identical —
  no double download. The folder README pins the export size/weight this relies on.

## Update (same day) — real artwork, touch-safe auto-advance

Owner supplied four real images (`5.webp`–`8.webp`, 1920x960, 2:1) and asked to "add them in [the]
list and remove old copies, rest consistency and auto movement on all widths and devices".

- Deleted `public/promo-popup/promo-1.webp` … `promo-4.webp`; `PROMO_IMAGES` now lists
  `/promo-popup/5.webp` … `8.webp` in that order. The `<head>` preload, the rotation cursor and the
  `PROMO_LAST_KEY` guard all read the same list, so no other change was needed.
- `public/promo-popup/README.md` "Current set" now names the real files.
- **Touch pause bug fixed in `PromoPopup.tsx`:** the pause used `onMouseEnter`/`onMouseLeave`.
  Mobile browsers synthesize mouse events on tap, and there is no matching leave, so a tap could
  leave `pausedRef` stuck `true` and the carousel frozen on phones. Both handlers are now
  `onPointerEnter`/`onPointerLeave` and only set the flag for `pointerType` `mouse` or `pen`; touch
  taps never pause. The flag is also reset to `false` when the card opens.
- Consistency unchanged by design: every image is 2:1 and sits in the same
  `w-[min(90vw,160vh,56rem)] aspect-[2/1]` `object-contain` box, so phones, tablets and desktop all
  show the whole image with no crop, and the 5 s auto-advance runs at every width. Auto-advance is
  still skipped for `prefers-reduced-motion: reduce` (an explicit OS choice, not a device rule).

## Update 2 (same day) — random line-up, DMS card back, 7 s delay, 30 s manual window

Owner: "it always start with tally container module, i want randomised lineup and keep previous dms
one as well, also if person clicks nxt image button, timer goes to 30 secnds and manual closing is
needed. also open it after 7 seconds of site visit" — clarified as "stay open, close 30s but keep
auto advanec 10s".

- `lib/promo-popup.ts`: `PROMO_DELAY_MS` 15 s -> 7 s; added `PROMO_MANUAL_DISPLAY_MS` (30 s) and
  `PROMO_MANUAL_SLIDE_MS` (10 s). The deterministic cursor (`pickPromoStart`, `promoAdvanceStep`,
  `PROMO_CURSOR_KEY`) is replaced by `shufflePromoOrder()` and a `window.__svdPromoStart` hand-off.
  `buildPromoPreloadScript()` now picks a random first slide (never the last visit's), preloads
  it, and publishes the index so the component starts on exactly that file.
- `PROMO_IMAGES` gained `/greeting-popup.webp` — the previous DMS greeting card the owner asked to
  keep — so the rotation is five images.
- `app/components/PromoPopup.tsx`: renders the shuffled `order`. A manual arrow/dot click sets
  `manual` and bumps `closeEpoch`, restarting auto-close at 30 s and auto-advance at 10 s from that
  click. The countdown bar is re-keyed with a matching duration, so it reflects the live timer.
- `public/promo-popup/README.md` documents the five-image set and the new timings.

## Update 3 (same day) — CFA artwork, per-slide links, DMS brochure

Owner: "replce 6.wep with cfa.wep and also add dms brocher to thius as well, and link them
accordingly, 5 to container handlng, 6 to cfa, 7 to tally to whatsapo, 8 to tally t mobile".

- `public/promo-popup/6.webp` deleted; `cfa.webp` (1920×960, same 2:1) takes its place.
- `PromoImage` gained `href` and `linkLabel`; every slide is now a link:
  - `5.webp` → `/modules/container-handling`
  - `cfa.webp` → `/modules/cf-agencies`
  - `7.webp` → `/services/tally-on-whatsapp`
  - `8.webp` → `/services/mobile-app-biz`
  - `/greeting-popup.webp` → `/brochures/dms-module-brochure.pdf` (the DMS brochure)
- `isPromoFileHref()` renders public-file targets as a plain `<a>`; app routes use `next/link`.
  Clicking a slide closes the card (unless Ctrl/Cmd/Shift/Alt is held) so the overlay does not sit
  on top of the destination page. Inactive slides keep `tabIndex={-1}` so Tab cannot reach a
  hidden link.
- `public/promo-popup/README.md` now carries the file → destination table and the new manifest
  shape.

## Update 4 (same day) — repeat-visit gate is now a 10-minute cooldown

Owner: "just ensure repative vist cooldown we have for long time, is just for 10 minutes, thus
after 10 min, people can see popup modal".

- The sessionStorage flag (`svd_promo_2026_shown`, one show per tab for the whole session) is
  replaced by `svd_promo_2026_shown_at` in **localStorage**, holding the last show timestamp.
- `PROMO_COOLDOWN_MS = 10 * 60 * 1000`. The component and `buildPromoPreloadScript()` both refuse
  to open/preload while `Date.now() - shownAt <` that value, so the `<head>` preload and the card
  can never disagree.
- The timestamp is written at show time (not close time). The in-memory `shownRef` still allows
  only one card per page load when storage is blocked.
- `public/promo-popup/README.md` and the behaviour table above are updated to the 10-minute rule.

## Update 5 (same day) — cooldown removed: every visit shows the popup

Owner: "remove cooldown , every visit must trigger popup in specified time".

- Deleted `PROMO_SHOWN_KEY` and `PROMO_COOLDOWN_MS`, and the `inCooldown()` checks from both
  `PromoPopup.tsx` and `buildPromoPreloadScript()`. Every page load now schedules the card
  `PROMO_DELAY_MS` (7 s) after landing, and the `<head>` preload always prepares its first image.
- The in-memory `shownRef` remains: it only stops a second card within the same mounted page load
  (the reveal effect can re-run), never across visits.
- `svd_promo_2026_last` (last starting image) is kept, so consecutive visits still open on
  different slides.
- `public/promo-popup/README.md` and the behaviour table above are updated.

## Verification

Not run during the edit passes — owner working mode (single pass, no lint/build loop).

**Run on request (2026-12-10), no dev server running (carousel + links + hero + email signature):**

- `npm run typecheck` — clean (`tsc --noEmit`, no diagnostics).
- `npm run build` — succeeded; `.next/BUILD_ID` written, every route in the route table built
  (home, `/shop`, `/modules/[slug]`, `/services/mobile-app-biz`, `/services/tally-on-whatsapp`,
  sitemap/robots).
- `npm run test:all` — the full `&&` chain ran to the last suite (`careers-email: 36 passed,
  0 failed`; `draft-contact: 23/23`), so no earlier suite stopped the chain.
- The promo manifest was exercised directly: 5 entries and one file href
  (`/brochures/dms-module-brochure.pdf`).

**Run again on request after Update 5 (cooldown removed):**

- `npm run typecheck` — clean.
- `npm run build` — succeeded.
- `npm run test:all` — the full chain reached the last suite (`careers-email`, all passing).
- `buildPromoPreloadScript()` now emits exactly one image preload on every page load and has no
  cooldown gate.

## Removal

Delete `app/components/PromoPopup.tsx` and `lib/promo-popup.ts`; remove the import + `<PromoPopup />`
in `app/(site)/layout.tsx`; remove the import + `<script id="promo-preload">` in `app/layout.tsx`;
optionally delete `public/promo-popup/`.
