# 2026-12-04 — Blocked-contact rejection email, admin blocklist manager, lead-graph reload fix, and Sara answers in the visitor's language

Owner, in three parts:

1. *"create a block list where contact number is added to block … form should accept but no email
   should trigger … also send an error email back to the user"* (the reported number was
   `6312969962`).
2. *"graph is broken and stuck in constant loading state … dont make it dynamic, cache it"*
   (`algo graph` in the transcript — the dashboard 7-day lead sparkline).
3. *"also ask sara can be fluent right? gstr1 kaise karen tally me … can we have any language
   support as per asking of question"* — with the live transcript where the visitor asked in
   Hinglish and Sara answered in English.

Owner decisions taken before coding: the rejection email goes to **the submitter only** (never the
team, never a CC), and new numbers are managed from an **admin screen**, not a deploy.

Scope: public site in the root repo; admin screen + dashboard fix in the gitignored nested repo
`sarvadnya-advanced/`. The nested tree was edited under its own `AGENTS.md`; shared files were
hand-ported, never copied with `cp`.

---

## 1. Blocked contact → success on screen, no team email, one rejection email

The blocklist reader itself shipped on 2026-12-02 (`lib/submission-blocklist.ts`,
`submission_blocklist` collection, last-10-digit normaliser, 60 s cache). What was missing was the
"error email back to the user" part.

### 1.1 Existing data model (unchanged)

- Collection `submission_blocklist`; documents `{ contact, reason, source, createdAt, updatedAt }`.
- `normalizeSubmissionContact()` strips every non-digit and keeps the **last 10 digits**, so
  `+1 631 296 9962` and `6312969962` resolve to the same key (`6312969962`). Shorter numbers are
  kept as-is. Digits only — never a substring match.
- The public reader caches the set for **60 s** in-process; `clearBlockedSubmissionContactsCache()`
  invalidates on writes in the same process.

### 1.2 `lib/email.ts` — `sendBlockedSubmissionNotice(submission)`

A standalone Resend send, deliberately **not** `sendTemplatedEmail()`:

| Property | Value / reason |
| :--- | :--- |
| Recipient | `submission.email` only, gated by the shared `isValidEmail()` |
| `cc` | **none** — `sendTemplatedEmail()` applies the destination-scoped global CC, which would copy the team and defeat "no internal email" |
| Gate | **not** gated by `AUTO_REPLY_ENABLED` (this is an owner-requested transactional notice, not marketing) |
| Sender | same config as other mail (`getEmailConfig()` + `AUTO_REPLY_FROM_NAME` fallback); validated with `isValidEmail()` |
| `replyTo` | admin-configured `AUTO_REPLY_REPLY_TO` when valid, else the shared default |
| Rendering | shared `renderBrandHeader()` / `renderBrandFooter()`, teal `#D9E8E8` border, `escapeEmailHtml()` on every submitted value |
| Subject | `Your enquiry could not be submitted` (`BLOCKED_SUBMISSION_SUBJECT`) |
| Tags | `source: web-form-blocked`, `form_type: <payload formType>` — Resend analytics only |
| Copy | "The contact details provided did not pass our verification check, so the request was not forwarded to our team. If this was a genuine enquiry, please reply …" |
| Never says | "blocklist", the number, anything about the return policy |
| Result | `AutoreplySendResult` (`ok`, `sentTo`, `messageId` or `error`); no `email_queue` ledger claim — this is a direct one-off send |

The subscriber name is escaped before interpolation; a missing/invalid email returns
`{ ok:false, skipped:true }` without a Resend call.

### 1.3 Both blocked branches wired

`app/api/contact/route.ts` (inline sidebar forms) and `app/api/email/submit/route.ts` (main modal)
now share the same sequence:

1. Honeypot and ignored-IP gates run **first** (from the 2026-12-02 batch) — a bot still gets the
   generic success with `saved:false`; no row, no email.
2. `normalizeSubmissionContact(data.contact)` → `isBlockedSubmissionContact()` (60 s cached read).
3. The submission is **always saved**, enriched with `contactNormalized`, `blocked: true` and
   `blockedReason: 'blocked-contact'` — audit trail preserved.
4. `sendEmailDirect()` / the team lead email is **skipped** entirely.
5. `sendBlockedSubmissionNotice()` is attempted when the submitter email is valid.
6. `visitorLog('warn', 'blocked contact — submission saved, rejection email attempted', …)` records
   the masked IP, destination, normalized contact and `rejectionSent`.
7. HTTP response is unchanged for a bot: `{ message:'Submission successful', ok:true, saved:true,
   sent:false, blocked:true, clientEmailSent: <rejection.ok> }`.

A failure of the rejection send never changes the HTTP response and never blocks the audit save.

### 1.4 Seed script — applied

`scripts/seed_submission_blocklist.mjs` is idempotent (`$setOnInsert` + `upsert`), dry-run by
default. It carries the two numbers from the owner's report:

- `+1 323 861 3390` — "Marketing spam — heylending.com submissions"
- `+1 631 296 9962` — "Marketing spam — amberstead/mossdrift submissions" (already present from
  2026-12-02)

Run this session (production cluster, DB name `test` exactly as in `.env`):

```
node scripts/seed_submission_blocklist.mjs            # dry run: Would insert 1, already present 1
node scripts/seed_submission_blocklist.mjs --apply    # Inserted 1, already present 1
node scripts/seed_submission_blocklist.mjs            # re-check: Would insert 0, already present 2
```

No secret is hard-coded — credentials come from `.env`.

---

## 2. Admin → Blocklist (nested `sarvadnya-advanced/`)

The public site reads the collection; the admin deployment now writes it, so numbers can be added or
removed without a deploy. All three files were hand-ported/created under the nested repo's rules.

| File | Role |
| :--- | :--- |
| `lib/submission-blocklist.ts` | Same normaliser/reader as the public repo **plus** `blockSubmissionContact()`, `listBlockedContacts()` and `unblockSubmissionContact()` (by `ObjectId` or normalized contact). Every write clears the local cache. |
| `app/api/admin/blocklist/route.ts` | `GET` → `{ contacts: serializeData(rows) }`. `POST` → validates ≥ 6 digits, upserts `{contact, reason, source:'admin'}`, returns 201 when created / 200 when already present. `DELETE?id=…` or `?contact=…` → 404 when nothing removed. 400 on bad input, 500 on errors. Auth is the deployment-wide middleware guard (nested convention — no per-route auth). |
| `app/admin/blocklist/page.tsx` | Add form (number + optional reason), live list (created date, reason, source) with Remove. Copy explains that blocked numbers still submit successfully and the submitter gets the generic reply. |
| `app/admin/AdminSidebar.tsx` | "Blocklist" entry under Submissions. |

**Propagation caveat:** the two deployments have separate in-process 60 s caches. A number added in
admin clears the admin's cache but the public site's reader can keep the old set for up to 60 s per
instance. That is deliberate (no cross-deploy invalidation mechanism) and short enough for spam
mitigation.

---

## 3. Dashboard lead graph: stuck skeleton + cached stats

Two independent faults, both inside the nested admin repo. Response keys and schema of
`/api/admin/stats` are **unchanged**.

### 3.1 The graph never left its placeholder

`Sparkline` measured its container width once on mount via `ResizeObserver`:

```tsx
const wrapRef = React.useRef<HTMLDivElement | null>(null);
React.useEffect(() => { const el = wrapRef.current; if (!el) return; /* observe */ }, []);
if (values.length < 2) return <div className="h-24 w-full rounded-lg bg-slate-100" aria-hidden="true" />;
```

On first paint `leadTrend` had not arrived, so the early return rendered a `<div>` **without**
`wrapRef`. The effect saw `null`, returned, and never re-ran — width stayed `0` and the grey
placeholder was shown forever.

Fix: the early return is gone. The ref'd wrapper `<div ref={wrapRef}>` **always** renders and the
skeleton lives inside it; `hasSeries` gates the SVG coordinates/area instead of the ref. The observer
attaches on the first pass and the chart paints as soon as the data lands.

### 3.2 Cached stats read

`/api/admin/stats` now holds a 60 s in-process snapshot:

```ts
const STATS_CACHE_MS = 60_000;
let statsCache: { at: number; payload: unknown } | null = null;

const forceRefresh = new URL(request.url).searchParams.get('refresh') === '1';
if (!forceRefresh && statsCache && Date.now() - statsCache.at < STATS_CACHE_MS) {
  return NextResponse.json(statsCache.payload, { headers: { 'x-stats-cache': 'hit' } });
}
// … existing Promise.all aggregation … then …
statsCache = { at: Date.now(), payload };
return NextResponse.json(payload, { headers: { 'x-stats-cache': 'miss' } });
```

`export const dynamic = 'force-dynamic'` stays (the route is still request-time), but repeated opens
within a minute avoid re-aggregating Atlas. The dashboard Refresh button calls `fetchData(true)` and
appends `?refresh=1`. The cache is **per process**: on a multi-instance deployment a given instance
may still miss once — the ≤60 s snapshot is safe because the data is read-only.

### 3.3 Slow health ping could pin `loading`

`fetchData()` used `Promise.all` over `/api/health` and `/api/admin/stats`; a slow Mongo health
check kept both awaits pending and the whole dashboard in skeletons. Each request now gets its own
`AbortController` (health 8 s, stats 20 s), settled with `Promise.allSettled`; a failed health ping
simply leaves that panel at its previous value while stats still paint and `loading` clears. Stats
failure still surfaces the error banner with retry.

---

## 4. Sara answers in the visitor's language

Trigger: live transcript `gstr1 kaise karen tally me` → English answer. Owner: *"ask sara can be
fluent right?"* and *"can we have any language support as per asking of question"*.

### 4.1 `lib/sara-language.mjs` (pure ESM + hand-written `.d.mts`)

Zero dependencies and isomorphic, so the server route, the client-side fallback and the plain-Node
suites all share one source. `lib/sara-guard.mjs` already had that shape; the new module follows it.

**`detectLanguage(text)`**

- No text → `en`.
- Devanagari → Hindi vs Marathi by marker-word counts (`है`, `क्या`, `मुझे`, `करें` vs `आहे`, `नाही`, `मला`, `कसा`, `पाहिजे` …); Hindi is the fallback because a script alone cannot distinguish them.
- Other scripts by Unicode property escapes: Gujarati `gu`, Tamil `ta`, Telugu `te`, Bengali `bn`, Kannada `kn`, Malayalam `ml`, Gurmukhi `pa`, Arabic/Urdu `ur`.
- Roman script → `hi-latn` only when a whole Hindi/Marathi word matches (`kaise`, `karan`, `kya`, `nahi`, `chahiye`, `mujhe`, `aahe`, `kase` …) with `\b` boundaries. English collisions (`do`, `me`, `to`, `pan`, `banana`) are deliberately excluded — "total how do i do it for me please" stays `en`.

Measured: `gstr1 kaise karen tally me → hi-latn`, `tally me gst kaise enable kare → hi-latn`,
`how do i file gstr1 in tally → en`, `मुझे gstr1 कैसे भरना है → hi`,
`मला gstr1 कसा भरायचा आहे → mr`, `ஜிஎஸ்டி எப்படி → ta`.

**`buildLanguageBlock(text)`** — appended to the system prompt **after** the page-context block, so
it is the last instruction the model reads:
answer in the visitor's language and script, natural and fluent rather than word-by-word, no English
translation underneath, follow a mid-chat language switch, keep product names / Tally screens /
menu paths / shortcuts / statutory terms (TallyPrime, GST, GSTR-1, GSTR-3B, TDS, TCS, HSN, e-way
bill, TSS, F11, Alt+R) **exactly** as Tally shows them, keep them inside ` ```text ` fences, translate
`[[Label|/url]]` labels but never the URL, keep numbers/dates/amounts unchanged.

**`cannedReply(key, language, params)`** — the translated table (`CANNED`) with rows for `en`, `hi`,
`mr`, `hi-latn`. Unknown language or missing key falls back to English so the guard can never crash
on a locale it has not translated.

### 4.2 `app/api/chat/route.ts`

- `LANGUAGE_RULES` (672 chars, ≈168 tokens) is interpolated into **both** `SALES_SYSTEM_PROMPT` and
  `LEARN_SYSTEM_PROMPT`. It is the always-on half: even a one-word follow-up ("ok", "more") that the
  detector reads as English keeps the conversation in the language of the exchange.
- `POST` computes `lastUserMsg` and `replyLanguage = detectLanguage(lastUserMsg.content)` **before**
  assembling the prompt; `buildLanguageBlock()` is concatenated last. Both Gemini and Groq branches
  get the same instruction.
- `finalizeReply(clean, userQuery, isLearn, language)` passes `language` into
  `applyConsultantGuard()` and translates the "Expert Support" footer **label** — the URL
  `/services/expert-advice` never changes. `offlineSafeReply()` forwards the language too.
- The playful injection refusal uses `cannedReply('injectionLearn'|'injectionSales', replyLanguage)`.
- Groq's hard `GROQ_INPUT_TOKEN_BUDGET = 6_200` is untouched: the always-on block costs ~168 tokens
  and the per-message block ~299; the history budget keeps its 600-token floor.

### 4.3 `lib/sara-guard.mjs` (deterministic half)

Sara's no-code / ask-first rules are enforced by a gate, not a prompt. Its canned replacements were
English-only, so a Hindi visitor could be refused in English. Now:

- A small `canned(key, options, params)` helper reads `options.language` via `cannedReply()`;
  `buildNoCodeReply`, `buildDiscoveryBlock`, `buildDiscountReply` and `applyConsultantGuard` accept an
  optional `language`. Every existing caller keeps English behaviour.
- The `DISCOVERY_QUESTIONS` constant and the `UNKNOWN_ERROR_REPLY` constant are gone — their text
  lives in the table under `discoveryQuestions` / `unknownError`.
- Localized keys: `noCodeLearn`, `noCodeGeneral`, `discoveryLearn`, `discoveryGeneral`,
  `discoveryQuestions`, `unknownError`, `discountTss`, `discountGeneral`, `lengthNudge`,
  `injectionLearn`, `injectionSales`, `btnTdl`, `btnSpecialist`, `btnExpert`.
- `cannedButton()` builds `[[translated label|unchanged URL]]`.
- **English rows are the originals character for character**, so `scripts/sara-guard-test.mjs`
  (which pins literal strings such as "Where should it live", "What exactly does it say" and
  "Want me to walk you through it step by step?") stays green. `lib/sara-guard.d.mts` gained the
  optional `language` on every affected signature.

### 4.4 Learn Sara

`app/(site)/learn-sara/chat/page.tsx` used to short-circuit **every** `matchTopic()` hit to the
written English answer. A Hindi/Hinglish question therefore never reached the AI. It now calls
`matchTopic(query)` only when `detectLanguage(query) === 'en'`; otherwise the AI teaches the same
Tally topic in the visitor's language through `/api/chat` with `mode:'learn'`.

### 4.5 Deliberate limits

- Translated canned copy exists for **Hindi, Marathi and Hinglish**. For the other detected scripts
  the model answers natively; a rare deterministic replacement (code request, invented error
  diagnosis, discount question) falls back to the English copy. Add a `CANNED` row to extend it.
- The offline provider-failure fallback (`lib/sara-topics.ts`) still returns its **English** written
  answers; only the footer label follows the language. The model path is the normal path.
- No language picker: detection is automatic from the newest message. Learn Sara's quick-reply
  chips remain English.
- Menu paths, screen labels and statutory terms are never translated — the visitor has to find the
  exact English words on their Tally screen.

---

## 5. Shop catalogue: the missing comma `test:all` caught

The first full run of `npm run test:all` stopped in `scripts/sara-topics-test.mjs` with two red rows:

```
offline fallback suggests the right add-on for a business problem ... FAIL — boolean true is not iterable
teaching fallback points at the exact free guide ... FAIL — boolean true is not iterable
```

The stack pointed at `scoreItem()` in `lib/sara-catalog.mjs`:

```js
for (const kw of item.keywords || []) { … }   // item.keywords was the boolean `true`
```

`TDL_ITEMS` is generated from tuple rows in `lib/tdl-catalog.mjs`. The row
`tallydrive-extra-storage-1yr` was missing a comma after its summary string:

```js
'Additional TallyDrive cloud backup storage beyond the allowance included with active TSS.'
['Extra 10 GB storage for 1 year.', …],
```

Without the comma JavaScript reads `'…TSS.'['Extra 10 GB …', …]` — a string indexed by a
comma-expression — which evaluates to `undefined`. Every later tuple slot then shifted one position:

| Slot | Intended | Actual before the fix |
| :--- | :--- | :--- |
| summary | the storage sentence | `undefined` |
| bullets | the four bullets | the tags array |
| tags | `['TallyDrive','Backup','Storage']` | the keywords array |
| keywords | the keyword array | **`true`** (the `featured` flag) |

That made the offline matcher throw for *any* query that reached the catalogue, and the /shop card
rendered no summary. The comma is restored (with a `CHANGE: 2026-12-04` comment explaining the shift),
and `scripts/sara-topics-test.mjs` is **49 / 49**.

It was introduced by commit `61706f9` ("Remove I Have U name; restore TallyDrive and Cloud Backup
Solution") and shipped silently because nothing parsed the generated tuple until this suite ran.

---

## 6. Verification

The owner asked for scripts + tests + commit + push on 2026-12-04, so the standing one-pass working
mode was overridden for this session.

### 6.1 Seed (production cluster)

```
node scripts/seed_submission_blocklist.mjs          → Would insert: 1 · already present: 1
node scripts/seed_submission_blocklist.mjs --apply  → Inserted: 1 · already present: 1
node scripts/seed_submission_blocklist.mjs          → Would insert: 0 · already present: 2
```

Database name `test` (exactly what `.env` sets), credentials only from `.env`.

### 6.2 Root repo

| Check | Result |
| :--- | :--- |
| `npm run typecheck` | clean |
| `npm run test:all` | every suite green (first run: sara-topics 47/49 — see §5; fixed, re-ran) |
| `npm run security:check` | **ALL CHECKS PASSED** — plus the standing warnings that `proxy.ts` is dormant, a global limiter/content-type gate lives only there, and public write routes must keep their own limits |
| `npm run build` | passed |

Per-suite detail from the green `test:all` run:

| Suite | Result |
| :--- | :--- |
| h1 / alt / seo / schema / dms-price / insights-svg / demo-independence | pass (seo has 2 non-fatal description-length WARNs) |
| module-pages | 100 assertions |
| demo-cart | 28 |
| demo-razorpay | 23 (incl. prefix-not-substring key test) |
| api (deployed) | 12 |
| sara live (deployed + AI judge) | 19 |
| sara-topics | 49 |
| sara-guard | 83 |
| sara-catalog | 37 |
| cart | 32 |
| order-status | 38 |
| date-coerce | 9 |
| payment-limit | 45 |
| payment-gateway | 26 |
| seo-links | 18 |
| referral-code | 19 |
| rating-summary | 18 |
| draft-contact | 23 |
| careers-email | 36 |

### 6.3 Nested admin repo

| Check | Result |
| :--- | :--- |
| `npm run typecheck` | clean |
| `npm run security:check` | **ALL CHECKS PASSED** |
| `npm run test:all` | recorded in `sarvadnya-advanced/daily logs/2026-12-04.md` |

No `next dev` / `next start` was run in either tree, so the dev-vs-build `.next/` conflict rule was
respected. The nested tree is a separate deployment; a green nested suite does not validate the public
site and vice versa.

---

## 7. Tracker CSV repair (pre-existing corruption)

Adding the mandated tracker row exposed that `daily logs/excel logs.csv` no longer satisfied
`scripts/excel-log-append.mjs`, which therefore refused to append. The file had drifted across several
earlier appends:

| Defect | Count | Effect |
| :--- | :--- | :--- |
| Empty records (blank line between rows) | 27 | phantom blank rows in Excel; wrong row count |
| Stray auto-number prefix (`119,"16-11-26",…`) | 2 | three fields instead of two |
| Shell-escaped quotes (`\"`) inside a quoted field | 4 | field closed early, row split |
| Four-digit-year dates (`28-11-2026`) | 17 | fails the DD-MM-YY invariant |
| LF-only endings + trailing newline | all | fails the CRLF / no-trailing-newline invariant |

Repair (one-off, not committed as a script): remove empty records, drop the id prefixes into the
progress text, replace `\"` with the RFC-4180 `""`, shorten every year to two digits, then rewrite the
whole file as BOM + CRLF with no trailing newline. The append script's own pre-flight and post-write
validator then passed, and the row was appended with it — not by hand. The nested tracker had the
same class of defect in two places (one row with unescaped inner quotes, one empty record) and got the
same treatment.

Why it matters: this is the exact failure the script was written to prevent, and it went unnoticed
because the file was never re-parsed after those appends. A follow-up worth doing is running the
validator in CI so the tracker cannot drift again.

---

## 8. Deployment / follow-ups

- Both repos are committed and pushed on the owner's 2026-12-04 instruction. Root:
  `6eb1435` (pending 2026-12-02 batch), `9d284e7` (this session's code/docs) and a follow-up
  commit recording the hashes. Nested: `4432572`. Pushing does **not** deploy — Vercel deploys
  from the pushed commits.
- The admin blocklist screen and the graph fix live only in `sarvadnya-advanced/`; they are not in
  the public site's tree and cannot appear in a commit here.
- Existing spam submissions were **not** edited or deleted in this session (the 2026-12-02 session
  marked two of them retroactively).
- The 60 s public-reader cache is the only propagation delay for a newly added number (§2).
