import Image from 'next/image';
import Link from 'next/link';
import Footer from '../../../../components/Footer';
import InstallCta from './install-cta';
import { breadcrumbJsonLd } from '@/lib/seo';

// CHANGE: 2026-12-01 — ONE link for the whole flow, exactly as supplied by the owner.
// The query string (?SARVAD-SIWEB) is our partner/referral code: the vendor page reads it into
// utm_campaign=SARVAD-SIWEB, so every install that starts here is attributed to us. Never swap
// it for a direct Play Store / App Store URL — that silently drops the attribution.
// The page is device-aware: on a mobile phone it opens the right store, on a desktop it opens the
// desktop connector download. That is why the same link is used on both tracks below.
const DOWNLOAD_URL = 'https://tallymobileapp-69417.web.app/?SARVAD-SIWEB';

type Shot = { src: string; width: number; height: number; alt: string; caption: string };
type Step = { title: string; body: string; image?: Shot };

// CHANGE: 2026-12-01 — split into two tracks ("on your mobile phone" / "in Tally") instead of one
// six-step list, because the single list mixed two devices and was hard to follow. Screen
// images are downloaded from the vendor's own setup page into /public/mobile-app so the page
// stays self-hosted and has no hotlinked third-party asset.
const mobilePhoneSteps: Step[] = [
  {
    title: 'Open the download link on your mobile phone',
    body: 'The same link works on every device: on a mobile phone it opens Google Play (Android) or the App Store (iPhone) by itself. You do not pick a store.',
    image: {
      src: '/mobile-app/phone-dashboard.png',
      width: 344,
      height: 500,
      alt: 'Tally on Mobile app dashboard on a mobile phone showing sales, stock and outstanding',
      caption: 'The dashboard you land on after signing in.',
    },
  },
  {
    title: 'Install it and tap Sign up',
    body: 'Install it like any other app, open it and create the account with your email and mobile number.',
  },
  {
    title: 'Sign in with the email you will use in Tally',
    body: 'Use the same email on the mobile phone and on the Tally computer. That email is what pairs the app with your company.',
  },
];

const tallySteps: Step[] = [
  {
    title: 'Open the same link on the Tally computer',
    body: 'On a desktop the link opens the desktop application download instead of a store. That desktop application is the connector that reads your Tally data.',
    image: {
      src: '/mobile-app/connector-email.png',
      width: 760,
      height: 599,
      alt: 'Desktop connector start screen asking for the email address',
      caption: 'The connector starts by asking for your email.',
    },
  },
  {
    title: 'Enter the same email and sign in',
    body: 'Use the email from your mobile phone. If you signed up on the mobile phone, sign in here with the same password; if you are new, sign up here first — creating this account is what starts the 7-day trial.',
    image: {
      src: '/mobile-app/connector-signup.png',
      width: 781,
      height: 586,
      alt: 'Desktop connector sign-up form with name, email, mobile and password fields',
      caption: 'Sign up or sign in with the same email.',
    },
  },
  {
    title: 'Let it find Tally, then add your company',
    body: 'Keep the company open in Tally. If the port is the usual 9000 the connector finds Tally by itself; otherwise type the port number. Select the company you want on the mobile phone and press Add.',
    image: {
      src: '/mobile-app/add-company.png',
      width: 782,
      height: 586,
      alt: 'Desktop connector company list with the selected company and an Add button',
      caption: 'Open the company in Tally first, then add it here.',
    },
  },
  {
    title: 'Choose the start month, press Done, then Restart',
    body: 'Pick the timezone and the month from which you want the data on your mobile phone, press Done, and restart the connector when it asks. The first sync then runs in the background.',
    image: {
      src: '/mobile-app/sync-finish.png',
      width: 792,
      height: 565,
      alt: 'Desktop connector confirmation screen after a company is added',
      caption: 'After Restart, the first sync starts on its own.',
    },
  },
];

const features = [
  {
    title: 'Dashboard and live balances',
    body: 'Cash and bank position, daily sales and profit at a glance, without waiting for a report from your accountant.',
  },
  {
    title: 'Outstanding reminders',
    body: 'Send payment reminders and share invoices with customers over WhatsApp, email or SMS in a few taps.',
  },
  {
    title: 'Party and inventory',
    body: 'Party ledgers, ageing, godown-wise stock and item movement — checked while you are with the customer.',
  },
  {
    title: 'Data entry from the app',
    body: 'Create sales invoices, sales orders, receipts, purchase invoices, purchase orders and payments; they sync back to Tally.',
  },
  {
    title: 'Sales team tracking',
    body: 'Geo-tagged check-in and check-out of customer visits, visit notes and on-the-spot order booking.',
  },
  {
    title: 'Limited user access',
    body: 'The admin decides what each user sees and can remove access at any time. Sales users do not see P&L or cash and bank balances.',
  },
  {
    title: 'Multiple companies',
    body: 'Add the companies covered by your TallyPrime licence and switch between them from the company menu.',
  },
  {
    title: 'Encrypted sync, offline view',
    body: 'Data is encrypted while it syncs, and the last synced data stays readable on the mobile phone when there is no network.',
  },
];

const faqs = [
  {
    q: 'How do I get the free trial?',
    a: 'Open the download link on the Tally computer, install the connector and create an account with your email — that account starts the trial. Then open the same link on your mobile phone, install the app and sign in with the same email. There is no coupon, code or separate trial form.',
  },
  {
    q: 'What happens after the 7 days end?',
    a: 'The app needs an active plan to keep syncing with Tally. The trial ends after 7 days and you decide then whether to continue. Ask us for the current plan for your number of companies and users and we will send the GST invoice.',
  },
  {
    q: 'Why does one link open the Play Store and, on my laptop, a website?',
    a: 'The link checks the device it is opened on. On Android it goes to Google Play, on iPhone and iPad to the App Store, and on a computer to the desktop connector download. That is why there is only one link to remember.',
  },
  {
    q: 'Do I need a Tally licence to use the app?',
    a: 'Yes. The app reads a company that is open in Tally, so a working Tally licence on the computer is required.',
  },
  {
    q: 'Which half do I do first: mobile phone or Tally?',
    a: 'Either order works as long as you use the same email in both. The data only appears on the mobile phone after the connector has added your company and finished the first sync.',
  },
  {
    q: 'Will it work on Windows XP or a 32-bit machine?',
    a: 'No. The connector needs a 64-bit Windows 10 or later machine. For large databases an SSD is recommended.',
  },
  {
    q: 'Does the app work without the internet?',
    a: 'The last synced data stays on the mobile phone and can be read offline. New data appears after the next sync with your Tally system.',
  },
  {
    q: 'Can my sales team use it without seeing everything?',
    a: 'Yes. The admin gives each user limited access and can remove it at any time. Profit & loss, cash and bank balances and expenses can stay hidden from sales users.',
  },
];

function StepList({ steps }: { steps: Step[] }) {
  return (
    <ol className="mt-5 space-y-5">
      {steps.map((item, i) => (
        <li key={item.title} className="min-w-0 grid gap-3 sm:grid-cols-[minmax(0,1fr)_11rem] sm:gap-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[#006569] text-[11px] font-black text-white">
              {i + 1}
            </span>
            <div className="min-w-0">
              <h4 className="text-sm font-bold leading-snug text-slate-900">{item.title}</h4>
              <p className="mt-1 break-words text-sm leading-relaxed text-slate-600">{item.body}</p>
              {/* CHANGE: 2026-12-01 — owner: a quick-contact line under every step so a stuck
                  visitor does not have to leave the page to find support. */}
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold text-slate-500">
                <span className="text-slate-400">Stuck?</span>
                <a
                  href="https://wa.me/919321028664"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded text-[#006569] underline underline-offset-2 hover:text-[#045A57] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]"
                >
                  WhatsApp +91 93210 28664
                </a>
                <span aria-hidden="true" className="text-slate-300">
                  &middot;
                </span>
                <a
                  href="tel:+912249647959"
                  className="rounded text-[#006569] underline underline-offset-2 hover:text-[#045A57] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]"
                >
                  Call 022 49647959
                </a>
              </p>
            </div>
          </div>
          {item.image ? (
            <figure className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              <Image
                src={item.image.src}
                alt={item.image.alt}
                width={item.image.width}
                height={item.image.height}
                sizes="(min-width: 640px) 11rem, 100vw"
                className="h-auto w-full"
              />
              <figcaption className="border-t border-slate-200 px-2 py-1.5 text-[11px] font-medium leading-snug text-slate-500">
                {item.image.caption}
              </figcaption>
            </figure>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

export default function MobileAppDownloadPage() {
  const breadcrumbLd = breadcrumbJsonLd([
    { name: 'Home', path: '' },
    { name: 'Services', path: '/services' },
    { name: 'Tally on Mobile', path: '/services/mobile-app-biz' },
    { name: 'Download', path: '/services/mobile-app-biz/download' },
  ]);

  return (
    <div className="min-h-screen bg-[#F9F9F7] font-sans text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <nav aria-label="Breadcrumb" className="border-b border-slate-200 bg-white">
        <ol className="mx-auto flex max-w-7xl flex-wrap items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-slate-500 sm:px-6">
          <li><Link href="/" className="rounded hover:text-[#006569] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]">Home</Link></li>
          <li aria-hidden="true" className="text-slate-300">/</li>
          <li><Link href="/services" className="rounded hover:text-[#006569] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]">Services</Link></li>
          <li aria-hidden="true" className="text-slate-300">/</li>
          <li><Link href="/services/mobile-app-biz" className="rounded hover:text-[#006569] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]">Tally on Mobile</Link></li>
          <li aria-hidden="true" className="text-slate-300">/</li>
          <li aria-current="page" className="font-semibold text-slate-800">Download</li>
        </ol>
      </nav>

      <main id="main-content" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:py-12">
        <section className="rounded-2xl border border-[#B8DEDE] bg-white p-5 shadow-sm sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#006569]/25 bg-[#E5F4F4] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#006569]">
            <span className="size-1.5 rounded-full bg-[#006569]" aria-hidden="true" />
            Free 7-day trial
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Download Tally on Mobile
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Your Tally company on your mobile phone. One link does everything: tap it on your mobile phone to get
            the app, then open the same link on the Tally computer to get the connector. Creating the
            account is what starts the trial — there is no code or coupon to ask for.
          </p>

          {/* CHANGE: 2026-12-01 — owner: the process is a free-trial claim, so the 7-day term sits
              directly under the H1 instead of being buried. Cost and payment-method wording was
              removed on the owner's instruction; no price, rating or user count is claimed. */}
          <ul className="mt-4 flex flex-wrap gap-2">
            <li className="rounded-full border border-[#006569]/25 bg-white px-3 py-1 text-xs font-bold text-[#006569]">7 days</li>
            <li className="rounded-full border border-[#006569]/25 bg-white px-3 py-1 text-xs font-bold text-[#006569]">No coupon code</li>
          </ul>

          <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={DOWNLOAD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#006569] px-6 py-3.5 text-xs font-black uppercase tracking-widest sm:w-auto text-white shadow-lg shadow-[#006569]/20 transition-colors hover:bg-[#045A57] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569] focus-visible:ring-offset-2"
            >
              Start the free trial
              <span className="sr-only"> (opens the right installer for your device in a new tab)</span>
              <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" />
              </svg>
            </a>
            <InstallCta />
          </div>

          <ul className="mt-6 grid gap-3 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500 sm:grid-cols-3 sm:gap-4">
            <li className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#006569]" aria-hidden="true" />
              <span><strong className="font-bold text-slate-700">On Android</strong> the link opens Google Play.</span>
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#006569]" aria-hidden="true" />
              <span><strong className="font-bold text-slate-700">On iPhone / iPad</strong> it opens the App Store.</span>
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#006569]" aria-hidden="true" />
              <span><strong className="font-bold text-slate-700">On the Tally computer</strong> it opens the desktop connector.</span>
            </li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Two short halves: your mobile phone, then Tally
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Same link, same email. The mobile phone part takes about two minutes; the Tally part is one
            install and one restart.
          </p>

          {/* CHANGE: 2026-12-01 — owner: the real process is claiming a free trial, so the claim
              steps are named here. The trial is the account itself for 7 days — there is no coupon
              page or code to redeem. */}
          <div className="mt-4 rounded-xl border border-[#006569]/20 bg-white p-4">
            <p className="break-words text-sm leading-relaxed text-slate-700">
              <strong className="font-bold text-slate-900">These two halves are the free-trial steps.</strong>{' '}
              Creating the connector account with your email starts the 7 days — there is no separate
              trial page, coupon or code. Finish both halves inside the trial and your real Tally data
              is on the mobile phone. Read the full walkthrough:{' '}
              <Link
                href="/news/free-trial-tally-on-mobile"
                className="font-bold text-[#006569] underline underline-offset-2 hover:text-[#045A57]"
              >
                how to start the free 7-day trial
              </Link>
              .
            </p>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#E5F4F4] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#006569]">
                  Half 1 &middot; On your mobile phone
                </span>
                <span className="text-xs font-medium text-slate-500">About 2 minutes</span>
              </div>
              <h3 className="mt-3 text-lg font-bold text-slate-900">Install the app</h3>
              <StepList steps={mobilePhoneSteps} />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#E5F4F4] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#006569]">
                  Half 2 &middot; In Tally on your computer
                </span>
                <span className="text-xs font-medium text-slate-500">One install, one restart</span>
              </div>
              <h3 className="mt-3 text-lg font-bold text-slate-900">Connect your company</h3>
              <StepList steps={tallySteps} />
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-[#B8DEDE] bg-[#E5F4F4] p-5">
            <p className="text-sm leading-relaxed text-slate-700">
              <strong className="font-bold text-slate-900">After the restart:</strong> the first sync
              runs by itself and can take a few minutes, depending on how many vouchers you have.
              Leave Tally open until your mobile phone shows the data — then you are done.
            </p>
          </div>
        </section>

        <section className="mt-10 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Check your device before you start</h2>
          <ul className="mt-4 grid gap-4 text-sm leading-relaxed text-slate-700 sm:grid-cols-3">
            <li className="flex gap-3">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#006569]" aria-hidden="true" />
              <span><strong className="font-bold text-slate-900">Tally computer:</strong> 64-bit Windows 10 or later. SSD recommended for large databases.</span>
            </li>
            <li className="flex gap-3">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#006569]" aria-hidden="true" />
              <span><strong className="font-bold text-slate-900">Android:</strong> version 4.0 and above, with a working internet connection for the sync.</span>
            </li>
            <li className="flex gap-3">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#006569]" aria-hidden="true" />
              <span><strong className="font-bold text-slate-900">iPhone / iPad:</strong> about 2 GB of free space for the app and its data.</span>
            </li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">What you get after the sync</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((item) => (
              <div key={item.title} className="h-full rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Questions before you install</h2>
          <div className="mt-4 space-y-3">
            {faqs.map((item) => (
              <details key={item.q} className="group rounded-xl border border-slate-200 bg-white px-4 py-4 transition-colors hover:border-[#B8DEDE] sm:px-5">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-sm font-bold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569] focus-visible:ring-offset-2">
                  <span className="min-w-0">{item.q}</span>
                  <svg
                    className="mt-0.5 size-4 shrink-0 text-[#006569] transition-transform duration-200 group-open:rotate-180"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                  </svg>
                </summary>
                <p className="mt-3 break-words pr-7 text-sm leading-relaxed text-slate-600">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-2xl bg-[#006569] p-5 sm:p-8">
          <h2 className="text-xl font-bold text-white sm:text-2xl">We are a Tally Certified Partner since 2008</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#E5F4F4]">
            We handle the licence, the connector setup and the handover to your team, so the app is
            running with your real company data — not a blank demo.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/contact?service=TallyPrime&message=I%20want%20Tally%20on%20Mobile%20installed%20for%20my%20business."
              className="inline-flex items-center rounded-lg bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#006569] transition-colors hover:bg-[#E5F4F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#006569]"
            >
              Book an installation
            </Link>
            <Link
              href="/services/mobile-app-biz"
              className="inline-flex items-center rounded-lg border border-white/30 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#006569]"
            >
              See what it does
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
