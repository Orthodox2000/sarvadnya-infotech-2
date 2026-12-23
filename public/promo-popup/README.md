# Promo popup images

Drop the popup artwork in this folder, then register each file in `lib/promo-popup.ts`
(`PROMO_IMAGES`). Nothing else needs changing.

## Formatting

- Export at roughly **1280 × 640** or **1920 × 960** (2:1), the same shape as the old greeting card.
- Other ratios are fine: the card uses `object-contain`, so the whole image is shown and any
  spare space is letterboxed in the teal tint `#E5F4F4`. Nothing is cropped or stretched.
- Keep each file under ~250 KB (WebP or JPEG preferred). Files here are served directly
  (`unoptimized` in `PromoPopup.tsx`) so the `<head>` preload and the `<img>` request the same
  URL and the image is downloaded once.
- The visible card is at most 896 CSS px wide, so 1280 px is already ~1.4× for retina.

## Adding an image

1. Copy the file here, e.g. `9.webp`.
2. Add one entry to `PROMO_IMAGES` in `lib/promo-popup.ts`:
   ```ts
   {
     src: '/promo-popup/9.webp',
     alt: 'Describe what is visible in this image',
     href: '/modules/document-management',
     linkLabel: 'Document Management Module for TallyPrime',
   }
   ```
3. Update that image's `alt` only with words that are actually in the artwork.
4. `href` is where a click on the slide goes — an app route (`/modules/...`, `/services/...`) or a
   file in `public/` (`/brochures/....pdf`). `linkLabel` names that destination for screen readers.

## Current set and links

| File | Links to |
| :--- | :--- |
| `christmas.webp` (1920×960, 188 KB — **pinned first**) | `/services/tss` |
| `5.webp` (1920×960) | `/modules/container-handling` |
| `cfa.webp` (1920×960) | `/modules/cf-agencies` |
| `7.webp` (1920×960) | `/services/tally-on-whatsapp` |
| `8.webp` (1920×960) | `/services/mobile-app-biz` |
| `721 upate.png` (2560×1280) | `/services/tss` |
| `public/greeting-popup.webp` (1280×640, previous DMS card) | `/brochures/dms-module-brochure.pdf` |

> **Not in the popup rotation (since 2026-12-21):** `gstr3b.png` (2560×1280) was removed from
> `PROMO_IMAGES` on the owner's request. The file is kept here for other use; add it back to
> `PROMO_IMAGES` if it should rotate again.

> **Pinned first (since 2026-12-23):** `christmas.webp` has `alwaysFirst: true` in `PROMO_IMAGES`,
> so every visit opens on the Christmas banner and the rest of the lineup shuffles behind it.

Replace a file in place (same name) to update the artwork without touching code, or add a new file
here and register it in `PROMO_IMAGES` in `lib/promo-popup.ts`.

## Rotation behaviour

The popup opens **7 s after every page load** — there is no cooldown, so a reload counts as a new
visit and the card appears again. Slides marked `alwaysFirst` (currently the Christmas banner) open
first on every visit; the rest of the lineup is shuffled behind them, and the previous visit's
unpinned first image is never used first again. It
auto-advances every 5 s and closes itself after 10 s. The moment someone taps an arrow or a dot,
auto-advance slows to 10 s and auto-close moves to 30 s from that click (the bar under the image
restarts), so the visitor can read at their own pace or close it with X / Escape / the backdrop.
See `lib/promo-popup.ts` for the exact values.
