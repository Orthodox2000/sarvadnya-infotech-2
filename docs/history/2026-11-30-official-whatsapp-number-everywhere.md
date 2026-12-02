# 2026-11-30 — Official WhatsApp number 9321028664 everywhere

## Ask

Owner: *"update our whatsapp number to 9321028664 everywhere and use it as the official
WhatsApp number."*

## Canonical value and formats

| Context | Value |
| :--- | :--- |
| Stored setting / env | `9321028664` (10 digits) |
| Click-to-chat | `https://wa.me/919321028664` |
| Display | `+91 93210 28664` |

The support mobile `9821309060` was **not** changed. WhatsApp is now an independent
setting: `/api/settings`, `lib/site-settings.ts`, the contact page, `SupportButton` and
`Footer` no longer fall back to `support_phone` when the WhatsApp value is absent.

## Changed sources

- Env: `.env`, `.env.example`.
- Live settings: `settings.NEXT_PUBLIC_WHATSAPP_PHONE` changed from `9870942557` to
  `9321028664` (read back after write).
- Vercel: `NEXT_PUBLIC_WHATSAPP_PHONE` added to `sarvadnya-live` Production + Preview as
  Config. `sarvadnya-backend` was not touched.
- App fallbacks: `lib/static-site-content.ts`, `lib/social-links.ts`,
  `lib/site-settings.ts`, `app/api/settings/route.ts`.
- UI: `app/(site)/contact/page.tsx` (also adds the missing `91` country code to `wa.me`),
  `app/components/SupportButton.tsx`, `app/components/Footer.tsx`,
  `app/components/modules/ModuleCta.tsx`, `app/(site)/modules/ModulesPageClient.tsx`.
- Email templates: `diwali-email.html`, `email-signature.html`, `license-expiry-email.html`,
  `license-expiry-email-copy-paste.html`.
- News seed copy: `scripts/seed_news.mjs` (six CTA paragraphs). The CHANGE header notes the
  retired number; the article bodies no longer use it.
- PDF brochures: `container-handling`, `dms`, `garment-footwear`, `housing-society`,
  `salesman-agent`, `transport`. Click-to-chat URIs and structure labels were rewritten in
  place (same byte length); the visible number blocks were covered and re-rendered with the
  new number, and the old digits were blanked from the PDF text layer so `pdftotext` now
  reports only `+91 93210 28664`. A future source-file rebuild should still regenerate the
  brochures from the canonical value rather than patching the binaries again.
- Live content DB: `news` and `learning_content` documents were scanned and the old
  formatted number replaced; a post-write scan found no old number in either collection.

## Historical mentions left intact

Old numbers in `docs/history/`, `daily logs/` and the `scripts/seed_news.mjs` CHANGE header
are records of earlier incidents and were deliberately not rewritten.

## Verification / pending

- Static grep: no `9870942557`, `98709 42557`, `919870942557` or `+919870942557` remains in
  active source, active content, email templates, PDF bytes or PDF structure labels.
  `pdftotext` across all six patched brochures shows only `+91 93210 28664`.
  The retired number remains only in historical logs and the `scripts/seed_news.mjs` CHANGE header.
- Settings readback: `NEXT_PUBLIC_WHATSAPP_PHONE = "9321028664"`.
- DB post-write scan: zero documents with the retired number.
- Per the owner's single-turn mode, no lint/build/dev server was run for this change.
- Not pushed or deployed: confirmation requested before either. A deployment is required for
  the patched PDFs and code fallbacks to reach the live domain; the settings DB change is
  already live for dynamic readers.
