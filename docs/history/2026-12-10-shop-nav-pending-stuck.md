# 2026-12-10 — Mega-menu "Loading..." pill stuck on `/shop` (dead nav panels)

## Symptom (owner report)

> "/shop seems bugged — there seems to be some activity, constant loading state, and clicking [does nothing]."

Reproduced on the **live** site (headless Chrome, `/api/*` POSTs blocked so no visit was written):

1. Open `/shop`.
2. Hover **Modules / Solutions**, click **"Browse by business need"** (`/shop#shop-filters`).
3. A "Loading..." pill with a spinning ring appears in the header and **never stops**.
4. Hover any nav section again: the mega-panel is drawn but **every link inside it is dead**.

## Root cause

`app/components/SiteChrome.tsx` (pending veil added 2026-12-08, committed 2026-12-07 history):

- `navPending` was set to `true` in the panel's `onClickCapture` for **any** anchor click.
- It was cleared **only** by the route-change effect keyed on `[pathname, searchKey]`.
- A hash-only link (`/shop#shop-filters`), a link to the exact URL already open, a
  Cmd/Ctrl/middle-click or a cancelled navigation changes **neither** value, so the effect never
  re-ran. `navPending` stayed `true` for the life of the layout (`(site)/layout.tsx` does not
  remount the chrome), which:
  - kept the `navPending && !activeSection` **"Loading..." spinner** on screen forever, and
  - applied `pointer-events-none` to every reopened panel.
- Secondary defect that made it look "open but dead" rather than hidden: the panel also carried
  `opacity-0`, but `.dropdown-enter` runs `demoFadeSlideIn … forwards` whose final keyframe is
  `opacity: 1`; an animation's fill value **overrides** a normal declaration, so the panel stayed
  fully visible while being unclickable.

`/shop` is where it surfaces because its own sidebar links (`/shop#<slug>`, nav deep links) are
hash-only, and the page is the main menu destination under Modules → All Solutions.

## Fix

`app/components/SiteChrome.tsx`:

- `clearNavPending()` (new) clears the ref-managed safety timer and the flag; it replaces the bare
  `setNavPending(false)` in the route-change effect and runs on unmount.
- `onClickCapture` now arms the veil **only** for a click that will really swap
  `pathname`/`search` in this tab:
  - Cmd/Ctrl/Shift/Alt or non-left button → no veil (opens a new tab / download).
  - `next.pathname === location.pathname && next.search === location.search` (hash-only or same
    URL) → no veil; the Link still navigates and `onNavigate` closes the panel.
  - otherwise a **6 s safety timer** clears the veil even if the navigation is cancelled or fails.
- Panel pending class `pointer-events-none opacity-0` → `invisible pointer-events-none` so the
  veil is actually hidden (visibility is not overridden by the opacity keyframe).

No other file changed. Untouched: the per-link `NavPendingDot` (`useLinkStatus`), the mega-panel
positioning, the mobile drawer, and every `/shop` component.

## Verification performed

Headless Chrome against `https://sarvadnyainfotech.com/shop` (production DB writes blocked by
aborting `POST /api/*`):

- Before: after the hash-only click `loadingPill: true`; reopening Modules gave a panel with
  `pointerEvents: "none"` at `opacity: "1"`. Reproduced.
- Baseline checks on the page itself were already healthy: 24 cards SSR'd, 0 pending requests
  after 6 s, no console/page errors, Details toggle and search (`34 results of 117`) worked.

No `npm run build`, `next dev` or lint run in this session — the owner directive (§3) applies.
