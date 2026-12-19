// CHANGE: 2026-08-31 — Blog/article helpers for the news→blog conversion.
// Pure helpers (no DB): slugification, reading time, excerpts, ISO date parsing, and the
// `enrichNews()` spread that fills the optional NewsItem fields from the legacy admin fields.
// This is what makes the blog scale with the backend admin (sarvadnya-advance): every item the
// admin writes (title/date/category/description/content/link) gets a stable slug + SEO fields
// automatically, so it becomes an indexable article at /news/[slug] with zero admin changes.

import type { NewsItem } from './news';

export const DEFAULT_AUTHOR = 'Sarvadnya Infotech LLP';

// CHANGE: 2026-11-03 — retired news slugs (owner-approved 301s).
// WHY a list instead of a DB delete: the article keeps its content and its _id (recoverable, and
// the admin panel still shows it), while the frontend stops treating it as a live page. Every
// consumer that reads getNews() - the /news listing, /api/news, site search, related posts and
// sitemap.xml - goes through fetchNews(), which filters this list, so there is one place to add or
// undo a retirement. The matching 301 lives in next.config.js `redirects()`; the two must be kept
// in step (a slug here without a redirect throws away its inbound links, a redirect without an
// entry here leaves a dead URL in the sitemap).
// CHANGE: 2026-11-28 — generic partner/city/list posts retired by owner. Kept as a hide-list
// (not a DB delete) so an admin-authored document with one of these slugs stays recoverable.
// Every slug here must have a matching 301 in next.config.js.
export const RETIRED_NEWS_SLUGS = [
  'it-companies-in-belapur',
  'tally-partner-mumbai',
  'tally-erp9-add-ons',
  'tally-3-star-partner-mumbai',
  'cloud-tally-cities-agra-patna-lucknow-mumbai',
  'software-companies-in-navi-mumbai',
  'smbs-cbd-belapur-certified-tally-partner',
  'tally-5-star-partner-mumbai',
  'tally-partner-near-me',
  'cbd-belapur-it-companies-list',
];

/** Deterministic URL slug from a title. Lowercases, strips punctuation, collapses whitespace. */
export function slugifyText(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'article';
}

/** Short stable tail from a Mongo ObjectId — makes slugs collision-safe without churn. */
export function idTail(id?: unknown): string {
  if (id == null) return '';
  const s = String(id); // _id may still be a raw ObjectId at enrich time — stringify first
  const tail = s.slice(-6).toLowerCase().replace(/[^a-z0-9]/g, '');
  return tail || s.replace(/\D/g, '').slice(-6);
}

/**
 * Resolve the FINAL slug for a news doc:
 * - explicit `doc.slug` wins (lets the admin opt into custom URLs),
 * - otherwise `title-slug` + `-{idTail}` when an id is available (stable even for duplicate titles),
 * - bare `title-slug` when there is no id.
 */
export function resolveSlug(doc: { slug?: string; title?: string; _id?: string; id?: string }): string {
  if (doc.slug) return doc.slug.replace(/^\/+|\/+$/g, '');
  const base = slugifyText(doc.title || '');
  const tail = idTail(doc._id || doc.id);
  return tail ? `${base}-${tail}` : base;
}

/** Approximate read time in minutes (200 wpm, min 1). */
export function readingTime(content: string): number {
  const words = (content || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Short excerpt (falls back gracefully for short content). */
export function excerptFrom(text: string, max = 150): string {
  const clean = (text || '').trim();
  if (!clean) return '';
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : max)}…`;
}

/**
 * Best-effort ISO date from the legacy display string ("May 12, 2026").
 * Returns null when unparseable so callers can degrade safely.
 */
export function parseDateIso(date: string): string | null {
  if (!date) return null;
  const t = new Date(date.trim()).getTime();
  if (Number.isNaN(t)) return null;
  return new Date(t).toISOString();
}

/** Extract keyword-ish tags from a title + category (lower-cased, de-duplicated, capped). */
export function tagsFrom(title: string, category: string): string[] {
  const words = `${title} ${category}`
    .toLowerCase()
    .match(/[a-z0-9]{3,}/g) || [];
  const stop = new Set(['and', 'the', 'for', 'with', 'your', 'that', 'this', 'what', 'you', 'how', 'why', 'every', 'week', 'hours', 'being', 'have']);
  const tags = [...new Set(words)].filter((w) => !stop.has(w)).slice(0, 6);
  return tags.length ? tags : [category.toLowerCase() || 'news'];
}

/**
 * Enrich a raw news doc (legacy/optional fields) into the full NewsItem shape every consumer
 * expects. Pure — does not write to the DB. Callers (getNews, getNewsBySlug) spread this over the doc.
 */
export function enrichNews(doc: any): NewsItem {
  const base: any = { ...(doc || {}) };
  const slug = resolveSlug(base);
  const excerpt = base.excerpt || excerptFrom(base.description || base.content, 160);
  const rtime = typeof base.readingTime === 'number' ? base.readingTime : readingTime(base.content || '');
  const tags = Array.isArray(base.tags) ? base.tags : tagsFrom(base.title || '', base.category || '');
  const author = base.author || DEFAULT_AUTHOR;
  const dateIso = parseDateIso(base.date);

  return {
    ...base,
    slug,
    excerpt,
    readingTime: rtime,
    tags,
    author,
    // Keep the raw date, but expose an ISO variant for SEO/sitemap when it parses.
    ...(dateIso && !base.dateIso ? { dateIso } : {}),
  };
}

/**
 * CHANGE: 2026-12-19 — context-matched commercial link for a news article.
 * Uses only the article's own slug/title/tags/category and maps to a real site page.
 * This turns high-impression informational posts into a path to the relevant product or
 * service (TSS renewal, cloud access, modules, backup, etc.) without editing DB content.
 */
export function getNewsCta(item: { slug?: string; title?: string; tags?: string[]; category?: string }): {
  label: string;
  href: string;
} | null {
  const hay = `${item.slug || ''} ${item.title || ''} ${(item.tags || []).join(' ')} ${item.category || ''}`.toLowerCase();
  if (!hay.trim()) return null;
  if (/\btss\b|renewal|expiry|subscription|manage\s+licen[cs]e/.test(hay)) {
    return { label: 'Renew or check TSS', href: '/services/tss' };
  }
  if (/tally[-\s]*cloud|tallycloud|cloud\s*access|remote\s*access|hosted\s*tally/.test(hay)) {
    return { label: 'Explore Tally Cloud Access', href: '/cloud/tallycloudaccess' };
  }
  if (/backup|restore|data\s*loss|ransom|encrypt/.test(hay)) {
    return { label: 'Explore Cloud Backup', href: '/cloud/backup-for-tally' };
  }
  if (/whatsapp/.test(hay)) {
    return { label: 'Tally on WhatsApp', href: '/services/tally-on-whatsapp' };
  }
  if (/mobile|android|phone/.test(hay)) {
    return { label: 'Tally on Mobile', href: '/services/mobile-app-biz' };
  }
  if (/hrms|payroll|attendance|salary/.test(hay)) {
    return { label: 'Explore HRMS', href: '/hrms' };
  }
  if (/transport|lorry|logistics/.test(hay)) {
    return { label: 'Transport Module', href: '/modules/logistics-transport' };
  }
  if (/container/.test(hay)) {
    return { label: 'Container Handling Module', href: '/modules/container-handling' };
  }
  if (/garment|footwear/.test(hay)) {
    return { label: 'Garment / Footwear Module', href: '/modules/garment-retail' };
  }
  if (/housing\s*society|society/.test(hay)) {
    return { label: 'Housing Society Module', href: '/modules/housing-societies' };
  }
  if (/document\s*management|\bdms\b|attach\s+document/.test(hay)) {
    return { label: 'Document Management Module', href: '/modules/document-management' };
  }
  if (/\bgst\b|gstr|e-?way|e-?invoic|tallyprime\s*7\.2/.test(hay)) {
    return { label: 'Explore TallyPrime', href: '/products' };
  }
  if (/shortcut|voucher|ledger|company\s+(?:creation|setup)|masters|bank\s*reconcil/.test(hay)) {
    return { label: 'Browse Tally Insights', href: '/tally-insights/tallyprime-releases' };
  }
  return null;
}