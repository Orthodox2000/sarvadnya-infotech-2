import type { Metadata } from 'next';
import Link from 'next/link';
import Footer from '../../../components/Footer';
import CelebrationZone from '@/app/components/CelebrationZone';
import { breadcrumbJsonLd, seoMetadata } from '@/lib/seo';

// CHANGE: 2026-12-24 — dedicated Social Zone page under Learning (AI & Learning menu). Lists
// videos, reels, audio and social posts; every post keeps its own /celebrations/<slug> page.
export const revalidate = 86400;

export const metadata: Metadata = seoMetadata({
  title: 'Tally Social Zone: Videos & Reels',
  description:
    'Videos, reels, audio and posts from Sarvadnya Infotech LLP - TallyPrime tips, updates, shortcuts and compliance news from our social channels.',
  path: '/learning/social',
  keywords: ['tally videos', 'tally reels', 'tallyprime tips', 'tally insights social', 'sarvadnya infotech social'],
  contactSuffix: false,
});

export default function LearningSocialPage() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: 'Learning', path: '/tutorials' },
              { name: 'Social Zone', path: '/learning/social' },
            ]),
          ),
        }}
      />
      <section className="bg-[linear-gradient(90deg,_rgba(254,254,252,1)_0%,_rgba(251,250,246,1)_53%,_rgba(248,247,240,1)_100%)] border-b border-[#006569]/10 pt-10 pb-12 px-6">
        <div className="max-w-6xl mx-auto">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            <Link href="/tutorials" className="hover:text-[#006569] transition-colors">Learning</Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#006569]">Social Zone</span>
          </nav>
          <div className="inline-block px-3 py-1 rounded-full bg-[#E5F4F4] text-[#006569] text-[10px] font-black uppercase tracking-widest mb-4">
            AI &amp; Learning
          </div>
          <h1 className="text-3xl md:text-4xl font-black leading-tight tracking-tight text-slate-900 mb-3">
            Social Zone: Videos, Reels &amp; Updates
          </h1>
          <p className="text-slate-600 text-sm md:text-base max-w-2xl leading-relaxed">
            Short, practical TallyPrime tips, updates and announcements from our social media
            channels. Open any post for the full story and the original link.
          </p>
        </div>
      </section>

      <CelebrationZone variant="social" showHeader={false} />
      <Footer />
    </main>
  );
}
