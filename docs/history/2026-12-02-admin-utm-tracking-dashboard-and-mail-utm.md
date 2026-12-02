# 2026-12-02 — Admin UTM tracking/filtering, dashboard re-rank, and UTM-tagged mail links

**Owner (2026-12-02):**
- *"ensure a utm tracking filtering feature in admin panl as well"*
- *"als fix graph and ranking"*
- *"size of dashboard items are good but draft , tss reneal, faq entries are unwanted metrics"*
- *"s is needs attention one"*
- *"accounts registered and job appliaitons are important whch yu fail to hightlight, reposition properly"*
- *"add utm links to mail template as well"*

Scope: the **nested admin repo** (`sarvadnya-advanced/`) plus the **public repo's mail
templates** (root `email-templates/` and `lib/email.ts`). The public site's pages, cart and
pricing rules were not touched.

---

## 1. UTM filtering in the admin panel (nested)

| File | Change |
| :--- | :--- |
| `sarvadnya-advanced/lib/mongodb-utils.ts` | `SubmissionQuery` gained `utmSource` / `utmMedium` / `utmCampaign` / `hasUtm`. Free-text search now also matches `utmParams.source/medium/campaign/term/content`. Exact, case-insensitive UTM filters (anchored escaped regex) were added to both `getSubmissionsPaginated()` and `exportAllSubmissions()`; `hasUtm` is an `$and` clause with an `$or` over the five UTM fields. |
| `sarvadnya-advanced/app/api/admin/submissions/route.ts` | Parses `utmSource`, `utmMedium`, `utmCampaign`, `hasUtm=1`, length-capped like `search`, and forwards them to both the paginated list and the export path (including the page-clamp re-fetch). |
| `sarvadnya-advanced/app/admin/submissions/page.tsx` | New `source` / `medium` / `campaign` inputs, a **UTM only** toggle and a **Clear** button inside the filter bar. All four values feed `fetchData()` (and its `useCallback` dependency list) and `handleExportExcel()`, so the list and the Excel export always agree. The detail modal's existing "Campaign Attribution (UTM)" block and the existing UTM export columns are unchanged. |

The exact-match filters mean `google` does not also match `google-ads`; the panel never
needs to know the escaping rules.

## 2. Dashboard graph + UTM ranking (nested)

| File | Change |
| :--- | :--- |
| `sarvadnya-advanced/app/api/admin/stats/route.ts` | `leadTrend` changed from a bare number series to labelled points `{ date, label, count }` (same 7 UTC calendar days, zero-filled, oldest first). Added `applicationsLast7d` and `accountsLast24h`. Added `utmRanking` — one `$group` over `form_submissions.utmParams` (source/medium/campaign) with `leads` + `lastSeen`, sorted by leads then recency, capped at 6. Every existing key keeps its meaning. |
| `sarvadnya-advanced/app/admin/page.tsx` | `Sparkline` rebuilt for labelled points: horizontal/vertical grid, visible dots, per-point tooltip, day labels under the axis, and an `aria-label` describing the whole series. New **UTM ranking** panel sits beside the activity pulse (campaign name, source/medium, lead count and a proportional bar). |

## 3. Dashboard prominence (nested)

Owner's list of unwanted metrics was `draft`, `TSS renewal` (total) and `FAQ entries`;
`accounts registered` and `job applications` were the ones that needed to be up front.

- Removed from the tile grid: Drafts, Form drafts, FAQ entries, **TSS renewals total**,
  Chats total, Bug reports total.
- The grid is now 12 important tiles: Leads 24h / 7d / total · Visitors 24h / unique ·
  Job apps 24h / total · Accounts 24h / total · Chats 24h · Bug reports 24h · **TSS pending**.
- The **TSS-renewals-actioned progress ring** was removed from the activity pulse — it was
  the last TSS renewal *total* metric on the page and the graph now uses the full width.
- A new **Careers** card promotes **Accounts registered** and **Job applications** as large
  numbers (with 24h/7d context), alongside Total leads and Unique visitors.
- The **Needs attention** panel is kept unchanged (TSS pending, bug reports 24h, new leads
  24h — zero rows filtered out), because `TSS pending` is the actionable "needs attention"
  metric the owner wants to keep.
- Dead code from the previous layout (`MiniStat`, `MiniItem`, the unused `careers` array and
  the renewal-percentage derivations) was removed, plus a stray extra `</div></section>`.

## 4. UTM links in mail templates (both repos where the file exists)

`utm_source=email&utm_medium=email` is appended to **site links only** — never `mailto:`,
`tel:` or social URLs.

| File | Change |
| :--- | :--- |
| `email-templates/email-brand.mjs` (public) | New exported `utmLink(website, path, campaign)`. The masthead logo now links to the site root with `utm_campaign=email_header`; the footer legal links (`/privacy`, `/terms`, `/eula`, `/careers`, `/contact`) carry `utm_campaign=email_footer`. |
| `sarvadnya-advanced/lib/email-brand.mjs` (nested) | Same `utmLink` helper + tagged masthead; the nested footer previously had **no** legal links at all and now mirrors the public footer, UTM-tagged. |
| `email-templates/email-careers.mjs` (public) | The "Sign in to your account" CTA fallback is UTM-tagged (`email_careers_login`), and `app/api/auth/careers/signup/route.ts` now builds the welcome-mail login URL with `utm_campaign=email_careers_welcome` so the actual CTA is attributable too. |
| `lib/email.ts` (public) and `sarvadnya-advanced/lib/email.ts` (nested) | `FormSubmissionPayload` gained optional `utmParams`; the internal form-copy table now renders a **Campaign (UTM)** row (`source=/medium=/campaign=/term=/content=`) when any UTM value was captured. Both `/api/email/submit` routes already persist and pass `utmParams`, so the notification mail now shows where the lead came from. |

Mail-originated visits therefore land as `source=email` leads and appear in the new UTM
ranking panel and the submissions filter.

## 4b. Follow-up — the lead graph no longer looks stretched (2026-12-02)

Owner feedback after the first pass: *"graph design is bad and feels streched"*. The first
rebuild kept `preserveAspectRatio="none"` over a fixed 320×88 viewBox, so on the wide 2/3
dashboard card the SVG was scaled horizontally non-uniformly — the line looked flattened and
the circular points rendered as ellipses.

`Sparkline` in `sarvadnya-advanced/app/admin/page.tsx` now:

- measures its container with `ResizeObserver` and renders the SVG **1:1 at that pixel width**
  (no `preserveAspectRatio="none"`), so points stay round and stroke widths stay true;
- derives a height from the measured width (`96–160 px`), so a wide card gets a taller chart
  instead of a short stretched strip;
- adds an axis label for the peak value and zero, dashed horizontal guides and a solid
  baseline, keeps the gradient area, the last-point emphasis and the per-point `<title>`
  tooltips;
- moves the day labels inside the SVG, anchored to each point (first start / last end), so
  they can never drift away from the data.

## 5. Verification

Per the standing single-pass directive (root `AGENTS.md` §3) **no build, dev server,
typecheck, lint or test suite was run** for these edits. The careers-email test's
expectations were checked by reading: it asserts the caller-supplied `loginUrl` verbatim,
which the template still emits unchanged; the fallback path only gains a query string, so
its `/careers/login` substring assertions still hold.

## 6. Not changed

- No commit or push was made.
- Public site pages, cart, checkout, prices and structured data are untouched.
- `/admin/visitors` still does not expose a UTM filter — the leads screen is where campaign
  attribution is actionable; adding visitor-level UTM would need a grouping decision first.
