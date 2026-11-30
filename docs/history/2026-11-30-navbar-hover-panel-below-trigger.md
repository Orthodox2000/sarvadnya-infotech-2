# 2026-11-30 — Navbar mega panel opens below the hovered option, not in the header centre

## Ask

Owner: *"also navbar dont show hovred contentn in center , kept hovered content below the
option a add this change as well"*.

## What changed

`app/components/SiteChrome.tsx` previously rendered the single mega panel with
`left-1/2 … -translate-x-1/2`, i.e. centred on the whole header regardless of which
nav option was hovered. It now opens **under the trigger**:

- `headerRef` on the `<header>` and a `navItemRefs` map on the desktop `<li>` triggers.
- `openSection(section)` measures the trigger against the header
  (`getBoundingClientRect()`), aligns the panel's left edge with the option and clamps
  it to `[0, headerWidth − panelWidth]`. The same width ratios are used as before
  (50% for Services / About Us, 60% for the other sections), so the clamp matches the
  rendered width on ultra-wide screens too.
- The panel keeps `absolute top-full`; `left` comes from the clamped state and the
  `-translate-x-1/2` class is gone. No inline `transform` is set, so the existing
  `dropdown-enter` translateY fade animation still runs.
- The 180 ms hover-intent close timer (added earlier the same day) stays: the panel
  is now directly below the option, but the small gap between trigger and panel still
  needs the grace period.

## Why

The centred panel made the hovered option and its content visually disconnected — the
pointer was at the right-hand end of the header while the menu appeared in the middle.
Anchoring it to the option fixes that. The clamp is required by the §2.7 no-horizontal-overflow
floor: a naive `left-0` on the last item ("About Us") would push a 50%-wide panel past
the right edge of the viewport.

## Later the same day — Products exception

The owner then asked to *"keep product hover in center, only that one"*. Products is now the
sole exception: `openSection()` computes its centre as a numeric `left` so the
`dropdown-enter` translateY animation cannot undo it. Every other section still opens under
its trigger. The panel also gained `max-w-[1400px]` to match the inner wrapper, so wide
screens no longer leave empty gutters. See
[2026-11-30-products-hover-centred-two-column-cloud-backup.md](2026-11-30-products-hover-centred-two-column-cloud-backup.md).

## Verification / scope

Per §3 (single-pass directive) no build, dev server, typecheck or check suite was run for
this change; the owner did not request one. Only this file was edited — no other site,
email or nested-admin file is affected, and there is no live-data dependency. Documented
here, in `docs/HISTORY.md`, `daily logs/2026-11-30.md` and the tracker.
