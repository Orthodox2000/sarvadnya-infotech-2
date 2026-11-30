# 2026-11-30 — All pending commits documented and pushed to `origin`

## Ask

Owner: *"docuemtn all comit and push origin"* — document the full pending batch and
push it to `origin`.

## Scope

Six local `main` commits were ahead of `origin/main`. Each already had its own detail
file, `docs/HISTORY.md` headline, daily-log section and tracker row; this record is the
single inventory that ties them together before the push.

| Commit | Subject | Detail file | Tracker |
| :--- | :--- | :--- | :--- |
| `612ad4a` | Rework Products hover menu and rebrand cloud backup entry | `2026-11-30-products-hover-centred-two-column-cloud-backup.md` | `(175)` |
| `a83feb6` | Point Sara help at Expert Support and soften casual replies | `2026-11-30-sara-expert-support-and-casual-replies.md` | `(176)` |
| `5a677e2` | Audit full news corpus and add support-quality article | `2026-11-30-news-corpus-validation-and-support-article.md` | `(177)` |
| `a63cebf` | Convert every news headline to question form | `2026-11-30-all-news-headlines-question-style.md` | `(178)` |
| `669528b` | Rebrand TallyDrive as I Have U Cloud Backup | `2026-11-30-ihaveu-backup-rebrand.md` | `(179)` |
| `61706f9` | Remove I Have U name; restore TallyDrive and Cloud Backup Solution | `2026-11-30-ihaveu-name-removed.md` | `(180)` |

`669528b` is kept in the history for accuracy but was superseded by `61706f9` later the
same day: the owner withdrew the "I Have U" name. The net public state after the batch
is **TallyDrive** for the paid product, **Cloud Backup Solution** for the service page,
whole-computer backup with AES-256/RBAC/MFA emphasis and no pricing copy on the backup
page. URLs, slugs, SKUs, ids, destination keys, DB prices and numeric facts unchanged.

## Verification already performed across the batch

- Live news corpus seeded and verified repeatedly: final `node scripts/seed_news.mjs`
  **0 inserted / 3 updated / 20 unchanged / 0 removed / total 23**, and
  `node scripts/news-seed-verify.mjs` **39 passed / 0 failed**.
- Sara guard regression updated for the Expert Support footer; no build, dev server,
  typecheck or general suites (standing single-pass owner directive).
- Repository grep confirms no `I Have U` / `i have u` remains in frontend, `lib/`,
  `scripts/` or seed copy.

## Push

Target: **`origin`** only, `git push origin main` (owner's explicit instruction).
The unrelated, still-uncommitted WhatsApp / brochure / email / settings edits and the
untracked `docs/.~lock.utm-links.md#` file are deliberately **not** part of this batch.
`secondary` was not pushed.
