# 2026-12-24 — TallyPrime Edit Log vs regular TallyPrime: Insights lesson + short news article

**Date:** 2026-12-24
**Area:** Public site — Tally Insights (`lib/learn-tally-curriculum.ts`), Tally Insights markdown images (`app/components/TallyInsights/MarkdownBody.tsx`, `scripts/seo-cta-test.mjs`), screenshots (`public/images/insights/tally-edit-log-screen.webp`, `tally-edit-log-reports.webp`), news (`scripts/seed_news.mjs`, `lib/static-site-content.ts`), Sara catalogue (`lib/sara-catalog.mjs`, `scripts/sara-catalog-test.mjs`), docs.

## 1. Request and source

Owner asked for a new Tally Insights explainer comparing **TallyPrime Edit Log Release** with **regular TallyPrime**, using the supplied Tally audit-trail copy, screenshots from `https://tallysolutions.com/tally/audit-trail-in-tallyprime/`, clear/specific wording, 2-3 engaging examples, plus a shorter companion news article and a list of what to do outside the repo for the update.

Facts used are the owner-supplied Tally audit-trail content:
- TallyPrime's edit log maintains edit logs for each transaction with date and time of each change, the user name, and deleted transactions; it also tracks accounting ledgers, accounting groups, stock item masters and company masters. Modified transactions can be compared with a previous version, and reports can filter/sort edited and deleted transactions.
- MCA notification: audit trail rule in accounting software was planned for April 2022 and deferred; from **1 April 2023**, companies under MCA purview using accounting software must keep an edit log of every transaction with changes, capture change dates, and ensure the edit trail cannot be disabled.
- **TallyPrime Edit Log Release** = edit log enabled by default, no option to disable. **Regular TallyPrime** = edit log off by default, can be enabled/disabled based on business needs. All features/capabilities are the same; same TallyPrime license at no extra software cost.
- MCA-governed entities: Private Limited, Public Limited, One Person Companies (OPCs), Section 8 (Not-for-Profit), Government Companies, Nidhi Companies. Exempt entities: Sole Proprietorship, Partnership Firm, LLP.
- Enable in regular TallyPrime: Alt+K (Company) > Alter > F12 (Configure) > enable Set Edit Log Applicability > set Enable Edit Log to Yes. New company: follow from F12 configuration onwards. Edit Log Release: install and load company data; edits are captured automatically.
- Operational notes: company data grows faster because every modification creates a new version history; migrating to Edit Log switches automatic voucher numbering to Automatic (Manual Override) so backdated insertion/deletion does not trigger cascading edit logs.

## 2. TallyPrime screenshots used

Downloaded from the Tally audit-trail page and converted to WebP for the site:
- `public/images/insights/tally-edit-log-screen.webp` — TallyPrime Edit Log table (Version, Activity, Username, Date & Time; Version 1 Created user-1 → Version 4 Deleted Admin). Used as **Example 1** in the lesson.
- `public/images/insights/tally-edit-log-reports.webp` — TallyPrime Report Details > Type of Vouchers filter (All Vouchers (Altered & Non-Altered), Altered Vouchers, Non-Altered Vouchers).

`MarkdownBody` previously hardcoded `width={1122} height={1402}` for every markdown image. It now uses an `IMAGE_DIMENSIONS` map with the original 1122×1402 default and exact dimensions for the two wide screenshots (1183×345 and 982×351), so the images reserve the correct aspect ratio (no CLS jump). `scripts/seo-cta-test.mjs` was updated to assert the default map plus the two screenshot entries.

## 3. Tally Insights lesson

Added to `lib/learn-tally-curriculum.ts` under `tallyprime-releases` (order 3):
- **Slug:** `tallyprime-edit-log-vs-regular-tallyprime`
- **URL:** `/tally-insights/tallyprime-releases/tallyprime-edit-log-vs-regular-tallyprime`
- **Title:** "TallyPrime Edit Log vs Regular TallyPrime: What Is the Difference?"
- **SEO title:** "TallyPrime Edit Log vs TallyPrime" (33 chars)
- **SEO description:** 154 chars.
- **Structure:** quick core difference → what the edit log tracks → Example 1 (reading the screenshot table) → report filters → MCA audit trail requirement → exact comparison table → which entity needs which release → Example 2 (Pvt Ltd changes a sales invoice after GST filing; trail cannot be disabled) → Example 3 (LLP enables the edit log only for an internal review) → how to manage the audit trail in both releases → operational notes (data size, voucher numbering) → which one to use → 5 FAQs → contact CTA.
- Section `tallyprime-releases` SEO description/keywords updated to include `tallyprime edit log`, `tallyprime edit log release`, `tallyprime audit trail`.
- ASCII-only verified; no invented rules/prices/dates.

## 4. Short news article

Added to `scripts/seed_news.mjs` and `STATIC_NEWS` (`lib/static-site-content.ts`):
- **Slug:** `tallyprime-edit-log-or-regular-which-release`
- **Title:** "TallyPrime Edit Log or Regular TallyPrime: Which Release Do You Need?"
- **SEO title:** "Edit Log or Regular TallyPrime?" (31 chars); description 153 chars.
- **Date:** December 24, 2026; category TallyPrime Release; links to the full lesson via `link` (`/tally-insights/tallyprime-releases/tallyprime-edit-log-vs-regular-tallyprime`).
- **Content:** shorter version (~330 words) covering the core difference, what is tracked, which release is for whom, one concrete example, how to enable, and the voucher-numbering migration note; 3 FAQs.
- Live seed run: **inserted 1, updated 0, skipped 26, total 27 news documents**; `test:news-verify` **39/0** (27 seeded slugs live, 19 ticker slugs live, all titles matching).

## 5. Sara catalogue

`lib/sara-catalog.mjs` gained the `tallyprime-releases` section (14 sections total) and the new lesson (18 lessons total); hub detail updated. `scripts/sara-catalog-test.mjs` updated to expect 18 lessons / 14 sections. All Sara suites pass.

## 6. Verification

- `npm run typecheck` exit 0.
- `check:h1`, `check:alt`, `check:seo`, `check:schema`, `check:insights-svg` — PASS.
- `test:seo-cta` 12/12, `test:sara-catalog` 43/43, `test:sara-local` 53/53, `test:sara-guard` 95/95, `test:news-verify` 39/0, `security:check` — ALL PASSED.
- `npm run build` exit 0. The first rebuild reused the previous 6h news data-cache entry (26 posts), so `.next` was cleared and rebuilt: the lesson HTML (`tally-edit-log-vs-regular-tallyprime.html`), the news HTML (`tallyprime-edit-log-or-regular-which-release.html`), both screenshots and comparison content are present, and the sitemap includes both new URLs. The news HTML contains the link to the full lesson.
- No admin-repo change required for this content update (admin panel reads the shared news/celebrations data; the new lesson is static in the public repo).
- Changes were not committed/pushed in this pass (no push was requested).
