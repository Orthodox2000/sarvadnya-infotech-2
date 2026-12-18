// CHANGE: 2026-12-10 — the single Image GreetingPopup is now a rotating image carousel.
//
// WHAT LIVES HERE: the image list, the timings, the storage keys and the small pure helper that
// decides which image a visit starts on. Both the client component
// (app/components/PromoPopup.tsx) and the <head> preload script (app/layout.tsx) import from this
// file, so the preloaded URL and the rendered slide can never disagree.
//
// RANDOMISED ORDER (owner, 2026-12-10 — "it always starts with tally container module, i want
// randomised lineup"):
//   - Every visit shuffles the whole list, so the popup no longer always opens on the first entry.
//   - The <head> script has to pick the FIRST slide at parse time (it preloads exactly that one
//     image), so it hands the index to the component through a window global. The component then
//     shuffles the remaining slides behind it. Preloaded URL === first visible slide, always.
//   - The last starting image is stored in localStorage and is never used first again on the next
//     visit: if the random pick lands on it, the pick moves one step on.
//   - Every page load is a visit: the card is scheduled `PROMO_DELAY_MS` after landing on each load.
//     There is NO cooldown (owner, 2026-12-10 — "remove cooldown, every visit must trigger popup in
//     specified time"); only the in-memory ref stops a second card within the same page load.
//   - With storage blocked (private mode) the popup still shows; only the "don't repeat last
//     visit's first image" memory is unavailable.
//
// HOW TO ADD AN IMAGE:
//   1. drop the file into public/promo-popup/ (jpg, png, webp, avif all work)
//   2. add one entry to PROMO_IMAGES below: `src`, a real visible-content `alt`, the `href` the
//      slide should open, and a short `linkLabel` naming that destination
//   Nothing else needs editing. Keep the advertised 2:1-ish crop in mind: every image is fitted
//   whole with object-contain, so a different ratio letterboxes instead of cropping.

export type PromoImage = {
  src: string;
  /** Describe what is IN the image, not "promo banner". Update per image. */
  alt: string;
  /** Where a click on the slide goes: an app route (`/modules/...`) or a file (`/brochures/...`). */
  href: string;
  /** Accessible name of the slide link — name the destination, not the artwork. */
  linkLabel: string;
};

/**
 * The carousel images. Each visit shuffles this list (see `shufflePromoOrder`), so the source
 * order only decides the preload fallback and the dot order. Add/remove files and keep this list
 * in sync (one entry per file). Files are served unoptimized so the <head> preload URL and the
 * rendered URL match (see PromoPopup.tsx).
 */
export const PROMO_IMAGES: readonly PromoImage[] = [
  {
    src: '/promo-popup/5.webp',
    alt: 'Sarvadnya Infotech promotional highlight',
    href: '/modules/container-handling',
    linkLabel: 'Container Handling Module for TallyPrime',
  },
  {
    src: '/promo-popup/cfa.webp',
    alt: 'Sarvadnya Infotech promotional highlight',
    href: '/modules/cf-agencies',
    linkLabel: 'CFA Module for TallyPrime',
  },
  {
    src: '/promo-popup/7.webp',
    alt: 'Sarvadnya Infotech promotional highlight',
    href: '/services/tally-on-whatsapp',
    linkLabel: 'Tally on WhatsApp',
  },
  {
    src: '/promo-popup/8.webp',
    alt: 'Sarvadnya Infotech promotional highlight',
    href: '/services/mobile-app-biz',
    linkLabel: 'Tally on Mobile',
  },
  {
    // CHANGE: 2026-12-18 — GSTR-3B promo banner added to the rotation (owner request).
    src: '/promo-popup/gstr3b.png',
    alt: 'Sarvadnya Infotech GSTR-3B promotional banner',
    href: '/tally-insights/gst-compliance/tally-gst',
    linkLabel: 'GST in TallyPrime guide',
  },
  {
    // CHANGE: 2026-12-18 — TallyPrime update promo banner added to the rotation (owner request).
    src: '/promo-popup/721%20upate.png',
    alt: 'Sarvadnya Infotech TallyPrime update promotional banner',
    href: '/services/tss',
    linkLabel: 'Tally Software Services (TSS)',
  },
  {
    // Kept from the previous greeting card (owner: "keep previous dms one as well"); clicking it
    // opens the DMS brochure (owner: "add dms brocher to this as well").
    src: '/greeting-popup.webp',
    alt: 'Sarvadnya Infotech greeting announcing the new Document Management module for TallyPrime',
    href: '/brochures/dms-module-brochure.pdf',
    linkLabel: 'Document Management module brochure (PDF)',
  },
];

/** Wait after landing before the popup appears. One value for every visitor. */
export const PROMO_DELAY_MS = 7_000;
/** Auto-close delay before the visitor touches the arrows/dots. */
export const PROMO_DISPLAY_MS = 10_000;
/** Carousel auto-advance interval before any manual navigation. */
export const PROMO_SLIDE_MS = 5_000;
/**
 * After a manual arrow/dot click the card stops racing away: auto-close moves to 30 s and
 * auto-advance to 10 s (owner: "stay open, close 30s but keep auto advance 10s").
 */
export const PROMO_MANUAL_DISPLAY_MS = 30_000;
export const PROMO_MANUAL_SLIDE_MS = 10_000;
/** Payment/test routes where a promotional overlay must not appear. */
export const PROMO_SKIP_PATHS = ['/checkout', '/demo'] as const;

/** localStorage: src of the image the LAST visit started on (never used first again). */
export const PROMO_LAST_KEY = 'svd_promo_2026_last';
/** window field written by the <head> script: this visit's first slide index. */
export const PROMO_START_GLOBAL = '__svdPromoStart';

/**
 * Build this visit's slide order: the preload-chosen `start` first, then every other image in a
 * fresh random order (Fisher-Yates). Pure and storage-free, and injectable `random` for tests.
 */
export function shufflePromoOrder(
  count: number,
  start: number,
  random: () => number = Math.random,
): number[] {
  if (count <= 0) return [];
  const safeStart = Number.isFinite(start) ? ((Math.trunc(start) % count) + count) % count : 0;
  const rest: number[] = [];
  for (let i = 0; i < count; i++) if (i !== safeStart) rest.push(i);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [safeStart, ...rest];
}

/**
 * True when a slide `href` points at a static file in public/ (a PDF brochure, an image) rather
 * than an app route. PromoPopup renders those as a plain <a> so next/link never routes a file.
 */
export function isPromoFileHref(href: string): boolean {
  return /\.[a-z0-9]{2,5}(?:$|[?#])/i.test(href);
}

/**
 * Inline <head> script. Runs during HTML parse, before React hydration, and preloads ONLY the
 * image this visit will start on. It repeats the skip-path check, picks the random first slide
 * (skipping the last visit's) and publishes that index on `window` so the component starts on
 * exactly the preloaded file. No cooldown: every page load preloads and may show the card.
 */
export function buildPromoPreloadScript(): string {
  const srcs = PROMO_IMAGES.map((image) => image.src);
  return (
    '(function(){try{' +
    `var p=location.pathname,s=${JSON.stringify(PROMO_SKIP_PATHS)};` +
    "for(var i=0;i<s.length;i++){if(p===s[i]||p.indexOf(s[i]+'/')===0)return}" +
    `var m=${JSON.stringify(srcs)};` +
    'var n=m.length;if(!n)return;' +
    `var last=localStorage.getItem(${JSON.stringify(PROMO_LAST_KEY)})||'';` +
    'var k=Math.floor(Math.random()*n);' +
    'if(last&&m[k]===last)k=(k+1)%n;' +
    `window[${JSON.stringify(PROMO_START_GLOBAL)}]=k;` +
    "var l=document.createElement('link');l.rel='preload';l.as='image';" +
    'l.href=m[k];l.setAttribute("fetchpriority","high");document.head.appendChild(l)' +
    '}catch(e){}})();'
  );
}
