# 2026-12-01 — New "How to Renew TSS in 2027" article, three renewal routes, and the 2027 news-title pass

**Owner request:** create a news/insight article on how to renew TSS and what TSS is used for, using
TallyHelp's TSS page and tallysolutions.com/renew-tss as sources; cover (1) renewal directly from Tally,
(2) via the Tally website, (3) via a Tally partner — promoting Sarvadnya there, including website-based
payment — with keywords for the right audience. Title to target "how to renew TSS in 2027". Then update
titles across the site for 2027 search, deliberately, to build value for next year's marketing.

---

## 1. New article — `how-to-renew-tss-in-2027`

| Field | Value |
| :--- | :--- |
| H1 | How to Renew TSS in 2027: TallyPrime, Tally Website or a Partner |
| `<title>` (seoTitle) | How to Renew TSS in 2027 (49 chars incl. the 25-char brand suffix) |
| Description | 147 chars, no contact suffix (news opts out — see `lib/seo.ts`) |
| Date / category | December 1, 2026 / TSS & Renewals |
| Tags | how to renew tss in 2027, tss renewal 2027, renew tss in tallyprime, tss renewal online, tss renewal through tally partner, tally software services, tally tss renewal, tss validity 1 year 2 years |
| Link (CTA) | `/services/tss` |

**Sections:** what TSS is used for (the eight benefits TallyHelp lists); licence vs TSS vs rental;
preparation checklist; Route 1 inside TallyPrime (`Alt+R` → `F1 > Settings > License > Manage License`
→ `F9 (Renew TSS)`); Route 2 on the Tally Solutions renewal page (Renew TSS section → 1 or 2 years →
Renew Now → Online Buy billing details + serial number → Commercial Agreement + Privacy Policy →
Proceed to payment); Route 3 through a partner (serial number / Tally Account ID → quote with GST →
UPI, NEFT/RTGS, card or website payment → renewal against the serial number); what to do after payment;
how to plan the 2027 cycle; the ERP 9 closure.

**No price, discount, "bonus month" or day-count claim.** `AGENTS.md` §5.3 pins TSS to 1 or 2 years with
no advertised discount, and the 2026-10-26 audit removed a "one extra month" claim. Worth flagging:
tallysolutions.com/renew-tss **currently advertises "Renew before expiry. Get 1 month free"** on that live
page. That is Tally's own copy, not ours, and it is not repeated in our article — including it would
break the pinned rule and the `sara-topics-test.mjs` assertions. If the owner wants it published, the
pinned facts and the Sara assertions have to change in the same commit.

## 2. Facts and paths verified before writing

- `Alt+R` (Manage TSS Renewal) appears **only when renewal is due**; `I` = Snooze Until Next Release,
  `M` = Remind Me After 7 Days (TallyHelp, "Manage TSS Renewal Reminder").
- Licence update is **`Ctrl+F5` (Update)** from Manage License, then the Tally.NET ID and administrator
  password — this is what makes the new end date appear (`help.tallysolutions.com/update-license/`).
  Previous copy said only "update the licence"; the article now names the key.
- The **Account ID is the registered e-mail / Tally.NET ID** set at activation, and licence information
  is also visible under **`F1 (Help) > About > License Information`** — so the owner's "Help > About"
  instruction is correct without using it for the serial number (that lives on Manage License).
- Product updates: TallyPrime shows a **red dot near `F1 (Help)`** and an **Upgrade to Latest Release**
  button; a renewal restores the right to the update but does not install it
  (`help.tallysolutions.com/upgrade-to-latest-tallyprime/`).
- **Rental:** renewing the rental licence renews TSS automatically for the rental period.
- **ERP 9:** TSS renewal discontinued for all customers from 16 August 2026 (unchanged).

## 3. 2027 title pass (news cluster)

The new hub owns "how to renew tss" intent, so the older posts were **re-scoped rather than duplicated** —
two posts chasing one query is the cannibalisation problem the 2026-11-03 GSC plan already flagged.

| Slug | Old title | New title | `<title>` |
| :--- | :--- | :--- | :--- |
| `tally-tss-renewal-2026` | How to Renew Tally TSS in 2026 After ERP 9 Renewals Stopped | Why Can't You Renew TSS on Tally ERP 9 in 2027? | Tally ERP 9 TSS Renewal 2027 |
| `how-to-renew-tally-tss-offline` | How to Renew Tally TSS Offline: Steps, Requirements & When to Contact Us | How to Renew TSS Offline in 2027 When Online Renewal Fails | How to Renew TSS Offline in 2027 |

Both keep their slugs (inbound links and ISR paths survive) and their bodies; the ERP 9 post gained one
sentence so a 2027 reader knows the closure still stands, and its description now says 2027 has no
renewal to buy. The offline post's description was also trimmed from 168 to 129 chars (it was being cut
in the SERP). Year-agnostic lookups (`how-to-check-tss-expiry-date-tallyprime`, `tally-tss-expiry-meaning`)
were deliberately **left alone** — "how to check TSS expiry date in TallyPrime" has no year signal and
adding one weakens the exact match.

## 4. Other 2027 targets

| Surface | Change |
| :--- | :--- |
| `/services/tss` (`layout.tsx`) | Title → **Renew Tally TSS in 2027** (48 incl. suffix); description rewritten for the renewal offer; keywords gain `tss renewal 2027`, `renew tss online` |
| `/services/tss` (`page.tsx`) | `SeoCrossLinks` gains the new hub as the first news link |
| `/tools/tss-expiry-checker` | "How to renew" section now links the three-route article as well |
| Tally Insights lesson `tss-offline-renewal-how-to-renew` | H1 → "How to Renew TSS Offline in 2027: Steps and When to Contact Us"; `lib/sara-catalog.mjs` mirror kept identical, so the lesson and the news post no longer share one headline |
| `lib/search-indexer.ts` | Site-search entry for the TSS service renamed to "Renew Tally TSS in 2027" |

## 5. Ticker snapshot

`lib/static-site-content.ts` reads the committed snapshot, not the DB, so:
- new hub added as the **first** ticker entry (Dec 1, 2026);
- the offline post's title **and** description updated there;
- `tally-tss-renewal-2026` is not in the ticker, so nothing to sync for it.

Titles must stay byte-identical to `scripts/seed_news.mjs` — `scripts/news-seed-verify.mjs` compares them.

## 6. Live write

`node scripts/seed_news.mjs` was run (there is no dev database; the seed upserts by slug and writes only
changed fields). Result: **1 inserted, 2 updated** — the new hub plus the two retitles. No post was
deleted (the retirement list is unchanged).

## 7. Open items

- **Deploy required** for `/services/tss`, `/tools/tss-expiry-checker` and the ticker; `/news/[slug]` is
  ISR at 6 h, so the new article can take up to six hours to prerender after deploy even though the DB
  row is already live.
- The "1 month free" promo on Tally's page (see §1) is not published by us.

## 8. Follow-up (same day): sitemap + action/question title pass

Owner follow-up: "update sitemap and other SEO stuff, have action-oriented or question-oriented titles".

### Sitemap (`app/sitemap.ts`)

- The new hub did **not** need a hand-written URL: `articleEntries` is built from `getNews()`, so the
  seeded article is already listed with its real publish date as `lastModified`.
- What was missing was weight. Added `priorityArticleSlugs = new Set(['how-to-renew-tss-in-2027'])`
  and changed the article priority from a flat 0.7 to `0.9` for that slug only. Every other article
  stays at 0.7, so the archive is not promoted en masse.
- `lastModified` still comes from the article's own date; no `new Date()` fallback was introduced
  (see the 2026-11-30 accuracy note in the file).

### Titles (7 indexable hubs, all ≤60 chars incl. brand)

| Route | Old | New | Form |
| :--- | :--- | :--- | :--- |
| `/news` | Tally News, TSS & Cloud Updates | What's New in TallyPrime and TSS? | question |
| `/services` | Tally Services: AMC, Support, TDL | Which Tally Service Do You Need? | question |
| `/products` | Tally Prime Silver, Gold & Server Editions | Compare TallyPrime Editions | action |
| `/cloud` | Tally on Cloud: Hosting & Access | Run TallyPrime on the Cloud | action |
| `/cloud/windows` | Tally on a Cloud Windows Desktop | Run TallyPrime on Cloud Windows | action |
| `/cloud/tallycloudaccess` | Tally Cloud Access: Run TallyPrime Anywhere | Run TallyPrime From Anywhere | action |
| `/modules` | TallyPrime Industry Modules — Add Billing, LR & More | Find TallyPrime Industry Modules | action |

Measured final lengths (title + the 25-char ` | Sarvadnya Infotech LLP` suffix): 58, 57, 52, 52, 56,
53, 57. The `/modules` title had already been 75 chars; `/cloud/tallycloudaccess` 67.

Intentionally **not** changed: legal pages (`/terms`, `/privacy`, `/eula`), noindex utilities
(`/demo`, `/checkout`, `/search`, `/theme-settings`, `/learn-sara/chat`), the branded homepage and
`/about` titles, legal-page identity, and pages already leading with a verb (Get, Buy, Apply, Talk,
Train, Send, Track, Download, Back Up, Report, Learn, Ask, See, Meet, Check, Find, Verify, Renew).
Dynamic `/tally-insights` lesson titles remain query-specific from the curriculum; only the TSS
offline lesson was retitled in §4.

### Verification scope

Title lengths and sitemap logic were checked by reading the code, not by running `check:seo`, `tsc`
or a build — the owner's single-turn working mode (AGENTS.md §3) is still in force. A deploy is
required for all eight files to take effect; sitemap is generated at build/request time and will
pick up the new priority automatically.

## 9. `/services/tss`: linear two-route renewal steps

Owner follow-up: "add steps to renew but only mention 2, via tallyprime and via our website" and
"add steps properly, not boxes, linear presentation".

- Added a **"How to Renew TSS"** section immediately after the hero, before "What Do You Lose If
  TSS Expires?". Two `<h3>` routes, each followed by a plain ordered list — no cards, panels or
  boxed steps. The only decoration is teal numbered markers and bold key names.
- **Route 1, inside TallyPrime:** `Alt+R` when renewal is due → `F1 (Help) > Settings > License >
  Manage License` → `F9 (Renew TSS)` → 1 or 2 years + GST/billing → pay on the Tally Solutions page
  → `Ctrl+F5 (Update)` with the Tally.NET ID and administrator password so the new end date shows.
- **Route 2, on our website:** serial number from Manage License → the form below (or "Get Renewal
  Pricing" above) → 1 or 2 years → GST quote and website payment → confirmation with coverage
  dates → `Ctrl+F5` in TallyPrime.
- Two aligned edits on the same page: the "How do I renew an expired TSS?" answer (which is also
  emitted into FAQPage JSON-LD) now describes those two routes instead of a generic partner plus
  TallyPrime, and the cross-link to the 2027 hub is labelled "step-by-step guide" rather than
  "all three routes compared".
- Still no price, discount, bonus-month or day-count claim. The three-route news article is
  unchanged — the "only two" constraint applies to this page's steps.
- Not verified with a build/check suite (§3); deploy required.
