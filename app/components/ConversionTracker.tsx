'use client';

// CHANGE: 2026-12-19 — GA4/GTM micro-conversion tracking for phone, WhatsApp and PDF clicks.
// WHY: GTM is already loaded site-wide (app/layout.tsx), but the site had no event push for
// the actions that actually indicate sales intent. One delegated listener covers every
// tel:/wa.me/PDF link without touching each component, adds no UI, and sends no personal data.
// The GA4 tag inside GTM can listen for the `conversion_click` event (or these dataLayer keys).
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

type LinkType = 'phone' | 'whatsapp' | 'pdf';

function classifyHref(href: string): LinkType | null {
  const h = href.toLowerCase();
  if (h.startsWith('tel:')) return 'phone';
  if (h.includes('wa.me') || h.includes('api.whatsapp.com') || h.includes('whatsapp://')) return 'whatsapp';
  if (h.endsWith('.pdf') || h.includes('.pdf?')) return 'pdf';
  return null;
}

export default function ConversionTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const linkType = classifyHref(anchor.getAttribute('href') || anchor.href || '');
      if (!linkType) return;
      const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({
        event: 'conversion_click',
        link_type: linkType,
        page_path: pathname || (typeof window !== 'undefined' ? window.location.pathname : ''),
        link_url: anchor.getAttribute('href') || '',
      });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [pathname]);

  return null;
}
