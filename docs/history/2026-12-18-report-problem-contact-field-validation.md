# 2026-12-18 — /report-problem submissions failed because API required an email field the form never sent

**Date:** 2026-12-18  
**Area:** Public site — Report a Problem form (`/report-problem`)  
**Status:** Fixed in code; live site needs deploy of commit `7216ca0` (or later)

## Symptom

On the deployed site, submitting `/report-problem` showed:

> "Name, email, and issue details are required"

even when the user filled in the issue details.

## Root cause

The form and API were out of sync:

- `app/(site)/report-problem/page.tsx` posts `{ name, contact, pageUrl, issueType, description, companyWebsite }`.
  - `contact` is optional and labeled "Email or phone".
  - only `description` is required by the UI.
  - it does **not** send an `email` field.
- `app/api/problem-reports/route.ts` validated:
  - `if (!data.name || !data.email || !data.description) return 400 "Name, email, and issue details are required"`
  - then required `isValidEmail(data.email)`.

Because `email` was never submitted, the API rejected every real submission.

## Fix

Updated `app/api/problem-reports/route.ts` (CHANGE 2026-12-18):

- Read contact from `contact` (or legacy `phone`); read email from `email`, or derive it from `contact` when the contact value is a valid email.
- Require only `description` (matches the form).
- Validate email format only when an email value is actually provided.
- Kept backward compatibility for older payloads that send `email`/`phone`.
- Clarified error messages ("Please describe the issue." / "Please provide a valid email address.").

The form UI was not changed.

## Verification

- Code inspection only (no build/tests run per session working mode instruction).
- Confirmed the deployed symptom matches the old API validation path.

## Files

- `app/api/problem-reports/route.ts` — validation/parsing fix
- `docs/history/2026-12-18-report-problem-contact-field-validation.md`
- `docs/HISTORY.md`
