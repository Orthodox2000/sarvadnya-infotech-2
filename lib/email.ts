import { Resend } from 'resend';
// CHANGE: 2026-09-21 — Logo is embedded as an inline attachment (cid:) so it
// renders in every client even when external images are blocked.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getSettings } from '@/lib/mongodb-utils';
import { parseDevice } from '@/lib/visitors';
import type { GeoInfo } from '@/lib/visitors';
// CHANGE: 2026-09-21 — Branded client auto-reply template lives in a pure ESM
// module so it can be rendered by the preview script too (scripts/email-preview.mjs).
// CHANGE: 2026-11-20 — Email templates relocated to `email-templates/`; imports
// below follow the move, module APIs and rendering behaviour are unchanged.
import {
  buildClientAutoreplyHtml,
  CLIENT_AUTOREPLY_SUBJECT,
  DEFAULT_COMPANY,
} from '@/email-templates/email-autoreply.mjs';
import type { AutoreplyCompany } from '@/email-templates/email-autoreply.mjs';
// CHANGE: 2026-11-04 — Same masthead/footer markup for every template (internal
// form copy included), so the brand cannot drift template by template.
import { renderBrandHeader, renderBrandFooter } from '@/email-templates/email-brand.mjs';
import type { EmailLogo } from '@/email-templates/email-brand.mjs';

export interface FormSubmissionPayload {
  name: string;
  email: string;
  contact: string;
  service?: string;
  description?: string;
  formType?: string;
  destination?: string;
  ip?: string;
  userAgent?: string;
  geo?: GeoInfo | null;
  sessionId?: string;
  // CHANGE: 2026-11-20 — optional Tally serial number on license-renewal enquiries.
  serialNumber?: string;
  // CHANGE: 2026-12-02 — campaign attribution forwarded into the notification mail.
  utmParams?: { source?: string; medium?: string; campaign?: string; term?: string; content?: string };
}

export interface SendResult {
  ok: boolean;
  recipients: string[];
  messageId?: string;
  error?: string;
}

export interface AutoreplySendResult {
  ok: boolean;
  sentTo?: string;
  messageId?: string;
  error?: string;
  skipped?: boolean;
}

export interface EmailConfig {
  apiKey: string;
  from: string;
  recipients: string[];
}

export interface EmailDiagnostic {
  configured: boolean;
  apiKeyPresent: boolean;
  from: string;
  fromDomain: string;
  recipients: string[];
  recipientCount: number;
  usesDefaultSender: boolean;
  formRecipients: Record<string, string[]>;
  destinations: Record<string, string[]>;
}

export const FORM_TYPES = ['quote', 'enquire', 'support', 'callback', 'demo', 'general', 'tss-renewal', 'license-renewal'] as const;

export type FormType = (typeof FORM_TYPES)[number];

const DEFAULT_SENDER = 'webenquiry@en.sarvadnyainfotech.com';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const FORM_TYPE_LABELS: Record<string, string> = {
  quote: 'Quote Request',
  enquire: 'Product Enquiry',
  support: 'Priority Support',
  callback: 'Callback Request',
  demo: 'Enquiry Request',
  general: 'Contact Request',
  'tss-renewal': 'TSS Renewal',
  // CHANGE: 2026-11-20 — "Renew" CTA on product pages opens this enquiry.
  'license-renewal': 'Tally License Renewal',
  // CHANGE: 2026-10-30 — careers emails (resume saved / job application) so the
  // admin send ledger labels them correctly instead of "Web Enquiry". Not added
  // to FORM_TYPES on purpose: careers routing is destination-first ('careers'),
  // and an unknown type must never fall back to the general recipient list.
  careers: 'Careers / Job Applications',
};

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(String(value).trim());
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function maskEmail(email: string): string {
  const at = email.lastIndexOf('@');
  if (at <= 0) return '***@***';
  return `***${email.slice(at)}`;
}

export function getFormTypeLabel(formType?: string): string {
  return FORM_TYPE_LABELS[formType || 'general'] || 'Web Enquiry';
}

export function getSubject(formType?: string): string {
  return `New ${getFormTypeLabel(formType)} — Sarvadnya Infotech`;
}

export function buildFormEmailHtml(
  submission: FormSubmissionPayload,
  options?: { company?: AutoreplyCompany; logo?: EmailLogo }
): string {
  const company = options?.company || DEFAULT_COMPANY;

  const gpcOptOut = !submission.geo && !submission.ip;

  const location = submission.geo
    ? [submission.geo.city, submission.geo.region, submission.geo.country]
        .filter(Boolean)
        .join(', ') +
      (submission.geo.countryCode ? ` (${submission.geo.countryCode})` : '')
    : gpcOptOut
      ? 'Privacy opt-out (Global Privacy Control)'
      : '—';

  const connection = submission.geo
    ? [submission.geo.isp && `ISP: ${submission.geo.isp}`, submission.geo.asn && `ASN: ${submission.geo.asn}`]
        .filter(Boolean)
        .join(' · ')
    : '';

  // CHANGE: 2026-08-29 — Full IP shown in the internal email copy (ipMasked removed).
  const ipValue = submission.ip || '—';

  const device = submission.userAgent
    ? (() => {
        const d = parseDevice(submission.userAgent);
        const label = `${d.browser} on ${d.os}${d.type !== 'desktop' && d.type !== 'unknown' ? ` (${d.type})` : ''}`;
        return label;
      })()
    : '';

  const rows = [
    { label: 'Name', value: submission.name },
    { label: 'Email', value: submission.email },
    { label: 'Contact No.', value: submission.contact },
    { label: 'Service / Product', value: submission.service || '—' },
    // CHANGE: 2026-11-20 — show the optional serial number only when supplied.
    ...(submission.serialNumber ? [{ label: 'Tally Serial Number', value: submission.serialNumber }] : []),
    { label: 'Form Type', value: getFormTypeLabel(submission.formType) },
    { label: 'Visitor Location', value: location },
    { label: 'IP Address', value: ipValue },
    ...(connection ? [{ label: 'Connection', value: connection }] : []),
    ...(device ? [{ label: 'Device', value: device }] : []),
    ...(submission.utmParams && Object.values(submission.utmParams).some(Boolean)
      ? [{
          label: 'Campaign (UTM)',
          value: [
            submission.utmParams.source ? `source=${submission.utmParams.source}` : '',
            submission.utmParams.medium ? `medium=${submission.utmParams.medium}` : '',
            submission.utmParams.campaign ? `campaign=${submission.utmParams.campaign}` : '',
            submission.utmParams.term ? `term=${submission.utmParams.term}` : '',
            submission.utmParams.content ? `content=${submission.utmParams.content}` : '',
          ].filter(Boolean).join(' · '),
        }]
      : []),
    { label: 'Message', value: submission.description || '—' },
  ];

  const rowsHtml = rows
    .map(
      (row) => `
      <tr>
        <td style="padding:10px 14px;background:#E8F0F0;border:1px solid #D9E8E8;border-radius:8px;font-weight:700;color:#045A57;font-size:12px;white-space:nowrap;vertical-align:top;">${escapeHtml(row.label)}</td>
        <td style="padding:10px 14px;border:1px solid #D9E8E8;border-radius:8px;color:#2a2d34;font-size:13px;word-break:break-word;">${escapeHtml(row.value)}</td>
      </tr>`
    )
    .join('');

  return `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="x-apple-disable-message-reformatting" />
    <title>New ${escapeHtml(getFormTypeLabel(submission.formType))}</title>
  </head>
  <body style="margin:0;padding:0;background:#f1f3f2;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f1f3f2;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 8px 24px rgba(31,77,58,0.08);">
            ${renderBrandHeader({ company, logo: options?.logo })}
            <tr>
              <td style="padding:24px;">
                <p style="margin:0 0 6px;color:#045A57;font-size:20px;font-weight:800;">New ${escapeHtml(getFormTypeLabel(submission.formType))}</p>
                <p style="margin:0 0 16px;color:#5b6b64;font-size:13px;line-height:1.5;">A new web enquiry has been received. Details below:</p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
                  ${rowsHtml}
                </table>
              </td>
            </tr>
            ${renderBrandFooter({
              company,
              footerHtml: `This is an automated notification. Reply to this email to respond to the enquirer directly (their address is set as the reply-to).${submission.sessionId ? ` Captured via passive visitor identification · Session ${escapeHtml(submission.sessionId.slice(0, 8))}…` : ' Captured via passive visitor identification.'}`,
            })}
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

// Recipients resolve from the admin-managed settings (DB), falling back to env.
// The client NEVER controls who receives these internal emails.
function parseEmailList(raw: string): string[] {
  return String(raw || '')
    .split(',')
    .map((r) => r.trim().toLowerCase())
    .filter((r) => isValidEmail(r));
}

export async function getEmailConfig(): Promise<EmailConfig> {
  let settings: Record<string, any> = {};
  try {
    settings = await getSettings();
  } catch {
    settings = {};
  }

  const apiKey = String(settings.RESEND_API_KEY || process.env.RESEND_API_KEY || '');
  const from = String(settings.RESEND_SENDER_EMAIL || process.env.RESEND_SENDER_EMAIL || DEFAULT_SENDER);
  const recipients = parseEmailList(String(settings.EMAIL_RECIPIENTS || process.env.RESEND_INTERNAL_TO || ''));

  return { apiKey, from, recipients };
}

// Per-form-type recipient map. Stored in DB as setting `EMAIL_FORM_RECIPIENTS`
// (JSON: { "demo": "a@x.com", "quote": "b@x.com", ... }). Any type without a
// valid entry falls back to the global internal list. Admin-editable.
export async function getFormRecipients(): Promise<Record<string, string[]>> {
  let settings: Record<string, any> = {};
  try {
    settings = await getSettings();
  } catch {
    settings = {};
  }

  const globalList = parseEmailList(String(settings.EMAIL_RECIPIENTS || process.env.RESEND_INTERNAL_TO || ''));

  let configured: Record<string, string> = {};
  const raw = String(settings.EMAIL_FORM_RECIPIENTS || process.env.EMAIL_FORM_RECIPIENTS || '');
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) configured = parsed;
    } catch {
      configured = {};
    }
  }

  const map: Record<string, string[]> = {};
  for (const type of FORM_TYPES) {
    const list = parseEmailList(configured[type]);
    map[type] = list.length > 0 ? list : globalList;
  }
  return map;
}

export async function resolveFormRecipients(formType?: string): Promise<string[]> {
  const map = await getFormRecipients();
  const type = (FORM_TYPES as readonly string[]).includes(String(formType || '')) ? (formType as string) : 'general';
  return map[type] || [];
}

// Per-page destination recipients. Stored in DB as setting
// `EMAIL_DESTINATION_RECIPIENTS` (JSON: { "<page-key>": "a@x.com", ... }).
// Empty/missing = NO email for that page (opt-in; quota-friendly).
export async function getDestinationRecipients(): Promise<Record<string, string[]>> {
  let settings: Record<string, any> = {};
  try {
    settings = await getSettings();
  } catch {
    settings = {};
  }

  let configured: Record<string, string> = {};
  const raw = String(settings.EMAIL_DESTINATION_RECIPIENTS || process.env.EMAIL_DESTINATION_RECIPIENTS || '');
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) configured = parsed;
    } catch {
      configured = {};
    }
  }

  const map: Record<string, string[]> = {};
  for (const key of Object.keys(configured)) {
    map[key] = parseEmailList(configured[key]);
  }
  return map;
}

// Recipient resolution for a submission. A page-level destination wins:
//   - destination configured with recipients → those recipients
//   - destination configured empty, or not configured at all → NO email (opt-in)
//   - no destination → per-form-type recipients → global fallback
export async function resolveRecipients(input: {
  destination?: string;
  formType?: string;
}): Promise<string[]> {
  const destination = String(input.destination || '').trim().toLowerCase();
  if (destination) {
    const map = await getDestinationRecipients();
    if (Object.prototype.hasOwnProperty.call(map, destination)) {
      return map[destination] || [];
    }
    return [];
  }
  return resolveFormRecipients(input.formType);
}

export async function sendInternalFormCopy(
  submission: FormSubmissionPayload,
  options?: { recipients?: string[]; from?: string; destination?: string }
): Promise<SendResult> {
  const { apiKey, from: configuredFrom } = await getEmailConfig();

  if (!apiKey) {
    return { ok: false, recipients: [], error: 'RESEND_API_KEY is not configured' };
  }

  const recipients = options?.recipients?.length
    ? options.recipients
    : await resolveFormRecipients(submission.formType);
  const from = options?.from || configuredFrom;

  if (recipients.length === 0) {
    return { ok: false, recipients: [], error: 'No internal recipient configured (set EMAIL_FORM_RECIPIENTS / RESEND_INTERNAL_TO)' };
  }
  if (!isValidEmail(from)) {
    return { ok: false, recipients, error: `Invalid sender address: ${from}` };
  }

  const resend = new Resend(apiKey);
  // CHANGE: 2026-11-04 — Global CC is now destination-scoped: only a category
  // ticked in the admin Email Config may carry it (see getGlobalCc). The explicit
  // option wins so a queue retry uses the job's stored destination.
  const globalCc = await getGlobalCc(options?.destination || submission.destination || submission.formType);
  // CHANGE: 2026-11-04 — Internal copy renders the same masthead as customer
  // mail, with the logo embedded inline so it shows even when images are blocked.
  const company = await getCompanyContact();
  const logoFile = loadInlineLogo();
  const sendPayload: {
    from: string;
    to: string[];
    cc?: string[];
    subject: string;
    html: string;
    replyTo?: string;
    attachments?: { filename: string; content: Buffer; contentType: string; contentId: string }[];
    tags: { name: string; value: string }[];
  } = {
    from,
    to: recipients,
    ...(globalCc ? { cc: globalCc } : {}),
    subject: getSubject(submission.formType),
    html: buildFormEmailHtml(submission, {
      company,
      logo: logoFile ? { cid: 'sarvadnya-logo' } : undefined,
    }),
    ...(logoFile
      ? {
          attachments: [
            {
              filename: 'sarvadnya-logo.png',
              content: logoFile.buffer,
              contentType: 'image/png',
              contentId: 'sarvadnya-logo',
            },
          ],
        }
      : {}),
    tags: [
      { name: 'source', value: 'web-form' },
      { name: 'form_type', value: submission.formType || 'general' },
      { name: 'has_geo', value: submission.geo ? '1' : '0' },
    ],
  };
  // Reply-to points at the enquirer when they gave a real email; enquiry forms
  // that only collect a phone number skip it so Resend never rejects the send.
  if (isValidEmail(submission.email)) sendPayload.replyTo = submission.email;

  const { data, error } = await resend.emails.send(sendPayload);

  if (error) {
    return { ok: false, recipients, error: error.message || 'Resend send failed' };
  }

  return { ok: true, recipients, messageId: data?.id };
}

// ---------- Client acknowledgement (thank you / enquiry receipt) ----------
// CHANGE: 2026-09-21 — New branded auto-reply to the SUBMITTER's own email.
// CHANGE: 2026-11-21 — Owner: "send a thankyou email to people who submit their
// contact and query ... reply to will be info@sarvadnyainfotech.com and sender
// will be sarvadnya web team ... lead who submit query also trigger email not
// just admin panel show." The acknowledgement now ships ENABLED by default and
// echoes the submitted name/email/contact/message/date/product. It remains
// admin-overridable via AUTO_REPLY_ENABLED in settings/env (set to 0 to silence).

function normalizeFlag(value: unknown): boolean {
  return ['1', 'true', 'yes', 'on'].includes(String(value || '').trim().toLowerCase());
}

export async function isAutoreplyEnabled(): Promise<boolean> {
  let settings: Record<string, any> = {};
  try {
    settings = await getSettings();
  } catch {
    settings = {};
  }
  const fromSettings = String(settings.AUTO_REPLY_ENABLED || '');
  if (fromSettings) return normalizeFlag(fromSettings);
  // CHANGE: 2026-11-21 — default ON (was '0'). Every valid lead enquiry is now
  // acknowledged; the admin setting / env var can still switch it off.
  return normalizeFlag(process.env.AUTO_REPLY_ENABLED || '1');
}

// CHANGE: 2026-11-21 — Display name for the acknowledgement's From header.
// Resend expects "Name <address>"; validate the address BEFORE decorating it so
// isValidEmail() never receives a formatted string.
export const AUTOREPLY_SENDER_NAME = 'Sarvadnya Web Team';
export const AUTOREPLY_REPLY_TO = 'info@sarvadnyainfotech.com';

function withSenderName(name: string, address: string): string {
  const addr = String(address || '').trim();
  if (!addr) return addr;
  if (addr.includes('<')) return addr; // already "Name <address>"
  const display = String(name || '').replace(/[\r\n<>]/g, '').trim();
  return display ? `${display} <${addr}>` : addr;
}

function formatSubmittedAt(date = new Date()): string {
  try {
    return `${date.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })} IST`;
  } catch {
    return date.toISOString();
  }
}

// CHANGE: 2026-11-04 — Per-category global CC. The master switch alone no
// longer CCs anything: a page/category must ALSO be ticked in the admin Email
// Config (setting `EMAIL_CC_DESTINATIONS`, JSON array of destination/form keys).
// Owner: "I don't want global CC… each email config has a tick mark; if active,
// that category can trigger global CC." An empty list therefore means NO CC
// anywhere — the safe default after this change.
function parseCcDestinations(raw: unknown): string[] {
  const value = String(raw || '').trim();
  if (!value) return [];
  const clean = (list: unknown[]): string[] =>
    list.map((item) => String(item || '').trim().toLowerCase()).filter(Boolean);
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return clean(parsed);
    if (typeof parsed === 'string') return clean(parsed.split(','));
  } catch {
    return clean(value.split(','));
  }
  return [];
}

export async function getGlobalCc(destination?: string): Promise<string[] | null> {
  let settings: Record<string, any> = {};
  try {
    settings = await getSettings();
  } catch {
    settings = {};
  }
  const fromSettings = String(settings.EMAIL_CC_ENABLED || '');
  const enabled = fromSettings ? normalizeFlag(fromSettings) : normalizeFlag(process.env.EMAIL_CC_ENABLED || '0');
  if (!enabled) return null;
  const address = String(settings.EMAIL_CC || process.env.EMAIL_CC || '').trim().toLowerCase();
  if (!isValidEmail(address)) return null;
  const key = String(destination || '').trim().toLowerCase();
  // No destination → no CC. Only an explicitly ticked category may carry it.
  if (!key) return null;
  const allowed = parseCcDestinations(
    settings.EMAIL_CC_DESTINATIONS || process.env.EMAIL_CC_DESTINATIONS || ''
  );
  if (!allowed.includes(key)) return null;
  return [address];
}

// Site-contact block mirrors what the public Footer renders (Footer.tsx +
// /api/settings): landline is hardcoded on the site, mobile/email/address come
// from settings env with the same fallbacks. Address only shown when configured.
export async function getCompanyContact(): Promise<AutoreplyCompany> {
  let settings: Record<string, any> = {};
  try {
    settings = await getSettings();
  } catch {
    settings = {};
  }

  const email = String(settings.NEXT_PUBLIC_SUPPORT_EMAIL || process.env.NEXT_PUBLIC_SUPPORT_EMAIL || '') || DEFAULT_COMPANY.email;
  const phoneRaw = String(settings.NEXT_PUBLIC_SUPPORT_PHONE || process.env.NEXT_PUBLIC_SUPPORT_PHONE || '') || '9821309060';
  const formatPhone = (p: string): string => {
    const t = p.trim();
    if (t.startsWith('+')) return t;
    if (t.startsWith('91') && t.length === 12) return `+${t}`;
    if (t.length === 10) return `+91 ${t.slice(0, 5)} ${t.slice(5)}`;
    return t;
  };

  return {
    ...DEFAULT_COMPANY,
    email,
    phoneLines: [
      '+022-4974 2200 / +022-4964 7959',
      ...phoneRaw.split(',').map(formatPhone).filter(Boolean),
    ],
    address: String(settings.NEXT_PUBLIC_OFFICE_ADDRESS || process.env.NEXT_PUBLIC_OFFICE_ADDRESS || '') || DEFAULT_COMPANY.address,
  };
}

// CHANGE: 2026-09-21 — Loads the live site's header logo for inline embedding.
// Returns null (→ hosted-URL fallback in the template) if the file is missing.
function loadInlineLogo(): { buffer: Buffer; base64: string } | null {
  try {
    const buffer = readFileSync(join(process.cwd(), 'public', 'TallyCertificate.png'));
    return { buffer, base64: buffer.toString('base64') };
  } catch {
    return null;
  }
}

// CHANGE: 2026-10-30 — Lets a caller decide the logo source BEFORE building the
// HTML: a `cid:` reference is only correct when the attachment will really be
// there. When this returns false the careers templates fall back to the hosted
// URL instead of rendering a broken image.
export function hasInlineLogo(): boolean {
  return loadInlineLogo() !== null;
}

export async function sendClientAutoreply(
  submission: FormSubmissionPayload,
  options?: { from?: string; baseUrl?: string; company?: Partial<AutoreplyCompany> }
): Promise<AutoreplySendResult> {
  if (!(await isAutoreplyEnabled())) {
    return { ok: false, skipped: true, error: 'AUTO_REPLY_ENABLED is off' };
  }
  if (!isValidEmail(submission.email)) {
    return { ok: false, skipped: true, error: 'No valid submitter email to send the auto-reply to' };
  }

  const { apiKey, from: configuredFrom } = await getEmailConfig();
  if (!apiKey) {
    return { ok: false, error: 'RESEND_API_KEY is not configured' };
  }

  let settings: Record<string, any> = {};
  try {
    settings = await getSettings();
  } catch {
    settings = {};
  }
  const fromAddress = String(settings.AUTO_REPLY_FROM || process.env.AUTO_REPLY_FROM || '') || options?.from || configuredFrom;
  const fromName = String(settings.AUTO_REPLY_FROM_NAME || process.env.AUTO_REPLY_FROM_NAME || '').trim() || AUTOREPLY_SENDER_NAME;
  const replyToRaw = String(settings.AUTO_REPLY_REPLY_TO || process.env.AUTO_REPLY_REPLY_TO || '').trim();
  // CHANGE: 2026-11-21 — a malformed override must never drop the reply-to or
  // kill the acknowledgement; fall back to the owner's team inbox.
  const replyTo = isValidEmail(replyToRaw) ? replyToRaw : AUTOREPLY_REPLY_TO;
  const siteUrl = options?.baseUrl || String(process.env.SITE_URL || '').replace(/\/+$/, '') || 'https://sarvadnyainfotech.com';

  if (!isValidEmail(fromAddress)) {
    return { ok: false, error: `Invalid auto-reply sender address: ${fromAddress}` };
  }
  // CHANGE: 2026-11-21 — Resend "Name <address>" so the lead sees the sender as
  // "Sarvadnya Web Team" rather than a raw mailbox.
  const from = withSenderName(fromName, fromAddress);

  const company = options?.company ? { ...DEFAULT_COMPANY, ...options.company } : (await getCompanyContact());

  // CHANGE: 2026-11-23 — the acknowledgement uses the SQUARE company logo
  // (/logo.png) as a normal hosted image. The old `cid:sarvadnya-logo` pointed at
  // the Tally certificate banner and did not render in the received mail; no
  // inline attachment is needed for this email.
  const logo = { url: `${siteUrl}/logo.png` };

  const resend = new Resend(apiKey);
  // CHANGE: 2026-11-23 — owner: the thank-you/acknowledgement must NEVER carry a
  // CC, even if a destination is ticked for the global CC. This path simply omits
  // `cc`; the internal copy and careers mail keep their destination-scoped CC.
  const { data, error } = await resend.emails.send({
    from,
    to: [submission.email],
    subject: CLIENT_AUTOREPLY_SUBJECT,
    html: buildClientAutoreplyHtml({
      name: submission.name,
      email: submission.email,
      contact: submission.contact,
      product: submission.service,
      message: submission.description,
      submittedAt: formatSubmittedAt(),
      company,
      logo,
    }),
    replyTo,
    tags: [
      { name: 'source', value: 'web-form-auto-reply' },
      { name: 'form_type', value: submission.formType || 'general' },
      { name: 'has_geo', value: submission.geo ? '1' : '0' },
    ],
  });

  if (error) {
    return { ok: false, sentTo: submission.email, error: error.message || 'Resend auto-reply send failed' };
  }
  return { ok: true, sentTo: submission.email, messageId: data?.id };
}

// CHANGE: 2026-12-04 — rejection notice for a submission whose contact number is on the
// blocklist (owner: "accept form, don't trigger emails, send error email back to user").
// Deliberately NOT sendTemplatedEmail(): that path applies the destination-scoped global CC,
// and a blocked attempt must never copy the team (it would defeat the "no internal email"
// rule). It also must not reveal that a blocklist exists, so the copy stays generic. It is
// NOT gated by AUTO_REPLY_ENABLED — the owner asked for this reply specifically.
export const BLOCKED_SUBMISSION_SUBJECT = 'Your enquiry could not be submitted';

function escapeEmailHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function sendBlockedSubmissionNotice(
  submission: FormSubmissionPayload
): Promise<AutoreplySendResult> {
  if (!isValidEmail(submission.email)) {
    return { ok: false, skipped: true, error: 'No valid submitter email for the rejection notice' };
  }
  const { apiKey, from: configuredFrom } = await getEmailConfig();
  if (!apiKey) return { ok: false, error: 'RESEND_API_KEY is not configured' };
  if (!isValidEmail(configuredFrom)) {
    return { ok: false, error: `Invalid sender address: ${configuredFrom}` };
  }

  let settings: Record<string, any> = {};
  try {
    settings = await getSettings();
  } catch {
    settings = {};
  }
  const fromName =
    String(settings.AUTO_REPLY_FROM_NAME || process.env.AUTO_REPLY_FROM_NAME || '').trim() ||
    AUTOREPLY_SENDER_NAME;
  const replyToRaw = String(settings.AUTO_REPLY_REPLY_TO || process.env.AUTO_REPLY_REPLY_TO || '').trim();
  const replyTo = isValidEmail(replyToRaw) ? replyToRaw : AUTOREPLY_REPLY_TO;
  const siteUrl =
    String(process.env.SITE_URL || '').replace(/\/+$/, '') || 'https://sarvadnyainfotech.com';
  const company = await getCompanyContact();
  const logo = { url: `${siteUrl}/logo.png` };
  const name = escapeEmailHtml(submission.name || 'there');

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${BLOCKED_SUBMISSION_SUBJECT}</title></head>
<body style="margin:0;padding:0;background:#F4F8F8;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F8F8;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #D9E8E8;border-radius:12px;overflow:hidden;">
        ${renderBrandHeader({ company, logo })}
        <tr><td style="padding:28px 24px;">
          <p style="margin:0 0 14px;color:#1f2937;font-size:15px;line-height:1.7;">Hello ${name},</p>
          <p style="margin:0 0 14px;color:#1f2937;font-size:15px;line-height:1.7;">We could not process the enquiry you submitted through our website. The contact details provided did not pass our verification check, so the request was not forwarded to our team.</p>
          <p style="margin:0 0 14px;color:#1f2937;font-size:15px;line-height:1.7;">If this was a genuine enquiry, please reply to this email or contact us directly and we will be glad to help.</p>
          <p style="margin:0;color:#1f2937;font-size:15px;line-height:1.7;">Regards,<br>${escapeEmailHtml(company.name || 'Sarvadnya Infotech LLP')}</p>
          <p style="margin:18px 0 0;color:#6b7280;font-size:12px;line-height:1.7;">Contact: ${escapeEmailHtml((company.phoneLines || []).join(' / ') || '')}${company.email ? ` &middot; ${escapeEmailHtml(company.email)}` : ''}</p>
        </td></tr>
        ${renderBrandFooter({ company })}
      </table>
    </td></tr>
  </table>
</body></html>`;

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from: withSenderName(fromName, configuredFrom),
    to: [submission.email],
    subject: BLOCKED_SUBMISSION_SUBJECT,
    html,
    replyTo,
    tags: [
      { name: 'source', value: 'web-form-blocked' },
      { name: 'form_type', value: submission.formType || 'general' },
    ],
  });

  if (error) {
    return { ok: false, sentTo: submission.email, error: error.message || 'Resend rejection send failed' };
  }
  return { ok: true, sentTo: submission.email, messageId: data?.id };
}

// CHANGE: 2026-10-30 — Generic templated send, used by the careers emails
// (resume saved / job application). WHY a second sender path at all: the form
// copy is built from FormSubmissionPayload and the client thank-you is a fixed
// marketing template — neither can carry hiring fields, and the applicant
// confirmation must NOT be gated by AUTO_REPLY_ENABLED (that switch exists to
// silence the marketing thank-you on enquiries; an application acknowledgement
// is a core promised behaviour per the owner). This sends a caller-built HTML
// body with the same transport guarantees: sender from config, the global CC,
// and the logo embedded inline (cid:) so it renders even with images blocked.
export interface TemplatedSendInput {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
  from?: string;
  /** Attach public/TallyCertificate.png as cid:sarvadnya-logo for the HTML. */
  inlineLogo?: boolean;
  /**
   * Destination/form key that decides whether the global CC applies. Only a
   * category ticked in the admin Email Config receives the CC (2026-11-04).
   */
  ccDestination?: string;
  tags?: { name: string; value: string }[];
}

export interface TemplatedSendResult {
  ok: boolean;
  sentTo: string[];
  messageId?: string;
  error?: string;
  skipped?: boolean;
}

export async function sendTemplatedEmail(input: TemplatedSendInput): Promise<TemplatedSendResult> {
  const to = (Array.isArray(input.to) ? input.to : [input.to])
    .map((value) => String(value || '').trim().toLowerCase())
    .filter((value) => isValidEmail(value));
  // De-duplicate: the same address twice would make Resend reject the send.
  const uniqueTo = Array.from(new Set(to));
  if (uniqueTo.length === 0) {
    return { ok: false, skipped: true, sentTo: [], error: 'No valid recipient address' };
  }
  if (!String(input.subject || '').trim()) {
    return { ok: false, skipped: true, sentTo: uniqueTo, error: 'Missing subject' };
  }
  if (!String(input.html || '').trim()) {
    return { ok: false, skipped: true, sentTo: uniqueTo, error: 'Missing HTML body' };
  }

  const { apiKey, from: configuredFrom } = await getEmailConfig();
  if (!apiKey) {
    return { ok: false, sentTo: uniqueTo, error: 'RESEND_API_KEY is not configured' };
  }

  const from = String(input.from || '').trim() || configuredFrom;
  if (!isValidEmail(from)) {
    return { ok: false, sentTo: uniqueTo, error: `Invalid sender address: ${from}` };
  }

  const replyTo = input.replyTo && isValidEmail(input.replyTo) ? String(input.replyTo).trim() : undefined;

  // Never CC someone who is already a direct recipient (Resend rejects duplicates).
  // CHANGE: 2026-11-04 — destination-scoped: no tick = no CC, even if enabled.
  const globalCc = await getGlobalCc(input.ccDestination);
  const cc = globalCc ? globalCc.filter((address) => !uniqueTo.includes(address)) : null;

  const logoFile = input.inlineLogo ? loadInlineLogo() : null;

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from,
    to: uniqueTo,
    ...(cc && cc.length > 0 ? { cc } : {}),
    subject: input.subject,
    html: input.html,
    ...(replyTo ? { replyTo } : {}),
    attachments: logoFile
      ? [
          {
            filename: 'sarvadnya-logo.png',
            content: logoFile.buffer,
            contentType: 'image/png',
            contentId: 'sarvadnya-logo',
          },
        ]
      : undefined,
    ...(input.tags && input.tags.length > 0 ? { tags: input.tags } : {}),
  });

  if (error) {
    return { ok: false, sentTo: uniqueTo, error: error.message || 'Resend send failed' };
  }
  return { ok: true, sentTo: uniqueTo, messageId: data?.id };
}

export async function getEmailDiagnostic(): Promise<EmailDiagnostic> {
  const { apiKey, from, recipients } = await getEmailConfig();
  const formMap = await getFormRecipients();
  const destinationMap = await getDestinationRecipients();
  const fromDomain = from.includes('@') ? from.split('@')[1] : '';

  const maskedFormRecipients: Record<string, string[]> = {};
  for (const type of FORM_TYPES) {
    maskedFormRecipients[type] = (formMap[type] || []).map(maskEmail);
  }

  const maskedDestinations: Record<string, string[]> = {};
  for (const key of Object.keys(destinationMap)) {
    maskedDestinations[key] = (destinationMap[key] || []).map(maskEmail);
  }

  return {
    configured: Boolean(apiKey) && recipients.length > 0,
    apiKeyPresent: Boolean(apiKey),
    from: maskEmail(from),
    fromDomain,
    recipients: recipients.map(maskEmail),
    recipientCount: recipients.length,
    usesDefaultSender: from === DEFAULT_SENDER,
    formRecipients: maskedFormRecipients,
    destinations: maskedDestinations,
  };
}
