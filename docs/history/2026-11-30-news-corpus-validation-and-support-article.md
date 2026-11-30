# 2026-11-30 — News corpus validation, missed posts seeded, and a support-quality article

## Ask

Owner: *"validate if all news artivels are seened or added in array importantly regarding some i
asked today, also create one about our support being best with 15 minutes respose time average and
handle 150+ query resolution per day"*, then *"and give parar of all work done today"*.

## Finding

`scripts/news-seed-verify.mjs` passed its older fixed-batch assertions but did **not** check the
whole seed array. After extending it to compare every exported `posts` slug and every
`STATIC_NEWS` ticker slug against the live `news` collection, three articles were found in the
array/ticker but **missing from the database**:

- `tallyprime-server-for-msme-teams` (asked earlier today)
- `tally-hrms-software-for-msme` (asked earlier today)
- `why-our-tally-support-stands-out` (the new article below)

The two 2026-11-28 import guides were already live. The miss was a sync problem, not a content
problem: the code array and ticker were correct, but `node scripts/seed_news.mjs` had not been
re-run after those entries were added.

## Changes

| File | Change |
| :--- | :--- |
| `scripts/seed_news.mjs` | New ASCII-only post `why-our-tally-support-stands-out` ("Best Tally Support: 15-Min Response, 150+ Daily Fixes"). Owner supplied both figures: average first response around 15 minutes and 150+ queries resolved daily. AMC stays separate as the priority-support plan; Expert Advice is the non-AMC route. Official WhatsApp `+91 93210 28664` used in the CTA. Header comment records the addition. |
| `lib/static-site-content.ts` | New support headline leads the committed ticker snapshot; the slug is in the seed array, so the ticker cannot point at a dead URL. |
| `scripts/news-seed-verify.mjs` | Now read-only **whole-corpus** verification: unique seed slugs, every exported seed slug live, ticker parsed, every ticker slug present in the seed array and live, and a named check for the recent owner-requested posts. Still never writes. |
| Live `news` collection | `node scripts/seed_news.mjs` run against the live cluster: **3 inserted, 6 updated, 14 skipped, 0 removed, total 23**. The three missing posts above are now present. |

## Verification actually run (explicitly requested)

- Before seeding: 34 passed / 3 failed — exactly the three missing slugs named above.
- After seeding: `node scripts/news-seed-verify.mjs` -> **37 passed / 0 failed**.
- Live URL probe: old slug `/news/tally-tss-expiry-meaning` returns 200; the three new slugs still
  return 404 on the deployed site because `getNews()` is held in a **6-hour Data Cache**
  (`CACHED_CONTENT_SECONDS`) and this machine has no `REVALIDATE_SECRET` for
  `POST /api/revalidate`. This is a cache/deploy boundary, not missing data. A push/deploy or an
  authorised revalidation with `tags: ["news"]` will make them render. No secret was requested or
  printed.
- No build, dev server or typecheck was run. Only the two news scripts were executed because the
  owner explicitly asked for validation.

## Owner-ready paragraph for today

Today we updated the official Instagram and Facebook profiles across the site, email templates,
SEO, settings and both live databases, then verified the production build and full test suite and
pushed both remotes. We fixed the navbar so hover panels open under the hovered option, reworked the
Products menu into balanced centred columns with Silver, Gold and Server together, and rebranded
TallyDrive Backup as Cloud Backup Solution for full-computer incremental backup. We changed Ask
Sara and Learn Sara to recommend Expert Support instead of AMC support while leaving AMC itself
unchanged, added a quiet Expert Support link to the bottom of every Ask Sara reply, and made the
assistant warmer so casual questions get a real answer without weakening the no-code and
no-invented-facts guards. Finally, we audited every news article, found three that were in the code
array but not yet in the live database, seeded them, added a new support article covering our
15-minute average first response and 150+ daily query resolutions, and extended the verification
script so a future missed seed is caught immediately.

## Records

`docs/HISTORY.md` headline, `daily logs/2026-11-30.md` §6, and tracker row `(177)`.
