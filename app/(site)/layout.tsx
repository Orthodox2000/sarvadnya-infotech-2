import dynamic from 'next/dynamic'
import type { CSSProperties } from "react";
import type { Metadata } from 'next';
import { Suspense } from 'react';
// CHANGE: 2026-11-26 — the owner-approved /demo chrome is now the production chrome.
// SiteChrome replaces NewsFeed + Navbar + Productbar: two bars (25px ticker + navbar),
// hover panels carrying every catalogue destination, real cart/search/AI actions.
// CHANGE: 2026-11-25 — CPU mitigation: the site chrome no longer reads MongoDB.
// The ticker and the floating WhatsApp button take the committed snapshot from
// lib/static-site-content.ts (SiteChrome owns the ticker; this layout keeps settings for SupportButton).
import SiteChrome from "../components/SiteChrome";
import { STATIC_SITE_SETTINGS } from "@/lib/static-site-content";
import { CONTACT_SUFFIX } from "@/lib/seo";
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { VisitorProvider } from "../components/VisitorProvider";
import ConsentBanner from "../components/ConsentBanner";
// CHANGE: 2026-12-10 — the single greeting card is now a rotating image carousel.
// REMOVAL: delete this import + the <PromoPopup /> mount below, then the component + config files.
import PromoPopup from "../components/PromoPopup";
import { CartProvider } from "@/lib/cart/store";
import CartAddedPopover from "../components/cart/CartAddedPopover";
// CHANGE: 2026-10-02 — ONE drawer mount for both navbar variants. Mounting it inside the
// desktop variant's `hidden lg:flex` navbar container made it render at zero size on phones
// (a display:none ancestor hides even fixed-position descendants). Here it is a sibling of
// the sticky chrome, so it overlays correctly at every viewport.
import CartDrawer from "../components/cart/CartDrawer";
// CHANGE: 2026-11-02 — Google preferred-source button, mounted ONCE for the whole (site) group.
// WHY one mount: a per-page mount duplicated the <Script> and added 14 maintenance points.
// PreferredSourceGate restricts it to /tally-insights, /news, /tutorials and /modules (see its
// comment) — everywhere else gets the small footer link instead. The button itself appears once
// for five seconds per browser session.
import PreferredSource from "../components/PreferredSource";
import PreferredSourceGate from "../components/PreferredSourceGate";
// CHANGE: 2026-12-19 — GA4/GTM micro-conversion events (phone / WhatsApp / PDF clicks).
import ConversionTracker from "../components/ConversionTracker";

const SupportButton = dynamic(() => import("../components/SupportButton"));

const NotificationToast = dynamic(() => import("../components/NotificationToast"));

// CHANGE: 2026-08-27 — site-wide title template + default description so every
// (site) route gets AI/search-friendly fallback metadata.
export const metadata: Metadata = {
  title: { default: 'Sarvadnya Infotech LLP — Tally Certified Partner Since 2008', template: '%s | Sarvadnya Infotech LLP' },
  description:
    'Tally Certified Partner trusted by 1500+ businesses. TallyPrime, Tally on Cloud, AMC, Tally on WhatsApp, encrypted cloud backup, HRMS, TDL customization & corporate training.' + CONTACT_SUFFIX,
};

// CHANGE: 2026-11-25 — removed getSettingsData() and the layout's DB read entirely.
// Previously:
//   const [settings, newsData] = await Promise.all([getSettingsData(), getNews().catch(() => [])]);
//   const siteSettings = normaliseSettings(settings);
// Both calls hit the live cluster on every site page request.
// CHANGE: 2026-09-18/21 history: getTheme() was removed here earlier for the same reason
// (a per-request Mongo call whose value was never rendered).
export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteSettings = STATIC_SITE_SETTINGS;

  return (
    <>
      {/* CHANGE: 2026-10-02 — CartProvider must wrap the ENTIRE chrome, not just children:
          the Navbar cart button (inside the sticky header) consumes useCart. The store is a
          client boundary that holds cart state + the live price list for every page. */}
      <CartProvider>
        {/* CHANGE: 2026-10-02 — overflow-x-clip so the site chrome can NEVER widen the page.
            WHY: the Productbar row (justify-around, 8.5px labels) measures 381px at a 360px
            viewport — 21px wider than the screen. Without clipping, EVERY page scrolls
            horizontally on phones, and the receipt page's print preview showed the header
            pushed out on the left. `clip` (not `hidden`) is deliberate: it clips without
            creating a scroll container, so the sticky header and the megamenu dropdowns
            keep working, and fixed overlays (SupportButton) are unaffected.
            Tailwind's overflow-x-clip compiles to overflow-x: clip — unsupported browsers
            (Safari < 16.4) simply ignore it and keep the pre-existing behavior. */}
        {/* CHANGE: 2026-11-26 — one component owns both bars. The old three-layer mount
            (NewsFeed + Navbar + Productbar) is gone; the 20px ticker is now the 25px news bar
            and the teal product bar is replaced by the hover panels inside SiteChrome. */}
        <div className="sticky top-0 z-[2000] w-full flex flex-col overflow-x-clip">
          <Suspense fallback={null}>
            <SiteChrome />
          </Suspense>
        </div>

        <VisitorProvider>
          <ConversionTracker />
          {children}
          <SupportButton initialSettings={siteSettings} />
          <NotificationToast />
          {/* CHANGE: 2026-09-30 — informational data-collection notice */}
          <ConsentBanner />
          {/* CHANGE: 2026-12-10 — promotional image carousel, mounted ONCE for the whole (site)
              group. Opens 15 s after landing on a rotated image, advances every 5 s, and closes
              itself after 10 s. One show per browser session; the starting image advances each
              session via a localStorage cursor. Skips /checkout and /demo. */}
          <PromoPopup />
          {/* CHANGE: 2026-10-02 — cart "added" popover renders site-wide from the store event. */}
          <CartAddedPopover />
          {/* CHANGE: 2026-10-02 — the cart drawer, mounted ONCE site-wide (see import note). */}
          <CartDrawer />
          {/* CHANGE: 2026-11-02 — preferred-source opt-in, mounted once here instead of per page.
              The gate allows only /tally-insights, /news and /tutorials. */}
          <PreferredSourceGate>
            <PreferredSource />
          </PreferredSourceGate>
        </VisitorProvider>
      </CartProvider>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
