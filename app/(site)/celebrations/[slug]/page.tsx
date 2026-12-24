import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import Footer from '../../../components/Footer';
import { getCelebrationBySlug, getCelebrations } from '@/lib/mongodb-utils';
import { articleJsonLd, breadcrumbJsonLd, seoMetadata } from '@/lib/seo';
import { instagramEmbedUrl, safeMediaSrc, youTubeEmbedUrl } from '@/lib/celebrations';
import type { CelebrationItem } from '@/lib/celebrations';

// CHANGE: 2026-12-24 — Dedicated SEO page for every award / story / social post shown in the
// About page Celebration Zone + Social Zone. Mirrors /news/[slug]: 24h ISR (long TTL only),
// generateStaticParams for known slugs, dynamicParams true so a new admin slug renders on its
// first request, one h1, Article + Breadcrumb JSON-LD, share image from the item artwork.
export const revalidate = 86400;
export const dynamicParams = true;

const getCachedCelebration = cache((slug: string) => getCelebrationBySlug(slug));

export async function generateStaticParams() {
  try {
    const items = await getCelebrations();
    return items.map((item) => ({ slug: item.slug })).filter((p) => p.slug);
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = await getCachedCelebration(slug);
  if (!item) {
    return seoMetadata({
      title: 'Celebration Story Not Found',
      description: 'This award or story is no longer available. Browse the Sarvadnya Infotech Celebration Zone on the About page instead.',
      path: `/celebrations/${slug}`,
      noindex: true,
      contactSuffix: false,
    });
  }
  const title = item.seoTitle || item.title || 'Celebration';
  const description = item.seoDescription || item.description || 'Awards, milestones and social stories from Sarvadnya Infotech LLP.';
  const image = item.coverImage || (item.mediaType === 'image' ? item.mediaUrl : undefined);
  return seoMetadata({
    title,
    description,
    path: `/celebrations/${slug}`,
    keywords: item.keywords,
    image,
    contactSuffix: false,
  });
}

/** Split body into paragraphs + simple "- " bullet groups (same renderer as /news/[slug]). */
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

function CelebrationMedia({ item }: { item: CelebrationItem }) {
  if (item.mediaType === 'video' && item.mediaUrl) {
    return (
      <div className="rounded-3xl overflow-hidden border border-[#D4EAEA] bg-slate-900 shadow-lg">
        <video
          controls
          playsInline
          preload="metadata"
          poster={item.coverImage ? safeMediaSrc(item.coverImage) : undefined}
          className="w-full max-h-[70vh] bg-black"
          aria-label={item.title}
        >
          <source src={safeMediaSrc(item.mediaUrl)} />
          Your browser does not support embedded video. <a href={safeMediaSrc(item.mediaUrl)}>Open the video</a>.
        </video>
      </div>
    );
  }
  if (item.mediaType === 'audio' && item.mediaUrl) {
    return (
      <div className="rounded-3xl bg-[linear-gradient(135deg,_#006569,_#045A57)] p-6 sm:p-8 text-white shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 18V6l10-2v12M9 18a3 3 0 11-6 0 3 3 0 016 0zm10-2a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="text-[10px] font-black uppercase tracking-widest text-white/80">Listen</span>
        </div>
        <audio controls preload="metadata" src={safeMediaSrc(item.mediaUrl)} className="w-full" aria-label={item.title} />
      </div>
    );
  }
  if (item.mediaType === 'embed') {
    const embed = youTubeEmbedUrl(item.embedUrl || item.mediaUrl);
    if (embed) {
      return (
        <div className="rounded-3xl overflow-hidden border border-[#D4EAEA] bg-black shadow-lg aspect-video">
          <iframe
            src={embed}
            title={item.title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="w-full h-full"
          />
        </div>
      );
    }
    // CHANGE: 2026-12-24 — Instagram posts/reels are stored locally: captions live in MongoDB
    // and the thumbnail is a downloaded file in public/celebrations/, so the page is stable and
    // does not call Instagram at request/build time. The "View original post" button in the CTA
    // links out. Only when an admin adds an Instagram embed with NO local cover image do we fall
    // back to the official iframe (CSP frame-src allows https://www.instagram.com).
    const igEmbed = instagramEmbedUrl(item.embedUrl || item.mediaUrl);
    if (igEmbed) {
      if (item.coverImage) {
        return (
          <div className="rounded-3xl overflow-hidden border border-[#D4EAEA] bg-white shadow-lg flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={safeMediaSrc(item.coverImage)}
              alt={item.title}
              loading="eager"
              decoding="async"
              className="w-full h-auto max-h-[75vh] object-contain"
            />
          </div>
        );
      }
      return (
        <div className="rounded-3xl overflow-hidden border border-[#D4EAEA] bg-white shadow-lg">
          <iframe
            src={igEmbed}
            title={item.title}
            loading="lazy"
            allowFullScreen
            className="w-full h-[640px] max-h-[85vh] bg-white"
          />
        </div>
      );
    }
    return (
      <div className="rounded-3xl border border-[#D4EAEA] bg-white p-6 sm:p-8 shadow-sm">
        <p className="text-[10px] font-black uppercase tracking-widest text-[#006569] mb-2">
          {item.platform || 'Social post'}
        </p>
        <p className="text-sm text-slate-600 mb-4">This post lives on social media. Open the original post to view it.</p>
        {(item.embedUrl || item.externalUrl) && (
          <a
            href={item.embedUrl || item.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#006569] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#045A57] transition-colors"
          >
            View original post
          </a>
        )}
      </div>
    );
  }
  const src = item.mediaUrl || item.coverImage;
  if (!src) return null;
  return (
    <div className="rounded-3xl overflow-hidden border border-[#D4EAEA] bg-white shadow-lg flex items-center justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={safeMediaSrc(src)} alt={item.title} loading="eager" decoding="async" className="w-full h-auto max-h-[75vh] object-contain" />
    </div>
  );
}

export default async function CelebrationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getCachedCelebration(slug);
  if (!item) notFound();

  const all = await getCelebrations();
  const related = all.filter((x) => x.slug !== item.slug).slice(0, 3);

  const articleLd = articleJsonLd({
    headline: item.title,
    description: item.description,
    path: `/celebrations/${item.slug}`,
    datePublished: item.dateIso || item.date || null,
    dateModified: item.updatedAt || undefined,
    author: item.author,
    image: item.coverImage || (item.mediaType === 'image' ? item.mediaUrl : undefined),
  });

  const sectionHref = item.kind === 'award' ? '/about/awards' : '/learning/social';
  const sectionLabel = item.kind === 'award' ? 'Awards & Recognition' : 'Social Zone';
  const breadcrumbLd = breadcrumbJsonLd([
    { name: item.kind === 'award' ? 'About' : 'Learning', path: item.kind === 'award' ? '/about' : '/tutorials' },
    { name: sectionLabel, path: sectionHref },
    { name: item.title, path: `/celebrations/${item.slug}` },
  ]);

  const externalHref = item.externalUrl || (item.mediaType === 'embed' ? item.embedUrl : undefined);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([articleLd, breadcrumbLd]) }} />

      <section className="bg-[linear-gradient(90deg,_rgba(254,254,252,1)_0%,_rgba(251,250,246,1)_53%,_rgba(248,247,240,1)_100%)] border-b border-[#006569]/10 pt-10 pb-12 px-6">
        <div className="max-w-3xl mx-auto">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            <Link href={item.kind === 'award' ? '/about' : '/tutorials'} className="hover:text-[#006569] transition-colors">
              {item.kind === 'award' ? 'About' : 'Learning'}
            </Link>
            <span aria-hidden="true">/</span>
            <Link href={sectionHref} className="hover:text-[#006569] transition-colors">{sectionLabel}</Link>
          </nav>
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <span className="px-3 py-1 bg-[#E5F4F4] text-[#006569] text-[10px] font-black uppercase tracking-widest rounded-full">
              {item.category}
            </span>
            {item.platform && (
              <span className="px-3 py-1 bg-white border border-[#D4EAEA] text-[#006569] text-[10px] font-black uppercase tracking-widest rounded-full">
                {item.platform}
              </span>
            )}
            {item.date && (
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{item.date}</span>
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-black leading-tight tracking-tight text-slate-900 mb-4 break-words">{item.title}</h1>
          <p className="text-slate-600 text-sm md:text-base font-medium leading-relaxed">{item.description}</p>
        </div>
      </section>

      <article className="max-w-3xl mx-auto px-6 py-10">
        <div className="mb-8">
          <CelebrationMedia item={item} />
        </div>

        <div className="space-y-6">{renderBody(item.content)}</div>

        {item.keywords && item.keywords.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-8">
            {item.keywords.slice(0, 8).map((tag) => (
              <span key={tag} className="px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-widest">#{tag}</span>
            ))}
          </div>
        )}

        <div className="mt-10 rounded-3xl bg-[linear-gradient(135deg,_#006569,_#045A57)] p-8 text-white">
          <h2 className="text-xl md:text-2xl font-black mb-2">Want the same results for your Tally setup?</h2>
          <p className="text-white/80 text-sm md:text-base mb-6">
            Talk to the team at Sarvadnya Infotech LLP — Tally Certified Partner in CBD Belapur, Navi Mumbai since 2008.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#006569] font-bold text-xs uppercase tracking-wide hover:bg-teal-50 transition-all">
              Enquire Now
            </Link>
            {/* CHANGE: 2026-12-24 — optional internal CTA per item (e.g. a social post linked
                to the Tally on Mobile page). */}
            {item.link && (
              <Link href={item.link} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#006569] font-bold text-xs uppercase tracking-wide hover:bg-teal-50 transition-all">
                {item.linkLabel || 'Learn more'}
              </Link>
            )}
            <Link href={sectionHref} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/30 text-white font-bold text-xs uppercase tracking-wide hover:bg-white/10 transition-all">
              {item.kind === 'award' ? 'Back to Awards' : 'Back to Social Zone'}
            </Link>
            {externalHref && (
              <a
                href={externalHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/30 text-white font-bold text-xs uppercase tracking-wide hover:bg-white/10 transition-all"
              >
                View original post
              </a>
            )}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 pb-16">
          <h2 className="text-xl font-black text-slate-900 mb-6">More from the Celebration Zone</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/celebrations/${r.slug}`}
                className="group bg-white rounded-2xl border border-[#D4EAEA] p-6 hover:shadow-lg transition-all hover:-translate-y-0.5 min-w-0"
              >
                <span className="px-2.5 py-0.5 bg-[#E5F4F4] text-[#006569] text-[9px] font-black uppercase tracking-widest rounded-full">{r.category}</span>
                <h3 className="text-sm font-bold text-slate-900 mt-3 group-hover:text-[#006569] transition-colors leading-snug break-words">{r.title}</h3>
                {r.date && <p className="text-xs text-slate-500 mt-2 font-semibold">{r.date}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
