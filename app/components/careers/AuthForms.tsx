'use client';

import { useEffect, useRef, useState } from 'react';
// CHANGE: 2026-10-16 — careers referral system. The module is isomorphic (web crypto only),
// so the same alphabet/format rules the server enforces drive the client-side input filter
// and the `?ref=` link auto-fill — one source of truth, no client/server drift.
import { REFERRAL_ALPHABET, REFERRAL_CODE_LENGTH, normalizeReferralCode, isValidReferralCodeFormat } from '@/lib/careers-referral.mjs';

interface AuthFormsProps {
  onSuccess: (user: any) => void;
  // CHANGE: 2026-10-05 — the parent bumps this counter when a "Login to apply" CTA is pressed, and
  // the form focuses its email field. A counter, not a boolean, so pressing twice focuses twice.
  focusSignal?: number;
}

type Mode = 'login' | 'signup';

// CHANGE: 2026-10-16 — strips every char the referral alphabet cannot contain, as the user
// types (mirrors the phone field's inline sanitiser). The code can then only ever be
// well-formed; the server still verifies that it belongs to a real account.
const REFERRAL_INPUT_FILTER = new RegExp(`[^${REFERRAL_ALPHABET}]`, 'g');

// CHANGE: 2026-12-21 — shared field styling so every control has the same 44px touch height,
// visible focus ring and contrast on the /careers sign-in card at all widths.
const FIELD_CLASS =
  'w-full min-h-11 rounded-xl border border-[#D9E8E8] bg-[#F7F8F5] px-3.5 py-2.5 text-sm text-slate-900 transition-colors duration-200 placeholder:text-slate-400 hover:border-[#006569]/40 focus:border-[#006569] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#006569]/20';
const LABEL_CLASS =
  'mb-1.5 block text-[10px] font-black uppercase tracking-widest text-slate-500';

/**
 * CHANGE: 2026-10-05 — redesigned for the new /careers right-hand column.
 * WHY: the Login/Sign Up tab pair above the form competed with the page for attention; login is
 * what a returning candidate wants, so it is the default and sign-up sits one link away. The form
 * also renders INLINE (no separate page) because login now lives beside the openings.
 * CHANGE: 2026-10-05 — the success banner was `emerald-*`, a colour family retired from the brand
 * (AGENTS.md §7). Switched to teal so no green survives on the page.
 * CHANGE: 2026-12-21 — sign-in polish: a clear Sign in / Create account segmented switch at the
 * top, required markers, 44px touch targets, consistent inputs and a compact layout that holds
 * from 360px to desktop. All auth/referral behaviour is unchanged.
 */
export function AuthForms({ onSuccess, focusSignal = 0 }: AuthFormsProps) {
  const [mode, setMode] = useState<Mode>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
  });

  // CHANGE: 2026-10-16 — referral input is HIDDEN by default ("I have a referral code?" toggle).
  // A `?ref=CODE` link auto-reveals + prefills it. `referralAttempts` counts consecutive
  // server rejections so after 3 we can recommend continuing without a code.
  const [showReferral, setShowReferral] = useState(false);
  const [referralCode, setReferralCode] = useState('');
  const [referralAttempts, setReferralAttempts] = useState(0);
  const [referralRejected, setReferralRejected] = useState(false);

  // CHANGE: 2026-10-05 — entrance is `mounted`-gated (set in an effect, never during render) so
  // SSR markup and the first client render agree and hydration cannot mismatch.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // CHANGE: 2026-10-16 — /careers?ref=CODE auto-fill. Runs in an effect (never during render)
  // so URL access cannot desync SSR and client markup. A well-formed code reveals the referral
  // field prefilled AND lands the visitor on the sign-up view, since a referred person by
  // definition does not have an account yet. A malformed `ref` is silently ignored — the page
  // must stay stable whether or not the visitor is signed in.
  useEffect(() => {
    try {
      const raw = new URLSearchParams(window.location.search).get('ref');
      if (!raw) return;
      const code = normalizeReferralCode(raw);
      if (isValidReferralCodeFormat(code)) {
        setReferralCode(code);
        setShowReferral(true);
        setMode('signup');
      }
    } catch {
      /* URL parsing must never break the form */
    }
  }, []);

  // CHANGE: 2026-10-05 — focus follows a mode SWITCH, via an effect rather than
  // requestAnimationFrame. WHY: rAF is not a dependable moment — a backgrounded or non-painting
  // page (headless/occluded tab) may never fire it, so the field silently never receives focus.
  // A `mode` effect is deterministic. The first run is skipped so page load does not steal focus.
  // `preventScroll` keeps the sticky auth column from jumping when the browser scrolls it into view.
  const isFirstModeRun = useRef(true);
  useEffect(() => {
    if (isFirstModeRun.current) {
      isFirstModeRun.current = false;
      return;
    }
    emailRef.current?.focus({ preventScroll: true });
  }, [mode]);

  // CHANGE: 2026-10-05 — react to "Login to apply" from the openings column. This runs on mount too,
  // not just on change, because the form is unmounted while the auth check is in flight: a press
  // during that window increments the counter while no form exists, and the first mount then honours
  // the already-queued signal instead of dropping it.
  useEffect(() => {
    if (focusSignal > 0) emailRef.current?.focus({ preventScroll: true });
  }, [focusSignal]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setShowPassword(false);
    // CHANGE: 2026-10-16 — clear the transient referral rejection so switching modes does not
    // carry a stale "code doesn't work" notice (the typed code is kept, it may just be a typo).
    setReferralRejected(false);
    setReferralAttempts(0);
  };

  const handleSubmit = async (e: React.SyntheticEvent, opts?: { skipReferral?: boolean }) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const isSignupSubmit = mode === 'signup';
      const endpoint = isSignupSubmit ? '/api/auth/careers/signup' : '/api/auth/careers/login';
      const useReferral = isSignupSubmit && !opts?.skipReferral && showReferral && referralCode.length > 0;
      if (useReferral && !isValidReferralCodeFormat(referralCode)) {
        setReferralRejected(true);
        setReferralAttempts((a) => (a + 1));
        setLoading(false);
        setError('Enter a valid referral code (8 letters & numbers only) to use it.');
        return;
      }
      const payload: Record<string, unknown> = { ...formData };
      if (useReferral) payload.referralCode = referralCode;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok) {
        // CHANGE: 2026-10-16 — after 3 consecutive rejected codes, surface the "continue
        // without referral" recommendation instead of letting the visitor loop forever.
        if (isSignupSubmit && useReferral && result?.code === 'INVALID_REFERRAL') {
          const next = referralAttempts + 1;
          setReferralAttempts(next);
          if (next >= 3) setReferralRejected(true);
        }
        throw new Error(result.error || 'Authentication failed');
      }

      // CHANGE: 2026-10-16 — drop `?ref=` from the URL once the referred account exists, so a
      // refresh cannot re-prefill a code for the now-signed-in user.
      if (isSignupSubmit && typeof window !== 'undefined') {
        try {
          const url = new URL(window.location.href);
          if (url.searchParams.has('ref')) {
            url.searchParams.delete('ref');
            window.history.replaceState(null, '', url.pathname + (url.search ? url.search : ''));
          }
        } catch {
          /* history is best-effort */
        }
      }

      onSuccess(result.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isSignup = mode === 'signup';

  return (
    <div
      style={{
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0)' : 'translateY(14px)',
        transition: 'opacity 600ms cubic-bezier(0.16, 1, 0.3, 1), transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
        transitionDelay: '120ms',
      }}
      className="rounded-2xl border border-[#E5F4F4] bg-white p-4 shadow-sm sm:p-5"
    >
      {/* Clear mode switch at the top so a visitor always knows which form they are in. */}
      <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-[#F5F4ED] p-1" role="group" aria-label="Candidate account">
        <button
          type="button"
          onClick={() => switchMode('login')}
          aria-pressed={!isSignup}
          className={`min-h-9 rounded-lg text-[11px] font-black uppercase tracking-widest transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]/30 ${
            !isSignup ? 'bg-white text-[#006569] shadow-sm' : 'text-slate-500 hover:text-[#006569]'
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => switchMode('signup')}
          aria-pressed={isSignup}
          className={`min-h-9 rounded-lg text-[11px] font-black uppercase tracking-widest transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]/30 ${
            isSignup ? 'bg-white text-[#006569] shadow-sm' : 'text-slate-500 hover:text-[#006569]'
          }`}
        >
          Create account
        </button>
      </div>

      <div className="mb-4">
        <h2 className="text-lg font-black tracking-tight text-slate-900">
          {isSignup ? 'Create your candidate account' : 'Candidate sign in'}
        </h2>
        <p className="mt-1 text-[11px] font-semibold leading-relaxed text-slate-500">
          {isSignup
            ? 'Save your resume once, apply faster and edit your submissions anytime.'
            : 'Sign in to apply for open roles and manage your applications.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {isSignup && (
          <div>
            <label htmlFor="careers-fullname" className={LABEL_CLASS}>
              Full Name *
            </label>
            <input
              id="careers-fullname"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className={FIELD_CLASS}
              placeholder="Your name"
            />
          </div>
        )}

        <div>
          <label htmlFor="careers-email" className={LABEL_CLASS}>
            Email *
          </label>
          <input
            id="careers-email"
            ref={emailRef}
            name="email"
            required
            type="email"
            autoComplete="email"
            inputMode="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className={FIELD_CLASS}
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label htmlFor="careers-password" className={LABEL_CLASS}>
            Password *
          </label>
          <div className="relative">
            <input
              id="careers-password"
              name="password"
              required
              type={showPassword ? 'text' : 'password'}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              aria-describedby={isSignup ? 'careers-password-hint' : undefined}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className={`${FIELD_CLASS} pr-12`}
              placeholder={isSignup ? 'At least 6 characters' : 'Enter your password'}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              // CHANGE: 2026-10-05 — the eye toggle was a 32px target. Now a fixed 40x40 grid cell so it is a
              // comfortable tap target on a phone while staying visually inside the 42px field.
              className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition-colors duration-200 hover:bg-[#006569]/5 hover:text-[#006569] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]/30"
            >
              {showPassword ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          {isSignup && (
            <p id="careers-password-hint" className="mt-1 text-[10px] font-semibold text-slate-400">
              Minimum 6 characters.
            </p>
          )}
        </div>

        {isSignup && (
          <div>
            <label htmlFor="careers-phone" className={LABEL_CLASS}>
              Phone <span className="normal-case tracking-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="careers-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/[^0-9+]/g, '') })}
              className={FIELD_CLASS}
              placeholder="+91 XXXXX XXXXX"
            />
          </div>
        )}

        {isSignup && (
          <div className="space-y-2">
            <button
              type="button"
              role="switch"
              aria-checked={showReferral}
              aria-controls="careers-referral-field"
              onClick={() => {
                const next = !showReferral;
                setShowReferral(next);
                if (!next) {
                  setReferralCode('');
                  setReferralAttempts(0);
                  setReferralRejected(false);
                }
              }}
              className="-mx-1 inline-flex min-h-9 items-center gap-2 rounded px-1 text-[10px] font-black uppercase tracking-widest text-[#006569] transition-colors hover:text-[#005559] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]/30 focus-visible:ring-offset-2"
            >
              <span
                aria-hidden="true"
                className={`grid h-4 w-4 place-items-center rounded-full border text-[11px] leading-none transition-colors ${
                  showReferral ? 'border-[#006569] bg-[#006569] text-white' : 'border-[#B8DEDE] text-[#006569]'
                }`}
              >
                {showReferral ? '\u2212' : '+'}
              </span>
              I have a referral code
            </button>

            {showReferral && (
              <div id="careers-referral-field">
                <label htmlFor="careers-referral" className={LABEL_CLASS}>
                  Referral Code
                </label>
                <input
                  id="careers-referral"
                  name="referralCode"
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  maxLength={REFERRAL_CODE_LENGTH}
                  value={referralCode}
                  onChange={(e) => {
                    const v = e.target.value.toUpperCase().replace(REFERRAL_INPUT_FILTER, '').slice(0, REFERRAL_CODE_LENGTH);
                    setReferralCode(v);
                    setReferralRejected(false);
                  }}
                  aria-describedby="careers-referral-hint"
                  className={`${FIELD_CLASS} font-mono uppercase tracking-[0.2em] placeholder:font-sans placeholder:tracking-normal`}
                  placeholder="e.g. XK7M2Q9B"
                />
                <p id="careers-referral-hint" className="mt-1 text-[10px] font-semibold text-slate-400">
                  {REFERRAL_CODE_LENGTH} characters, letters &amp; numbers only.
                </p>

                {referralRejected && (
                  <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2">
                    <p className="text-[11px] font-semibold text-amber-700">
                      That referral code doesn&apos;t seem to work. You can still create your account without it.
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        setShowReferral(false);
                        setReferralCode('');
                        setReferralAttempts(0);
                        setReferralRejected(false);
                        setError(null);
                        void handleSubmit(e, { skipReferral: true });
                      }}
                      className="mt-1.5 inline-flex min-h-8 items-center rounded-lg bg-amber-600 px-3 text-[10px] font-black uppercase tracking-widest text-white transition-colors hover:bg-amber-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40"
                    >
                      Continue without referral
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50/80 px-3 py-2 text-xs font-semibold text-red-600"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          // CHANGE: 2026-10-05 — `min-h-11` (44px). Measured at 33px tall before this, under the 44px
          // touch-target guidance for a primary CTA on a mobile-first site (AGENTS.md: verify every
          // new component at 360px). Flex centring keeps the label and the spinner both centred at
          // the new height instead of relying on text-align.
          className="flex w-full min-h-11 items-center justify-center rounded-xl bg-[#006569] py-2.5 text-xs font-black uppercase tracking-widest text-white shadow-lg shadow-[#006569]/15 transition-all duration-300 hover:bg-[#005559] hover:shadow-xl hover:shadow-[#006569]/25 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
        >
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Please wait...
            </span>
          ) : isSignup ? (
            'Create account'
          ) : (
            'Sign in'
          )}
        </button>
      </form>

      <div className="mt-4 border-t border-[#E5F4F4] pt-3 text-center">
        {isSignup ? (
          <p className="text-[11px] font-semibold leading-relaxed text-slate-500">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="-mx-2 inline-flex min-h-9 items-center justify-center rounded px-2 font-black text-[#006569] underline-offset-4 transition-colors hover:text-[#005559] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]/30 focus-visible:ring-offset-2"
            >
              Sign in
            </button>
          </p>
        ) : (
          <button
            type="button"
            onClick={() => (window.location.href = '/careers/forgot-password')}
            className="inline-flex min-h-9 items-center justify-center rounded px-2 text-[11px] font-bold text-[#006569] underline-offset-4 transition-colors hover:text-[#005559] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]/30 focus-visible:ring-offset-2"
          >
            Forgot password?
          </button>
        )}
      </div>
    </div>
  );
}
