import Link from 'next/link';
import Footer from '../../../components/Footer';
// CHANGE: 2026-11-30 — breadcrumb markup matches the visible trail below (SEO consistency).
import { breadcrumbJsonLd } from '@/lib/seo';

// CHANGE: 2026-11-30 — new first-class Products destination. Copy stays deliberately factual:
// no invented feature list, no price and no rating. Details are gathered from the customer's
// requirement before any solution or fee is proposed.
const ctaHref = '/contact?service=Other&message=' + encodeURIComponent('I would like to discuss a CRM solution for my business.');

export default function CrmPage() {
  const breadcrumbLd = breadcrumbJsonLd([
    { name: 'Home', path: '' },
    { name: 'Products', path: '/products' },
    { name: 'CRM Solution', path: '/products/crm' },
  ]);
  return (
    <div className="min-h-screen bg-[#F9F9F7] font-sans text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <nav aria-label="Breadcrumb" className="border-b border-slate-200 bg-white">
        <ol className="mx-auto flex max-w-7xl flex-wrap items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-slate-500 sm:px-6">
          <li><Link href="/" className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569] hover:text-[#006569]">Home</Link></li>
          <li aria-hidden="true" className="text-slate-300">/</li>
          <li><Link href="/products" className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569] hover:text-[#006569]">Products</Link></li>
          <li aria-hidden="true" className="text-slate-300">/</li>
          <li aria-current="page" className="font-semibold text-slate-800">CRM Solution</li>
        </ol>
      </nav>

      <main id="main-content" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <section className="rounded-2xl border border-[#B8DEDE] bg-white p-5 shadow-sm sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#006569]/25 bg-[#E5F4F4] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#006569]">
            <span className="size-1.5 rounded-full bg-[#006569]" aria-hidden="true" />
            Products
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">CRM Solution</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Keep leads, customers and follow-ups organised in one place. We are now taking CRM
            requirements from businesses that want their sales process to work alongside TallyPrime.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={ctaHref}
              className="inline-flex items-center rounded-lg bg-[#006569] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-[#045A57] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569] focus-visible:ring-offset-2"
            >
              Discuss your CRM requirement
            </Link>
            <Link
              href="/services/tdl"
              className="inline-flex items-center rounded-lg border border-[#006569] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#006569] transition-colors hover:bg-[#E5F4F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569] focus-visible:ring-offset-2"
            >
              Connect Tally to CRM
            </Link>
          </div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">Where we can help</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
              <li>Organise leads and customer records in one place.</li>
              <li>Track follow-ups so no enquiry is missed.</li>
              <li>Connect TallyPrime to your CRM so data does not have to be entered twice.</li>
            </ul>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">How we work</h2>
            <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
              <li><span className="font-bold text-[#006569]">1.</span> You tell us how your team handles enquiries and customers today.</li>
              <li><span className="font-bold text-[#006569]">2.</span> We share a proposed setup based on that requirement.</li>
              <li><span className="font-bold text-[#006569]">3.</span> You approve the scope before anything is taken up.</li>
            </ol>
          </div>
        </section>

        <section className="mt-8 rounded-xl border border-[#B8DEDE] bg-[#E5F4F4] p-5 sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Pricing</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            No price is published here. We discuss the fee after we understand your requirement
            and the workflow you want to manage.
          </p>
          <Link
            href={ctaHref}
            className="mt-4 inline-block rounded font-bold text-[#006569] underline decoration-[#006569]/40 underline-offset-4 hover:decoration-[#006569] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]"
          >
            Share your requirement
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
