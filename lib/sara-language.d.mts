// CHANGE: 2026-12-04 — type declarations for the pure-ESM language module
// (lib/sara-language.mjs). Hand-written and minimal, same pattern as
// lib/sara-guard.d.mts, so TS gets types without a build step.

export type SaraLanguage =
  | 'en'
  | 'hi'
  | 'mr'
  | 'hi-latn'
  | 'gu'
  | 'ta'
  | 'te'
  | 'bn'
  | 'kn'
  | 'ml'
  | 'pa'
  | 'ur';

export const ENGLISH: 'en';

export const LANGUAGES: Record<
  SaraLanguage,
  { name: string; script: string; canned: string }
>;

export function detectLanguage(text: unknown): SaraLanguage;
export function isNonEnglish(language: unknown): boolean;
export function languageName(language: unknown): string;
export function buildLanguageBlock(text: unknown): string;
export function cannedReply(
  key: string,
  language?: string,
  params?: Record<string, string>
): string;
