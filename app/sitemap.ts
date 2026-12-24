import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';
import { getModules, getNews, getCelebrations } from '@/lib/mongodb-utils';
import { parseDateIso } from '@/lib/news-utils';
// CHANGE: 2026-10-22 — the /tally-insights lesson pages are now listed in the sitemap.
// WHY: the owner asked for the new guides to be submitted for indexing in Google Search
// Console, and a URL that is not in the sitemap is a weaker candidate. The curriculum is a
// static module, so this costs no database read and cannot fail.
import { getAllLessonSlugs, SECTIONS } from '@/lib/learn-tally-curriculum';
// CHANGE: 2026-10-26 — SEO layer 1/2: the Sara guide pages and the free TSS expiry checker are
// now real, indexable content, so every one of them is listed individually.
import { getAllSaraGuideSlugs } from '@/lib/sara-topics';

// CHANGE: 2026-08-27 — baseUrl now sourced from central lib/seo.ts (new canonical domain).
// CHANGE: 2026-08-31 — Sitemap now appends every /news/[slug] article (newest-aware lastModified)
// so each blog article is independently crawlable/indexable. DB failures degrade to the static list.
// CHANGE: 2026-09-07 — removed '/demo', '/search', '/learn-sara' (now noindexed utility pages).
// CHANGE: 2026-10-26 — '/learn-sara' is BACK in the list: it is now a server-rendered guide hub
// (the chat moved to /learn-sara/chat, which keeps the noindex). See the guideEntries block.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL;

  // CHANGE: 2026-11-02 — each module now has its own indexable page.
  // WHY: a sitemap that stamps every run with `new Date()` teaches Google to distrust
  // <lastmod> (it sees a "modified today" URL on every crawl). Use the module document's own
  // updatedAt/createdAt where the DB has one, and omit the field when it does not.
  const coerceDate = (value: unknown): Date | undefined => {
    if (!value) return undefined;
    const date = value instanceof Date ? value : new Date(String(value));
    return Number.isNaN(date.getTime()) ? undefined : date;
  };

  let moduleEntries: MetadataRoute.Sitemap = [];
  try {
    const modules = await getModules();
    const seen = new Set<string>();
    moduleEntries = modules.flatMap((m: any) => {
      const id = String(m.id || m._id || '').trim();
      if (!id || seen.has(id)) return [];
      seen.add(id);
      return [{
        url: `${baseUrl}/modules/${id}`,
        lastModified: coerceDate(m.updatedAt) ?? coerceDate(m.createdAt),
        changeFrequency: 'monthly' as const,
        // Commercial landing pages, one per module — same weight as the section hubs.
        priority: 0.8,
      }];
    });
  } catch (e) {
    console.error('Sitemap: failed to fetch modules', e);
  }

  const routes = [
    '',
    '/about',
    // CHANGE: 2026-12-24 — dedicated Awards page under About Us.
    '/about/awards',
    '/addons',
    // CHANGE: 2026-10-23 — the full solution catalogue is now a real page and must be indexable.
    '/shop',
    '/capabilities',
    '/careers',
    '/cloud',
    '/cloud/aws',
    '/cloud/windows',
    '/cloud/backup-for-tally',
    '/cloud/tallycloudaccess',
    '/contact',
    '/do-more',
    '/eula',
    '/find-solution',
    '/hrms',
    '/modules',
    // CHANGE: 2026-11-16 — curated DMS page. It has no modules DB row, so the dynamic
    // moduleEntries loop above cannot discover it; list the URL explicitly.
    '/modules/document-management',
    '/news',
    '/privacy',
    '/products',
    // CHANGE: 2026-11-30 — new Products destination; it is a real indexable page.
    '/products/crm',
    '/products/silver',
    '/products/gold',
    '/products/server',
    '/products/tallydrive',
    '/products/tallycapital',
    '/report-problem',
    '/services',
    '/services/amc',
    '/services/corporate-training',
    // CHANGE: 2026-11-30 — new premium consulting service page.
    '/services/expert-advice',
    '/services/mobile-app-biz',
    // CHANGE: 2026-12-01 — installation page for the mobile app (linked from the service page).
    '/services/mobile-app-biz/download',
    '/services/tally-on-whatsapp',
    '/services/tdl',
    '/services/tss',
    '/team',
    '/terms',
    '/tutorials',
    // CHANGE: 2026-12-24 — Social Zone page under Learning.
    '/learning/social',
    // CHANGE: 2026-11-24 — /tally-insights is now a 301 to its first section, not a page.
    // Section and lesson entries below are the canonical indexable URLs.
    // CHANGE: 2026-10-26 — the guide hub and the free tool are real pages now (see guideEntries).
    '/learn-sara',
    '/tools',
    '/tools/tss-expiry-checker',
  ];

  // CHANGE: 2026-11-30 — sitemap accuracy pass. Static routes have no reliable per-URL
  // modified date, so stamping `new Date()` on every build was fake freshness. Omit it.
  // Commercial targets the owner is pushing get 0.9; home stays 1 and the rest 0.8.
  const priorityRoutes = new Set([
    '/products',
    '/products/server',
    '/products/crm',
    '/hrms',
    '/services',
    '/services/expert-advice',
  ]);
  // CHANGE: 2026-12-01 — the new 2027 renewal hub is a campaign target, so it gets the
  // commercial weight (0.9) instead of the 0.7 given to the rest of the news archive.
  // This does not add a URL: articleEntries already comes from getNews(), so the article
  // is listed the moment it is seeded and never becomes a stale hand-written sitemap row.
  const priorityArticleSlugs = new Set(['how-to-renew-tss-in-2027']);
  const staticEntries = routes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : priorityRoutes.has(route) ? 0.9 : 0.8,
  }));

  let articleEntries: MetadataRoute.Sitemap = [];
  try {
    const news = await getNews();
    articleEntries = news
      .filter((n) => n.slug)
      .map((n) => {
        const iso = parseDateIso((n as any).dateIso || n.date);
        return {
          url: `${baseUrl}/news/${n.slug}`,
          // CHANGE: 2026-11-30 — no `new Date()` fallback: an article without a real
          // publish date must not claim it was modified on every crawl.
          lastModified: iso ? new Date(iso) : undefined,
          changeFrequency: 'weekly' as const,
          priority: priorityArticleSlugs.has(n.slug) ? 0.9 : 0.7,
        };
      });
  } catch (e) {
    console.error('Sitemap: failed to fetch news, static list only', e);
  }

  // CHANGE: 2026-10-23 - section index pages are now listed too.
  // WHY: each /tally-insights/<section> page is a real, separately indexable landing page.
  // Lessons alone are not enough: the section page targets the broader query cluster
  // (e.g. "tally prime shortcuts"), while a lesson targets the long-tail query.
  const sectionEntries: MetadataRoute.Sitemap = SECTIONS.map((section) => ({
    url: `${baseUrl}/tally-insights/${section.id}`,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  // CHANGE: 2026-10-22 — every Tally Insights lesson URL, generated from the static curriculum.
  const lessonEntries: MetadataRoute.Sitemap = getAllLessonSlugs().map(({ section, slug }) => ({
    url: `${baseUrl}/tally-insights/${section}/${slug}`,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  // CHANGE: 2026-10-26 — every Sara guide URL. Generated from the same lib/sara-topics.ts that
  // renders the pages, so the sitemap can never list a guide that does not exist (and a new
  // topic appears here the moment it is added to that file).
  const guideEntries: MetadataRoute.Sitemap = getAllSaraGuideSlugs().map((slug) => ({
    url: `${baseUrl}/learn-sara/${slug}`,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  // CHANGE: 2026-12-24 — every award / story / social post in the About Celebration Zone gets
  // its own indexable URL (/celebrations/<slug>), generated from the same cached getCelebrations()
  // source that renders the zone and the detail pages, so the sitemap cannot list a dead slug.
  let celebrationEntries: MetadataRoute.Sitemap = [];
  try {
    const celebrations = await getCelebrations();
    celebrationEntries = celebrations
      .filter((c) => c.slug)
      .map((c) => ({
        url: `${baseUrl}/celebrations/${c.slug}`,
        lastModified: coerceDate(c.updatedAt) ?? coerceDate(c.dateIso),
        changeFrequency: 'monthly' as const,
        priority: c.kind === 'award' ? 0.8 : 0.7,
      }));
  } catch (e) {
    console.error('Sitemap: failed to fetch celebrations', e);
  }

  return [...staticEntries, ...moduleEntries, ...sectionEntries, ...lessonEntries, ...guideEntries, ...articleEntries, ...celebrationEntries];
}
