import type { Metadata } from 'next';
import Link from 'next/link';
import Footer from '../../../components/Footer';
import CelebrationZone from '@/app/components/CelebrationZone';
import { breadcrumbJsonLd, seoMetadata } from '@/lib/seo';

// CHANGE: 2026-12-24 — dedicated Awards & Recognition page under About Us. Every award also
// keeps its own content page at /celebrations/<slug> (Article + Breadcrumb JSON-LD).
export const revalidate = 86400;

export const metadata: Metadata = seoMetadata({
  title: 'Tally Awards & Recognition',
  description:
    'Tally awards and recognition received by Sarvadnya Infotech LLP, including Excellence in Adoption of Connected Services (H1 2026-27).',
  path: '/about/awards',
  keywords: ['tally awards', 'tally certified partner award', 'sarvadnya infotech awards', 'tally solutions award'],
  contactSuffix: false,
});

export default function AboutAwardsPage() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: 'About', path: '/about' },
              { name: 'Awards & Recognition', path: '/about/awards' },
            ]),
          ),
        }}
      />
      <section className="bg-[linear-gradient(90deg,_rgba(254,254,252,1)_0%,_rgba(251,250,246,1)_53%,_rgba(248,247,240,1)_100%)] border-b border-[#006569]/10 pt-10 pb-12 px-6">
        <div className="max-w-6xl mx-auto">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            <Link href="/about" className="hover:text-[#006569] transition-colors">About</Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#006569]">Awards &amp; Recognition</span>
          </nav>
          <div className="inline-block px-3 py-1 rounded-full bg-[#E5F4F4] text-[#006569] text-[10px] font-black uppercase tracking-widest mb-4">
            About Us
          </div>
          <h1 className="text-3xl md:text-4xl font-black leading-tight tracking-tight text-slate-900 mb-3">
            Awards &amp; Recognition
          </h1>
          <p className="text-slate-600 text-sm md:text-base max-w-2xl leading-relaxed">
            Recognition from Tally and milestones from the Sarvadnya Infotech team. Open any award to
            read its full story.
          </p>
        </div>
      </section>

      <CelebrationZone variant="awards" showHeader={false} />
      <Footer />
    </main>
  );
}
