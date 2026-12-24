import Link from 'next/link';
import { getCelebrations } from '@/lib/mongodb-utils';
import { safeMediaSrc, youTubeEmbedUrl } from '@/lib/celebrations';
import type { CelebrationItem } from '@/lib/celebrations';

// CHANGE: 2026-12-24 — Celebration Zone + Social Zone inside /about.
// Server-rendered (no client bundle) from the single 24h-cached getCelebrations() list, so the
// award/social links are in the initial HTML for crawlers. Every card links to its own SEO page
// /celebrations/<slug>. No <h1> here — /about owns the single h1 (check:h1).
//
// Brand: teal #006569 with the light tints; no green/emerald. 360px floor: single column first,
// every media box is w-full/min-w-0 so nothing can overflow horizontally.

// Same four official profiles as lib/seo.ts orgJsonLd() / Footer — kept local so this server
// component does not read client env at build time.
const SOCIAL_PROFILES = [
  { label: 'Instagram', href: 'https://www.instagram.com/sarvadnyainfotech' },
  { label: 'YouTube', href: 'https://www.youtube.com/@sarvadnyainfotechtally' },
  { label: 'LinkedIn', href: 'https://linkedin.com/company/sarvadnyainfotech' },
  { label: 'Facebook', href: 'https://www.facebook.com/people/Sarvadnya-Infotech-LLP/61597197892990/' },
];

function MediaBadge({ item }: { item: CelebrationItem }) {
  const label =
    item.mediaType === 'video'
      ? 'Video'
      : item.mediaType === 'audio'
        ? 'Audio'
        : item.mediaType === 'embed'
          ? item.platform || 'Social'
          : item.kind === 'award'
            ? 'Award'
            : item.kind === 'social'
              ? 'Social'
              : 'Story';
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 text-[#006569] text-[9px] font-black uppercase tracking-widest border border-[#D4EAEA]">
      {label}
    </span>
  );
}

function SocialMediaPreview({ item }: { item: CelebrationItem }) {
  if (item.mediaType === 'video' && item.mediaUrl) {
    return (
      <video
        controls
        playsInline
        preload="none"
        poster={item.coverImage ? safeMediaSrc(item.coverImage) : undefined}
        className="w-full h-52 bg-slate-900 object-cover"
        aria-label={item.title}
      >
        <source src={safeMediaSrc(item.mediaUrl)} />
        Your browser does not support embedded video. <a href={safeMediaSrc(item.mediaUrl)}>Open the video</a>.
      </video>
    );
  }
  if (item.mediaType === 'audio' && item.mediaUrl) {
    return (
      <div className="w-full h-52 bg-[linear-gradient(135deg,_#006569,_#045A57)] flex flex-col items-center justify-center gap-4 px-5 text-white">
        <svg className="w-10 h-10 opacity-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 18V6l10-2v12M9 18a3 3 0 11-6 0 3 3 0 016 0zm10-2a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <audio controls preload="none" src={safeMediaSrc(item.mediaUrl)} className="w-full max-w-sm" aria-label={item.title} />
      </div>
    );
  }
  const ytEmbed = item.mediaType === 'embed' ? youTubeEmbedUrl(item.embedUrl || item.mediaUrl) : null;
  const imgSrc =
    item.mediaType === 'image'
      ? item.mediaUrl || item.coverImage
      : item.coverImage || (ytEmbed ? `${ytEmbed.replace('https://www.youtube-nocookie.com/embed/', 'https://img.youtube.com/vi/')}/hqdefault.jpg` : '');
  if (imgSrc) {
    return (
      <div className="relative w-full h-52 bg-slate-100 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={safeMediaSrc(imgSrc)}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {(item.mediaType === 'video' || item.mediaType === 'embed') && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/15" aria-hidden="true">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[#006569] shadow-lg">
              <svg className="w-5 h-5 translate-x-0.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </span>
        )}
      </div>
    );
  }
  return (
    <div className="w-full h-52 bg-[#E5F4F4] flex flex-col items-center justify-center gap-2 text-[#006569] px-4 text-center">
      <svg className="w-9 h-9 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 5h16v14H4zM8 9h8M8 13h5" />
      </svg>
      <span className="text-[10px] font-black uppercase tracking-widest">{item.platform || 'Social post'}</span>
    </div>
  );
}

// CHANGE: 2026-12-24 — variant support for separate pages: About keeps Awards (and its own
// /about/awards page), while the Social Zone moves to its own Learning page /learning/social.
export default async function CelebrationZone({
  variant = 'all',
  showHeader = true,
}: {
  variant?: 'all' | 'awards' | 'social';
  /** Dedicated pages already render their own H1/hero, so they hide this intro block. */
  showHeader?: boolean;
}) {
  const items = await getCelebrations();
  if (!items.length) return null;

  const showAwards = variant !== 'social';
  const showSocial = variant !== 'awards';
  const awards = showAwards ? items.filter((i) => i.kind === 'award') : [];
  const featuredAward = awards.find((a) => a.featured) || awards[0];
  const otherAwards = awards.filter((a) => a.slug !== featuredAward?.slug);
  const socials = showSocial ? items.filter((i) => i.kind !== 'award') : [];
  if (!showAwards && socials.length === 0) return null;

  const heading =
    variant === 'social'
      ? {
          badge: 'Social Zone',
          title: (
            <>
              Social Media <span className="text-[#006569]">Stories &amp; Updates</span>
            </>
          ),
          description:
            'Videos, reels, audio and posts from our social media activity. Every post has its own page with the full details and the original post link.',
        }
      : variant === 'awards'
        ? {
            badge: 'Celebration Zone',
            title: (
              <>
                Awards &amp; <span className="text-[#006569]">Recognition</span>
              </>
            ),
            description:
              'Recognition from Tally and milestones from our team. Every award has its own page to read and share.',
          }
        : {
            badge: 'Celebration Zone',
            title: (
              <>
                Awards, Milestones &amp; <span className="text-[#006569]">Social Stories</span>
              </>
            ),
            description:
              'Recognition from Tally, moments from our team and updates we share on social media — in photos, videos, audio and stories. Every award and story has its own page to read and share.',
          };

  return (
    <section
      id="celebrations"
      className={`${showHeader ? 'py-20' : 'py-12'} px-6 sm:px-10 lg:px-20 bg-[#E5F4F4]/40 border-t border-[#006569]/10 scroll-mt-28`}
      style={{ contentVisibility: 'auto' }}
    >
      <div className="max-w-6xl mx-auto">
        {showHeader && (
          <div className="max-w-3xl mb-12">
            <div className="inline-block px-3 py-1 rounded-full bg-white text-[#006569] text-[10px] font-black uppercase tracking-widest border border-[#D4EAEA] mb-4">
              {heading.badge}
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 leading-tight">
              {heading.title}
            </h2>
            <p className="text-slate-600 text-sm md:text-base mt-3 leading-relaxed">
              {heading.description}
            </p>
          </div>
        )}

        {showAwards && featuredAward && (
          <div id="awards" className="mb-14 scroll-mt-28">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h3 className="text-lg md:text-xl font-black text-slate-900 uppercase tracking-tight">Awards &amp; Recognition</h3>
              <span className="hidden sm:inline-block h-px flex-1 bg-[#B8DEDE]" aria-hidden="true" />
            </div>

            <Link
              href={`/celebrations/${featuredAward.slug}`}
              className="group grid grid-cols-1 md:grid-cols-2 gap-0 rounded-[2rem] overflow-hidden bg-white border border-[#D4EAEA] shadow-sm hover:shadow-xl transition-all duration-300"
            >
              <div className="relative bg-white min-h-[300px] md:min-h-[420px] overflow-hidden">
                {/* CHANGE: 2026-12-24 — object-contain keeps the full award certificate visible
                    (portrait 1023x1280 artwork was being cropped by object-cover in this card). */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={safeMediaSrc(featuredAward.coverImage || featuredAward.mediaUrl)}
                  alt={featuredAward.title}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-contain p-3 sm:p-4 transition-transform duration-700 group-hover:scale-[1.02]"
                />
                <div className="absolute top-4 left-4">
                  <MediaBadge item={featuredAward} />
                </div>
              </div>
              <div className="p-7 sm:p-10 flex flex-col justify-center min-w-0">
                <div className="flex items-center gap-3 flex-wrap mb-4">
                  <span className="px-3 py-1 bg-[#E5F4F4] text-[#006569] text-[10px] font-black uppercase tracking-widest rounded-full">
                    {featuredAward.category}
                  </span>
                  {featuredAward.date && (
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{featuredAward.date}</span>
                  )}
                </div>
                <h4 className="text-xl md:text-2xl font-black text-slate-900 leading-tight mb-4 group-hover:text-[#006569] transition-colors break-words">
                  {featuredAward.title}
                </h4>
                <p className="text-slate-600 text-sm leading-relaxed mb-6">{featuredAward.description}</p>
                <span className="inline-flex items-center gap-2 text-[#006569] font-bold text-xs uppercase tracking-widest group-hover:gap-3 transition-all">
                  Read the award story
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
              </div>
            </Link>

            {otherAwards.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                {otherAwards.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/celebrations/${item.slug}`}
                    className="group rounded-3xl bg-white border border-[#D4EAEA] p-6 shadow-sm hover:shadow-lg transition-all flex flex-col min-w-0"
                  >
                    <div className="flex items-center gap-2 flex-wrap mb-3">
                      <span className="px-2.5 py-0.5 bg-[#E5F4F4] text-[#006569] text-[9px] font-black uppercase tracking-widest rounded-full">
                        {item.category}
                      </span>
                      {item.date && <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{item.date}</span>}
                    </div>
                    <h4 className="text-base font-bold text-slate-900 leading-snug mb-2 group-hover:text-[#006569] transition-colors break-words">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {showSocial && (
        <div id="social-zone" className="scroll-mt-28">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h3 className="text-lg md:text-xl font-black text-slate-900 uppercase tracking-tight">Social Zone</h3>
            <span className="hidden sm:inline-block h-px flex-1 bg-[#B8DEDE]" aria-hidden="true" />
          </div>
          <p className="text-slate-600 text-sm mb-6 max-w-2xl">
            Videos, audio and posts from our social media activity. Play them right here or open the
            story page for the full details and original post link.
          </p>

          {socials.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {socials.map((item) => (
                <article
                  key={item.slug}
                  className="group rounded-3xl overflow-hidden bg-white border border-[#D4EAEA] shadow-sm hover:shadow-xl transition-all flex flex-col min-w-0"
                >
                  {item.mediaType === 'video' || item.mediaType === 'audio' ? (
                    <SocialMediaPreview item={item} />
                  ) : (
                    <Link href={`/celebrations/${item.slug}`} className="block overflow-hidden" aria-label={item.title}>
                      <SocialMediaPreview item={item} />
                    </Link>
                  )}
                  <div className="p-6 flex flex-col flex-grow min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-3">
                      <MediaBadge item={item} />
                      {item.date && <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{item.date}</span>}
                    </div>
                    <h4 className="text-base font-bold text-slate-900 leading-snug mb-2 break-words">
                      <Link href={`/celebrations/${item.slug}`} className="hover:text-[#006569] transition-colors">
                        {item.title}
                      </Link>
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed mb-4 flex-grow">{item.description}</p>
                    <Link
                      href={`/celebrations/${item.slug}`}
                      className="inline-flex items-center gap-2 text-[#006569] font-bold text-[10px] uppercase tracking-widest hover:gap-3 transition-all"
                    >
                      Open story page
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-white border border-dashed border-[#B8DEDE] p-8 text-center">
              <p className="text-sm text-slate-600">
                Follow our social channels for the latest videos, stories and updates — new posts will
                appear here as they are published.
              </p>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-2">
            {SOCIAL_PROFILES.map((p) => (
              <a
                key={p.label}
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-white border border-[#D4EAEA] text-[10px] font-black uppercase tracking-widest text-[#006569] hover:bg-teal-50 transition-colors"
              >
                {p.label}
              </a>
            ))}
          </div>
        </div>
        )}
      </div>
    </section>
  );
}
