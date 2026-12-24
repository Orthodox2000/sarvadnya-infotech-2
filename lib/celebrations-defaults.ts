import type { CelebrationItem } from './celebrations';

// CHANGE: 2026-12-24 — First post of the Celebration Zone: the owner-supplied award artwork
// `public/sarvadnya award.jpg`. The award name, period and wording are taken from the artwork
// itself (Excellence in Adoption of Connected Services, H1 2026-27, awarded by Tally) — nothing
// is invented. Used as a fallback while the `celebrations` collection is empty AND seeded into
// the shared collection by scripts/seed_celebrations.mjs so the admin panel can edit it.
export const DEFAULT_CELEBRATIONS: CelebrationItem[] = [
  {
    slug: 'tally-excellence-adoption-connected-services-h1-2026-27',
    title: 'Sarvadnya Infotech Awarded Excellence in Adoption of Connected Services (H1 2026-27) by Tally',
    kind: 'award',
    category: 'Award',
    date: 'December 24, 2026',
    dateIso: '2026-12-24T00:00:00.000Z',
    description:
      'Sarvadnya Infotech LLP has been awarded Excellence in Adoption of Connected Services for H1 2026-27 by Tally.',
    content: `Sarvadnya Infotech LLP has been awarded Excellence in Adoption of Connected Services for H1 2026-27 by Tally. The recognition celebrates partners and businesses that trust Tally and embrace the latest Tally updates and connected technologies.

The award was presented to the Sarvadnya Infotech team, and it belongs to every customer who trusted us with their Tally journey. Adopting connected services is not only about installing the latest release. It is about keeping TallyPrime compliant, connected and ready for the way a business actually works every day.

From our office in CBD Belapur, Navi Mumbai, our team has served 1,500+ businesses as a Tally Certified Partner since 2008. That work covers TallyPrime licences, TSS renewals, Tally on Cloud, AMC support, TallyDrive cloud backup and custom TDL modules.

If you want your business to get more from the Tally updates and connected services you already own, talk to our team. We can review your TallyPrime setup, check your TSS status and help your team adopt the features that fit your workflow.`,
    mediaType: 'image',
    // CHANGE: 2026-12-24 — clean filename copy of `public/sarvadnya award.jpg` (no space/%20 in
    // the og:image URL — WhatsApp/Facebook reject %20 share URLs, see lib/seo.ts OG_IMAGE_PATH).
    mediaUrl: '/sarvadnya-award.jpg',
    coverImage: '/sarvadnya-award.jpg',
    // CHANGE: 2026-12-24 — the award is also posted on Instagram; the detail page links to it.
    externalUrl: 'https://www.instagram.com/p/DgziJVXNNTz/',
    seoTitle: 'Tally Excellence Award 2026-27',
    seoDescription:
      'Sarvadnya Infotech LLP received the Tally award for Excellence in Adoption of Connected Services (H1 2026-27) for embracing the latest Tally updates.',
    keywords: [
      'tally award',
      'excellence in adoption of connected services',
      'tally solutions award',
      'tally partner award',
      'tally connected services',
      'sarvadnya infotech award',
      'tally certified partner navi mumbai',
    ],
    featured: true,
    order: 0,
    author: 'Sarvadnya Infotech LLP',
  },
];
