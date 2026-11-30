# 2026-11-30 — Every live news headline converted to question form

## Ask

Owner: *"convert all news headlines from taks to question similar to how to lock datain tallyprime type"*.

## Scope and decision

All **23 active seeded articles** (`posts` in `scripts/seed_news.mjs`) now use the
question style of `how-to-lock-data-in-tallyprime`: `How to ...` for task guides, and
`What / Why / Which ...?` for explanatory posts. Both the visible `title` and the short
`seoTitle` were rewritten. The 15 headlines in the committed `STATIC_NEWS` ticker snapshot were
updated to match their articles exactly.

Deliberately unchanged: slug (public `/news/<slug>` contract, sitemap, JSON-LD), date, category,
description, tags, FAQs, body copy, `link` and all retired posts in `ALL_POSTS`. No new fact,
price, rating, testimonial or promise was introduced by the retitle.

Notable rewrites (full map is in the seed file diff):

- `Tally TSS Renewal 2026: ERP 9 Renewals Discontinued, What Now` → **How to Renew Tally TSS in 2026 After ERP 9 Renewals Stopped**
- `TallyDrive Cloud Backup: Why Every Mumbai and Navi Mumbai Business Needs It` → **Why Do Mumbai Businesses Need TallyDrive Cloud Backup?**
- `TSS in Tally: What It Means, Why It Expires, and How to Renew` → **What Does TSS Expiry Mean in Tally, and How to Renew?**
- `Document Management System in TallyPrime: Find Documents in Seconds` → **How to Find Documents in Seconds in TallyPrime**
- `Best Tally Support: 15-Min Response, 150+ Daily Fixes` → **Why Choose Our Tally Support? 15-Min Average Reply, 150+ Daily Fixes**

Four headlines were already in question/how-to form (`how-to-check-tss-expiry-date-tallyprime`,
`how-to-renew-tally-tss-offline`, `how-to-lock-data-in-tallyprime`,
`how-to-add-gst-number-in-tally-erp-9`) and were left as the reference style; their `seoTitle`
was normalised only where it was not already a question.

## Verification actually run (explicitly requested work)

- `scripts/news-seed-verify.mjs` gained two read-only checks: every **live title** must equal the
  seed `title`, and every ticker headline must equal the seeded headline. The two pinned
  title assertions (TSS expiry, DMS) were updated to the new questions.
- Pre-seed run: 19 stale live titles were reported — exactly the posts whose headline changed.
- `node scripts/seed_news.mjs` on the live cluster: **0 inserted, 20 updated, 3 unchanged, 0
  removed, total 23**. The seed compares `title` and `seoTitle`, so both propagated.
- Post-seed run: **39 passed / 0 failed**.
- ASCII, unique-`seoTitle` and title-length assertions were checked over all 23 posts: 0 issues.
- No build, dev server, typecheck or general suites were run (single-pass owner directive).

## Deployment note

The live cluster has the new titles, but the public article pages remain behind the 6-hour
`getNews()` Data Cache until a deploy or an authorised `POST /api/revalidate` with
`tags: ["news"]` runs. No `REVALIDATE_SECRET` exists on this machine, so none was requested.

## Records

`docs/HISTORY.md` headline, `daily logs/2026-11-30.md` §7 and tracker row `(178)`.
