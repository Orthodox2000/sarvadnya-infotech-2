# 2026-12-18 — /report-problem form rejected valid submissions (API required email field the form never sent)

**Date:** 2026-12-18

## What broke

`/report-problem` asked for an optional "Contact (email or phone)" and only required "What happened?" (`app/(site)/report-problem/page.tsx`). The API (`app/api/problem-reports/route.ts`) still required `name` + `email` + `description` and validated `email` format, but the form never submits an `email` field — so every submission failed with "Name, email, and issue details are required" even when details were filled in.

## Fix

- `app/api/problem-reports/route.ts`: accept contact from `contact` (or legacy `email`/`phone`) and derive `email` when the contact value is a valid email. Require only `description`; validate email format only when an email was actually provided. Error messages clarified.

## Verification

- Code-only fix (no build/tests run per session working mode). Deploy required for the live site to pick it up.

## Files

- `app/api/problem-reports/route.ts`
