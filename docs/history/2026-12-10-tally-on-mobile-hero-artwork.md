# 2026-12-10 — Tally on Mobile hero artwork replaced

## Request

Owner: "also in public, i have tallyonmobile bg, use that as tally on mobile hero right image".

## What shipped

- The owner's source `public/tallyonmobile bg.png` (942×1093, RGBA, 1.17 MB) was pre-encoded to
  `public/tally-on-mobile-hero.webp` — **91.7 KB at the same 942×1093 pixels** (quality 85,
  method 6, alpha preserved). The PNG is kept in `public/` as the untouched master, the same
  arrangement the old greeting card used for `public/ev.png`.
- New filename on purpose: `public/` images are served `immutable` for a year, so reusing
  `/biz bg.png` would not have propagated the new artwork to returning visitors.
- `app/(site)/services/mobile-app-biz/page.tsx` hero right column now renders
  `/tally-on-mobile-hero.webp`:
  - box `aspect-[942/1093]` (the real ratio) with `object-contain`, replacing the old
    `aspect-[2077/1536]` + `object-cover` box, which would have cropped a portrait image;
  - `max-w-md` keeps the slot at ~448 px wide (~520 px tall) inside the `lg` grid column;
  - the rounded frame, ring and shadow were removed — the artwork has fully transparent corners
    (17% of the pixels), so a card backing would have shown as a rectangle behind it. It now sits
    directly on the hero's `#F3EEE5` background;
  - `sizes="(min-width: 1024px) 28rem, 100vw"` matches the slot; `priority` kept (above the fold);
  - the column stays `hidden lg:block`, so the mobile layout is unchanged.
- `public/biz bg.png` is left in place (unreferenced by this page now) in case another surface or
  an owner drop needs it.

## Verification

Not run — owner working mode (single pass, no lint/build loop). On request run `typecheck`, then a
build in an isolated copy if a dev server must stay up.
