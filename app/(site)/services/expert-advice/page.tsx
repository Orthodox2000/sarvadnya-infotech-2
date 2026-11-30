import Link from 'next/link';
import Footer from '../../../components/Footer';
// CHANGE: 2026-11-30 — breadcrumb markup matches the visible trail below (SEO consistency).
import { breadcrumbJsonLd } from '@/lib/seo';

// CHANGE: 2026-11-30 — owner-supplied service definition. This is a premium consulting
// engagement with NO standard pricing: scope and fee are designed from the customer's
// requirement and the scenario they share. No price, rating or metric is invented here.
const ctaHref = '/contact?service=' + encodeURIComponent('TallyPrime') + '&message=' + encodeURIComponent('I would like expert advice on using Tally optimally for my business.');

export default function ExpertAdvicePage() {
  const breadcrumbLd = breadcrumbJsonLd([
    { name: 'Home', path: '' },
    { name: 'Services', path: '/services' },
    { name: 'Expert Advice on Optimum Tally Usage', path: '/services/expert-advice' },
  ]);
  return (
    <div className="min-h-screen bg-[#F9F9F7] font-sans text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <nav aria-label="Breadcrumb" className="border-b border-slate-200 bg-white">
        <ol className="mx-auto flex max-w-7xl flex-wrap items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-slate-500 sm:px-6">
          <li><Link href="/" className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569] hover:text-[#006569]">Home</Link></li>
          <li aria-hidden="true" className="text-slate-300">/</li>
          <li><Link href="/services" className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569] hover:text-[#006569]">Services</Link></li>
          <li aria-hidden="true" className="text-slate-300">/</li>
          <li aria-current="page" className="font-semibold text-slate-800">Expert Advice on Optimum Tally Usage</li>
        </ol>
      </nav>

      <main id="main-content" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <section className="rounded-2xl border border-[#B8DEDE] bg-white p-5 shadow-sm sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#006569]/25 bg-[#E5F4F4] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#006569]">
            <span className="size-1.5 rounded-full bg-[#006569]" aria-hidden="true" />
            Premium service
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Expert Advice on Optimum Usage of Tally
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            We work with you as your Tally consultant and help your team use Tally at its optimum
            level — based on your business requirements and the way you actually work.
          </p>
          <div className="mt-6">
            <Link
              href={ctaHref}
              className="inline-flex items-center rounded-lg bg-[#006569] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-[#045A57] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569] focus-visible:ring-offset-2"
            >
              Share your requirement
            </Link>
          </div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">What this service is</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              A consulting engagement, not a fixed product. We look at how your business uses Tally
              today and advise on what will work better for the way your team operates.
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
              <li>A review of your current Tally usage and workflows.</li>
              <li>Recommendations shaped around your business requirement.</li>
              <li>A scope designed around the scenario you share with us.</li>
            </ul>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">How we begin</h2>
            <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
              <li><span className="font-bold text-[#006569]">1.</span> You describe your business and the Tally setup you use.</li>
              <li><span className="font-bold text-[#006569]">2.</span> We ask about the scenario you want to improve.</li>
              <li><span className="font-bold text-[#006569]">3.</span> We share a proposed engagement for your approval.</li>
            </ol>
          </div>
        </section>

        <section className="mt-8 rounded-xl border border-[#B8DEDE] bg-[#E5F4F4] p-5 sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Pricing</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            There is no standard pricing for this premium service. The engagement and its fee are
            designed as per your requirement and the scenario you share with us.
          </p>
          <Link
            href={ctaHref}
            className="mt-4 inline-block rounded font-bold text-[#006569] underline decoration-[#006569]/40 underline-offset-4 hover:decoration-[#006569] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]"
          >
            Tell us your scenario
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
