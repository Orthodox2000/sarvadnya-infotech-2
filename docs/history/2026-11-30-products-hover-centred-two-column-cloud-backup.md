# 2026-11-30 — Products hover: centred two-column menu, Silver/Gold/Server on the left, Cloud Backup Solution on the right

## Ask

Owner: *"all is good except product page we dont see tallyprime gold, silver on left side along
wth server, do more with tally on right, and keep product hover in center, only that one. one
left side use tally products: silver, gold and server, then HRMS solutions , customised module
and tss renewal, and ensure no weird gaping, server is tally product and CRM implementation
below do more with tally"*, followed by: *"do more with tally we have tallydrive backup, rebrand
it as ... 'Cloud Backup solution' where you can keep the incremental backup of your entire
computer system and it can start with as less space as 10 GB at a very reasonable cost.
(please talk to Pranit sir for more details on this) and no tallydrive backup,"*.

## What shipped (`app/components/SiteChrome.tsx` only)

- **Products is the only centred hover panel.** `openSection()` computes the centre as a
  numeric `left`; `-translate-x-1/2` is not used because the `dropdown-enter` animation's
  `translateY(0)` would overwrite a transform-based centre after the animation finishes.
  All other sections still open below their own trigger.
- **No wide-screen gutters.** The panel now carries `max-w-[1400px]`, matching the inner
  wrapper, and the measured width in `openSection()` uses the same cap — otherwise the
  inner max-width left empty space inside a 60%-wide panel.
- **Left column — "Tally Products":** TallyPrime **Silver**, **Gold**, **Server** (server is a
  Tally product, not a separate category), then **HRMS Solution**, **Customized Ready
  Modules**, **TSS Renewal**. Silver/Gold were previously third-level children of
  "TallyPrime Products" and therefore not visible at a glance.
- **Right column — "Do More with Tally":** All Do More Solutions, Tally Cloud Access,
  **Cloud Backup Solution**, TallyCapital, Tally on Mobile, and **CRM Implementation** last.
  Both columns have six links, so the `lg:grid-cols-4` / `col-span-2` / `sm:grid-cols-2`
  layout ends in two even rows instead of a ragged one.
- **Rebrand:** the "TallyDrive Backup" and duplicate "Backup for TallyPrime" menu entries are
  gone. The single "Cloud Backup Solution" entry links to the existing full-system
  incremental backup page `/cloud/backup-for-tally` and describes it with the owner's words
  (entire computer system, from as little as 10 GB, very reasonable cost). No price figure was
  invented; "talk to Pranit sir" is an internal note and is **not** published as site copy.
- All links come from `lib/product-nav.ts` via id lookup (`findProductSub` / `menuItemsById`);
  no href or label was duplicated in the component. Menu-only label overrides are used for
  "Cloud Backup Solution" and "CRM Implementation"; the source data and the `/products/crm`
  page are unchanged.

## Why

The old single-column Products panel buried Silver/Gold under a group, mixed Tally products
with services and add-ons, and left a ragged empty row; its centred position was also being
silently cancelled by the animation transform. The two balanced columns make the sales
priority (Silver/Gold/Server) visible immediately while keeping add-ons and CRM in view.

## Scope / verification

Only `SiteChrome.tsx` and the records below changed — no live-data, email, SEO or nested-admin
edit. Per §3 (single-pass directive) no build, dev server, typecheck or check suite was run;
the owner did not request one. Records: `docs/HISTORY.md` headline,
`daily logs/2026-11-30.md` §4 and the tracker.
