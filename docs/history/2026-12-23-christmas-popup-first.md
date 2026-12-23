# 2026-12-23 — Christmas promo popup image optimised and pinned first

**Owner request:** "added christmas popup image, optimise and add as always first followed by others".

## What changed

- `public/promo-popup/christmas.webp` re-encoded in place: 2560×1280 RGBA WebP at 2.0 MB →
  **1920×960 RGB WebP at ~188 KB** (PIL/LANCZOS, quality 82, method 6, metadata stripped). Matches
  the 1920×960 size of the other slides and stays under the README's 250 KB budget.
- `lib/promo-popup.ts`:
  - `PromoImage` gains an optional `alwaysFirst?: boolean`.
  - Christmas entry added at the top of `PROMO_IMAGES` with `alwaysFirst: true`, linking to
    `/services/tss` (the banner promotes updating to the latest TallyPrime / statutory updates).
  - New `pinnedPromoIndexes()` helper. `shufflePromoOrder()` now places pinned indexes first (in
    source order), then shuffles the remaining slides; the previous-visit last-shown skip only
    applies to the unpinned rotation.
  - `buildPromoPreloadScript()` preloads the first pinned slide on every visit; the random +
    last-shown logic remains as fallback when nothing is pinned.
- `app/components/PromoPopup.tsx` starts on the first pinned index (ignoring the hint/random pick)
  and passes the pinned indexes to `shufflePromoOrder()`, so the preloaded image is still exactly
  the first visible slide.
- `public/promo-popup/README.md` table and rotation notes updated.

## Result

Every visit opens the promo popup on the Christmas banner; the remaining slides shuffle behind it.
Removing `alwaysFirst: true` (or the entry) restores the previous fully random rotation.
