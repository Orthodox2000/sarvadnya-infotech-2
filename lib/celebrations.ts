// CHANGE: 2026-12-24 — Celebration Zone + Social Zone data model.
// Lives inside /about (server-rendered) and every item also gets its own SEO page at
// /celebrations/<slug>. Shared by the public site, /api/celebrations, the sitemap and the
// nested admin repo (hand-ported type there — the forks drift, see AGENTS §2.4).
//
// Content truth: every field is admin-authored or the first-party award artwork. Nothing is
// derived beyond a slug and an ISO date for structured data.

export type CelebrationKind = 'award' | 'story' | 'social';

export type CelebrationMediaType = 'none' | 'image' | 'video' | 'audio' | 'embed';

export type CelebrationItem = {
  id?: string;
  _id?: string;
  slug: string;
  title: string;
  kind: CelebrationKind;
  category: string;
  /** Display date, e.g. "December 24, 2026". Optional for undated items. */
  date?: string;
  /** Derived ISO date for structured data / sitemap lastModified. */
  dateIso?: string;
  description: string;
  /** Body: paragraphs separated by blank lines; "- " lines become bullets. */
  content: string;
  mediaType: CelebrationMediaType;
  mediaUrl?: string;
  coverImage?: string;
  /** External social post or YouTube URL. YouTube URLs render as a privacy-enhanced iframe. */
  embedUrl?: string;
  externalUrl?: string;
  platform?: string;
  /** Optional internal CTA link shown on the detail page (e.g. /services/mobile-app-biz). */
  link?: string;
  linkLabel?: string;
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string[];
  featured?: boolean;
  order?: number;
  author?: string;
  createdAt?: string;
  updatedAt?: string;
};

export function slugifyCelebration(input: string): string {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** Parse an Instagram post/reel/tv URL into its official embed URL (for the iframe). */
export function instagramEmbedUrl(url?: string | null): string | null {
  if (!url) return null;
  const raw = String(url).trim();
  try {
    const u = new URL(raw);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    if (host !== 'instagram.com') return null;
    const m = u.pathname.match(/^\/(p|reel|tv)\/([A-Za-z0-9_-]+)/);
    if (!m) return null;
    return `https://www.instagram.com/${m[1]}/${m[2]}/embed/`;
  } catch {
    return null;
  }
}

/** Parse a YouTube URL (watch, youtu.be, shorts, embed) into a privacy-enhanced embed URL. */
export function youTubeEmbedUrl(url?: string | null): string | null {
  if (!url) return null;
  const raw = String(url).trim();
  let id = '';
  try {
    const u = new URL(raw);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      id = u.pathname.split('/').filter(Boolean)[0] || '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (u.searchParams.get('v')) id = u.searchParams.get('v') || '';
      else if (/^\/(shorts|embed|live)\//.test(u.pathname)) id = u.pathname.split('/')[2] || '';
    }
  } catch {
    return null;
  }
  if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) return null;
  return `https://www.youtube-nocookie.com/embed/${id}`;
}

function toIsoDate(value?: string): string | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

export function enrichCelebration(doc: Partial<CelebrationItem> & Record<string, any>): CelebrationItem {
  const title = String(doc.title || '').trim();
  const slug = String(doc.slug || '').trim() || slugifyCelebration(title);
  const kind: CelebrationKind =
    doc.kind === 'award' || doc.kind === 'story' || doc.kind === 'social' ? doc.kind : 'story';
  const mediaType: CelebrationMediaType =
    doc.mediaType === 'image' ||
    doc.mediaType === 'video' ||
    doc.mediaType === 'audio' ||
    doc.mediaType === 'embed'
      ? doc.mediaType
      : doc.embedUrl
        ? 'embed'
        : doc.mediaUrl
          ? 'image'
          : 'none';
  const keywords = Array.isArray(doc.keywords)
    ? doc.keywords.map((k: any) => String(k).trim()).filter(Boolean)
    : typeof doc.keywords === 'string'
      ? String(doc.keywords)
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean)
      : [];

  return {
    id: doc._id ? String(doc._id) : doc.id,
    _id: doc._id ? String(doc._id) : undefined,
    slug,
    title,
    kind,
    category: String(doc.category || (kind === 'award' ? 'Award' : kind === 'social' ? 'Social' : 'Story')).trim(),
    date: doc.date ? String(doc.date) : undefined,
    dateIso: doc.dateIso ? String(doc.dateIso) : toIsoDate(doc.date),
    description: String(doc.description || '').trim(),
    content: String(doc.content || '').trim(),
    mediaType,
    mediaUrl: doc.mediaUrl ? String(doc.mediaUrl) : undefined,
    coverImage: doc.coverImage ? String(doc.coverImage) : undefined,
    embedUrl: doc.embedUrl ? String(doc.embedUrl) : undefined,
    externalUrl: doc.externalUrl ? String(doc.externalUrl) : undefined,
    platform: doc.platform ? String(doc.platform) : undefined,
    link: doc.link ? String(doc.link) : undefined,
    linkLabel: doc.linkLabel ? String(doc.linkLabel) : undefined,
    seoTitle: doc.seoTitle ? String(doc.seoTitle) : undefined,
    seoDescription: doc.seoDescription ? String(doc.seoDescription) : undefined,
    keywords,
    featured: Boolean(doc.featured),
    order: typeof doc.order === 'number' && Number.isFinite(doc.order) ? doc.order : undefined,
    author: doc.author ? String(doc.author) : undefined,
    createdAt: doc.createdAt ? String(doc.createdAt) : undefined,
    updatedAt: doc.updatedAt ? String(doc.updatedAt) : undefined,
  };
}

/**
 * Awards first (featured then order), then everything else by date descending.
 * Deterministic tie-break on slug so server and client order never disagree.
 */
export function sortCelebrations(items: CelebrationItem[]): CelebrationItem[] {
  const kindRank = (k: CelebrationKind) => (k === 'award' ? 0 : 1);
  return [...items].sort((a, b) => {
    const kr = kindRank(a.kind) - kindRank(b.kind);
    if (kr !== 0) return kr;
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    const oa = a.order ?? 9999;
    const ob = b.order ?? 9999;
    if (oa !== ob) return oa - ob;
    const ta = a.dateIso ? new Date(a.dateIso).getTime() : 0;
    const tb = b.dateIso ? new Date(b.dateIso).getTime() : 0;
    if (ta !== tb) return tb - ta;
    return a.slug.localeCompare(b.slug);
  });
}

/** Encode spaces/special characters in a media path for <img>/<video>/og:image URLs. */
export function safeMediaSrc(src?: string): string {
  if (!src) return '';
  if (/^https?:\/\//i.test(src)) return src;
  try {
    return encodeURI(src);
  } catch {
    return src;
  }
}
