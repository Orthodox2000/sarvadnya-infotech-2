# 2026-11-30 — Official Instagram + Facebook profiles everywhere

## Ask

Owner: *"updte our social everywhere , use https://www.instagram.com/sarvadnyainfotech as
insta, and https://www.facebook.com/people/Sarvadnya-Infotech-LLP/61597197892990/ as
facebook"*.

## Canonical values

| Key | New value | Supersedes |
| :--- | :--- | :--- |
| Instagram URL | `https://www.instagram.com/sarvadnyainfotech` | `https://www.instagram.com/sarvadnya_infotech/` (2026-11-26), `…/sarvadnya.infotech/` (2026-08) |
| Instagram handle | `@sarvadnyainfotech` | `@sarvadnya_infotech`, `@sarvadnya.infotech` |
| Facebook URL | `https://www.facebook.com/people/Sarvadnya-Infotech-LLP/61597197892990/` | the `Suman-Sawant/pfbid02…` URL (2026-11-16), `facebook.com/sarvadnyainfotech` (dead page) |

The Instagram URL is used **exactly as supplied** (no trailing slash) in baked-in
fallbacks; `safeUrl()` normalises through `new URL().href` on the resolver path.

## Why a migration script was required

Every reader resolves `settingsMap[key] || process.env[key] || fallback`, so the live
`settings` collection **wins** over `.env` and the committed snapshot. Editing the repo
alone would have left the live site, `/api/settings` and `/api/social-links` on the old
profiles. New **`scripts/migrate-social-urls.mjs`** follows the guarded pattern of the
2026-11-26 Instagram migration: touches only three keys, rewrites only known legacy values
(or inserts an empty/missing one), prints old → new, aborts any unexpected value without
writing, and verifies with a readback. Supports `MIGRATION_ENV_PATH` for the nested admin
cluster (which uses a different Atlas project).

**Executed against both clusters**, all three values read back canonical:

- public cluster: 3 updates (IG URL, IG handle, FB URL).
- nested admin cluster: 3 updates (IG URL, IG handle, FB URL — the latter was empty).

`scripts/migrate-instagram-handle.mjs` was **retargeted rather than deleted**: a future
accidental re-run must not roll Instagram back to the 2026-11-26 value. It now points at
the same canonical values and carries a "superseded" header.

## Files changed

| File | Change |
| :--- | :--- |
| `.env`, `.env.example` | Three social keys updated (both trees). |
| `lib/static-site-content.ts` | `STATIC_SITE_SETTINGS` URL + handle fallbacks; this is the snapshot `Footer` and `lib/social-links.ts` read. |
| `lib/seo.ts` | Both `sameAs` arrays (Organization **and** LocalBusiness) updated together so the two JSON-LD nodes cannot disagree. |
| `app/components/Footer.tsx` | `SOCIAL_FALLBACK` constants + header comment. |
| `app/(site)/contact/page.tsx`, `app/api/settings/route.ts` | Instagram handle fallbacks. |
| `WEBSITE_CONTENT_SOFT_COPY.md` | Handle in the content inventory. |
| `lib/social-links.ts` | Fallback comment; Facebook is now served **and used**. |
| `email-templates/email-signature.html`, `license-expiry-email.html`, `license-expiry-email-copy-paste.html`, `diwali-email.html` | Baked-in Instagram href updated; Facebook `<img>` wrapped in `<a data-social="facebook" href="…">` so the existing generic resolver keeps it live. Five anchors per file now, not four. |
| `email-templates/README.md` | Facebook ruling rewritten (see below). |
| nested `sarvadnya-advanced/` | `.env`, `.env.example` (CRLF preserved), dead-weight `app/(site)/contact/page.tsx`, `app/api/settings/route.ts` handle fallback, `WEBSITE_CONTENT_SOFT_COPY.md`, `scripts/bootstrap.mjs` seed (now includes the FB key, `$setOnInsert` so admin edits persist). Live cluster migrated too. |

## Facebook "never link" ruling — explicitly superseded

The 2026-11-20 owner ruling (*"add facebook tag in social media, just dont link
facebook"*) and the 2026-11-20/26 README sections said the icon must stay unlinked
**because the available URL was wrong**. This instruction supplies the correct official
company page and says to use it "everywhere", which removes the reason for the ruling.
Accordingly all four email templates now link Facebook. The dead
`facebook.com/sarvadnyainfotech` URL must still never be reintroduced. The reference
Tally eDM (`tally-rental-expiry-actual.html`) is untouched — it never had Facebook.

## Verification (owner-requested later the same day)

The owner explicitly asked to *"run build test, check correctness and commit … and push"*,
which lifts the single-pass directive for this change.

- `npm run build` — exit 0 (52 s compile, 176 static pages, types/lint valid). No dev server
  was running, so the §2.1 `.next` hazard did not apply.
- `npm run test:all` — all suites green, zero failures. The three `check:seo` title-length
  warnings and the `MODULE_TYPELESS_PACKAGE_JSON` notices are pre-existing and non-fatal.
- Live `GET /api/settings` and `/api/social-links` on `www.sarvadnyainfotech.com` both return
  the new URLs/handle; the built homepage HTML carries them too.
- Nested `npm run typecheck` — exit 0 after deleting stale generated `.next/types` for the
  payments routes removed in 2026-11-16 (the failure was in generated artifacts, not source).
- Committed and pushed: public tree to `origin` + `secondary`; admin fork to its own `origin`.

No manual deploy was performed — Git push is the project's normal deploy trigger.
