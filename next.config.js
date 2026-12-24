/** @type {import('next').NextConfig} */
// CHANGE: 2026-08-21 — Zoho SalesIQ removed (third-party live chat discontinued). CSP cleaned.
// CHANGE: 2026-10-02 — allow Razorpay for the /demo cart test checkout (SP-1).
// WHY: checkout.razorpay.com is not enough on its own. At popup time checkout.js pulls
// cdn.razorpay.com/static/cx/razorpay-risk-detection/bundle.js, so allowing only the
// checkout host leaves the modal working while silently degrading Razorpay's fraud
// signals. Wildcard, not the single host.
// SCOPE: these directives are SITE-WIDE, not scoped to /demo/:path*. Next MERGES header
// rules rather than replacing them, so a more specific /demo header cannot remove a
// global directive — scoping would only ever add, never narrow.
const csp = [
  `default-src 'self'`,
  // CHANGE: 2026-11-02 — https://news.google.com added for Google's preferred-source
  // publisher.js (app/components/PreferredSource.tsx). The library is script-src, its
  // runtime calls are connect-src, and its button/flow artwork comes from Google's
  // static hosts (gstatic). news.google.com + accounts.google.com are allowed in
  // frame-src because the opt-in flow can render Google's account surface in an iframe.
  // CHANGE: 2026-11-23 — Google Tag Manager (app/layout.tsx). The container loader is
  // served from googletagmanager.com; GA4 tags configured inside the container call
  // google-analytics.com. Without these hosts the browser logs a CSP violation and
  // silently drops the tag — exactly the "weird console notification" we are avoiding.
  `script-src 'self' 'unsafe-eval' 'unsafe-inline' https://vercel.live https://*.razorpay.com https://*.vercel-insights.com https://va.vercel-scripts.com https://sc.lfeeder.com https://news.google.com https://www.googletagmanager.com https://www.google-analytics.com`,
  // CHANGE: 2026-11-19 — fonts.googleapis.com is allowed ONLY so the fallback stylesheet
  // in app/layout.tsx can resolve the Google family names when a self-hosted woff2 fails.
  // The primary faces are local (`self`); gstatic was already allowed in font-src.
  `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`,
  // CHANGE: 2026-11-23 — GA measurement pings are image/beacon requests; GTM preview
  // assets come from its own host. Both need img-src or hits are blocked in production.
  `img-src 'self' data: blob: https://*.public.blob.vercel-storage.com https://img.youtube.com https://sarvadnya-infotech.vercel.app https://sarvadnyainfotech.com https://www.sarvadnyainfotech.com https://*.vercel-scripts.com https://news.google.com https://*.gstatic.com https://www.google.com https://www.googletagmanager.com https://www.google-analytics.com`,
  `font-src 'self' data: https://*.gstatic.com`,
  // CHANGE: 2026-11-23 — GA4 sends collect requests to google-analytics.com and to
  // regional endpoints (region1.*); GTM preview/container fetches hit googletagmanager.
  `connect-src 'self' https://api.groq.com https://*.razorpay.com https://*.public.blob.vercel-storage.com https://sarvadnya-infotech.vercel.app https://sarvadnyainfotech.com https://www.sarvadnyainfotech.com https://*.vercel-insights.com https://sc.lfeeder.com https://news.google.com https://accounts.google.com https://www.googletagmanager.com https://www.google-analytics.com https://region1.google-analytics.com https://analytics.google.com`,
  // CHANGE: 2026-10-26 — added https://maps.google.com. The /contact page's map iframe falls
  // back to `https://maps.google.com/maps?q=...&output=embed` (app/(site)/contact/page.tsx),
  // and only `https://www.google.com` was allowed — so with no `map_iframe_url` in settings the
  // browser blocked the frame and the Contact page shipped an empty grey box. Verified with a
  // console probe: "Framing 'https://maps.google.com/' violates ... frame-src".
  // CHANGE: 2026-11-02 — YouTube frames are needed by the module pages' "showcase video"
  // block (app/components/modules/ModuleVideo.tsx). Without these the poster renders and the
  // play press produces a blocked frame. youtube-nocookie is the privacy-enhanced host.
  // CHANGE: 2026-11-23 — GTM Preview mode renders tagmanager.google.com /
  // googletagmanager.com surfaces; allow them so preview does not throw frame CSP errors.
  // CHANGE: 2026-12-24 — https://www.instagram.com added for the Instagram post/reel embeds
  // on the Social Zone detail pages (/celebrations/<slug>).
  `frame-src 'self' https://www.google.com https://maps.google.com https://www.youtube.com https://www.youtube-nocookie.com https://www.instagram.com https://*.razorpay.com https://news.google.com https://accounts.google.com https://www.googletagmanager.com https://tagmanager.google.com`,
  `object-src 'none'`,
  `base-uri 'self'`,
  `form-action 'self'`,
].join('; ');

// CHANGE: 2026-11-25 — keep in sync with lib/api-cache.ts (the route-level header). Vercel Edge
// serves repeat hits at 0 ms Active CPU; everything else under /api stays no-store by default.
// High-traffic / hands-off window: public reads are 6h (was 1h), modules and the learning feed
// are 24h/6h. Restore the shorter TTLs when admin updates resume.
const PUBLIC_API_CACHE = 'public, s-maxage=21600, stale-while-revalidate=86400';
// CHANGE: 2026-11-25 — learning feed; no admin updates planned for weeks (see lib/api-cache.ts).
const PUBLIC_TUTORIALS_API_CACHE = 'public, s-maxage=21600, stale-while-revalidate=86400';
// CHANGE: 2026-11-25 — modules rarely change; 24h CDN TTL to cut CPU. Keep in sync with
// lib/api-cache.ts PUBLIC_MODULES_API_CACHE. Manual/admin edits should trigger /api/revalidate.
const PUBLIC_MODULES_API_CACHE = 'public, s-maxage=86400, stale-while-revalidate=86400';
// CHANGE: 2026-11-26 — social links for email templates; keep in sync with
// lib/api-cache.ts PUBLIC_SOCIAL_LINKS_API_CACHE. 5 min so admin edits propagate.
const PUBLIC_SOCIAL_LINKS_API_CACHE = 'public, s-maxage=300, stale-while-revalidate=86400';
// CHANGE: 2026-12-24 — Celebration Zone / Social Zone feed (long TTL only). Keep in sync with
// lib/api-cache.ts PUBLIC_CELEBRATIONS_API_CACHE.
const PUBLIC_CELEBRATIONS_API_CACHE = 'public, s-maxage=86400, stale-while-revalidate=86400';

const nextConfig = {
  // CHANGE: 2026-08-21 — Single worker for page-data collection/type steps: this machine has 7.5GB RAM
  // (~1.3GB free) and parallel jest-workers were dying mid-build ("Cannot find module for page" ENOENT).
  experimental: {
    cpus: 1,
  },

  // CHANGE: 2026-11-24 — Next 15 blocks /_next/* with 403 when the dev server is opened from an
  // origin not listed here (localhost/127.0.0.1 are NOT auto-allowed — only `localhost`/`*.localhost`
  // are). The three IPs below were stale; this box is now 192.168.1.139 and local tabs use 127.0.0.1.
  allowedDevOrigins: ['26.186.62.193','192.168.7.7','192.168.1.245','192.168.1.139','127.0.0.1'],
  async redirects() {
    return [
      {
        source: '/cloud/nosky',
        destination: '/cloud/backup-for-tally',
        permanent: true,
      },
      { source: '/video-thumbnail.png', destination: '/video-thumbnail.jpg', permanent: true },
      // CHANGE: 2026-09-16 — legacy-WordPress URLs that still get crawled: 301 to their live
      // equivalent so link equity consolidates and GSC "not indexed" rows clear.
      { source: '/tally-erp-9-single-multi-user-license', destination: '/products/silver', permanent: true },
      { source: '/tally-prime', destination: '/products', permanent: true },
      { source: '/tally-prime-product', destination: '/products', permanent: true },
      { source: '/tally-product-2', destination: '/products', permanent: true },
      { source: '/upgrade-of-tally-erp-9-products', destination: '/services/tss', permanent: true },
      { source: '/housing-societies-2', destination: '/modules', permanent: true },
      { source: '/erp-consulting-services-3', destination: '/capabilities', permanent: true },
      { source: '/customized-ready-modules-for-specific-business-lines', destination: '/modules', permanent: true },
      { source: '/tally-software-implementation-service', destination: '/services', permanent: true },
      // CHANGE: 2026-09-17 — old WP blog post "Small Add-ons in Tally ERP 9" → its modern
      // news article (same topic, live seeded slug) so the GSC 404 row clears and equity passes.
      // CHANGE: 2026-11-28 — the add-ons article was retired; the live destination for
      // "small add-ons" is the shop, which is where the ready-made TDLs actually live.
      { source: '/small-add-ons-in-tally-erp-9', destination: '/shop', permanent: true },
      // CHANGE: 2026-10-26 — three pre-seed admin news posts had no `slug`, so their URLs were
      // derived from the title + ObjectId tail. They were replaced by three factual seeded posts
      // (see LEGACY_UNSLUGGED_TITLES in scripts/seed_news.mjs) and are now deleted from the DB.
      // These 301s keep the old, already-indexed and sitemap-submitted URLs from turning into
      // 404s. They are exact paths and contain no `?` or `+`, so Next accepts them (see the
      // 2026-10-12 note in AGENTS.md).
      { source: '/news/erp-9-is-set-to-change-significantly-from-1st-july-2026-a4c79b', destination: '/news/tally-tss-renewal-2026', permanent: true },
      { source: '/news/new-tallyprime-v7-0-released-with-advanced-ai-features-a4c799', destination: '/news/tallyprime-silver-gold-server-difference', permanent: true },
      { source: '/news/upcoming-webinar-optimizing-your-supply-chain-with-tally-custom-modules-a4c79c', destination: '/news/tally-custom-modules-supply-chain', permanent: true },
      // CHANGE: 2026-09-17 — full legacy-WP audit (scripts/audit-legacy-wp.mjs): 29 real user-facing
      // old pages 301 to their closest live equivalent so link equity consolidates and no old
      // URL can 404 again. `` covers the trailing-slash variant Googlebot crawls directly.
      { source: '/home-tally-partner', destination: '/', permanent: true },
      { source: '/about-us', destination: '/about', permanent: true },
      { source: '/contact-us', destination: '/contact', permanent: true },
      { source: '/privacy-policy', destination: '/privacy', permanent: true },
      { source: '/terms-and-conditions', destination: '/terms', permanent: true },
      { source: '/refund-and-cancellation-policy', destination: '/terms', permanent: true },
      { source: '/blog', destination: '/news', permanent: true },
      { source: '/tally-prime-services', destination: '/services', permanent: true },
      { source: '/erp-consulting-services', destination: '/capabilities', permanent: true },
      { source: '/tally-cloud-services', destination: '/cloud', permanent: true },
      { source: '/tally-product-3', destination: '/products', permanent: true },
      { source: '/tally-software-service-tss-2', destination: '/services/tss', permanent: true },
      { source: '/tally-ass-annual-software-services-2', destination: '/services/tss', permanent: true },
      { source: '/tally-server-9-2', destination: '/products/server', permanent: true },
      { source: '/corporate-training-2', destination: '/services/corporate-training', permanent: true },
      { source: '/offline-seminars-2', destination: '/services/corporate-training', permanent: true },
      { source: '/online-webinars-2', destination: '/services/corporate-training', permanent: true },
      { source: '/customization-services-2', destination: '/services/tdl', permanent: true },
      { source: '/customized-modules', destination: '/modules', permanent: true },
      { source: '/agent-broker-commission-rd-module', destination: '/modules', permanent: true },
      { source: '/clearing-and-forwarding-agencies-cfa', destination: '/modules', permanent: true },
      { source: '/footwear-distribution-retail-sales-manufacturing-industries', destination: '/modules', permanent: true },
      { source: '/garment-wholesale-2', destination: '/modules', permanent: true },
      { source: '/share-investment-business', destination: '/modules', permanent: true },
      { source: '/attach-and-manage-documents-2', destination: '/addons', permanent: true },
      { source: '/digitally-signed-tally-invoice-2', destination: '/addons', permanent: true },
      { source: '/lock-gst-returns-in-tally', destination: '/addons', permanent: true },
      { source: '/understanding-client-erp-requirements', destination: '/services', permanent: true },
      { source: '/offering-right-solution-onlinehelping-in-implementation-of-offered-erp', destination: '/services', permanent: true },
      { source: '/ensure-quality-training-and-service-thereafter-increase-client-satisfaction', destination: '/services', permanent: true },
      // 2026-10-12 — clear GSC 404s reported by user
      { source: '/news/tally-dealers-mumbai', destination: '/news', permanent: true },
      // CHANGE: 2026-11-28 — owner retired the generic partner/city/list posts. They stay in
      // RETIRED_NEWS_SLUGS (lib/news-utils.ts) so fetchNews() drops them from /news, search,
      // related posts and the sitemap, and the seed removes them from the live collection. These
      // 301s keep already-indexed URLs and inbound links from 404ing. Partner-intent URLs land on
      // /contact or /about; topic URLs land on the live hub that now covers them. Every slug in
      // RETIRED_NEWS_SLUGS must have an entry here.
      { source: '/news/it-companies-in-belapur', destination: '/news', permanent: true },
      { source: '/news/cbd-belapur-it-companies-list', destination: '/news', permanent: true },
      { source: '/news/tally-partner-mumbai', destination: '/contact', permanent: true },
      { source: '/news/tally-erp9-add-ons', destination: '/shop', permanent: true },
      { source: '/news/tally-3-star-partner-mumbai', destination: '/contact', permanent: true },
      { source: '/news/tally-5-star-partner-mumbai', destination: '/contact', permanent: true },
      { source: '/news/tally-partner-near-me', destination: '/contact', permanent: true },
      { source: '/news/cloud-tally-cities-agra-patna-lucknow-mumbai', destination: '/cloud', permanent: true },
      { source: '/news/software-companies-in-navi-mumbai', destination: '/news', permanent: true },
      { source: '/news/smbs-cbd-belapur-certified-tally-partner', destination: '/about', permanent: true },
      { source: '/category/uncategorized', destination: '/news', permanent: true },
      { source: '/category/uncategorized/', destination: '/news', permanent: true },
      { source: '/shop/bumper stickers', destination: '/products', permanent: true },
      { source: '/shop/gallery-boards', destination: '/products', permanent: true },
      { source: '/shop/framed-prints', destination: '/products', permanent: true },
      { source: '/shop/all-mouse-pads', destination: '/products', permanent: true },
      { source: '/shop/cool stickers', destination: '/products', permanent: true },
      // CHANGE: 2026-10-27 — the Tally Insights lesson JSON-LD used to advertise its
      // `url`/`mainEntityOfPage` as `/news//tally-insights/<section>/<lesson>`, so Google
      // followed that shape and recorded it as a failed-index URL (10 rows, 23-24 Oct 2026).
      // The generator bug is fixed (articleJsonLd now takes `path`), and this keeps any
      // already-crawled variant collapsing onto the real page instead of 404ing.
      { source: '/news/tally-insights/:path*', destination: '/tally-insights/:path*', permanent: true },
      // CHANGE: 2026-12-19 — releases hub is the entry so new version notes are discoverable.
      {
        source: '/tally-insights',
        destination: '/tally-insights/tallyprime-releases',
        statusCode: 301,
      },
      // CHANGE: 2026-12-19 — moved 7.2 lesson under releases section.
      {
        source: '/tally-insights/fundamentals-version-transitions/latest-version-of-tally-prime',
        destination: '/tally-insights/tallyprime-releases/latest-version-of-tally-prime',
        permanent: true,
      },
      // CHANGE: 2026-11-30 — SEO redirect audit for the Server/HRMS push: no new redirect was
      // needed. The known legacy Server URL is already covered above (/tally-server-9-2 ->
      // /products/server), and no old HRMS route exists in this repo. The two new news slugs
      // are new URLs, not replacements, so old articles keep their own 301s untouched.
      // NOTE 2026-10-07 — trailing-slash variants (/tally-prime/, /blog/, /about-us/, …) are NOT
      // listed here and CANNOT be collapsed to a single hop on this stack: Next's own trailing-slash
      // 308 fires before BOTH middleware AND this table (verified in dev + live: /foo/ → /foo → target
      // is always 2 hops, e.g. /tally-prime/ → /tally-prime → /products). The maps below 301/308 the
      // no-slash form, which is what middleware and this table actually see. The 2-hop chain is within
      // Google's redirect-following limit and the GSC "redirect error" rows clear on recrawl (targets
      // all return 200 today — verified 2026-10-07). Do not add slash sources here; they never match.
    ];
  },
  images: {
    // CHANGE: 2026-11-25 — /_next/image was 135 requests / 88.9% cached in the 7-day CDN
    // report; each miss is a sharp optimisation inside a Function. A 7-day minimum TTL
    // removes repeat re-encoding of the same public assets during the high-traffic window.
    // Source files are served immutable already, so a longer optimizer TTL does not make a
    // changed image stale; if a file is ever replaced in place, bump its filename/query.
    minimumCacheTTL: 604800,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'img.youtube.com',
        pathname: '/vi/**',
      },
      {
        protocol: 'https',
        hostname: '*.public.blob.vercel-storage.com',
        pathname: '/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), geolocation=()' },
          { key: 'Content-Security-Policy', value: csp },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          // CHANGE: 2026-10-02 — OWNER-INSTRUCTED: same-origin → same-origin-allow-popups.
          // Razorpay's NetBanking flow opens a POPUP window that must communicate back to the
          // checkout page; with COOP same-origin the child gets a nulled opener and the
          // browser blocks it as "about:blank#blocked", so the payment window appears blank.
          // Razorpay's published fix (and the owner's explicit instruction) is to allow
          // popups. Next.js-native single source of truth: this headers() block, NOT
          // vercel.json — a second COOP rule there would overlap this one.
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
          { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
        ],
      },
      // CHANGE: 2026-11-04 — OWNER-INSTRUCTED: /diwali.png must load on OTHER ORIGINS
      // (embedded/pasted outside sarvadnyainfotech.com). The global `/(.*)` rule above sets
      // `Cross-Origin-Resource-Policy: same-origin`, which makes a cross-origin <img> fail even
      // though the file is public, so this rule relaxes CORP for this one asset and adds the
      // matching CORS header. ORDER MATTERS: Next merges header rules instead of replacing them
      // and a later match overwrites an earlier key (resolve-routes.js `resHeaders[key] = value`),
      // so this block MUST stay AFTER `/(.*)`. Deliberately one asset — do not widen it to a
      // pattern without asking the owner. The Next optimizer URL (`/_next/image?url=%2Fdiwali.png`)
      // is NOT covered; embed the raw `/diwali.png` path.
      {
        source: '/diwali.png',
        headers: [
          { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
      // CHANGE: 2026-11-05 — OWNER-INSTRUCTED: the email signature (repo-root
      // `email-signature.html`) embeds these assets, and the global `/(.*)` rule above makes
      // every one of them fail cross-origin in a browser with
      // `net::ERR_BLOCKED_BY_RESPONSE.NotSameOrigin`. Scoped to the signature's own icon
      // folder plus the Tally certificate it uses; do not widen this to the whole /public tree.
      // Must stay AFTER `/(.*)` — a later matching rule overwrites the earlier header key.
      {
        source: '/email-signature/:path*',
        headers: [
          { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
      {
        source: '/TallyCertificate.png',
        headers: [
          { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
      // CHANGE: 2026-11-23 — the lead acknowledgement now renders the SQUARE
      // company logo (/logo.png) as a normal hosted image in the email. The global
      // `/(.*)` rule sets CORP same-origin, which can block that cross-origin image
      // in webmail clients; relax it for this one asset, like TallyCertificate above.
      {
        source: '/logo.png',
        headers: [
          { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
      {
        source: '/:path((?:.+)\\.(?:jpg|jpeg|png|gif|webp|avif|svg|ico|css|js|woff2?))',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      // CHANGE: 2026-09-16 — X-Robots-Tag noindex on video files so Google drops the raw
      // .mp4 URLs from the index (hero background videos are decorative, not a "watch page").
      {
        source: '/:path((?:.+)\\.(?:mp4|webm|mov|ogv|m4v))',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      // CHANGE: 2026-11-12 — the /team hero video and its poster are versioned by filename, so
      // the whole folder can be cached hard. Without this, mp4s fall through to Next's default
      // `public, max-age=0` and a 4 MB clip is revalidated on every visit. Replace the FILE NAME
      // (not the bytes) when the clip changes — «immutable» will not pick up an in-place edit.
      {
        source: '/videos/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/api/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate' },
        ],
      },
      // CHANGE: 2026-11-20 — the blanket no-store above forced every public read API through a
      // Node function (/api/prices: 7 hits, 2.08s CPU). Next applies the LAST matching header
      // rule for a given key ("Header Overriding Behavior" in the docs), so these exact-path
      // rules restore CDN caching for public, non-user-specific GETs. Everything else keeps
      // no-store: /api/health (live monitoring), /api/email/diagnostic, /api/auth/*,
      // /api/chats/*, /api/cart/*, /api/identify and /api/careers (root uses find({}) and
      // exposes hidden draft jobs). Query strings (?section=, ?type=, ?q=) are part of the key.
      ...[
        '/api/prices',
        '/api/news',
        // CHANGE: 2026-11-25 — /api/tutorials moved OUT of this list into its own rule below:
        // 23 uncached invocations / 3.4 s CPU in the 7-day report. Owner confirmed no
        // content updates for weeks, so it uses the long TTL like the other public feeds.
        '/api/settings',
        '/api/content',
        '/api/partners',
        '/api/reviews',
        '/api/search',
        '/api/careers/visible',
        '/api/careers/list',
      ].map((source) => ({
        source,
        headers: [{ key: 'Cache-Control', value: PUBLIC_API_CACHE }],
      })),
      {
        source: '/api/modules',
        headers: [{ key: 'Cache-Control', value: PUBLIC_MODULES_API_CACHE }],
      },
      // CHANGE: 2026-12-24 — Celebration Zone / Social Zone feed, 24h edge cache (long TTL only).
      {
        source: '/api/celebrations',
        headers: [{ key: 'Cache-Control', value: PUBLIC_CELEBRATIONS_API_CACHE }],
      },
      // CHANGE: 2026-11-25 — 6-hour edge cache for the learning feed (was no-store/5 min).
      // Placed last so it overrides the blanket /api/:path* no-store rule.
      {
        source: '/api/tutorials',
        headers: [{ key: 'Cache-Control', value: PUBLIC_TUTORIALS_API_CACHE }],
      },
      // CHANGE: 2026-11-26 — /api/social-links is read by email templates opened
      // as a LOCAL FILE (origin `null`), so the blanket CORP same-origin rule and
      // the /api/:path* no-store rule above must both be overridden here. Placed
      // last so it wins for all three keys. Public, read-only data only.
      {
        source: '/api/social-links',
        headers: [
          { key: 'Cache-Control', value: PUBLIC_SOCIAL_LINKS_API_CACHE },
          { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
    ];
  },
  
};

module.exports = nextConfig;
