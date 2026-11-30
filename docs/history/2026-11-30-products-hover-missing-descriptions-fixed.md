# 2026-11-30 — Products hover: descriptions added to Silver, Gold, Cloud Access and TallyCapital

## Ask

Owner: *"why doesnt tallyprime silver, gold, cloud access and tallycapital have short
description for hover, coz for cloud access and capital, it looks weird empty area
instead of serial presentation"*.

## Cause

`SiteChrome.tsx` builds the Products panel through `menuItemsById()`, which lifts
nested entries out of `lib/product-nav.ts` and copies `sub.description` into the
item's `desc`. The renderer only prints `desc` at depth 0. Those four entries were
defined as bare `{ id, label, href }` leaves under **TallyPrime Products** and
**Do More with Tally**, so `desc` was `''` and each row rendered as a label with an
empty block beneath it. TallyDrive Backup had the same gap in the source even though
the panel currently overrides its description inline.

## Fix

Added short descriptions in the single catalogue source, `lib/product-nav.ts`, drawn
from each page's own on-page/SEO copy — no invented facts, prices or promises:

- **TallyPrime Silver** — single-user billing, inventory and tax compliance on your own computer.
- **TallyPrime Gold** — multi-user, same live data across the LAN.
- **Tally Cloud Access** — same TallyPrime screens from any device on AWS, Oracle or Windows Server.
- **TallyDrive Backup** — encrypted backup of Tally data and local files with 1-click restore.
- **Cloud Backup Solution** — AES-256 encrypted whole-computer backup with 1-click restore.
- **TallyCapital** — MSME loan eligibility and lender offers from inside TallyPrime.

Every item in both Products columns now carries a description, so the rows line up in
the same label + one-line-desc rhythm. Hrefs, ids, order and column split unchanged;
the mobile drawer is unaffected (it renders compact labels only).

## Verification

Owner asked for a build test first. `npm run build` (Next 15.5.29, `cpus: 1`) initially
failed on an **unrelated, still-uncommitted** WhatsApp edit in
`app/(site)/modules/ModulesPageClient.tsx`: a `{/* ... */}` JSX comment had been placed
inside a ternary expression, which is not a valid expression there. The comment was
moved above the ternary (copy unchanged); that file and the rest of the WhatsApp /
brochure / email / settings batch remain local and out of this commit.

Re-run: **build passed** — compiled in 48 s, lint/type check clean, **176/176 static
pages generated**, no route errors. The hover fix itself is data-only in
`lib/product-nav.ts`; no URLs, SKUs, IDs or prices touched. No dev server or UI probe
was run.
