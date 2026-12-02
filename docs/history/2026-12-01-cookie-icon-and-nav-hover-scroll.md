# 2026-12-01 — Cookie notice icon + navbar hover scroll jump

Owner brief (two messages, same session): *"our website uses cookies popup for bottom right, icon is
broken and not rendered properly"* and *"also weird bug for navbar hover effect causes scroll up event
trigger"*.

Both were real rendering/interaction defects, not preferences. No build, typecheck, check suite or
dev/start server was run (§3 owner mode). Nothing committed, pushed or deployed.

## 1. Cookie notice icon — `app/components/ConsentBanner.tsx`

The bottom-right notice's cookie mark was a hand-authored SVG: a `circle` at `r="7.2"` with
`strokeWidth="1.6"`, plus three crumb circles at `r="0.9"`, `r="0.7"` and `r="0.8"` in a
`viewBox="0 0 20 20"`, rendered at `h-5 w-5` (20 px). Those crumbs are **1.4–1.8 rendered pixels
across**; on low-DPI / low-end phones they anti-alias into near-invisible specks, so the mark reads
as a broken or missing icon. The close button had the same problem at 12 px.

**Fix:** import `Cookie` and `X` from `lucide-react` (already a direct dependency, v1.72.0 in
`package-lock.json`, and used by 13+ other components) and render:

- `Cookie` at `h-5 w-5`, `strokeWidth={1.8}`, `text-[#006569]`, `aria-hidden="true"`.
- `X` at `h-3.5 w-3.5`, `strokeWidth={2.2}`, `aria-hidden="true"`.

**Deliberately unchanged:** the six-version lifecycle, the `svd_consent_notice` word values
(`seen` / `dismissed` / legacy `'1'`), the `open`-only render gate, `markSeen()` at open time,
`z-[100001]`, the copy, the `/privacy` link and the bottom-right placement. Only the two glyphs
changed. No new dependency, no CSS or config change.

## 2. Navbar hover scroll jump — `app/components/SiteChrome.tsx`

`SiteChrome` is the only mounted chrome (`app/(site)/layout.tsx:80`); `Navbar.tsx` and
`Productbar.tsx` are dead code and were not touched. The live mega panel is an `absolute top-full`
child of the sticky `<header>`, opened by `onMouseEnter` / `onFocus` on each `<li>` in
`openSection()`.

**Root cause:** the panel's "Search this section" `<input>` carried `autoFocus`. Every hover mounted
that input and the browser scrolled it into view, so the page jumped upward (and jumped again after
each close/reopen, since the panel unmounts on `schedulePanelClose()`). `autoFocus` belongs in the
**search modal** (`fixed inset-0`, opened by an explicit click / ⌘K) — there it cannot move the
document and is correct. It does not belong in a hover panel.

**Fix:** removed `autoFocus` from the mega-panel input at `SiteChrome.tsx` (the search modal's
`autoFocus` is retained). Added an inline `CHANGE` comment. Keyboard users still reach the field by
Tab; hover users no longer have focus stolen or the page moved.

**Also considered, deliberately not changed:** `scroll-smooth` on the mobile drawer applies only to
that overlay's own scrolling, and the old in-flow drawer scroll-anchoring jump was already fixed on
2026-11-27 (recorded in `ARCHITECTURE.md` §3). No scroll handler exists in `SiteChrome`; the
scroll-based hide/show in `Productbar.tsx` is not mounted anywhere.
