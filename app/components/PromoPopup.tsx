'use client';

// CHANGE: 2026-12-10 — replaces the single-image GreetingPopup with a rotating image carousel.
//
// BEHAVIOUR (see lib/promo-popup.ts for every value):
//   wait 7 s from landing -> open on this visit's shuffled first image -> auto-advance every 5 s ->
//   close itself after 10 s. A manual arrow/dot click keeps the card up: auto-close moves to 30 s
//   from that click and auto-advance to 10 s. The visitor can always close it immediately.
//
// WHY A SHUFFLE PLUS A LAST-SHOWN MEMORY: the owner did not want every visit to open on the same
// banner, so the whole order is shuffled. The image the previous visit started on is stored and
// skipped, so two consecutive visits never open on the same slide. A 10-minute cooldown (stored
// show time, not a session flag) stops a reload from showing it again immediately, while a later
// visit still gets the promotion.
//
// WHY images are `unoptimized`: the <head> preload script (buildPromoPreloadScript) requests the
// raw public/ URL. next/image's optimizer would serve a /_next/image?... URL instead, so the
// preload would miss and the visitor would download the artwork twice. The owner supplies
// already-sized promo artwork; see public/promo-popup/README.md.
//
// REMOVAL: delete this file + lib/promo-popup.ts, the import and <PromoPopup /> in
// app/(site)/layout.tsx, and the import + <script id="promo-preload"> in app/layout.tsx.

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent, ReactNode } from 'react';
import {
  PROMO_COOLDOWN_MS,
  PROMO_DELAY_MS,
  PROMO_DISPLAY_MS,
  PROMO_IMAGES,
  PROMO_LAST_KEY,
  PROMO_MANUAL_DISPLAY_MS,
  PROMO_MANUAL_SLIDE_MS,
  PROMO_SHOWN_KEY,
  PROMO_SKIP_PATHS,
  PROMO_SLIDE_MS,
  PROMO_START_GLOBAL,
  isPromoFileHref,
  shufflePromoOrder,
} from '@/lib/promo-popup';

// Matches the entry/exit duration in the class names below; close() waits exactly this long before
// unmounting so the exit animation is never cut off.
const PROMO_TRANSITION_MS = 700;

const slideCount = PROMO_IMAGES.length;

const slideLinkClass =
  'absolute inset-0 block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white';

/**
 * CHANGE: 2026-12-10 — every slide opens its own destination (owner). App routes use next/link so
 * navigation stays client-side; files in public/ (the DMS brochure PDF) use a plain anchor so the
 * router is never asked to resolve a URL that is not a page.
 */
function SlideLink({
  href,
  label,
  tabIndex,
  onNavigate,
  children,
}: {
  href: string;
  label: string;
  tabIndex: number;
  onNavigate: () => void;
  children: ReactNode;
}) {
  const handleClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    // Ctrl/Cmd/Shift/Alt opens a new tab or window — leave this card open in that case.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    onNavigate();
  };

  if (isPromoFileHref(href)) {
    return (
      <a
        href={href}
        aria-label={label}
        tabIndex={tabIndex}
        onClick={handleClick}
        className={slideLinkClass}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      href={href}
      aria-label={label}
      tabIndex={tabIndex}
      onClick={handleClick}
      className={slideLinkClass}
    >
      {children}
    </Link>
  );
}

export default function PromoPopup() {
  const [open, setOpen] = useState(false);
  // Keeps the card mounted while the exit animation plays. `open` stays true until the end so the
  // scroll lock and keyboard handlers remain in force.
  const [closing, setClosing] = useState(false);
  // Position in `order` of the visible slide.
  const [active, setActive] = useState(0);
  // This visit's shuffled image indexes, set when the card opens.
  const [order, setOrder] = useState<number[]>(() => PROMO_IMAGES.map((_, index) => index));
  // Bumped by a manual arrow/dot click so the auto-advance interval restarts from that point.
  const [advanceEpoch, setAdvanceEpoch] = useState(0);
  // True after the first manual arrow/dot click: auto-close then runs 30 s and auto-advance 10 s.
  const [manual, setManual] = useState(false);
  // Bumped on every manual click so the 30 s auto-close countdown restarts from that click.
  const [closeEpoch, setCloseEpoch] = useState(0);

  const closeTimerRef = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  // In-memory guard: storage may be blocked, and this mount must never show a second card.
  const shownRef = useRef(false);
  // Auto-advance pauses while the pointer is over the card, so a visitor reading a slide is not
  // flipped away mid-sentence. The auto-close countdown is intentionally NOT paused.
  const pausedRef = useRef(false);

  const close = useCallback(() => {
    if (closeTimerRef.current !== null) return;
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setOpen(false);
      return;
    }
    setClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setClosing(false);
      setOpen(false);
    }, PROMO_TRANSITION_MS);
  }, []);

  // A navigation or unmount mid-exit must not leave a timer writing to a dead component.
  useEffect(
    () => () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    },
    [],
  );

  // Reveal after the landing delay unless the 10-minute cooldown is still running. Storage is
  // read/written inside the effect (never during render) so hydration is clean. The show time is
  // recorded at SHOW time, not close time, so navigating away mid-show still starts the cooldown.
  useEffect(() => {
    if (shownRef.current) return;

    const onSkipPath = (path: string) =>
      PROMO_SKIP_PATHS.some((p) => path === p || path.startsWith(`${p}/`));

    if (onSkipPath(window.location.pathname)) return;

    const inCooldown = () => {
      try {
        const shownAt = Number(window.localStorage.getItem(PROMO_SHOWN_KEY) || 0) || 0;
        return shownAt > 0 && Date.now() - shownAt < PROMO_COOLDOWN_MS;
      } catch {
        return false;
      }
    };

    if (inCooldown()) return;

    const reveal = () => {
      if (shownRef.current) return;
      // Re-check at reveal time: the visitor can navigate onto checkout/demo during the delay.
      if (onSkipPath(window.location.pathname)) return;
      if (inCooldown()) return;

      // The <head> script picked (and preloaded) the first slide, so start on exactly that file.
      // If the script was blocked or did not run, fall back to a random pick.
      const hint = Number(
        (window as unknown as Record<string, unknown>)[PROMO_START_GLOBAL],
      );
      const start =
        Number.isInteger(hint) && hint >= 0 && hint < slideCount
          ? hint
          : Math.floor(Math.random() * slideCount);

      try {
        window.localStorage.setItem(PROMO_SHOWN_KEY, String(Date.now()));
        window.localStorage.setItem(PROMO_LAST_KEY, PROMO_IMAGES[start]?.src ?? '');
      } catch {
        // Ignore: the popup still works this load.
      }

      shownRef.current = true;
      // A fresh open always starts unpaused (a stale hover flag from a previous mount must not
      // freeze the rotation on the next session).
      pausedRef.current = false;
      setOrder(shufflePromoOrder(slideCount, start));
      setActive(0);
      setManual(false);
      setCloseEpoch(0);
      setOpen(true);
    };

    const timer = window.setTimeout(reveal, PROMO_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // Auto-close. Separate from the advance interval so a manual slide change never extends the
  // 10 s budget — it deliberately moves to 30 s instead, restarting from the latest manual click.
  useEffect(() => {
    if (!open || closing) return;
    const timer = window.setTimeout(
      close,
      manual ? PROMO_MANUAL_DISPLAY_MS : PROMO_DISPLAY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [open, closing, close, manual, closeEpoch]);

  // Auto-advance every PROMO_SLIDE_MS (10 s after a manual click). Respects prefers-reduced-motion
  // (no unsolicited movement) and pauses on hover. `advanceEpoch` is in the deps so a manual
  // navigation restarts the cycle.
  useEffect(() => {
    if (!open || closing || slideCount <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(
      () => {
        if (pausedRef.current) return;
        setActive((current) => (current + 1) % slideCount);
      },
      manual ? PROMO_MANUAL_SLIDE_MS : PROMO_SLIDE_MS,
    );
    return () => window.clearInterval(id);
  }, [open, closing, advanceEpoch, manual]);

  // Lock the page behind the card while it is open; restore on close AND unmount so a navigation
  // cannot leave the site unscrollable. The padding swap compensates for the removed scrollbar.
  useEffect(() => {
    if (!open) return;
    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousPadding = body.style.paddingRight;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = 'hidden';
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
    };
  }, [open]);

  const go = useCallback((direction: number) => {
    setActive((current) => (current + direction + slideCount) % slideCount);
    setAdvanceEpoch((epoch) => epoch + 1);
    setManual(true);
    setCloseEpoch((epoch) => epoch + 1);
  }, []);

  const goTo = useCallback((index: number) => {
    setActive(index);
    setAdvanceEpoch((epoch) => epoch + 1);
    setManual(true);
    setCloseEpoch((epoch) => epoch + 1);
  }, []);

  // Escape closes; arrows navigate; Tab is trapped inside the dialog so focus cannot wander onto
  // the dimmed page behind it.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        return;
      }
      if (event.key === 'ArrowRight') {
        go(1);
        return;
      }
      if (event.key === 'ArrowLeft') {
        go(-1);
        return;
      }
      if (event.key !== 'Tab') return;
      const root = dialogRef.current;
      if (!root) return;
      const focusable = root.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, close, go]);

  // Move focus to the close button so Escape/Enter work immediately and screen readers announce
  // the dialog. `preventScroll` keeps the page from jumping.
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus({ preventScroll: true });
  }, [open]);

  if (!open || slideCount === 0) return null;

  const current = PROMO_IMAGES[order[active] ?? 0] ?? PROMO_IMAGES[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sarvadnya Infotech highlights"
      onClick={close}
      className={`fixed inset-0 z-[100002] flex items-center justify-center bg-[#033B38]/45 p-4 backdrop-blur-[2px] duration-700 ease-in-out motion-reduce:animate-none sm:p-6 ${
        closing ? 'animate-out fade-out fill-mode-forwards' : 'animate-in fade-in'
      }`}
    >
      {/* Same fitting rule as the old greeting card: w = min(90vw, 160vh, 56rem), aspect 2:1, so
          the box is never taller than 80vh, including at the 360 px floor. Arrows and dots are
          overlaid INSIDE this box, so they cost no extra page width. */}
      <div
        ref={dialogRef}
        onClick={(event) => event.stopPropagation()}
        onPointerEnter={(event) => {
          // CHANGE: 2026-12-10 — pause only for real hover pointers. `mouseenter`/`pointerenter`
          // also fire on touch taps, and a phone has no matching `leave` until the next tap, which
          // left the carousel paused on mobile. Gating on pointerType keeps auto-advance running
          // on every phone, tablet and touch laptop while a desktop pointer still pauses it.
          if (event.pointerType === 'mouse' || event.pointerType === 'pen') pausedRef.current = true;
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse' || event.pointerType === 'pen') pausedRef.current = false;
        }}
        className={`relative w-[min(90vw,160vh,56rem)] duration-700 ease-in-out motion-reduce:animate-none ${
          closing
            ? 'animate-out zoom-out-95 fade-out fill-mode-forwards'
            : 'animate-in zoom-in-95 fade-in'
        }`}
      >
        <div className="relative aspect-[2/1] w-full overflow-hidden rounded-2xl bg-[#E5F4F4] shadow-[0_24px_70px_-18px_rgba(0,0,0,0.75)] ring-1 ring-white/15">
          <div
            aria-roledescription="carousel"
            aria-label="Promotional images"
            className="absolute inset-0"
          >
            {order.map((imageIndex, index) => {
              const image = PROMO_IMAGES[imageIndex];
              const isActive = index === active;
              return (
                <div
                  key={image.src}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`Image ${index + 1} of ${slideCount}`}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 transition-opacity duration-500 ease-out motion-reduce:transition-none ${
                    isActive ? 'opacity-100' : 'pointer-events-none opacity-0'
                  }`}
                >
                  <SlideLink
                    href={image.href}
                    label={image.linkLabel}
                    tabIndex={isActive ? 0 : -1}
                    onNavigate={close}
                  >
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      sizes="(max-width: 640px) 90vw, 896px"
                      // See the header comment: unoptimized keeps the rendered URL identical to the
                      // <head> preload URL, so there is exactly one download.
                      unoptimized
                      priority={isActive}
                      draggable={false}
                      className="select-none object-contain"
                    />
                  </SlideLink>
                </div>
              );
            })}
          </div>

          {slideCount > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  go(-1);
                }}
                aria-label="Previous image"
                className="absolute left-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/35 text-white ring-1 ring-white/25 backdrop-blur-sm transition-colors hover:bg-black/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-3 sm:h-10 sm:w-10"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  go(1);
                }}
                aria-label="Next image"
                className="absolute right-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/35 text-white ring-1 ring-white/25 backdrop-blur-sm transition-colors hover:bg-black/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-3 sm:h-10 sm:w-10"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </button>

              <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/30 px-2.5 py-1.5 backdrop-blur-sm">
                {order.map((imageIndex, index) => (
                  <button
                    key={PROMO_IMAGES[imageIndex].src}
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      goTo(index);
                    }}
                    aria-label={`Show image ${index + 1} of ${slideCount}`}
                    aria-current={index === active ? 'true' : undefined}
                    className={`h-1.5 cursor-pointer rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      index === active ? 'w-5 bg-white' : 'w-1.5 bg-white/60 hover:bg-white'
                    }`}
                  />
                ))}
              </div>
            </>
          )}

          {/* Countdown to auto-close. Remounted (via `key`) whenever the delay changes after a
              manual arrow/dot click, so the bar always matches the timer that is really running. */}
          <div className="absolute inset-x-0 bottom-0 z-[5] h-1 bg-white/25" aria-hidden="true">
            <div
              key={`${manual ? 'manual' : 'auto'}-${closeEpoch}`}
              className="promo-countdown h-full bg-white"
              style={{
                animationDuration: `${manual ? PROMO_MANUAL_DISPLAY_MS : PROMO_DISPLAY_MS}ms`,
              }}
            />
          </div>

          <p className="sr-only" aria-live="polite">
            {`Image ${active + 1} of ${slideCount}: ${current.alt}`}
          </p>
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Close highlights"
          className="-right-2.5 -top-2.5 absolute z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-[#006569] shadow-lg ring-1 ring-black/10 transition-colors hover:bg-[#E5F4F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:-right-3 sm:-top-3"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>

        <style>{`
          @keyframes promoCountdown { from { width: 100%; } to { width: 0%; } }
          .promo-countdown { animation: promoCountdown linear forwards; }
          @media (prefers-reduced-motion: reduce) { .promo-countdown { animation: none; width: 100%; } }
        `}</style>
      </div>
    </div>
  );
}
