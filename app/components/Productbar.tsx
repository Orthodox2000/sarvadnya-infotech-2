'use client';

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useLinkStatus } from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { productItems, type ProductItem, type ProductSubItem } from "@/lib/product-nav";
import { prefetchData } from "@/lib/client-api";

// CHANGE: 2026-12-07 — small pending indicator so slow navigations feel responsive.
function NavPendingDot({ className = "", force = false }: { className?: string; force?: boolean }) {
  const { pending } = useLinkStatus();
  if (!pending && !force) return null;
  return (
    <span
      className={`inline-block h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
      aria-hidden="true"
    />
  );
}

// Simple Minimalist Icons for Apple-style bar
const TallyIcon = () => <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>;
const BoxIcon = () => <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>;
const ToolIcon = () => <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.77 3.77z"/></svg>;
const GraduationIcon = () => <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 14l9-5-9-5-9 5 9 5z"/><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"/><path d="M5 14v7a3 3 0 003 3h8a3 3 0 003-3v-7"/></svg>;
const BuildingIcon = () => <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/></svg>;
const SparklesIcon = () => <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.9 2.4L22.3 18.3l-2.4.9L19 21.6l-.9-2.4-2.4-.9 2.4-.9L19 15z"/></svg>;

TallyIcon.displayName = 'TallyIcon';
BoxIcon.displayName = 'BoxIcon';
ToolIcon.displayName = 'ToolIcon';
GraduationIcon.displayName = 'GraduationIcon';
BuildingIcon.displayName = 'BuildingIcon';
SparklesIcon.displayName = 'SparklesIcon';

const iconMap: Record<string, React.ReactNode> = {
  "Products": <TallyIcon />,
  "Modules": <BoxIcon />,
  "Services": <ToolIcon />,
  "Learning": <GraduationIcon />,
  "Company": <BuildingIcon />,
  "AI": <SparklesIcon />
};

const Productbar = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [pendingLabel, setPendingLabel] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollYRef = useRef(0);
  const scrollThresholdRef = useRef(0);

  // CHANGE: 2026-12-07 — close any open mega-menu on route change so hover/open state
  // never lingers after a navigation (SPA navigation keeps this component mounted).
  // CHANGE: 2026-12-08 — also watch search params (same-path query/hash-like navigations like /shop?group=...).
  useEffect(() => {
    setActiveMenu(null);
    setPendingLabel(null);
  }, [pathname, searchKey]);

  // Scroll-based hide/show with threshold — only 2 states: visible or hidden
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY < 10) {
        setIsVisible(true);
        scrollThresholdRef.current = 0;
        lastScrollYRef.current = currentScrollY;
        return;
      }

      const diff = currentScrollY - lastScrollYRef.current;
      scrollThresholdRef.current += Math.abs(diff);

      if (scrollThresholdRef.current < 30) {
        lastScrollYRef.current = currentScrollY;
        return;
      }

      setIsVisible(diff <= 0);
      scrollThresholdRef.current = 0;
      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // CHANGE: 2026-08-26 — Broadcast visibility so the Navbar can toggle its bottom shadow in sync.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('productbar:visibility', { detail: { visible: isVisible } }));
  }, [isVisible]);

  // CHANGE: 2026-08-26 — Nav content is fully hardcoded (lib/product-nav.ts). Removed the /api/settings
  // fetch (its state was never rendered) and the /api/modules fetch + merge (avoids DB-dependent nav).
  const items = productItems || [];

  const aiItem: ProductItem & { desktopOnly?: boolean } = {
    label: "AI",
    href: "/find-solution",
    desktopOnly: true,
    subItems: [
      { id: "ai-chat", label: "Chat with Sara", href: "/ask-sara", description: "Your AI sales consultant — instant answers." },
      { id: "ai-learn", label: "Learn with Sara", href: "/learn-sara", description: "Interactive lessons to master Tally." },
      { id: "ai-suggest", label: "Smart Suggest", href: "/find-solution", description: "Find the right solution for your business." },
      { id: "ai-search", label: "Site Search", href: "/search", description: "Search products, services, guides & more." },
    ],
  };
  // CHANGE: 2026-10-27 — Rename Shop to Solutions, move last/right of AI.
  const solutionsItem: ProductItem & { desktopOnly?: boolean } = {
    label: "Solutions",
    href: "/shop",
    desktopOnly: true,
    subItems: [
      {
        id: "sol-all",
        label: "All Solutions",
        href: "/shop",
        description: "107 TDLs, Excel importers, boosters and industry modules.",
        subItems: [
          { id: "sol-addons", label: "TDL Add-ons", href: "/shop?group=addon" },
          { id: "sol-excel", label: "Excel to Tally", href: "/shop?group=excel" },
          {
            id: "sol-boosters",
            label: "Business Boosters",
            href: "/shop?group=booster",
            // CHANGE: 2026-11-17 — DMS is a curated page, not a shop/DB row, so link it
            // directly here (as well as under Modules > Business Modules). Same route the
            // greeting popup opens; keep both in sync with lib/module-details.ts.
            subItems: [
              { id: "sol-dms", label: "Document Management", href: "/modules/document-management" },
            ],
          },
          { id: "sol-modules", label: "Industry Modules", href: "/shop?group=module" },
        ]
      },
      // CHANGE: 2026-11-12 — "Shop by what hurts" was too colloquial for a B2B menu;
      // rephrased to plain, professional wording (same destination, same filters).
      {
        id: "sol-by-need",
        label: "Browse by business need",
        href: "/shop#shop-filters",
        description: "Billing, credit control, stock, reports, Excel import or automation.",
      },
    ],
  };
  const allItems = [...items, aiItem, solutionsItem];

  // Background warmer for sub-items on hover
  const handleItemHover = (label: string) => {
    // Only set active menu on hover for desktop pointers (prevents touch-emulated hover from reopening).
    const canHover = typeof window !== 'undefined' && window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    if (window.innerWidth >= 640 && canHover && !pendingLabel) {
      setActiveMenu(label);
      // CHANGE: 2026-11-25 — dropped the Learning prefetch: /api/tutorials was 23 uncached
      // invocations / 3.4 s CPU and the Sara modal now fetches it only when opened.
      if (label === 'Company') {
          prefetchData('/api/content?section=about');
          prefetchData('/api/content?section=team');
      }
    }
  };

  const handleMenuToggle = (e: React.MouseEvent, label: string) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveMenu(prev => prev === label ? null : label);
    
    // Prefetch for specific menus (Learning prefetch removed 2026-11-25 — see hover handler).
    if (label === 'Company') {
        prefetchData('/api/content?section=about');
        prefetchData('/api/content?section=team');
    }
  };

  // Close menu on click
  const handleLinkClick = () => {
    setActiveMenu(null);
  };

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = () => setActiveMenu(null);
    if (activeMenu) {
      window.addEventListener('click', handleClickOutside);
    }
    return () => window.removeEventListener('click', handleClickOutside);
  }, [activeMenu]);

  return (
    // CHANGE: 2026-08-24 — Removed transparency: solid bg-teal-700 instead of teal-700/90 per user request.
    <div 
      className={`w-full border-b border-white/10 relative z-30 flex items-center justify-center no-scrollbar transition-opacity duration-300 ease-in-out shadow-sm bg-teal-700 h-7 
        ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none invisible'}`}
      onPointerDownCapture={(e) => {
        // CHANGE: 2026-12-08 — close menu immediately on press (before click/navigation) so it never lingers.
        const target = e.target as HTMLElement | null;
        const link = target?.closest('a[href]') as HTMLAnchorElement | null;
        if (link) {
          setActiveMenu(null);
          const label = link.getAttribute('data-nav-label');
          setPendingLabel(label || link.getAttribute('href') || 'nav');
        }
      }}
      onClickCapture={(e) => {
        // CHANGE: 2026-12-08 — fallback: close menu on any in-bar link click.
        const target = e.target as HTMLElement | null;
        const link = target?.closest('a[href]') as HTMLAnchorElement | null;
        if (link) {
          setActiveMenu(null);
          const label = link.getAttribute('data-nav-label');
          setPendingLabel(label || link.getAttribute('href') || 'nav');
        }
      }}
    >
      {pendingLabel && (
        <span
          className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 animate-spin rounded-full border-2 border-white/70 border-t-transparent"
          aria-hidden="true"
        />
      )}
      <div className="w-full max-w-7xl  flex justify-around items-start h-full">
        

        {allItems.map((item, index) => (
          <div 
            key={item.label} 
            className={`relative flex items-center justify-center h-full group ${(item as any).desktopOnly ? 'hidden md:flex' : ''}`}
            onMouseEnter={() => handleItemHover(item.label)}
            onMouseLeave={() => window.innerWidth >= 640 && setActiveMenu(null)}
          >
            <button
              onClick={(e) => handleMenuToggle(e, item.label)}
              className={`flex items-center gap-1 lg:gap-3.5 px-1.5 lg:px-5 text-[8.5px] lg:text-[13.5px] font-bold transition-all h-full
                ${activeMenu === item.label ? 'text-[#006569] bg-teal-100' : 'text-white hover:text-[#006569] hover:bg-teal-100'}`}
            >
              <span className="opacity-100 scale-90 lg:scale-110">
                {iconMap[item.label]}
              </span>
              <span className="tracking-normal">{item.label}</span>
              <svg 
                className={`w-2 h-2 lg:w-2.5 lg:h-2.5 transition-transform duration-300 opacity-70 ${activeMenu === item.label ? 'rotate-180 opacity-100' : ''}`} 
                viewBox="0 0 20 20" 
                fill="currentColor"
              >
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>

            {/* Megamenu Content */}
            {activeMenu === item.label && item.subItems && (
              <div 
                className={`absolute top-full w-[90vw] sm:w-screen max-w-70 sm:max-w-120 animate-in fade-in slide-in-from-top-1 duration-200 pointer-events-auto
                  ${index <= 1 ? '-left-2 sm:left-0' : index >= 3 ? '-right-2 sm:right-0' : 'left-1/2 -translate-x-1/2'}
                `}
                onClickCapture={(e) => {
                  // CHANGE: 2026-12-08 — close the mega-menu when any navigable link inside it is clicked
                  // (covers all nesting levels; prevents the menu lingering after SPA navigation / same-path query changes).
                  // Do NOT stopPropagation here: the window click-outside handler also closes the menu.
                  const target = e.target as HTMLElement | null;
                  if (target?.closest('a[href]')) setActiveMenu(null);
                }}
              >
                <div className="bg-white/95 backdrop-blur-xl border border-[#E9F1FA] rounded-b-2xl shadow-2xl overflow-hidden">
                  <div className="p-3 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 max-h-[70vh] overflow-y-auto no-scrollbar">
                    {(item.subItems || []).map((subItem: ProductSubItem) => (
                      // CHANGE: 2026-08-24 — Slightly increased vertical gap between submenu items (0.5 -> 1).
                      <div key={subItem.id} className="flex flex-col gap-1">
                        <Link
                          href={subItem.href}
                          data-nav-label={subItem.id}
                          className="flex flex-col rounded-lg px-3 py-2 transition-all group/item border border-transparent hover:bg-teal-100 active:bg-teal-200/60"
                          onClick={() => { setActiveMenu(null); setPendingLabel(subItem.id); }}
                          onMouseEnter={() => {
                            if (subItem.href.includes('section=')) prefetchData(`/api/content?section=${subItem.href.split('section=')[1]}`);
                          }}
                        >
                          <span className="text-[13px] sm:text-[14px] font-bold text-slate-900 group-hover/item:text-[#0C3353] transition-colors flex items-center gap-1.5">
                            {subItem.label}
                            <NavPendingDot className="ml-1 text-[#006569]" force={pendingLabel === subItem.id} />
                            <svg className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover/item:opacity-100 group-hover/item:translate-x-0 transition-all text-[#0C3353]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                            </svg>
                          </span>
                          {subItem.description && (
                            <span className="text-[11px] sm:text-[12px] text-slate-500 leading-tight mt-1.5 group-hover/item:text-[#0C3353]/70 transition-colors font-medium">
                              {subItem.description}
                            </span>
                          )}
                        </Link>
                        
                        {(subItem.subItems?.length ?? 0) > 0 && (
                          <div className="flex flex-col gap-1 ml-2.5 pl-3 border-l border-[#E9F1FA]">
                            {(subItem.subItems || []).map((nestedItem: ProductSubItem) => (
                              <div key={nestedItem.id} className="flex flex-col gap-0.5">
                                <Link
                                  href={nestedItem.href}
                                  data-nav-label={nestedItem.id}
                                  className="inline-flex items-center gap-2 py-1 px-3 rounded-md text-[12px] font-bold text-slate-500 hover:text-[#0C3353] transition-all hover:bg-teal-100 active:bg-teal-200/60"
                                  onClick={() => { setActiveMenu(null); setPendingLabel(nestedItem.id); }}
                                >
                                  <span>{nestedItem.label}</span>
                                  <NavPendingDot className="text-[#006569]" force={pendingLabel === nestedItem.id} />
                                </Link>
                                {/* CHANGE: 2026-11-17 — third level, needed by the Document Management
                                    link under Business Boosters. The type has always been recursive but
                                    the renderer stopped at two levels, so that entry never appeared.
                                    Indentation stays inside the 90vw mobile megamenu at 360 px. */}
                                {(nestedItem.subItems?.length ?? 0) > 0 && (
                                  <div className="flex flex-col gap-0.5 ml-2 pl-2.5 border-l border-[#E9F1FA]">
                                    {(nestedItem.subItems || []).map((deepItem: ProductSubItem) => (
                                      <Link
                                        key={deepItem.id}
                                        href={deepItem.href}
                                        data-nav-label={deepItem.id}
                                        className="inline-flex items-center gap-2 py-1 px-2 rounded-md text-[11px] font-semibold text-slate-500 hover:text-[#0C3353] transition-all hover:bg-teal-100 active:bg-teal-200/60"
                                        onClick={() => { setActiveMenu(null); setPendingLabel(deepItem.id); }}
                                      >
                                        <span>{deepItem.label}</span>
                                        <NavPendingDot className="text-[#006569]" force={pendingLabel === deepItem.id} />
                                      </Link>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Productbar;
