# 2026-12-02 — Pending batch: honeypot anti-bot, WhatsApp number, SEO/TSS copy, UI/template updates

## Summary

Documented and packaged the pending tracked worktree changes that accumulated before/around the 2026-12-02 spam-block follow-up. This batch adds a hidden honeypot field across public form surfaces, normalizes the official WhatsApp number, applies targeted SEO/TSS copy/layout metadata updates, refreshes consent/support UI pieces, updates email templates/brochures, and keeps the blocklist/careers-status fixes from the earlier commit intact.

## Honeypot anti-bot filter

- Added hidden `companyWebsite` honeypot field (CSS hidden, `tabIndex=-1`, `autoComplete=off`, `aria-hidden` wrapper) to public form UIs:
  - `app/components/UnifiedContactModal.tsx`
  - `app/(site)/contact/page.tsx`
  - `app/components/QuickSupportModal.tsx` (Ask Sara lead submit sends empty honeypot)
  - `app/(site)/report-problem/page.tsx`
  - `app/components/TssRenewalForm.tsx` (default/compact/inline variants)
- Added server-side silent rejection when `companyWebsite` is filled:
  - `app/api/contact/route.ts`
  - `app/api/email/submit/route.ts`
  - `app/api/problem-reports/route.ts`
  - `app/api/tss-renewal/route.ts`
- Behavior: return generic success with `saved:false, sent:false, honeypot:true`; no DB save, no email. Logs `visitorLog('warn', 'honeypot triggered ...')` with masked IP.

## WhatsApp number normalization

- Official WhatsApp number set to `9321028664` (independent of support mobile `9821309060`):
  - `.env.example`, `app/api/settings/route.ts`, `lib/site-settings.ts`, `lib/social-links.ts`
  - `app/(site)/contact/page.tsx` (wa.me URL uses country code), `app/(site)/modules/ModulesPageClient.tsx`
  - email templates: Diwali, signature, license-expiry templates

## SEO / TSS / content updates

- Metadata/title intent updates: cloud, modules, products, services, TSS, news, tools TSS expiry checker layouts/pages.
- TSS page copy/FAQ alignment for renewal routes and steps; search index/curriculum text updates.
- `ModuleCta` / support/chrome/consent UI refinements; consent icon uses lucide `Cookie`/`X`.

## Assets

- Updated tracked brochure PDFs in `public/brochures/`.

## Verification

- `git diff --check` clean after whitespace fixes.
- `npm run build` passed (Next 15.5.29) before commit.

## Notes

- Honeypot is defense-in-depth; it complements the existing contact blocklist and rate limits. It intentionally does not block legitimate users because the field is hidden from humans and not keyboard-focusable.
- The earlier 2026-12-02 blocklist/careers-status/Tally-caps commit remains separate (`0cae5bd`).
