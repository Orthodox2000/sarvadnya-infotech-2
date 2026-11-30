# 2026-11-30 — "I Have U" name removed; real product names restored

> **Supersedes** `2026-11-30-ihaveu-backup-rebrand.md`. That record is kept for audit
> accuracy, but the name introduced there is no longer in public use.

## Ask

Owner: *"remove i have u, its not prduct or anthing"* — "I Have U" is not a product
or a brand and must not appear on the site.

## Decision

- **Removed every public occurrence** of `I Have U` / `i have u` from the frontend:
  navbar, footer, search API, cart drawer, homepage hero, cloud/do-more/find-solution
  pages, TSS and Silver cross-links, both backup pages and their SEO metadata, the
  static FAQ content, Sara's catalogue/topics/guard/Ask-Sara prompt, form-destination
  labels, catalogue display names and the news seed.
- The **real names are back**: the paid product is **TallyDrive** again (page H1,
  breadcrumb, image alt, FAQs, CTAs, schema `itemOffered`, plan/catalogue names, cart
  labels), and the informational service page is **Cloud Backup Solution** — the
  agreed menu label — with no invented brand name layered on top.
- **Kept from the previous pass, because the owner only withdrew the name:**
  the widened whole-computer story (Tally data **plus local files**, documents and
  application data), the AES-256 / RBAC / MFA / 1-click-restore encryption emphasis,
  the NoSky-style comparison and the **no-pricing copy** on the backup page.
- The news article `tallydrive-cloud-backup` is retitled **"Why Do Mumbai Businesses
  Need Cloud Backup?"** (SEO title "Why Cloud Backup?"); question form preserved.
  Slugs, URLs, SKUs, ids, destination keys, DB prices and numeric facts unchanged.

## Verification actually run (explicitly requested work)

- `node scripts/seed_news.mjs` on the live cluster: **0 inserted, 3 updated, 20
  unchanged, 0 removed, total 23**.
- `node scripts/news-seed-verify.mjs`: **39 passed / 0 failed**, including
  live-title-equals-seed and ticker-title-equals-seed.
- Repository grep for `I Have U|i have u` now returns only historical `docs/` records
  and unrelated 2026-10-15 "i have update logo" log text — no frontend, `lib/`,
  `scripts/` or seed match remains.
- No build, dev server, typecheck, lint or general suites (single-pass owner directive).

## Records

`docs/HISTORY.md` headline, `daily logs/2026-11-30.md` §9 and tracker row `(180)`.
