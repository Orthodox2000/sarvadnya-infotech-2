# 2026-12-02 — Submission blocklist, careers application status, and Tally caps cleanup

## Owner request

> "rechekc and alsow  need t improve gsc indexing for word tally as it is in short caps, think and implement wherever possbile. and recjeck all cahngs amde today, and docuemnt and daily log, run build xcommit and push"

Context from same day: block reported fake/spam contact submissions without wasting emails, mark the current last 2 fake submission items, and show careers account users whether they have applied for any positions.

## What changed

### 1. Contact submission blocklist (spam/bot guard)

- **`lib/submission-blocklist.ts`** (new): normalizes contact numbers to digits (last 10 for NANP/IN-style matching), loads `submission_blocklist` collection with 60s in-memory cache, exposes `isBlockedSubmissionContact`, `blockSubmissionContact`, and `clearBlockedSubmissionContactsCache`.
- **`app/api/contact/route.ts`** and **`app/api/email/submit/route.ts`**: before sending, resolve normalized contact and check blocklist. Blocked submissions are still saved for audit with `blocked:true`, `blockedReason:'blocked-contact'`, `contactNormalized`; no `sendEmailDirect()` is called; API returns generic success (`saved:true, sent:false, blocked:true`) so bots do not learn which numbers are filtered. Existing ignore-list and rate-limit behavior unchanged.
- **Prod DB (already applied during session)**: `submission_blocklist` upserted contact `6312969962` (reason "Spam/bot marketing submission reported by owner (same number, false content, 2 submissions in 24h)", source `manual-owner-report`). Two fake `form_submissions` marked but not deleted: `6b0f96f4bd40fcb8959f2658` (2026-12-02T03:56:36.722Z, Brandon Lee, brandon.j.lee@team.amberstead.co, 94.194.106.202, destination `contact`) and `6b0de79ea8a8a29c70ccee3aa2` (2026-11-30T21:16:14.514Z, Heather Jones, heather.c.jones@team.mossdrift.co, 109.65.49.158, destination `contact`) with `blocked:true, blockedReason:'blocked-contact-retroactive', spam:true, spamReason:'owner-reported-fake-marketing', reviewedAt`. Their original emails were already sent before the fix.

### 2. Careers application status

- **`app/api/auth/careers/me/route.ts`**: returns `applications` for the signed-in candidate by case-insensitive email match against `job_applications` (supports `job_id/jobId`, `job_title/jobTitle`, `appliedAt/createdAt`), sorted newest-first, limited to 50, deduped by job+title. Lookup is non-blocking; account still loads on failure.
- **`app/components/careers/CareersAuthProvider.tsx`**: exposes `applications: CareersApplicationSummary[]` and `refreshAuth()`; initial load and refresh use `cache: 'no-store'`; sign-out clears applications.
- **`app/components/careers/IdCard.tsx`**: adds "Applications" section showing count, "You have not applied for any positions yet." when empty, or a list of applied positions with applied date.
- **`app/(site)/careers/careers-client.tsx`**: passes `applications` to `IdCard` and calls `refreshAuth()` after `QuickApplyModal` closes so a newly submitted application appears without full reload.
- **`app/(site)/careers/profile/page.tsx`**: loads `applications` from `/api/auth/careers/me` and passes to `IdCard`.

### 3. GSC/indexable "Tally" caps cleanup

- **`app/components/modules/TallyChrome.tsx`**: visible footer label changed from `TALLY MAIN` to `Tally Main` (indexable/visible UI text; proper case).
- **`lib/sara-catalog.mjs`**: Sara prompt/catalog heading changed from `TALLY SHOP - ...` to `Tally Shop - ...`.
- Scanned for other indexable all-caps `TALLY` tokens in app/lib; remaining matches were internal chat prompt instructions/comments or non-indexable docs, not GSC-facing page content.

## Verification / recheck

- Reviewed diffs for blocklist routes: blocked path saves audit record, returns generic success, and exits before `sendEmailDirect`; no destination path in contact route still only sends ack when not blocked.
- Reviewed careers flow: `/me` escapes regex, dedupes, is non-blocking; provider refreshes after apply modal close; profile and careers card both receive applications.
- `git diff --check` clean for touched files. No build/dev server started during code changes per AGENTS §3 until explicitly requested; build run requested by owner as final step.
- DB mutations for the two reported fake submissions and blocklist entry were already applied in production during the earlier session; this commit contains code + docs only.

## Files

- `lib/submission-blocklist.ts`
- `app/api/contact/route.ts`
- `app/api/email/submit/route.ts`
- `app/api/auth/careers/me/route.ts`
- `app/components/careers/CareersAuthProvider.tsx`
- `app/components/careers/IdCard.tsx`
- `app/(site)/careers/careers-client.tsx`
- `app/(site)/careers/profile/page.tsx`
- `app/components/modules/TallyChrome.tsx`
- `lib/sara-catalog.mjs`
- `docs/HISTORY.md`
- `docs/history/2026-12-02-blocklist-careers-status-and-tally-caps.md`
- `daily logs/2026-12-02.md`
- `daily logs/excel logs.csv`
