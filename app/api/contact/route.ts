import { NextResponse } from 'next/server';
import { saveSubmission } from '@/lib/mongodb-utils';
import { isValidEmail, sendBlockedSubmissionNotice } from '@/lib/email';
import { sendEmailDirect } from '@/lib/email-queue';
import { getDestinationFromPath } from '@/lib/form-destinations';
import { isBlockedSubmissionContact, normalizeSubmissionContact } from '@/lib/submission-blocklist';
import {
  getRequestMeta,
  lookupGeo,
  isValidSessionId,
  markConversion,
  visitorLog,
  isIgnoredRequest,
  maskIp,
} from '@/lib/visitors';
import type { GeoInfo } from '@/lib/visitors';

export const runtime = 'nodejs';
export const maxDuration = 60;

const RATE_LIMIT = Number(process.env.EMAIL_RATE_LIMIT || 30);
const RATE_WINDOW = 60_000;
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function sanitize(str: unknown): string {
  if (typeof str !== 'string') return '';
  return str
    .replace(/[<>]/g, '') // Basic tag removal
    .trim()
    .substring(0, 2000); // Length limit
}

function sanitizeJobKey(value: unknown): string {
  return String(value || '')
    .replace(/[^a-zA-Z0-9-]/g, '')
    .substring(0, 120);
}

function sanitizeDestination(value: unknown): string {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .substring(0, 40);
}

function getClientIp(request: Request): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('x-real-ip')
    || 'anonymous'
  );
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (entry && now < entry.resetAt) {
    entry.count++;
    if (entry.count > RATE_LIMIT) return true;
  } else {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW });
  }

  if (rateLimitMap.size > 5000) {
    for (const [key, val] of rateLimitMap) {
      if (val.resetAt < now) rateLimitMap.delete(key);
    }
  }

  return false;
}

function entryResetAt(ip: string): number {
  return rateLimitMap.get(ip)?.resetAt || Date.now();
}

// Resolve the page destination for a submission. An explicit `destination` in
// the body wins; otherwise the Referer (same-origin form pages send the full
// URL) is mapped through the route → destination table. No match = legacy
// behavior (save only, no email).
function resolveDestination(rawData: any, request: Request): string {
  const explicit = sanitizeDestination(rawData?.destination);
  if (explicit) return explicit;
  try {
    const referer = request.headers.get('referer');
    if (referer) {
      const pathname = new URL(referer).pathname;
      const fromPath = getDestinationFromPath(pathname);
      if (fromPath) return fromPath;
    }
  } catch {
    // ignore unparseable referer
  }
  return '';
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: 'Too many requests, please slow down.' },
      { status: 429, headers: { 'Retry-After': String(Math.ceil((entryResetAt(ip) - Date.now()) / 1000)) } }
    );
  }

  try {
    const rawData = await request.json();

    // CHANGE: 2026-12-02 — honeypot: hidden CSS field; bots often fill every field.
    // Silently reject (generic success, no save, no email) so bots get no signal.
    if (String(rawData.companyWebsite || '').trim()) {
      visitorLog('warn', 'honeypot triggered — submission dropped', { ip: maskIp(getRequestMeta(request).ip) });
      return NextResponse.json({ message: 'Submission successful', ok: true, saved: false, sent: false, honeypot: true });
    }

    // Data Sanitization
    const destination = resolveDestination(rawData, request);
    const data = {
      name: sanitize(rawData.name),
      email: sanitize(rawData.email),
      contact: sanitize(rawData.contact),
      service: sanitize(rawData.service),
      formType: sanitize(rawData.formType),
      description: sanitize(rawData.description),
      // CHANGE: 2026-11-20 — optional serial number from the Renew enquiry form.
      ...(rawData.serialNumber ? { serialNumber: sanitize(rawData.serialNumber) } : {}),
      ...(destination ? { destination } : {}),
    };

    // Basic validation
    if (!data.name || !data.email || !data.contact) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // CHANGE: 2026-08-18 — Removed GPC gating. Full IP, geo always collected.
    // Passive lead enrichment: capture IP, UA, geo (cache-first) and session id.
    const meta = getRequestMeta(request);

    // CHANGE: 2026-09-30 — Ignore-list gate. Writes to the PRODUCTION
    // `form_submissions` collection and fires a REAL Resend email; a dev test
    // otherwise left genuine lead records in prod and real mail in the team inbox.
    if (isIgnoredRequest(request)) {
      visitorLog('warn', 'ignored ip — submission not saved, no email sent', {
        ip: maskIp(meta.ip),
        destination,
      });
      return NextResponse.json({ message: 'Submission successful', saved: false, ignored: true });
    }

    const sessionId = isValidSessionId(rawData.sessionId) ? String(rawData.sessionId) : '';
    const { geo } = await lookupGeo(meta.ip);
    const normalizedContact = normalizeSubmissionContact(data.contact);
    const blockedContact = await isBlockedSubmissionContact(normalizedContact);
    const submissionData = {
      ...data,
      ...(normalizedContact ? { contactNormalized: normalizedContact } : {}),
      ...(blockedContact ? { blocked: true, blockedReason: 'blocked-contact' } : {}),
      ip: meta.ip,
      userAgent: meta.userAgent || undefined,
      geo,
      ...(sessionId ? { sessionId } : {}),
    };
    if (sessionId) await markConversion(sessionId);
    visitorLog('debug', 'submission enriched', {
      session: sessionId.slice(0, 8),
      country: geo?.country ?? null,
      blockedContact,
    });

    // Always persist the submission first so no enquiry is ever lost.
    const result = await saveSubmission(submissionData);
    const submissionId = result.insertedId.toString();

    // CHANGE: 2026-12-02 — blocked contact numbers are saved for audit but never
    // forwarded to the team. The form still receives a normal success response so bots do
    // not learn which numbers are filtered.
    // CHANGE: 2026-12-04 — owner: a blocked submission now gets a generic rejection email.
    // It is sent only to the submitter (never CC'd to the team) and carries no hint that a
    // blocklist exists.
    if (blockedContact) {
      const rejection = isValidEmail(submissionData.email)
        ? await sendBlockedSubmissionNotice(submissionData)
        : { ok: false, sentTo: undefined, error: 'no-submitter-email' };
      visitorLog('warn', 'blocked contact — submission saved, rejection email attempted', {
        ip: maskIp(meta.ip),
        destination,
        contact: normalizedContact,
        rejectionSent: rejection.ok,
      });
      return NextResponse.json({
        message: 'Submission successful',
        ok: true,
        saved: true,
        sent: false,
        blocked: true,
        clientEmailSent: rejection.ok,
      });
    }

    // CHANGE: 2026-11-21 — an unknown page used to be save-only (admin panel
    // only). Keep the company copy suppressed (legacy behaviour) but still send
    // the lead their acknowledgement receipt — the enquiry is a lead either way.
    if (!destination) {
      const ack = await sendEmailDirect({
        jobKey: sanitizeJobKey(rawData.requestId) || submissionId,
        formType: data.formType,
        destination: '',
        skipCompanyCopy: true,
        submission: {
          ...submissionData,
          email: isValidEmail(submissionData.email) ? submissionData.email : '',
        },
      });
      return NextResponse.json({
        message: 'Submission successful',
        saved: true,
        clientEmailSent: ack.clientEmailSent,
        jobId: ack.jobKey,
      });
    }

    // Per-page routing with exactly-once dedupe: the client supplies a stable
    // requestId per form, so a retried POST re-uses the same jobKey and can
    // never fire a second email. Server fallback is the submission _id.
    const jobKey = sanitizeJobKey(rawData.requestId) || submissionId;
    const send = await sendEmailDirect({
      jobKey,
      formType: data.formType,
      destination,
      // Enquiry forms sometimes submit a phone number as the email field. Keep
      // it in the saved record, but only surface a valid email to the sender
      // (a bad replyTo would otherwise fail the Resend call).
      submission: {
        ...submissionData,
        email: isValidEmail(submissionData.email) ? submissionData.email : '',
      },
    });

    return NextResponse.json({
      message: 'Submission successful',
      ok: true,
      saved: true,
      sent: send.sent,
      clientEmailSent: send.clientEmailSent,
      deduped: send.deduped,
      jobId: send.jobKey,
    });
  } catch (error) {
    console.error('Submission API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
