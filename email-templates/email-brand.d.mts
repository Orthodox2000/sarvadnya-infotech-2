// CHANGE: 2026-11-20 — Relocated from lib/ to email-templates/; types unchanged.
export type EmailLogo =
  | { cid: string; data?: never; url?: never }
  | { data: string; cid?: never; url?: never }
  | { url: string; cid?: never; data?: never }
  | null
  | undefined;

export interface EmailBrandCompany {
  name?: string;
  tagline?: string;
  website?: string;
  email?: string;
  phoneLines?: string[];
  address?: string;
}

export const EMAIL_LOGO_WIDTH: number;
export const EMAIL_LOGO_HEIGHT: number;
export const EMAIL_COMPANY_LOGO_WIDTH: number;
export const EMAIL_COMPANY_LOGO_HEIGHT: number;

// CHANGE: 2026-12-02 — UTM-tagged site links for mail templates.
export function utmLink(website: string, path?: string, campaign?: string): string;
export function brandLogoSrc(logo: EmailLogo, company?: EmailBrandCompany): string;
export function renderBrandHeader(options?: {
  company?: EmailBrandCompany;
  logo?: EmailLogo;
  align?: 'center' | 'left';
  logoWidth?: number;
  logoHeight?: number;
}): string;
export function renderBrandFooter(options?: {
  company?: EmailBrandCompany;
  footerHtml?: string;
  align?: 'center' | 'left';
}): string;
