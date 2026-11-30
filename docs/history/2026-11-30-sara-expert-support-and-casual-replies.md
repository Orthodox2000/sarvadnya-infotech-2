# 2026-11-30 — Sara points to Expert Support, and casual answers are allowed to be helpful

## Ask

Owner: *"finally replace amc supprot in ask sara and learn sara to expert support one on
services. keep AMC as it is but when ask sara replies, wt bottom show expert support link.
nextly is too strict, it can answer some casually and give some help instead of being so
strict"*.

## What shipped

| File | Change |
| :--- | :--- |
| `app/api/chat/route.ts` (Ask prompt) | "Offer our AMC team" → "offer our expert team: `[[Expert Support|/services/expert-advice]]`"; complaints now offer Expert Support; both site maps gained `Expert Support: /services/expert-advice`. AMC itself remains in the map and catalogue — only the *support* recommendation changed. |
| `app/api/chat/route.ts` (Learn prompt) | The two "our support team / our team will guide them" fallbacks for an unknown menu or a failed step now offer `[[Expert Support|/services/expert-advice]]`. |
| `app/api/chat/route.ts` (soft tone) | New prompt lines in both Ask and Learn: small talk, jokes and general questions get a real, light answer first; Sara must not turn every reply into a product question or a lesson structure, and does not need to force a CTA because the footer link is added by code. Greetings no longer open with a team-size question and thanks no longer ends with a product reminder. No factual-safety or no-code rule was weakened. |
| `app/api/chat/route.ts` (`finalizeReply`) | Every **Ask Sara** reply (online, offline fallback and guard replacements) ends with a separate `[[Expert Support|/services/expert-advice]]` paragraph. Skipped for Learn Sara so lessons keep their check-your-understanding question last, and skipped when the link is already present so there is no duplicate button. Appended **after** the guard: the Expert Support link is a help link, not a product pitch, so the off-topic strip still removes forced product buttons. |
| `lib/sara-guard.mjs` | The deterministic unknown-error replacement is warmer ("Happy to help — I can't tell the cause from the message alone…") and links Expert Support instead of AMC. The ban on invented causes, expansions and menu paths is unchanged. |
| `lib/sara-topics.ts` | Four AMC-support answers (intro, setup, error, teaching error) now offer Expert Support. The four last-resort generic replies no longer interrogate every visitor about their business; greeting and thanks answers no longer qualify the visitor or pitch a product. They answer casually and offer help. |
| `scripts/sara-guard-test.mjs` | The factual-safety regression now asserts `/services/expert-advice` instead of `/services/amc`. |

## Why / non-negotiables kept

The owner did not ask to remove or rename the AMC service page, its nav entry, its catalog
entry or its SEO copy — those are untouched. The change is scoped to what *Sara recommends*
when a visitor needs help. The hard guard rules (no code, no invented error facts, neutral
discount answers, one-line discovery questions for custom builds, no forced pitch on a pure
off-topic answer) all remain; only the wording and the new help link became less rigid.

## Scope / verification

No build, dev server, typecheck or check suite was run per the §3 single-pass directive
(the owner did not request verification). Records: `docs/HISTORY.md` headline,
`daily logs/2026-11-30.md` §5 and the tracker.
