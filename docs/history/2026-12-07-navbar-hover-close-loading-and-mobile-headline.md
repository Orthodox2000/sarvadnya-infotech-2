# 2026-12-07 — Navbar dropdown lingering on navigation + click feedback + mobile-app hero headline

## Why
- Clicking a Productbar menu link navigated (SPA) but the mega-menu stayed open/hovered because the component remains mounted and `activeMenu` was never reset on route change. This made the nav feel broken/stuck.
- On slow loads there was no visible "clicked/pending" feedback on nav links.
- The Tally on Mobile page hero needed a clearer mobile-application-focused headline.

## What changed
- `app/components/Productbar.tsx`
  - Close the open mega-menu on route change via `usePathname()` + `useEffect(() => setActiveMenu(null), [pathname])` (SPA-safe; no behavior change to hover/click/outside-click handling).
  - Added a small per-link pending spinner (`useLinkStatus()` from `next/link`) rendered inside menu links (top/sub/deep levels) so the clicked link shows loading feedback during slow transitions.
- `app/components/Navbar.tsx`
  - Close the mobile drawer on route change via `usePathname()` + `useEffect(() => setIsMenuOpen(false), [pathname])` so it never lingers after navigation.
  - Added the same small `useLinkStatus()` pending spinner to desktop and mobile nav CTAs (Smart Suggest / Careers / Contact).
- `app/(site)/services/mobile-app-biz/page.tsx`
  - Hero headline/copy refocused on the mobile app use case: controlling orders and the sales team from mobile (Tally on Mobile), keeping copy simple and factual.

## Notes / verification
- No build/dev-server run (per session instruction). Changes are client-only UI state resets + `useLinkStatus()` indicators; existing hover/click handlers preserved.
- Manual check recommended: desktop hover a Productbar menu → click a submenu item on a slow connection (menu closes on navigation, clicked item shows spinner while pending); mobile open drawer → tap link (drawer closes on route change); confirm normal menu open/close still works.
