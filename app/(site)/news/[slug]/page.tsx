import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { getNews, getNewsBySlug, getRelatedNews } from '@/lib/mongodb-utils';
import { SITE_NAME, SITE_URL, articleJsonLd, breadcrumbJsonLd, faqPageJsonLd, seoMetadata } from '@/lib/seo';
import { NewsItem } from '@/lib/news';
import { excerptFrom, getNewsCta } from '@/lib/news-utils';

// CHANGE: 2026-11-20 — ISR, not force-dynamic. Under force-dynamic every bot/visitor hit
// cold-booted the Node function, reconnected to MongoDB and re-rendered the article (~575 ms
// Active CPU per hit). generateStaticParams() pre-builds every known slug; a brand-new slug
// added by the admin still renders on its first request because dynamicParams stays true.
// Admin EDITS now appear within the window; the owner accepted that staleness and
// a cross-repo revalidation webhook is deliberately NOT being added (see the 2026-11-20
// Fluid CPU entry in the docs/HISTORY.md index).
// CHANGE: 2026-11-25 — 1 h -> 6 h for the high-traffic hands-off window (no edits planned).
// /news/[slug] is 91.9% CDN-cached but still 161 requests in 7 days; the longer ISR window
// cuts the uncached re-renders that consume Fluid Active CPU. Restore 3600 when edits resume.
export const revalidate = 21600;
export const dynamicParams = true;

// CHANGE: 2026-11-20 — generateMetadata() and the page both need the same article. React's
// request-scoped cache() collapses the two getNewsBySlug() calls into one Mongo query per render.
const getCachedNewsBySlug = cache((slug: string) => getNewsBySlug(slug));

// Known slugs are pre-rendered at deploy time; unknown ones are generated on first request.
export async function generateStaticParams() {
  try {
    const news: NewsItem[] = await getNews();
    return news.map((item) => ({ slug: item.slug })).filter((p) => p.slug);
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = await getCachedNewsBySlug(slug);
  // CHANGE: 2026-10-29 — the not-found branch is a 404: give it a real ≥50-char description
  // (the audit warned at 18 chars) and mark it noindex so a dead slug never enters the index.
  if (!item) {
    return seoMetadata({
      title: 'Article Not Found',
      description: 'This article is no longer available. Browse all Tally news, release notes and TSS renewal guides from Sarvadnya Infotech LLP instead.',
      path: `/news/${slug}`,
      noindex: true,
      // CHANGE: 2026-10-29 — reference/utility page: answer first, no contact tail (see lib/seo.ts).
      contactSuffix: false,
    });
  }
  const title = item.seoTitle || item.title || 'News';
  const description = item.seoDescription || item.excerpt || excerptFrom(item.description || item.content || '', 160);
  // CHANGE: 2026-10-27 — pass the article's own cover image as the share image.
  // seoMetadata() always declares an og:image (it used to declare none, which suppressed the
  // then-file-convention card), so an article with artwork prefers it; without one it falls
  // back to the site share image, public/website-thumbnail.png (2026-11-03).
  return seoMetadata({ title, description, path: `/news/${slug}`, keywords: item.tags, image: item.coverImage, contactSuffix: false });
}

/** Split article body into paragraphs + simple "- " bullet groups (server-side safe). */
function renderBody(content: string) {
  const blocks = (content || '').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return blocks.map((block, bi) => {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const bullets = lines.filter((l) => l.startsWith('- '));
    const paragraphLines = lines.filter((l) => !l.startsWith('- '));

    return (
      <div key={bi} className="space-y-3">
        {paragraphLines.map((line, li) => (
          <p key={li} className="text-slate-600 leading-relaxed text-[15px] md:text-base">
            {line}
          </p>
        ))}
        {bullets.length > 0 && (
          <ul className="space-y-2 pl-1">
            {bullets.map((b, bi2) => (
              <li key={bi2} className="flex gap-3 text-slate-600 leading-relaxed text-[15px] md:text-base">
                <span className="text-[#006569] font-black shrink-0 mt-0.5">•</span>
                <span>{b.replace(/^-\s*/, '')}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  });
}

export default async function NewsArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getCachedNewsBySlug(slug);
  if (!item) notFound();

  // CHANGE: 2026-11-20 — was getNews(): loaded every article (full content + faqs) into memory
  // just to render three cards. getRelatedNews() reads a bounded, projected set from MongoDB.
  const related = await getRelatedNews(item.slug || '');

  // CHANGE: 2026-10-30 — the H1 is the article's editorial headline (`item.title`), while
  // `item.seoTitle` is only the <title> tag. WHY: seoTitle is written to fit Google's ~60-char
  // snippet including the 25-char brand suffix, so it is necessarily shorter than a good
  // headline. Using it here too meant shortening the <title> would also shrink the article's
  // visible H1. JSON-LD `headline` already used `item.title`, so the markup stays consistent
  // with what is rendered.
  const headline = item.title;
  const datePublished = (item as any).dateIso || item.date;

  const articleLd = articleJsonLd({
    headline: item.title,
    description: item.excerpt || item.description,
    slug: item.slug!,
    datePublished,
    dateModified: (item as any).dateIso || undefined,
    author: item.author,
    image: item.coverImage,
  });

  // CHANGE: 2026-10-07 — optional FAQPage JSON-LD (P1 §2B/§2E). Built from the SAME array
  // rendered as the visible FAQ section below (headline == displayed q/a).
  const faqLd = item.faqs?.length ? faqPageJsonLd(item.faqs) : null;
  // CHANGE: 2026-12-19 — context-matched commercial next step for this article.
  const newsCta = getNewsCta({ slug: item.slug, title: item.title, tags: item.tags, category: item.category });

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([articleLd, breadcrumbJsonLd([{ name: 'News & Updates', path: '/news' }, { name: item.title, path: `/news/${item.slug}` }]), ...(faqLd ? [faqLd] : [])]) }} />

      {/* Article header */}
      <section className="bg-[linear-gradient(90deg,_rgba(254,254,252,1)_0%,_rgba(251,250,246,1)_53%,_rgba(248,247,240,1)_100%)] border-b border-[#006569]/10 pt-10 pb-12 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <span className="px-3 py-1 bg-[#E5F4F4] text-[#006569] text-[10px] font-black uppercase tracking-widest rounded-full">
              {item.category}
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{item.date}</span>
            {typeof item.readingTime === 'number' && (
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">· {item.readingTime} min read</span>
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-black leading-tight tracking-tight text-slate-900 mb-4">{headline}</h1>
          <p className="text-slate-500 text-sm md:text-base font-medium">{item.description}</p>
          <div className="mt-5 flex items-center gap-2 text-[11px] text-slate-400 font-bold uppercase tracking-widest">
            <span className="flex h-4 w-4 rounded-full bg-[#006569] text-white items-center justify-center text-[8px] font-black">S</span>
            By {item.author || SITE_NAME}
          </div>
        </div>
      </section>

      {/* Article body */}
      <article className="max-w-3xl mx-auto px-6 py-10">
        <div className="space-y-6">{renderBody(item.content)}</div>

        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-8">
            {item.tags.map((tag) => (
              <span key={tag} className="px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-widest">#{tag}</span>
            ))}
          </div>
        )}

        {/* CHANGE: 2026-10-07 — visible FAQ block (P1 §2B/§2E). Rendered from the SAME
            item.faqs array that feeds faqPageJsonLd above, so the markup always matches
            on-page content. Static (server component) — no accordion JS needed. */}
        {item.faqs && item.faqs.length > 0 && (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-lg md:text-xl font-black text-slate-900 mb-1">Frequently Asked Questions</h2>
            <p className="text-xs text-slate-400 font-semibold mb-6">Quick answers to common questions about this topic.</p>
            <div className="space-y-5">
              {item.faqs.map((faq, idx) => (
                <div key={idx} className="bg-slate-50 rounded-xl p-4">
                  <h3 className="text-sm font-bold text-slate-900 mb-2">{faq.q}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA block */}
        <div className="mt-10 rounded-3xl bg-[linear-gradient(135deg,_#006569,_#045A57)] p-8 text-white">
          <h2 className="text-xl md:text-2xl font-black mb-2">Need expert help with your Tally setup?</h2>
          <p className="text-white/80 text-sm md:text-base mb-6">Talk to our {item.category.toLowerCase()} specialists at {SITE_NAME} for a no-obligation consultation.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#006569] font-bold text-xs uppercase tracking-wide hover:bg-teal-50 transition-all">
              Enquire Now
            </Link>
            {newsCta && (
              <Link href={newsCta.href} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/30 text-white font-bold text-xs uppercase tracking-wide hover:bg-white/10 transition-all">
                {newsCta.label}
              </Link>
            )}
            {item.link && (
              <Link href={item.link} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/30 text-white font-bold text-xs uppercase tracking-wide hover:bg-white/10 transition-all">
                Explore {item.category}
              </Link>
            )}
          </div>
        </div>

      </article>

      {/* Related posts */}
      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 pb-16">
          <h2 className="text-xl font-black text-slate-900 mb-6">Related Reads</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((r) => (
              <Link key={r.slug} href={`/news/${r.slug}`} className="group bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-lg transition-all hover:-translate-y-0.5">
                <span className="px-2.5 py-0.5 bg-[#E5F4F4] text-[#006569] text-[9px] font-black uppercase tracking-widest rounded-full">{r.category}</span>
                <h3 className="text-sm font-bold text-slate-900 mt-3 group-hover:text-[#006569] transition-colors leading-snug">{r.title}</h3>
                <p className="text-xs text-slate-400 mt-2 font-semibold">{r.date} · {r.readingTime} min read</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}