'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useLinkStatus } from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
// CHANGE: 2026-11-26 — production port of the owner-approved /demo two-bar chrome. It replaces
// NewsFeed + Navbar + Productbar in app/(site)/layout.tsx. The hover panels replace the old
// teal product bar; every destination from that bar is still reachable here. The demo-only
// overlay, mock toasts and fake cart count are deliberately NOT ported.
import NewsFeed from '@/app/components/NewsFeed';
import { useCart } from '@/lib/cart/store';
import { productItems, type ProductSubItem } from '@/lib/product-nav';
import { STATIC_NEWS } from '@/lib/static-site-content';

// CHANGE: 2026-12-08 — small pending indicator so desktop mega-menu clicks feel responsive.
function NavPendingDot({ className = '' }: { className?: string }) {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return <span className={`inline-block h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} aria-hidden="true" />;
}

type Item = { label: string; desc: string; href: string; children?: Item[] };
type Section = { label: string; columns: { heading: string; items: Item[] }[] };

const byLabel = (label: string) => productItems.find((item) => item.label === label);

// CHANGE: 2026-11-26 — /products#compare has no target element on /products. The demo preview
// used a local override; the production port keeps the same safe destination so the menu never
// lands on a dead anchor. The shared product-nav.ts source is untouched.
const safeSubItems = (label: string): ProductSubItem[] =>
  (byLabel(label)?.subItems || []).map((sub) => ({
    ...sub,
    href: sub.href === '/products#compare' ? '/products' : sub.href,
  }));

const aiSubItems: ProductSubItem[] = [
  { id: 'ai-chat', label: 'Chat with Sara', href: '/ask-sara', description: 'Your AI sales consultant — instant answers.' },
  { id: 'ai-learn', label: 'Learn with Sara', href: '/learn-sara', description: 'Interactive lessons to master Tally.' },
  { id: 'ai-suggest', label: 'Smart Suggest', href: '/find-solution', description: 'Find the right solution for your business.' },
  { id: 'ai-search', label: 'Site Search', href: '/search', description: 'Search products, services, guides & more.' },
];

// CHANGE: 2026-11-26 — same real catalogue as the demo preview. Document Management stays under
// Business Modules; Bank Import is the real deep link for the former duplicate in All Solutions.
const solutionSubItems: ProductSubItem[] = [
  {
    id: 'sol-all',
    label: 'All Solutions',
    href: '/shop',
    description: '107 TDLs, Excel importers, boosters and industry modules.',
    subItems: [
      { id: 'sol-addons', label: 'TDL Add-ons', href: '/shop?group=addon' },
      { id: 'sol-excel', label: 'Excel to Tally', href: '/shop?group=excel' },
      { id: 'sol-bank-import', label: 'Bank Import', href: '/shop#excel-bank-statement-import' },
      { id: 'sol-boosters', label: 'Business Boosters', href: '/shop?group=booster' },
      { id: 'sol-modules', label: 'Industry Modules', href: '/shop?group=module' },
    ],
  },
  { id: 'sol-by-need', label: 'Browse by business need', href: '/shop#shop-filters', description: 'Billing, credit control, stock, reports, Excel import or automation.' },
];

// CHANGE: 2026-11-30 — Products panel groups are picked from the ONE catalogue source by id,
// so no href/label is duplicated here. Recursive lookup lifts Silver/Gold out of their group.
const findProductSub = (id: string, subs: ProductSubItem[] = safeSubItems('Products')): ProductSubItem | undefined => {
  for (const sub of subs) {
    if (sub.id === id) return sub;
    const nested = sub.subItems && findProductSub(id, sub.subItems);
    if (nested) return nested;
  }
  return undefined;
};
const menuItemsById = (ids: string[]): Item[] =>
  ids.flatMap((id) => {
    const sub = findProductSub(id);
    if (!sub) return [];
    return [{ label: sub.label, desc: sub.description || '', href: sub.href }];
  });

const toItems = (subs: ProductSubItem[]): Item[] =>
  subs.map((sub) => ({
    label: sub.label,
    desc: sub.description || '',
    href: sub.href,
    children: sub.subItems?.length ? toItems(sub.subItems) : undefined,
  }));

const itemMatches = (item: Item, needle: string): boolean =>
  `${item.label} ${item.desc}`.toLowerCase().includes(needle) ||
  (item.children || []).some((child) => itemMatches(child, needle));

const NAV_SECTIONS: Section[] = [
  // CHANGE: 2026-11-30 — Products is the ONLY centred panel. Left half = Tally products
  // (Silver/Gold/Server are direct links, not buried under a group) + HRMS, ready modules
  // and TSS. Right half = Do More with Tally, ending with CRM Implementation. Both halves
  // carry six links so the two-column grid has no ragged empty row ("weird gaping").
  { label: 'Products', columns: [
    { heading: 'Tally Products', items: menuItemsById(['tp-silver', 'tp-gold', 'tp-server', 'p-hrms', 'p-ready-modules', 'p-tss']) },
    { heading: 'Do More with Tally', items: [
      ...menuItemsById(['tp-do-more']).map((item): Item => ({ ...item, label: 'All Do More Solutions' })),
      ...menuItemsById(['tp-cloud']),
      // CHANGE: 2026-11-30 — owner rebranded the backup product as "TallyDrive". The menu
      // label stays "Cloud Backup Solution"; it opens the full-system incremental backup
      // page (AES-256 encrypted, including local files). No price promise in public copy.
      ...menuItemsById(['tp-backup']).map((item): Item => ({
        ...item,
        label: 'Cloud Backup Solution',
        desc: 'AES-256 encrypted backup of your whole computer - Tally data, documents and local files - with instant 1-click restore.',
      })),
      ...menuItemsById(['tp-capital', 'p-mobile', 'p-crm']).map((item): Item =>
        item.label === 'CRM Solution' ? { ...item, label: 'CRM Implementation' } : item),
    ] },
  ] },
  { label: 'Modules', columns: [{ heading: 'Modules & Solutions', items: toItems([...(byLabel('Modules')?.subItems || []), ...solutionSubItems]) }] },
  { label: 'AI & Learning', columns: [
    { heading: 'AI Automation', items: toItems(aiSubItems) },
    { heading: 'Learning', items: toItems(byLabel('Learning')?.subItems || []) },
  ] },
  { label: 'Services', columns: [{ heading: 'Enterprise Services', items: toItems(byLabel('Services')?.subItems || []) }] },
  // CHANGE: 2026-11-26 — display label only; the real nav data still uses the "Company" key.
  { label: 'About Us', columns: [{ heading: 'About Us', items: toItems(byLabel('Company')?.subItems || []) }] },
];

const POPULAR_SEARCHES = [
  { label: 'TallyPrime 5.0 Single & Multi-User', kind: 'Product' },
  { label: 'Automated Invoice OCR for Tally', kind: 'AI Module' },
  { label: 'Tally Software Services (TSS) Instant Renewal', kind: 'Service' },
];

function SearchIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 103.5 10.5a7.5 7.5 0 0013.15 6.15z" />
    </svg>
  );
}

// One recursive renderer for both the hover panel and the mobile drawer. className carries the
// panel's grid classes so items stay direct grid children (a wrapper collapses them to one column).
function ItemLinks({ items, depth = 0, compact = false, className, onNavigate }: {
  items: Item[]; depth?: number; compact?: boolean; className?: string; onNavigate?: () => void;
}) {
  return (
    <div className={className ?? (compact ? 'space-y-0.5' : 'flex flex-col gap-1')}>
      {items.map((item, index) => {
        const titleClass = compact
          ? undefined
          : depth === 0
            ? 'flex items-center gap-1.5 text-[13px] font-extrabold text-slate-900 transition-colors group-hover/item:text-[#006569]'
            : depth === 1 ? 'text-[12px] font-bold' : 'text-[11px] font-semibold';
        return (
          <div key={`${item.href}-${index}`} className={compact ? undefined : 'flex flex-col gap-1'}>
            <Link
              href={item.href}
              onClick={onNavigate}
              className={compact
                ? 'block rounded-md px-2 py-1.5 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-teal-50 hover:text-[#006569]'
                : depth === 0
                  ? 'group/item flex flex-col rounded-lg px-3 py-1.5 transition-colors hover:bg-teal-100'
                  // CHANGE: 2026-11-26 — third-level leaf options are tighter than their parents.
                  : 'block rounded-md px-2 py-1 text-slate-500 transition-colors hover:bg-teal-100 hover:text-[#006569]'}
            >
              {compact ? (
                <span className="inline-flex items-center gap-2">
                  <span>{item.label}</span>
                  <NavPendingDot className="text-[#006569]" />
                </span>
              ) : (
                <span className={titleClass}>
                  {item.label}
                  <NavPendingDot className="ml-1 text-[#006569]" />
                  {depth === 0 && (
                    <svg className="h-3.5 w-3.5 -translate-x-1 text-[#006569] opacity-0 transition-all group-hover/item:translate-x-0 group-hover/item:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  )}
                </span>
              )}
              {!compact && depth === 0 && item.desc && (
                <span className="mt-0.5 text-[11px] font-medium leading-tight text-slate-500 group-hover/item:text-[#006569]/70">{item.desc}</span>
              )}
            </Link>
            {item.children && item.children.length > 0 && (
              <div className={compact ? 'ml-3 border-l border-teal-100 pl-2.5' : 'ml-2 border-l border-teal-100 pl-3'}>
                <ItemLinks items={item.children} depth={depth + 1} compact={compact} onNavigate={onNavigate} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const CHROME_STYLES = `
  @keyframes demoShimmerSweep {
    0%   { transform: translateX(-120%) skewX(-18deg); }
    100% { transform: translateX(220%) skewX(-18deg); }
  }
  .btn-shimmer { position: relative; overflow: hidden; }
  .btn-shimmer::before {
    content: ''; position: absolute; top: 0; left: 0; width: 45%; height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.65), transparent);
    animation: demoShimmerSweep 3.4s infinite ease-in-out; pointer-events: none;
  }
  @keyframes demoFadeSlideIn {
    from { opacity: 0; transform: translateY(-6px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .dropdown-enter { animation: demoFadeSlideIn 0.2s ease-out forwards; }
  .nav-link-underline { position: relative; }
  .nav-link-underline::after {
    content: ''; position: absolute; left: 0; bottom: 2px; width: 0%; height: 2px;
    background-color: #006569; border-radius: 9999px; transition: width 0.22s ease;
  }
  .nav-link-underline:hover::after { width: 100%; }
  /* CHANGE: 2026-11-26 — 25px news bar (live NewsFeed is 20px) and a local stacking context so
     the absolute right badge paints above the marquee. Shared NewsFeed.tsx is untouched. */
  .site-chrome [data-news-rail] > div:first-child { height: 25px !important; z-index: 0 !important; }
  /* CHANGE: 2026-11-30 — the drawer needs a VISIBLE scrollbar. The global .custom-scrollbar
     thumb is white-on-white here, so it looked unscrollable on phones. */
  .mobile-nav-scroll { scrollbar-width: thin; scrollbar-color: #006569 #E5F4F4; -webkit-overflow-scrolling: touch; }
  .mobile-nav-scroll::-webkit-scrollbar { width: 6px; }
  .mobile-nav-scroll::-webkit-scrollbar-track { background: #E5F4F4; border-radius: 9999px; }
  .mobile-nav-scroll::-webkit-scrollbar-thumb { background: #006569; border-radius: 9999px; }
`;

export default function SiteChrome() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();
  // CHANGE: 2026-11-26 — the rail cart is the REAL cart trigger; the demo's local counter and
  // toast are gone. CartDrawer is mounted once by the site layout.
  const { totals, hydrated, openDrawer } = useCart();
  const cartCount = hydrated ? totals.itemCount : 0;
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<Section | null>(null);
  const [menuQuery, setMenuQuery] = useState('');

  const [navPending, setNavPending] = useState(false);
  // CHANGE: 2026-12-10 — the pending veil used to be cleared ONLY by a pathname/search change.
  // That is not every navigation: a hash-only menu link (/shop#shop-filters), a link to the page
  // the visitor is already on, or a Cmd/middle-click never change either value, so `navPending`
  // stayed true for the life of the layout. Symptom on /shop: a "Loading..." pill spun forever in
  // the header and every reopened mega-panel kept `pointer-events-none`, i.e. clicking a menu item
  // did nothing until a full reload. The timer is the safety net; clearNavPending() runs on a real
  // route change and on unmount.
  const navPendingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearNavPending = useCallback(() => {
    if (navPendingTimer.current) { clearTimeout(navPendingTimer.current); navPendingTimer.current = null; }
    setNavPending(false);
  }, []);

  // CHANGE: 2026-12-08 — close hover/mobile nav on route changes (including same-path query changes).
  useEffect(() => {
    if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; }
    setActiveSection(null);
    setMenuQuery('');
    setMobileOpen(false);
    clearNavPending();
  }, [pathname, searchKey, clearNavPending]);
  // CHANGE: 2026-11-30 — the mega panel opens UNDER the hovered nav option, not in the
  // middle of the header. Measure the trigger against the header and clamp the left edge
  // so right-hand items (About Us) never push the panel past the viewport (no h-overflow).
  const headerRef = useRef<HTMLElement | null>(null);
  const navItemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const [panelLeft, setPanelLeft] = useState(0);
  // CHANGE: 2026-11-30 — hover intent. The old immediate onMouseLeave wiped the panel
  // mid-journey when the pointer crossed the gap between trigger and panel.
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelPanelClose = () => {
    if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; }
  };
  const schedulePanelClose = () => {
    cancelPanelClose();
    closeTimer.current = setTimeout(() => { setActiveSection(null); setMenuQuery(''); }, 180);
  };
  const openSection = (section: Section) => {
    cancelPanelClose();
    setActiveSection(section);
    setMenuQuery('');
    const header = headerRef.current;
    const trigger = navItemRefs.current[section.label];
    if (!header || !trigger) return;
    const headerBox = header.getBoundingClientRect();
    const triggerBox = trigger.getBoundingClientRect();
    const ratio = section.label === 'Services' || section.label === 'About Us' ? 0.5 : 0.6;
    // The panel is capped at 1400px like its inner wrapper; without this the inner max-width
    // leaves empty gutters on wide screens ("weird gaping").
    const panelWidth = Math.min(headerBox.width * ratio, 1400);
    const maxLeft = Math.max(0, headerBox.width - panelWidth);
    // CHANGE: 2026-11-30 — Products is the sole exception: it stays centred. Compute the
    // centre as a NUMBER, not with -translate-x-1/2, because the dropdown-enter animation's
    // translateY(0) would overwrite a transform-based centring after it finishes.
    const aligned = section.label === 'Products'
      ? (headerBox.width - panelWidth) / 2
      : triggerBox.left - headerBox.left;
    setPanelLeft(Math.min(Math.max(aligned, 0), maxLeft));
  };
  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    if (navPendingTimer.current) clearTimeout(navPendingTimer.current);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        if (closeTimer.current) clearTimeout(closeTimer.current);
        setSearchOpen(false);
        setActiveSection(null);
        setMenuQuery('');
        // CHANGE: 2026-11-27 — Escape must also close the mobile drawer now that it is a fixed overlay.
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // CHANGE: 2026-11-27 — mobile scroll-jump fix. The drawer used to render in normal flow inside the
  // sticky header (~1945px tall), so opening it appended that height above the viewport and scroll
  // anchoring shot the page down by the same amount (scrollY 300 -> 2245 on a 360px phone). It is an
  // overlay now; lock the background while it is open and always restore the previous value.
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [mobileOpen]);

  // CHANGE: 2026-11-26 — the modal submits to the real /search route instead of the demo toast.
  const runSearch = (term: string) => {
    const q = term.trim();
    if (q.length >= 2) {
      router.push(`/search?q=${encodeURIComponent(q)}`);
      setSearchOpen(false);
      setQuery('');
    }
  };

  return (
    <header
      ref={headerRef}
      className="site-chrome relative w-full border-b border-slate-200/80 text-slate-900 shadow-sm"
      style={{ backgroundColor: '#FFFFFF', backgroundImage: 'linear-gradient(90deg, rgba(254,254,252,1) 0%, rgba(251,250,246,1) 53%, rgba(248,247,240,1) 100%)' }}
      aria-label="Site chrome"
      onMouseLeave={schedulePanelClose}
    >
      <style dangerouslySetInnerHTML={{ __html: CHROME_STYLES }} />

      {searchOpen && (
        <div className="fixed inset-0 z-[100090] flex items-start justify-center bg-slate-900/45 px-4 pt-24 backdrop-blur-xs" onClick={() => setSearchOpen(false)}>
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={(e) => { e.preventDefault(); runSearch(query); }} className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <SearchIcon className="h-5 w-5 shrink-0 text-[#006569]" />
              <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search TallyPrime, TDL modules, GST tools..." className="w-full text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none" />
              <button type="submit" className="cursor-pointer rounded-lg bg-[#006569] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#045A57]">Search</button>
              <button type="button" onClick={() => setSearchOpen(false)} className="cursor-pointer rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-500 hover:bg-slate-50">ESC</button>
            </form>
            <div className="mt-3 space-y-1">
              <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Popular Searches</p>
              {POPULAR_SEARCHES.map((item) => (
                <button key={item.label} type="button" onClick={() => runSearch(item.label)} className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-teal-50 hover:text-[#006569]">
                  <span>{item.label}</span><span className="text-[10px] text-slate-400">{item.kind}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* BAR 1 — the real NewsFeed; the Contact | Careers | cart rail replaces the old navbar buttons. */}
      <div data-news-bar className="relative flex w-full items-stretch bg-[#006569] text-white">
        <div className="relative z-[2100] min-w-0 flex-1" data-news-rail>
          <NewsFeed initialData={STATIC_NEWS} />
          {/* Solid badge with a separate fading strip on its left, so no label sits on transparency. */}
          <div className="absolute right-0 top-0 bottom-0 z-[1010] flex items-center gap-2 bg-[#006569] pl-16 pr-4 text-[11px] font-semibold text-white/90 md:pl-8 md:pr-6 md:text-sm">
            <span aria-hidden="true" className="pointer-events-none absolute right-full top-0 bottom-0 w-20 bg-gradient-to-r from-transparent to-[#006569]" />
            <Link href="/contact" className="cursor-pointer whitespace-nowrap transition-colors hover:text-white">Contact</Link>
            <span className="text-white/35">|</span>
            <Link href="/careers" className="cursor-pointer whitespace-nowrap transition-colors hover:text-white">Careers</Link>
            <span className="text-white/35">|</span>
            <button
              type="button"
              onClick={openDrawer}
              data-cart-target=""
              aria-label={cartCount > 0 ? `Open cart, ${cartCount} items` : 'Open cart'}
              title="Cart & Quote Items"
              className="relative flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.1} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center rounded-full bg-white text-[8px] font-extrabold text-[#006569] ring-1 ring-[#006569]">{cartCount > 99 ? '99+' : cartCount}</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* BAR 2 — logo left, categories + AI button grouped at the right edge, controls far right. */}
      <div data-nav-row className="mx-auto flex h-10 w-full max-w-[1400px] items-center pr-3 sm:h-11 md:h-12 lg:h-14 xl:h-16">
        <div className="flex flex-1 items-center">
          <Link href="/" className="group flex h-full shrink-0 cursor-pointer items-center justify-center transition-transform hover:scale-[1.01]">
            <div className="relative ml-2 block h-full max-w-[120px] shrink-0 opacity-90 transition-opacity group-hover:opacity-100 lg:ml-3 sm:max-w-none xl:max-w-[200px]">
              <Image src="/TallyCertificate.png" alt="Tally Certified Partner" width={300} height={80} className="h-10 w-auto object-contain sm:h-9 md:h-10 lg:h-11 xl:h-16" priority />
            </div>
            <span className="ml-2 flex items-center justify-center whitespace-nowrap leading-none">
              <span className="text-[11px] font-bold text-slate-900 sm:text-[14px] md:text-[16px] lg:text-[18px] xl:text-[21px]">
                Sarvadnya Infotech <span className="font-black">LLP</span>
              </span>
            </span>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2 pl-0 pr-0 md:pl-3 md:pr-3 lg:pl-2 xl:gap-4">
          <nav className="hidden items-center lg:flex" aria-label="Main navigation">
            <ul className="flex items-center gap-0.5 whitespace-nowrap xl:gap-4">
              {NAV_SECTIONS.map((section) => {
                const isActive = activeSection?.label === section.label;
                return (
                  <li
                    key={section.label}
                    ref={(node) => { navItemRefs.current[section.label] = node; }}
                    className="shrink-0"
                    onMouseEnter={() => openSection(section)}
                    onFocus={() => openSection(section)}
                  >
                    <button type="button" aria-expanded={isActive} className={`nav-link-underline flex cursor-pointer items-center gap-0.5 py-2 text-[12px] font-bold tracking-tight transition-colors xl:gap-1 xl:text-[14px] ${isActive ? 'text-[#006569]' : 'text-slate-700 hover:text-[#006569]'}`}>
                      <span>{section.label}</span>
                      <svg className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 xl:h-4 xl:w-4 ${isActive ? 'rotate-180 opacity-100' : 'opacity-60'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
          <Link href="/find-solution" className="btn-shimmer hidden cursor-pointer items-center gap-1 rounded-full border border-teal-200 bg-teal-50/90 px-2 py-2 text-[11px] font-extrabold tracking-wide text-[#006569] transition-all duration-200 hover:bg-teal-100/80 md:inline-flex xl:gap-1.5 xl:px-3">
            <svg className="h-3.5 w-3.5 shrink-0 text-[#006569]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
            </svg>
            <span>AI SMART SUGGEST</span>
          </Link>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          <button type="button" onClick={() => setSearchOpen(true)} title="Search Sarvadnya (⌘K)" aria-label="Open search modal" className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50/90 text-slate-600 transition-all duration-200 hover:border-[#006569] hover:text-[#006569] md:hidden">
            <SearchIcon />
          </button>
          <button type="button" onClick={() => setMobileOpen((open) => !open)} aria-label="Toggle menu" aria-expanded={mobileOpen} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 lg:hidden">
            {mobileOpen ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" /></svg>
            )}
          </button>
        </div>
      </div>

      {navPending && !activeSection && (
        <div className="pointer-events-none absolute right-4 top-full z-40 mt-2 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-[#006569] shadow-sm">
          <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
          Loading...
        </div>
      )}

      {/* CHANGE: 2026-11-30 — ONE mega panel: below the hovered option, EXCEPT Products,
          which stays centred. Left is measured/clamped in openSection(); no translate-X so
          the dropdown-enter translateY animation still runs. max-w matches the inner wrapper. */}
      {activeSection && (
        <div
          data-hover-panel
          onMouseEnter={cancelPanelClose}
          onClickCapture={(e) => {
            // CHANGE: 2026-12-08 — close visually on nav link click, but keep mounted until route change
            // so Next/Link navigation is not cancelled by unmounting the link mid-click.
            // CHANGE: 2026-12-10 — only arm the veil for a click that will really swap
            // pathname/search in THIS tab. Hash-only links, links to the exact URL already open and
            // modified / middle clicks never fire the route-change reset, so they left the chrome
            // stuck on "Loading..." with a dead menu (reproduced on /shop). A 6 s safety timer also
            // clears the veil if a navigation is cancelled or fails.
            const target = e.target as HTMLElement | null;
            const link = target?.closest('a[href]') as HTMLAnchorElement | null;
            if (!link) return;
            if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; }

            const opensElsewhere = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
            const next = new URL(link.href, window.location.href);
            const sameRoute =
              next.pathname === window.location.pathname && next.search === window.location.search;
            if (opensElsewhere || sameRoute) {
              // Let Next/Link (or the browser, for the hash) handle it; onNavigate closes the panel.
              clearNavPending();
              return;
            }

            setNavPending(true);
            if (navPendingTimer.current) clearTimeout(navPendingTimer.current);
            navPendingTimer.current = setTimeout(() => {
              navPendingTimer.current = null;
              setNavPending(false);
            }, 6000);
          }}
          style={{ left: panelLeft }}
          // CHANGE: 2026-12-10 — `invisible`, not `opacity-0`: `.dropdown-enter` ends on
          // `opacity: 1` with `animation-fill-mode: forwards`, and an animation's final value
          // overrides a normal declaration, so the old class left the pending panel fully visible
          // while `pointer-events-none` made every link inside dead.
          className={`dropdown-enter absolute top-full z-40 max-w-[1400px] ${activeSection.label === 'Services' || activeSection.label === 'About Us' ? 'w-[50%]' : 'w-[60%]'} overflow-hidden rounded-b-2xl border border-[#E9F1FA] bg-white/95 shadow-2xl backdrop-blur-xl ${navPending ? 'invisible pointer-events-none' : ''}`}
        >
          <div className="mx-auto max-w-[1400px] px-4 py-3 sm:px-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-2.5">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#006569]">{activeSection.label}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">Search inside this section or browse the items below.</p>
              </div>
              <label className="relative block w-full max-w-sm">
                <span className="sr-only">Search {activeSection.label}</span>
                <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#006569]" />
                {/* CHANGE: 2026-12-01 — no autoFocus in a HOVER panel. It sits under a sticky
                    header, so focusing its input on open made the browser scroll the element
                    into view: the page jumped on every nav hover (and again on each reopen).
                    This is a hover panel, not a dialog — visitors click or Tab into the field. */}
                <input
                  value={menuQuery}
                  onChange={(e) => setMenuQuery(e.target.value)}
                  placeholder={`Search ${activeSection.label}...`}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/90 pl-9 pr-3 text-[12px] text-slate-700 placeholder:text-slate-400 focus:border-[#006569] focus:outline-none focus:ring-2 focus:ring-[#006569]/20"
                />
              </label>
            </div>
            <div className="grid grid-cols-1 gap-x-4 gap-y-3 lg:grid-cols-4">
              {activeSection.columns.map((column) => {
                const needle = menuQuery.trim().toLowerCase();
                const items = needle ? column.items.filter((item) => itemMatches(item, needle)) : column.items;
                return (
                  <div key={column.heading} className={activeSection.columns.length === 1 ? 'lg:col-span-4' : 'lg:col-span-2'}>
                    <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-widest text-[#006569]">{column.heading}</p>
                    {items.length > 0 ? (
                      <ItemLinks
                        items={items}
                        onNavigate={() => { if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; } setActiveSection(null); setMenuQuery(''); }}
                        className={`grid grid-cols-1 gap-x-5 gap-y-3 ${activeSection.label === 'Modules' ? 'sm:grid-cols-2 lg:grid-cols-4' : activeSection.label === 'AI & Learning' ? '' : 'sm:grid-cols-2'}`}
                      />
                    ) : (
                      <p className="rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-500">No matches for "{menuQuery}".</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* CHANGE: 2026-11-27 — mobile drawer is an OVERLAY, not an in-flow child of the sticky header.
          In flow it added ~1945px above the viewport and scroll anchoring jumped scrollY 300 -> 2245.
          The backdrop covers the page; the drawer scrolls inside its own capped height. */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-[2990] cursor-default bg-slate-900/30 lg:hidden"
        />
      )}
      {mobileOpen && (
        <div
          data-mobile-panel
          role="dialog"
          aria-label="Site menu"
          className="mobile-nav-scroll scroll-smooth absolute left-0 right-0 top-full z-[2991] max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain border-t border-slate-200 bg-white px-4 pb-8 pt-4 text-slate-800 shadow-2xl lg:hidden"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            {NAV_SECTIONS.map((section) => (
              <div key={section.label} className="min-w-0">
                <p className="mb-1.5 text-[13px] font-extrabold uppercase tracking-wider text-[#006569]">{section.label}</p>
                <ItemLinks items={section.columns.flatMap((c) => c.items)} compact onNavigate={() => setMobileOpen(false)} />
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
