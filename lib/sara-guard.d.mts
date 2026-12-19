// CHANGE: 2026-10-22 — type declarations for the pure-ESM Sara guard module
// (lib/sara-guard.mjs). Hand-written and minimal, same pattern as
// email-templates/email-autoreply.d.mts and lib/careers-referral.d.mts, so TS gets types
// without a build step.
// CHANGE: 2026-10-30 — added the shortcut/link rules (isShortcutLabel,
// formatShortcut, sanitizeShortcutButtons) plus the 2026-10-29 helpers that were
// missing from this file (hasCtaButton, stripCtaButtons, isOffTopicQuery,
// isDiscountQuery, buildDiscountReply) and the widened action union.

export const SALES_LONG_REPLY_CHARS: number;

export function containsProgrammingCode(text: unknown): boolean;
export function isCustomBuildRequest(text: unknown): boolean;
export function countQuestions(text: unknown): number;
export function hasDiscoveryQuestion(text: unknown): boolean;
export function hasCtaButton(text: unknown): boolean;
export function isTdlRequest(text: unknown): boolean;

export function isShortcutLabel(label: unknown): boolean;
export function formatShortcut(label: string): string;
export function sanitizeShortcutButtons(text?: string): {
  text: string;
  changed: boolean;
};
export function sanitizeButtonUrls(text?: string): {
  text: string;
  changed: boolean;
};

export function buildNoCodeReply(
  userQuery?: string,
  options?: { isLearn?: boolean; language?: string }
): string;

export function buildDiscoveryBlock(
  userQuery?: string,
  options?: { isLearn?: boolean; includeButton?: boolean; language?: string }
): string;

export function isOffTopicQuery(query?: string): boolean;
export function stripCtaButtons(text?: string): string;
export function isDiscountQuery(query?: string): boolean;
export function buildDiscountReply(query?: string, options?: { language?: string }): string;
export function hasQuotedPrice(reply?: string, query?: string): boolean;

export type ConsultantGuardAction =
  | 'none'
  | 'blocked-code'
  | 'factual-safety'
  | 'added-discovery'
  | 'soft-length-nudge'
  | 'pricing-redirect'
  | 'stripped-offtopic-cta'
  | 'fixed-shortcut-markup'
  | 'fixed-button-markup';

export function applyConsultantGuard(
  reply: string,
  userQuery?: string,
  options?: { isLearn?: boolean; allowDepth?: boolean; language?: string }
): {
  reply: string;
  action: ConsultantGuardAction;
};
