# 2026-11-30 — Ask Sara: second-message abort and invented error facts

Owner report (live transcript + Vercel log, 30/11/2026 10:50–10:52):

> "ask sara is broken as second message gives error [chat] all AI attempts failed: { provider:
> \"groq\", model: \"openai/gpt-oss-120b\", status: undefined, code: undefined, message:
> \"Request was aborted.\" } ... the returned content is completely wrong, dont you validate,?
> never push our wrong information"

Transcript sequence: "Hello!" answered normally → "mav error" hit the all-providers-failed
path (visitor saw the canned "Quick checks" answer) → "it shows mav error on compay load, hwo
to fix" got a long invented answer: "MAV (Maximum Allowed Value)", "File > Open > Choose backup
file", "Data > Compress", "Gateway of Tally > Alt+R (TSS Renewal)", "F1 > Settings > License >
Manage License > F9" and a claim that AMC can repair a corrupted company file. None of that is
in our verified Tally documentation, and the prompt already forbade it.

## Root causes

1. **Abort misclassified.** groq-sdk wraps an aborted fetch in `APIUserAbortError` with message
   `"Request was aborted."`; its `name` is not `AbortError`. The route's catch only checked
   `err.name === 'AbortError' || 'TimeoutError'`, so the timeout fell into the generic branch
   and logged `status/code` undefined — hiding that our own 12 s timer had fired.
2. **Fast Groq model never tried.** `const model = idx === 0 ? PRIMARY_MODEL : FALLBACK_MODEL`
   only reaches `gpt-oss-20b` when a *second key* exists. With one key, the slow reasoning
   model (`gpt-oss-120b`) is the only attempt; a long second turn aborts and every attempt
   "fails".
3. **Factual rule was prompt-only.** `SALES_SYSTEM_PROMPT` said "if you are not sure, say so",
   but nothing deterministic checked the reply. The 2026-11-28 depth change made this worse:
   long answers with headings are now expected, so the model fills the space with plausible
   but invented menu paths.

### Found during the requested verification pass

 4. **Gemini is dead, so all traffic lands on Groq.** The effective key (env, `AQ.` prefix)
    returns `400 API_KEY_INVALID` via `x-goog-api-key` and `401` via `Bearer` / `?key=`.
    Per §5.4 only `ya29.` is an OAuth token, so the header choice was correct — the key itself
    is stale. Diagnosed read-only; no key value was printed or changed. A valid Gemini key is
    the one operational fix still needed (Gemini has no 8k TPM wall).
 5. **Groq's SDK sleeps through our deadline.** On a 429 the default `maxRetries: 2` honours the
    provider's `Retry-After` (measured **30 s**), and that sleep ignores our `AbortSignal`.
    The first probe took 30,268 ms and still 503'd — this was the literal "no delay" complaint.
 6. **Groq 429 is structural, not transient.** Two keys are configured but both belong to one
    org; the 8,000 TPM budget is org-wide. Each request spends ~6,000 tokens (~5,100 system
    prompt + ~1,100 history + completion), so a visitor's second message inside the same minute
    is rejected regardless of key/model rotation. The 503 was unavoidable on that path.

## Changes

| File | Change |
| :--- | :--- |
| `app/api/chat/route.ts` | New `isProviderAbort()` recognises `AbortError`, `TimeoutError`, `APIUserAbortError` and the `"Request was aborted."` message. Used in the Gemini and Groq catch blocks, so a timeout is logged as `code: 'timeout'` instead of three undefined fields. |
| `app/api/chat/route.ts` | Groq retry is now per key: try `gpt-oss-120b`, and on a timeout try `gpt-oss-20b` with the same key. Auth / rate-limit failures still move to the next key; `REQUEST_DEADLINE_MS` still caps the whole wait at 20 s. |
| `app/api/chat/route.ts` (prompt) | New `UNKNOWN ERRORS — NEVER GUESS` block in Ask Sara: never expand an error name, state a cause or invent a menu path; ask for the exact words and whether they appear while opening or after opening; no TSS for a non-TSS error; offer AMC only when the company will not open. Learn Sara's troubleshooting knowledge bullet got the same no-guessing rule. |
| `lib/sara-guard.mjs` | New deterministic `factual-safety` hard rule: an error-report question whose reply contains an invented cause (`usually means`, `most likely`, `Maximum Allowed Value`, MAV expansion) or volunteers TSS is replaced with a short verified-safe reply + `[[AMC Support|/services/amc]]`. Word-boundary regexes, TSS/licence questions exempt, so the real TSS topic is untouched. Runs after the no-code rule and before every other text rule. |
| `lib/sara-guard.d.mts` | `ConsultantGuardAction` gained `'factual-safety'`. |
| `lib/sara-topics.ts` | The two offline error answers no longer name unverified menu paths (`Data > Compress`, `Help > Troubleshooting > Data Integrity`); they ask for the exact message and offer the team. |
| `scripts/sara-guard-test.mjs` | Three regression cases pin the new rule: the live invented MAV answer is replaced, an ordinary error answer with no invented cause is untouched, and a genuine TSS renewal question keeps its TSS answer. |
| `app/api/chat/route.ts` (`callGroq`) | `new Groq({ maxRetries: 0, timeout: PROVIDER_TIMEOUT_MS })` — the SDK no longer sleeps for a 429 `Retry-After` behind our back. Only our 12 s controller and 20 s request deadline govern the wait. |
| `app/api/chat/route.ts` (`isProviderAbort`) | Also recognises `APIConnectionTimeoutError`; 429 no longer breaks the key loop (it is a rate limit, not a dead key), while 401/403 still do. |
| `app/api/chat/route.ts` (final response) | Imports `matchTopic` / `getFallbackResponse` from `lib/sara-topics.ts` and adds `offlineSafeReply()`. When all providers fail, the API now returns `200 { message, degraded: true }` with an instant, guard-checked offline answer instead of `503`. This is the same answer the widget used to compute in its own catch block, so direct API callers and the widget now agree. |
| `app/api/chat/route.ts` (logging) | The all-failures log line now says it served the deterministic offline answer, so a 429 is visible without looking like a total outage. |

## Later the same day — AMC references superseded

The owner then asked to keep AMC itself unchanged but to stop offering "AMC support" in
Ask Sara / Learn Sara. All Sara-side references (prompt, offline answers, guard's
factual-safety replacement) now point at the Expert Advice service on
`/services/expert-advice` instead of `/services/amc`; the no-guessing rule is untouched.
Ask Sara also appends a quiet Expert Support help link at the bottom of every reply.
See [2026-11-30-sara-expert-support-and-casual-replies.md](2026-11-30-sara-expert-support-and-casual-replies.md).

## Deliberately not done

- No attempt to supply a *correct* MAV fix: we have no published Tally documentation for it, so
  any specific step would be another guess. Asking for the exact message is the honest answer.
- No timeout increases. The 12 s / 20 s ceilings were set on 2026-11-28 to stop the
  "loads forever" report; the fast-model retry and the instant offline answer fix the failure
  without restoring a long wait.
- No Gemini key rotation or provider swap: the owner must supply a valid key. `AQ.` is not an
  OAuth token (§5.4), and both auth forms were tested read-only and rejected.
- The nested `sarvadnya-advanced/` fork was not touched (separate repo, rules and CRLF chat route).
- No deploy was performed — only a local production build and API probe.

## Verification (owner requested it on 2026-11-30)

| Check | Result |
| :--- | :--- |
| `npm run test:sara-guard` | 83 passed, 0 failed (including the three new factual-safety cases). |
| `npm run typecheck` | clean. |
| `npm run build` | clean — 174 static pages generated. |
| Direct `/api/chat` probe, 3 turns | `200` at 1403 ms / 1463 ms / 418 ms; no `503`, no 30 s wait. |
| Probe content check | No `Maximum Allowed Value`, `Choose backup file`, `Data > Compress`, `Alt+R` or `Manage License` in any reply; the full error report asks for the exact wording and offers AMC. |
| Log check | The one 429 still occurs (org TPM cap) but is logged as "serving deterministic offline answer". |

The remaining 429 is an **operational limit**, not a code defect: it now produces a fast, safe
answer instead of an error. Supplying a working Gemini key removes it from the primary path.

## Gemini key replaced (same day, owner-supplied)

- The owner supplied a new `AQ.` key. Verified **read-only** that it is a different key from the
  stale one (by hash, never printed) and that it returns `200 OK` via `x-goog-api-key` and
  `?key=`, while `Bearer` still returns `401` — consistent with §5.4.
- Updated the local `.env` (`GEMINI_API_KEY`, gitignored) and the Vercel project
  `sarvadnya-live` variable `GEMINI_API_KEY` in **Production + Preview**, type **Secret**, with
  `--force`. No key value was written to any tracked file or script.
- Env-only changes do not reach an existing deployment, so the exact pushed commit was rebuilt
  with `vercel redeploy <previous production deployment> --environment production`. New
  deployment `sarvadnya-live-75t6a7xsr-...` was aliased to `https://sarvadnyainfotech.com`.
- **Live production probe** (3 turns, same transcript as the local one): `200` at
  2776 ms / 1646 ms / 1676 ms, `degraded=false` on every turn (Gemini answered, no offline
  fallback), no `Maximum Allowed Value` / menu-path / TSS invention.
- Operational note: if Gemini is ever rate-limited again, the Groq 429 path and the instant
  guard-checked offline answer remain as the safety net.
