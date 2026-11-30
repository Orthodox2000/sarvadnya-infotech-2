# 2026-11-30 — TallyDrive rebranded as "I Have U" Cloud Backup Solution

> **SUPERSEDED later the same day.** The owner withdrew the name ("remove i have u,
> its not prduct or anthing"). The real product names are restored in
> `docs/history/2026-11-30-ihaveu-name-removed.md`; only the wider backup/encryption
> and no-pricing copy from this pass was kept.

## Ask

Owner: *"tallydirve we are now rebranding to name i have u, we are not just tally data backup,
we backup everuyting including local files into backup abnd dont mention pricing, but add
information you see fit and focus on encruption as its similar to nosky backup"*.

Confirmed choices: menu label stays **Cloud Backup Solution** with the new name on the page;
rebrand **all public mentions**; **remove pricing copy** but keep the already-published
**AES-256 / RBAC / MFA** facts.

## Decision

- Public name is **I Have U Cloud Backup**. It is presented as backing up the **whole
  computer** — Tally company data, documents and other local files — not just TallyPrime
  data. Encryption leads the story: AES-256 in transit and at rest, RBAC, MFA, 1-click
  restore and isolated cloud vault. A comparison to the encrypted-backup approach used by
  solutions like NoSky is included because the owner described the product that way.
- **Unchanged on purpose:** every URL and slug (`/products/tallydrive`,
  `/cloud/backup-for-tally`), internal ids and destination keys (`tallydrive`,
  `backup-for-tally`, `tp-backup`), the cart SKU `tallydrive-extra-storage-1yr`, all numeric
  facts (1 GB / 3 GB / 90 days / 7 versions / AES-256) and the DB-driven price used at
  checkout. This keeps deep links, schema rules and checkout intact.
- The Products mega-menu label stays **Cloud Backup Solution**; its description now says
  AES-256 encrypted whole-computer backup (the old "from as little as 10 GB at a very
  reasonable cost" pricing promise is gone).
- `/cloud/backup-for-tally`: the hidden **Pricing** section was deleted, the nav tab became
  **Talk to Us**, and both "Get Pricing" buttons now scroll to the inquiry form. No price
  wording remains in the page copy.
- `/products/tallydrive`: the `@1,200` FAQ answer became a non-price answer; the table and
  Buy Now remain functional because the sellable extra-storage SKU was explicitly to be
  left untouched.

## Files touched (public copy only)

Navbar, footer, search, cart drawer, homepage hero, cloud hub, AWS/Windows/TallyCloudAccess
cross-links, do-more hub, find-solution, TSS/Silver cross-links, news chip, both page
layouts' SEO metadata, site layout/keyword metadata, static FAQ content, Sara catalogue and
offline topics, the Ask Sara route prompt, form-destination labels, catalogue display names,
and the news seed (title, SEO title, tags, description and body name mentions).

`WEBSITE_CONTENT_SOFT_COPY.md`, old monthly reports and historical docs keep their old
product names as historical/internal records; they are not served to visitors.

## Verification actually run (explicitly requested work)

- `node scripts/seed_news.mjs` on the live cluster: **0 inserted, 3 updated, 20 unchanged,
  0 removed, total 23** — the renamed article plus the two other posts whose body mentioned
  the old name.
- `node scripts/news-seed-verify.mjs`: **39 passed / 0 failed**, including live-title-equals-seed
  and ticker-title-equals-seed checks.
- No build, dev server, typecheck, lint or general suites were run (single-pass owner directive).
- The live cluster has the new names; public pages still need a deploy or an authorised
  `POST /api/revalidate` with the relevant tags because of the six-hour `getNews()` cache.

## Records

`docs/HISTORY.md` headline, `daily logs/2026-11-30.md` §8 and tracker row `(179)`.
