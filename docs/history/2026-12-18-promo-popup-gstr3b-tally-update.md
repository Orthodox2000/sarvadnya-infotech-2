# 2026-12-18 — Added GSTR-3B and TallyPrime update banners to the promo popup carousel

**Date:** 2026-12-18  
**Area:** Public site — homepage/promo popup carousel (`app/components/PromoPopup.tsx`, `lib/promo-popup.ts`)  
**Status:** Merged to `main` and pushed

## What changed

Added two owner-supplied promo images to the rotating promo popup and linked each slide to the relevant page.

| Image | Size | Slide link | Link label |
|---|---:|---|---|
| `public/promo-popup/gstr3b.png` | 2560×1280 PNG | `/tally-insights/gst-compliance/tally-gst` | GST in TallyPrime guide |
| `public/promo-popup/721 upate.png` | 2560×1280 PNG | `/services/tss` | Tally Software Services (TSS) |

## Behaviour (unchanged)

- Popup opens 7s after landing on a page (no cooldown; every page load/visit can trigger it).
- First slide is chosen randomly; the remaining slides are shuffled. The previous visit's first image is not reused first.
- Auto-advance 5s / auto-close 10s; after a manual arrow/dot click, auto-advance 10s / auto-close 30s.
- Images are served as static public assets (`unoptimized`) so the head preload URL matches the rendered image.

## Notes

- Kept the `721 upate.png` filename as provided; the slide `src` uses URL encoding (`721%20upate.png`) so the browser requests it correctly.
- Alt text is generic because the image text was not transcribed into code; update per-image alt in `lib/promo-popup.ts` if exact on-image copy should be reflected for accessibility.
- `public/promo-popup/README.md` updated to list the new slides and destinations.

## Verification

- Confirmed both files exist in `public/promo-popup/` and are valid PNGs (2560×1280).
- Confirmed link targets exist: `/tally-insights/[section]/[lesson]` route with `tally-gst` lesson in `lib/learn-tally-curriculum.ts`; `/services/tss` route exists.
- No build/tests run per session working mode instruction.

## Files

- `lib/promo-popup.ts` — added two `PROMO_IMAGES` entries
- `public/promo-popup/README.md` — documented new slides
- `public/promo-popup/gstr3b.png` — new asset
- `public/promo-popup/721 upate.png` — new asset
- `docs/history/2026-12-18-promo-popup-gstr3b-tally-update.md`
- `docs/HISTORY.md`
