# 2026-12-01 — Tally on Mobile rename, copy audit against the vendor site, and a new download/installation page

## Owner brief (three turns)

1. `rename Why MSME Owners Love Biz Analyst to tally on mobile on taht page, neevr mention biz analyst`
2. `add download demo page for our tally on mobile app https://tallymobileapp-69417.web.app/?SARVAD-SIWEB remove get now and add download now !`
3. `https://bizanalyst.in/ use this website content to update our inforamtion on website and ermove what you feel is wrong`
4. `for download app, dont redirect directly to download link, when clicked download now, open seeprate page with steps of installation frm https://pwskills.com/blog/bfsi/biz-analyst-download-bfsi ... enure steps are correct and first step is download biz app on device. only this wrong is download pafe of official site is outdated`

## What changed

### 1. Page copy — `/services/mobile-app-biz`

- H2 `Why MSME Owners Love Biz Analyst` → **`Why MSME Owners Love Tally on Mobile`**.
- Modal prefill `Mobile App for Tally (Biz Analyst)` → `Tally on Mobile`.
- CTA paragraph "Join thousands of smart business owners..." removed (unverified count);
  replaced with a factual line about reading Tally data from the phone.
- `keywords` in the colocated layout: `"biz analyst"` dropped.
- Hero primary CTA `Get Now` → **`Download Now`** → `/services/mobile-app-biz/download`
  (internal, instructions first — not a direct jump off-site). Secondary is now
  `Request a call back`. The bottom CTA block repeats `Download Now` and keeps
  `Ask About Plans`.
- `alt` on the analytics image: `Mobile App Analytics` → description of the actual screen.

### 2. Feature grid rebuilt from the vendor's own documented features (4 → 8)

Added: Data Entry From The App, Limited User Access, Multiple Companies, Reports On The Go.
GPS card now says geo-tagged check-in/check-out + visit notes (not "exact locations in real-time"),
Reminders card says WhatsApp / email / SMS (not "automated payment links").

**Removed claims that were wrong or unverifiable:**

| Removed | Why |
| :--- | :--- |
| `AES-256 Encryption` ("100% encrypted") | Vendor documents encryption *during sync* only; no cipher is published for the app |
| "Join thousands of…" | No basis; the vendor's "150K businesses" is their own claim about their global base |
| "upto 50% reduction in payment delays" (vendor site) | Marketing percentage, not measured by us — never carried over |
| "100% Secured with 7 Level Data Security" (vendor site) | Vague, unverifiable |
| "No. 1 Rated app" (vendor site) | Rating claim; §5.2 forbids typed ratings anywhere |
| Plan prices ₹3,300 / ₹6,600 / ₹9,900, $84… and "10% off" (vendor site) | Commercial terms of a third party; the site publishes no app prices |
| Vendor testimonials with customer names (vendor site) | Third-party quotes, cannot be republished as ours |
| Vendor registered/corporate office, GSTIN, help@siliconveins.com (vendor site) | Not our addresses or contacts |

### 3. New page — `/services/mobile-app-biz/download`

Server component (`page.tsx` + colocated `layout.tsx` for metadata), added to
`app/sitemap.ts`. Sections: hero with three install cards, six-step installation
list, device requirements, post-sync features, six FAQs, closing CTA.

Step order follows the vendor's documented flow, with the app first as the owner
directed:

1. **Download the app on your device** (Play Store / App Store)
2. Install the connector on the Tally computer (Windows 10+, 64-bit)
3. Create the account and sign in on both
4. Add the companies (open them in TallyPrime first)
5. Run the first sync
6. Open the app — dashboard, reports, outstanding

### 4. Dead download links found (this is the "outdated page" the owner meant)

Both vendor download surfaces render a button with `href="#"`:

- `https://tallymobileapp-69417.web.app/?SARVAD-SIWEB` — static page, single
  `href="#"`, no script; the DOWNLOAD button does nothing.
- `https://bizanalyst.in/download-ios.html` — the App Store image links back to
  itself, `href="#"` again.

Live, working listings were resolved and are what the page links to:

- Android — `https://play.google.com/store/apps/details?id=in.bizanalyst` (200)
- iOS — `https://apps.apple.com/in/app/biz-analyst-app-for-tally-user/id1164789740`
  (from the iTunes Search API, seller Silicon Veins, bundle `in.bizanalyst`)

No public connector installer URL exists on the vendor site, so the connector card
routes to our contact form ("we send it to you") rather than guessing a file URL.
The owner-supplied page is still linked, labelled `Product page`, as a reference.

### 5. Not done

- No screenshot was taken. The pwskills article's button image is a PW Skills app
  banner, not a Tally download button, and the vendor's own button is dead — a
  screenshot of it would ship a broken-looking asset. The page uses brand-styled
  install cards instead.
- No build, typecheck, lint or suite run (§3 single-pass directive).
- Not committed, not pushed, not deployed.
- Global `Certified Industry Partners` strip (`lib/partners.ts`,
  `lib/static-site-content.ts`, `app/components/CertifiedPartners.tsx`) still
  carries `Biz Analyst` as a **partner logo** name — that list reconciles the DB
  on every read and was deliberately left untouched. The "never mention" rule was
  applied to the Tally on Mobile page copy and its metadata.

## 6. Responsive spacing / theme pass (same day, owner follow-up)

Owner: *"ensure proper padding, spacing and positioning for all width sizes and ensure all is
consistent with theme."* Two real layout defects were found while doing it, not just token tweaks.

### Service page — `/services/mobile-app-biz`

- Padding normalised to `px-4 sm:px-6` (was a flat `px-6`, which is 48 px of gutter at 360 px),
  section rhythm to `py-10 sm:py-14`, card/heading/paragraph margins to `mb-5 sm:mb-6` etc.
- Grid gaps `gap-8` → `gap-4 sm:gap-6`; the analytics two-column gap `gap-16` → `gap-8 lg:gap-16`
  (64 px of dead space became 64 px only where the columns exist side by side).
- Type ladder fixed: hero `text-3xl sm:text-4xl md:text-5xl` (was a 30 → 48 px jump), section h2
  `text-2xl sm:text-3xl md:text-4xl`, body `text-sm sm:text-base`.
- Cards: `p-8` → `p-6 sm:p-8`, `rounded-3xl` → `rounded-2xl sm:rounded-3xl`, `h-full` so a
  4-column row keeps equal heights; hover shadow moved to `transition-shadow` (no layout repaint).
- **Hero rebuilt as a real two-column grid** at `lg`. The old version was an absolutely positioned
  image (`inset-y-0 right-0`) under the headline: with `md` showing it, the artwork covered
  everything but a 52 px strip at 768 px, so the headline sat on the photo at 768–1279. Now the
  artwork is a grid cell (`hidden lg:block`, `aspect-[2077/1536]`, `rounded-2xl`, ring, shadow),
  the old `min-h-[200px] md:min-h-[400px]` is gone because content sets the height, and the image
  gets `sizes="(min-width: 1024px) 50vw, 100vw"`.
- **Image distortion fixed twice:**
  - `/biz bg.png` is **2077×1536** but was declared `width={2752} height={1536}`, so the browser
    used a 1.79:1 ratio for a 1.35:1 bitmap — about **32 % horizontal stretch**.
  - `/biz.jpg` is **4800×2336** (2.06:1) but sat in `aspect-video` (1.78:1) with `object-fill`,
    which squashed it ~13 % vertically. Now `aspect-[4800/2336]` + `object-cover` + `sizes`.
- Theme: the check bullets used default-Tailwind `bg-teal-100 text-teal-600` (not the brand teal),
  the CTA body used `text-teal-100`, and the analytics "Contact Us" button was `bg-slate-900`.
  All three now use `#E5F4F4` / `#006569` / `hover:bg-[#045A57]`, matching the rest of the page.

### Download page — `/services/mobile-app-biz/download`

- One vertical rhythm (`mt-10` between sections), `main` padding `px-4 py-8 sm:px-6 sm:py-10 lg:py-12`.
- Install cards: `gap-4`, `flex h-full flex-col`, note pinned with `mt-auto pt-2` so the three
  cards align at the bottom edge when one description is longer.
- Step cards: `items-start` + `mt-0.5` on the number and `min-w-0` on the title, so a wrapping
  title never pushes the badge off-baseline; `p-5 sm:p-6` and `h-full`.
- Requirements block moved from `mt-8` to the shared `mt-10`; list gap `gap-4`.
- FAQ items: `px-4 py-4 sm:px-5`, a rotating chevron (`group-open:rotate-180`), hover border, and
  `pr-7` on the answer so it clears the icon.
- Closing CTA padding `p-5 sm:p-8`; body copy `text-[#E5F4F4]` instead of default `teal-100`.

## 7. Steps simplified + vendor screenshots (same day, owner follow-up)

Owner: *"steps are too complicated and now image assistance, use image assistance and smooth out what
to do on mobile, what to do in tally, also don t change link, that like had utm to identify our client,
ensure to use that link only, common link for all, use given website to fetch and download images
locally to show."*

### One link, not three

The previous version had three cards (Google Play, App Store, our contact form for the connector) plus a
separate reference link to the partner page. That is replaced by a **single constant**:

```ts
const DOWNLOAD_URL = 'https://tallymobileapp-69417.web.app/?SARVAD-SIWEB';
```

Why that one is correct — the page is **device-aware**, which section 5 mis-read as "dead button". Its
inline script sets both the wrapper `<a>` and the DOWNLOAD button to the same computed URL, then
redirects immediately:

| User agent | Destination |
| :--- | :--- |
| Android | `play.google.com/store/apps/details?id=in.bizanalyst` + UTM |
| iOS | `https://tally.bizanalyst.in/<code>` short link + UTM |
| Desktop | `https://bizanalyst.in` + UTM |

`?SARVAD-SIWEB` is appended as `utm_campaign=SARVAD-SIWEB` (with `utm_source=partner`,
`utm_medium=googleplay`, `utm_term=partnernetwork`) — it **is our partner attribution**. A direct Play
Store / App Store URL loses it. All external store links were removed; grepping
`in.bizanalyst|bizanalyst.in|tallymobileapp` across `app lib scripts` now returns this file only.

### Steps: 6 mixed steps → two tracks

The single six-step list mixed two devices; it is now two cards.

**Half 1 — On your phone (3 steps)**

1. Open the download link on your phone (the link picks the store itself)
2. Install it and tap Sign up
3. Sign in with the email you will use in Tally

**Half 2 — In Tally on your computer (4 steps)**

1. Open the same link on the Tally computer → desktop connector download
2. Enter the same email and sign in
3. Let it find Tally (port 9000 auto-detect), then add the company
4. Choose the start month, press Done, then Restart → first sync

Step copy follows the vendor setup page (`bizanalyst.in/download.html`), which documents the connector
flow as Email → Sign in / Sign up → TallyPrime / ERP 9 configuration (port 9000) → Add company → Sync
from → Company added → Restart. The port-9000 auto-detect and the restart-to-start-sync behaviour come
from there, not from guesswork.

### Screenshots downloaded locally

Taken from the vendor's setup page and app mockups, served from `/public/mobile-app/`:

| File | Source | Size |
| :--- | :--- | :--- |
| `phone-dashboard.png` | `cdn.bizanalyst.in/assets/img/mini-features/dashboard-android.png` | 344×500 |
| `connector-email.png` | `cdn.bizanalyst.in/assets/img/setup/1_enter_email_new.png` | 760×599 |
| `connector-signup.png` | `cdn.bizanalyst.in/assets/img/setup/1.2_signup_new.png` | 781×586 |
| `add-company.png` | `cdn.bizanalyst.in/assets/img/setup/3_add_company.png` | 782×586 |
| `sync-finish.png` | `cdn.bizanalyst.in/assets/img/setup/6_sync_automatically.png` | 792×565 |

Each step row is a `grid sm:grid-cols-[minmax(0,1fr)_11rem]` — text left, screenshot right with a
caption, stacking on phones. `next/image` gets the real intrinsic dimensions and
`sizes="(min-width: 640px) 11rem, 100vw"`. Nothing is hotlinked from the vendor CDN at runtime.
Downloaded but unused files (`1_tally_config`, `2_signup` and two app marketing mockups) were deleted,
so `public/mobile-app/` contains only what the page references.

### Also changed on the page

- Hero is one primary action ("Download the app") plus "We can install it for you". The three store cards
  and the "Product page" footnote are gone — the link *is* that page now.
- Device matrix (Android / iPhone / computer) reduced to three short bullets under the button.
- "Installation steps" → "Two short halves: phone, then Tally", plus an `#E5F4F4` callout about the
  first-sync wait.
- FAQs: added *"Why does one link open the Play Store and, on my laptop, a website?"* (the exact
  confusion the three-card layout created) and *"Which half do I do first"*; kept licence, 32-bit,
  offline and limited-access answers.

## 8. Free-trial process, "mobile phone" wording, and the news article (same day)

Owner, two messages: *"ensure this exact link is used, also process is to claim free trial, so ensure that
mention steps to get free trial, also same in news section, how to get free trial for mobile app for
tally"* then *"Two short halves: phone, then Tally this is wrong, always mention mobile phone"* and
*"and title rephrase"*.

### Trial terms, and where they sit

The trial is the vendor's own offer, and the only term our copy states is **7 days**. Earlier drafts in
this same session also repeated the vendor's cost figure and payment-method line; the owner asked for
all cost and payment-method wording to be removed from our copy on 2026-12-01 (section 9), so the page
now states only the 7-day term. No price, rating or user count is claimed.

Added to `/services/mobile-app-biz/download`: the badge above the H1 is **Free 7-day trial**, two chips
sit under the intro (7 days / No coupon code), the primary button is **Start the free trial**, and a
bordered strip above the two tracks states that the tracks *are* the claim steps — the connector account
is the trial, there is no coupon page. Half 2 step 2 says the same in situ. Two FAQs were added:
*"How do I get the free trial?"* and *"What happens after the 7 days end?"*. The service page hero
carries one line under the CTAs — `7-day free trial · How the trial works` — linking to the article.

### "phone" → "mobile phone"

Every visible mention on both pages now reads **mobile phone** (H1 paragraph, both track badges, all step
bodies, image alt text, feature copy, FAQs, callout). The H2 that read "Two short halves: phone, then
Tally" is now **"Two short halves: your mobile phone, then Tally"**. `phoneSteps` was renamed
`mobilePhoneSteps`; the image file name `phone-dashboard.png` was left as is because it is a path, not
copy. `smartphone` in the hero paragraph is unchanged (it is not the bare word).

### News article

`free-trial-tally-on-mobile` — H1 **"How to Start the Free 7-Day Trial of Tally on Your Mobile Phone"**
(seoTitle `Tally Free Trial on Mobile Phone`, 31 chars), 146-char description, category `Tally on Mobile`,
5 FAQs (rendered + FAQPage JSON-LD), ~700 words. Six steps: connector on the Tally computer → create the
account (this starts the trial) → add the company → start month, Done, Restart → install the app on the
mobile phone → sign in with the same email. Plus "if the app shows no data", "what happens after 7 days",
and the install-for-you close. ASCII-only, and no price, rating, user count or cipher claim.

Published to the live cluster: `node scripts/seed_news.mjs` → **inserted 1, updated 0, skipped 24,
removed 0**, 25 documents total. `node scripts/news-seed-verify.mjs` → **39 passed / 0 failed**, which
includes the whole-corpus check and the title comparison against the ticker snapshot.

`lib/static-site-content.ts` gained the matching `STATIC_NEWS` entry at the top of the ticker, so the
homepage newsbar and `/news` agree (the verifier compares titles byte-for-byte).

## Files

- `app/(site)/services/mobile-app-biz/page.tsx`
- `app/(site)/services/mobile-app-biz/layout.tsx`
- `app/(site)/services/mobile-app-biz/download/page.tsx` (new)
- `app/(site)/services/mobile-app-biz/download/layout.tsx` (new)
- `public/mobile-app/*.png` (new — 5 self-hosted setup screenshots)
- `lib/static-site-content.ts` (ticker entry)
- `scripts/seed_news.mjs` (new post `free-trial-tally-on-mobile`)
- `app/sitemap.ts`

Back to [docs/HISTORY.md](../HISTORY.md).
