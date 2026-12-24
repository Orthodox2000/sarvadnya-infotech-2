import type { CelebrationItem } from './celebrations';

// CHANGE: 2026-12-24 — Instagram posts from @sarvadnyainfotech supplied by the owner and added
// to the About Social Zone (kind: 'social', not awards). Captions/thumbnails were read from
// Instagram's public oEmbed endpoint; thumbnails were downloaded to public/celebrations/ because
// Instagram CDN URLs expire. Dates were derived from each media ID's timestamp. Content is
// ASCII-only and links out to the original post; contact details use the official site numbers
// (not the retired number that appeared in some captions).
export const INSTAGRAM_POSTS: CelebrationItem[] = [
  {
    slug: 'sarvadnya-infotech-now-live-on-instagram-and-facebook',
    title: 'Sarvadnya Infotech LLP Is Now Live on Instagram and Facebook',
    kind: 'social',
    category: 'Announcement',
    platform: 'Instagram',
    date: 'December 1, 2026',
    dateIso: '2026-12-01T07:31:31.894Z',
    description:
      'We are now on Instagram and Facebook - sharing practical Tally insights, official updates and quick support alongside our website.',
    content: `Sarvadnya Infotech LLP is now live on Instagram and Facebook. For years our clients have reached us through phone calls, emails and our website. Starting today you can also connect with us directly on social media, where we share useful, practical content and keep you informed.

What you can expect from our page:

- Tally Insights: practical tips, shortcuts, feature walkthroughs and how-to guides to help you get more out of Tally in your daily accounting, GST and compliance work.
- Official Communications: service updates, announcements, scheduled notices and important information from Sarvadnya Infotech LLP, shared in one verified place.
- Quick help and feedback: have a question, a suggestion or a concern? Send us a direct message and our team will respond.

You can also reach us through:

- Phone: 022 49647959 / 49742200
- WhatsApp: +91 93210 28664
- Email: info@sarvadnyainfotech.com
- Website: sarvadnyainfotech.com

Follow @sarvadnyainfotech so you do not miss an update, and tell us in the comments which Tally topic we should cover first.`,
    mediaType: 'embed',
    coverImage: '/celebrations/instagram-now-live.jpg',
    embedUrl: 'https://www.instagram.com/p/DgZcv3utQq8/',
    externalUrl: 'https://www.instagram.com/p/DgZcv3utQq8/',
    seoTitle: 'Now Live on Instagram & Facebook',
    seoDescription:
      'Sarvadnya Infotech LLP is now on Instagram and Facebook - practical Tally insights, official updates and quick help from our team.',
    keywords: [
      'sarvadnya infotech instagram',
      'sarvadnya infotech facebook',
      'tally insights instagram',
      'tally tips instagram',
      'tally partner social media',
    ],
    order: 90,
    author: 'Sarvadnya Infotech LLP',
  },
  {
    slug: 'tally-excellence-award-instagram-post',
    title: 'Honored to Receive the Tally Award for Excellence in Adoption of Connected Services (H1 2026-27)',
    kind: 'social',
    category: 'Award',
    platform: 'Instagram',
    date: 'December 11, 2026',
    dateIso: '2026-12-11T10:38:57.159Z',
    description:
      'Thank you to our valued customers for trusting Sarvadnya Infotech LLP and embracing the latest Tally updates and connected technologies.',
    content: `Honored to receive the Tally award for Excellence in Adoption of Connected Services (H1 2026-27). A heartfelt thank you to our valued customers for trusting Sarvadnya Infotech LLP and embracing the latest Tally updates and connected technologies. Every milestone we achieve is a direct result of your continued partnership.

Connect with us for Tally solutions, HRMS and business automation:

- Call: 022 49647959 / 49742200
- WhatsApp: +91 93210 28664
- Email: info@sarvadnyainfotech.com
- Website: sarvadnyainfotech.com

Read the full award story on our website, and view the original post on Instagram for the caption and comments.`,
    mediaType: 'embed',
    coverImage: '/celebrations/instagram-tally-award.jpg',
    embedUrl: 'https://www.instagram.com/p/DgziJVXNNTz/',
    externalUrl: 'https://www.instagram.com/p/DgziJVXNNTz/',
    seoTitle: 'Tally Excellence Award Instagram Post',
    seoDescription:
      'Sarvadnya Infotech LLP received Tally\'s Excellence in Adoption of Connected Services award for H1 2026-27 - thank you to our customers.',
    keywords: [
      'tally award instagram',
      'excellence in adoption of connected services',
      'tally certified partner award',
      'sarvadnya infotech award',
    ],
    order: 80,
    author: 'Sarvadnya Infotech LLP',
  },
  {
    slug: 'docs-by-ira-ai-invoice-bank-statement-entry-tallyprime',
    title: 'Docs by Ira: AI Reads Invoices and Bank Statements into TallyPrime',
    kind: 'social',
    category: 'AI Automation',
    platform: 'Instagram',
    date: 'December 14, 2026',
    dateIso: '2026-12-14T08:52:55.874Z',
    description:
      'Let Docs by Ira read PDFs and invoice images, extract the data and prepare ready-to-approve entries in TallyPrime.',
    content: `Stop wasting hours manually entering invoices and bank statements into Tally. Let Docs by Ira do the heavy lifting: AI automatically reads your PDFs and invoice images, extracts the data, and prepares ready-to-approve entries straight into TallyPrime.

What Docs by Ira handles:

- Invoices in PDF or image format
- Bank statements in PDF
- Uploads without page counting
- Ready-to-approve entries in TallyPrime, so you stay in control while AI does the paperwork

The original Instagram post also carries a limited-time offer on the Unlimited Pack and the full contact details. View the original post for the current offer, or talk to our team for a free consultation on WhatsApp +91 93210 28664 or call 022 49647959 / 49742200.`,
    mediaType: 'embed',
    coverImage: '/celebrations/instagram-docs-by-ira.jpg',
    embedUrl: 'https://www.instagram.com/p/Dg7EZb0tTtH/',
    externalUrl: 'https://www.instagram.com/p/Dg7EZb0tTtH/',
    seoTitle: 'Docs by Ira AI Entry for TallyPrime',
    seoDescription:
      'Docs by Ira reads PDFs and invoice images, extracts the data and prepares ready-to-approve entries in TallyPrime. Upload invoices and bank statements.',
    keywords: [
      'docs by ira',
      'ai invoice entry tallyprime',
      'tally ai automation',
      'bank statement pdf tally',
      'invoice ocr tallyprime',
      'tallyprime add-on',
    ],
    order: 70,
    author: 'Sarvadnya Infotech LLP',
  },
  {
    slug: 'tallyprime-7-2-1-rcm-e-invoicing-2027-instagram',
    title: 'TallyPrime 7.2.1 and RCM e-Invoicing from 1 January 2027',
    kind: 'social',
    category: 'GST & Compliance',
    platform: 'Instagram',
    date: 'December 18, 2026',
    dateIso: '2026-12-18T11:22:02.611Z',
    description:
      'TallyPrime 7.2.1 supports RCM e-Invoice reporting codes RCMDOM and RCMIMP - voluntary adoption 15-31 Dec 2026, mandatory from 1 Jan 2027.',
    content: `TallyPrime 7.2.1 is officially here - and RCM e-Invoicing is changing from 1 January 2027.

Under the new GST framework, if your aggregate annual turnover is Rs 5 Crore or more, you (as the recipient) must now generate IRNs for eligible RCM self-invoices directly through an authorised IRP.

TallyPrime 7.2.1 brings built-in support for both new reporting codes:

- RCMDOM - specified domestic supplies from unregistered persons under RCM
- RCMIMP - import of services from suppliers outside India under RCM (import of goods is not covered)

Key dates to know:

- 15-31 December 2026: voluntary early adoption (an ideal time to test)
- 1 January 2027: mandatory reporting begins

Keep your TSS active - that is why this update matters. Do not wait until January to configure your system and risk compliance delays. Comment "RCM" on the original post or message us to upgrade to TallyPrime 7.2.1 and book a consultation with our team.`,
    mediaType: 'embed',
    coverImage: '/celebrations/instagram-rcm-einvoice-2027.jpg',
    embedUrl: 'https://www.instagram.com/p/DhFopENNB4O/',
    externalUrl: 'https://www.instagram.com/p/DhFopENNB4O/',
    seoTitle: 'TallyPrime 7.2.1 RCM e-Invoice 2027',
    seoDescription:
      'TallyPrime 7.2.1 adds RCMDOM and RCMIMP reporting for RCM e-Invoicing: voluntary from 15 Dec 2026, mandatory from 1 Jan 2027 for eligible taxpayers.',
    keywords: [
      'tallyprime 7.2.1 rcm e-invoice',
      'rcm e-invoicing 2027',
      'rcmdom rcmimp',
      'gst e-invoice 2027',
      'tallyprime 7.2.1 update',
      'tally rcm self invoice',
    ],
    order: 40,
    author: 'Sarvadnya Infotech LLP',
  },
  {
    slug: 'rcm-self-invoice-e-invoicing-from-january-2027',
    title: 'RCM Self-Invoice e-Invoicing from 1 January 2027: What Changes for Your Business',
    kind: 'social',
    category: 'GST & Compliance',
    platform: 'Instagram',
    date: 'December 22, 2026',
    dateIso: '2026-12-22T09:36:35.668Z',
    description:
      'From 1 January 2027, RCM self-invoice e-invoicing becomes mandatory for eligible businesses with Rs 5 Crore+ turnover. TallyPrime 7.2.1 supports it.',
    content: `Ab purchase aur rent pe bhi e-invoice lagega? From 1 January 2027, RCM self-invoice e-invoicing becomes mandatory for eligible businesses with Rs 5 Crore+ turnover (under CBIC Notification No. 04/2026-Central Tax).

What this means in simple terms:

- Under RCM (Reverse Charge Mechanism), the buyer pays GST directly to the government instead of the seller and claims eligible ITC.
- It applies when the supplier is unregistered under GST - such as shop, office or godown rent paid to an unregistered landlord.
- It does not apply to GST-registered suppliers or import of goods.

The good news: TallyPrime 7.2.1 now supports RCM self-invoicing directly - generate the IRN and QR code straight from the IRP and update it right inside the voucher.

Do not wait until January. Comment "RCM" on the original reel or call us to upgrade and configure your TallyPrime 7.2.1 setup today.

- WhatsApp: +91 93210 28664
- Phone: 022 49647959 / 49742200
- Email: info@sarvadnyainfotech.com
- Website: sarvadnyainfotech.com`,
    mediaType: 'embed',
    coverImage: '/celebrations/instagram-rcm-reel.jpg',
    embedUrl: 'https://www.instagram.com/reel/DhPvwO9tmh1/',
    externalUrl: 'https://www.instagram.com/reel/DhPvwO9tmh1/',
    seoTitle: 'RCM Self-Invoice e-Invoicing 2027',
    seoDescription:
      'From 1 January 2027, RCM self-invoice e-invoicing is mandatory for eligible Rs 5 crore+ businesses. TallyPrime 7.2.1 supports IRN and QR generation.',
    keywords: [
      'rcm self invoice e-invoicing 2027',
      'rcm e-invoicing 1 january 2027',
      'tallyprime 7.2.1 rcm',
      'gst rcm e-invoice',
      'reverse charge mechanism e-invoice',
      'tally rcm self invoice',
    ],
    order: 20,
    author: 'Sarvadnya Infotech LLP',
  },
  {
    slug: 'tally-on-mobile-live-reports-voucher-entry',
    title: 'Tally on Mobile: Live Tally Reports, Payment Reminders and Voucher Entry',
    kind: 'social',
    category: 'Tally on Mobile',
    platform: 'Instagram',
    date: 'December 23, 2026',
    dateIso: '2026-12-23T13:39:55.421Z',
    description:
      'Run your business away from your desk with TallyPrime Cloud Sync on mobile - live reports, secure sync, reminders and voucher entry from your phone.',
    content: `Running your business should not stop when you step away from your desk. With seamless TallyPrime Cloud Sync, get instant, real-time Tally reports right on your mobile - anytime, anywhere.

What you get on mobile:

- Live business reports - sales, purchases, cash flow and receivables in an easy-to-read view
- Secure and reliable - encrypted sync, accessible only on trusted devices
- Instant action and reminders - send payment reminders and invoices straight from the app
- Voucher entry support - create vouchers directly from your phone

Make faster daily decisions without calling the office for updates. Comment "DEMO" on the original post or contact Sarvadnya Infotech LLP for a quick setup:

- WhatsApp: +91 93210 28664
- Phone: 022 49647959 / 49742200
- Email: info@sarvadnyainfotech.com
- Website: sarvadnyainfotech.com`,
    mediaType: 'embed',
    coverImage: '/celebrations/instagram-tally-on-mobile.jpg',
    embedUrl: 'https://www.instagram.com/p/DhSwZTiN2k1/',
    externalUrl: 'https://www.instagram.com/p/DhSwZTiN2k1/',
    link: '/services/mobile-app-biz',
    linkLabel: 'Explore Tally on Mobile',
    seoTitle: 'Tally on Mobile: Reports & Vouchers',
    seoDescription:
      'Tally on Mobile with TallyPrime Cloud Sync: live sales, purchase, cash flow and receivables reports, payment reminders and voucher entry from your phone.',
    keywords: [
      'tally on mobile',
      'tallyprime cloud sync',
      'tally mobile app',
      'tally reports on mobile',
      'tally voucher entry mobile',
      'tally on mobile navi mumbai',
    ],
    order: 10,
    author: 'Sarvadnya Infotech LLP',
  },
  {
    slug: 'tallyprime-shortcuts-speed-up-data-entry',
    title: '3 TallyPrime Shortcuts That Speed Up Daily Data Entry and Reporting',
    kind: 'social',
    category: 'Tally Insights',
    platform: 'Instagram',
    date: 'December 21, 2026',
    dateIso: '2026-12-21T13:12:24.878Z',
    description:
      'Alt+G (Go To), Ctrl+H (Change View/Mode) and Alt+F5 (Detailed View / Debit Note) - three shortcuts that save clicks in TallyPrime.',
    content: `Most Tally users spend extra minutes clicking through menus for tasks that take a single shortcut. Here are 3 TallyPrime shortcuts that speed up daily data entry and reporting:

- Alt + G (Go To): jump to any report, master or voucher instantly without closing or losing your current screen.
- Ctrl + H (Change View / Mode): switch between Item Invoice, Accounting Invoice and As Voucher modes - or toggle report views - in seconds.
- Alt + F5 (Detailed View / Debit Note): expand P&L, Balance Sheet or Ledger reports to full itemized detail, or open Debit Notes directly from voucher entry.

Save the original post so you have them handy, and share it with a teammate or fellow accountant who still reaches for the mouse. Which of these 3 do you use the most? Let us know in the comments.

Need help with TallyPrime setup, upgrades or training? Reach out to Sarvadnya Infotech LLP on WhatsApp +91 93210 28664, call 022 49647959 / 49742200 or email info@sarvadnyainfotech.com.`,
    mediaType: 'embed',
    coverImage: '/celebrations/instagram-tally-shortcuts.jpg',
    embedUrl: 'https://www.instagram.com/p/DhNjqEqjC10/',
    externalUrl: 'https://www.instagram.com/p/DhNjqEqjC10/',
    seoTitle: 'TallyPrime Shortcuts: Alt+G, Ctrl+H',
    seoDescription:
      'Three TallyPrime shortcuts that save time every day: Alt+G Go To, Ctrl+H Change View/Mode and Alt+F5 Detailed View or Debit Note.',
    keywords: [
      'tallyprime shortcuts',
      'alt+g in tally prime',
      'ctrl+h in tally prime',
      'alt+f5 in tally prime',
      'tally shortcuts 2027',
      'tally data entry tips',
    ],
    order: 30,
    author: 'Sarvadnya Infotech LLP',
  },
  {
    slug: 'tallyprime-7-2-new-features-instagram',
    title: 'TallyPrime 7.2 Is Here: 5 Upgrades for Daily Accounting and Compliance',
    kind: 'social',
    category: 'TallyPrime Release',
    platform: 'Instagram',
    date: 'December 16, 2026',
    dateIso: '2026-12-16T13:28:56.364Z',
    description:
      'Custom purchase order prints, GSTR-9 Excel export, 30-day e-Way Bill/e-Invoice login, tobacco deemed taxable value and latest TDS FVU.',
    content: `TallyPrime 7.2 is officially here - packed with practical upgrades to speed up your daily accounting and compliance:

- Custom Purchase Order Prints: personalise your PO templates to match your business format
- GSTR-9 Export Utility: export annual returns straight to Excel in seconds
- All-Day E-Way Bill & E-Invoice Login: uninterrupted generation without logging in repeatedly
- Tobacco Products Tax Support: built-in deemed taxable value and cess accuracy
- Latest TDS FVU Format: smooth, compliant TDS file generation

Want a hassle-free upgrade or TSS renewal? Let Sarvadnya Infotech LLP handle the setup for your team. Message us on WhatsApp +91 93210 28664, call 022 49647959 / 49742200 or email info@sarvadnyainfotech.com.`,
    mediaType: 'embed',
    coverImage: '/celebrations/instagram-tallyprime-7-2.jpg',
    embedUrl: 'https://www.instagram.com/p/DhAtkuptDNA/',
    externalUrl: 'https://www.instagram.com/p/DhAtkuptDNA/',
    seoTitle: 'TallyPrime 7.2: 5 New Features',
    seoDescription:
      'TallyPrime 7.2 adds custom purchase order prints, GSTR-9 export to Excel, extended e-Way Bill/e-Invoice login, tobacco tax support and TDS FVU.',
    keywords: [
      'tallyprime 7.2 features',
      'tallyprime 7.2 new features',
      'tally prime 7.2 update',
      'gstr-9 export excel tally',
      'tallyprime tds fvu',
      'tallyprime 7.2 instagram',
    ],
    order: 50,
    author: 'Sarvadnya Infotech LLP',
  },
  {
    slug: 'how-to-export-tallyprime-invoice-as-pdf',
    title: 'How to Export a TallyPrime Invoice as a PDF in Under 30 Seconds',
    kind: 'social',
    category: 'Tally Tips',
    platform: 'Instagram',
    date: 'December 15, 2026',
    dateIso: '2026-12-15T13:04:12.596Z',
    description:
      'Ctrl+E > C (Configure) > PDF > folder path > Ctrl+A > E (Export) - export any TallyPrime invoice as a clean PDF.',
    content: `Stop wasting time figuring out how to share TallyPrime invoices. Here is how to export any invoice as a clean PDF in under 30 seconds:

- Open your invoice and press Ctrl+E
- Press C (Configure) and change File Format to PDF
- Select Folder Path and choose your destination (for example Desktop)
- Press Ctrl+A to save settings
- Press E to Export - done

Save the original reel for your next billing run and share it with your accounts team. Need TallyPrime licences, custom modules or support? Contact Sarvadnya Infotech LLP on WhatsApp +91 93210 28664, call 022 49647959 / 49742200 or email info@sarvadnyainfotech.com.`,
    mediaType: 'embed',
    coverImage: '/celebrations/instagram-export-invoice-pdf.jpg',
    embedUrl: 'https://www.instagram.com/reel/Dg-F8uttjud/',
    externalUrl: 'https://www.instagram.com/reel/Dg-F8uttjud/',
    seoTitle: 'Export TallyPrime Invoice as PDF',
    seoDescription:
      'Export a TallyPrime invoice as a PDF in seconds: Ctrl+E, C (Configure), File Format PDF, folder path, Ctrl+A, then E to Export.',
    keywords: [
      'tallyprime invoice pdf',
      'export invoice as pdf in tally',
      'tally invoice export shortcut',
      'ctrl+e in tally prime',
      'tallyprime pdf export',
      'tally billing tips',
    ],
    order: 60,
    author: 'Sarvadnya Infotech LLP',
  },
];
