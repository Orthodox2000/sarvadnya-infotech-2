'use client';

import { useState } from 'react';
import UnifiedContactModal from '../../../../components/UnifiedContactModal';

// CHANGE: 2026-12-01 — owner: "we can get it installed" must open the on-page form, not jump to
// the contact page. The modal is already the site-wide form, so it is reused here with the
// service and the request pre-filled for this product.
export default function InstallCta() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex w-full items-center justify-center rounded-xl border border-[#006569]/20 bg-white px-5 py-3.5 text-xs font-black uppercase tracking-widest text-[#006569] transition-colors hover:bg-[#E5F4F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006569] focus-visible:ring-offset-2 sm:w-auto"
      >
        We can install it for you
      </button>
      <UnifiedContactModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        type="enquire"
        prefillService="Tally on Mobile"
        prefillDetails="Please install Tally on Mobile for my business."
      />
    </>
  );
}
