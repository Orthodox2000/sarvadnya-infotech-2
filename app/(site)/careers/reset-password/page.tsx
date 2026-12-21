'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

const FIELD_CLASS =
  'min-h-11 w-full rounded-xl border border-[#D9E8E8] bg-[#F7F8F5] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-[#006569]/40 focus:border-[#006569] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#006569]/20';
const LABEL_CLASS = 'mb-1.5 block text-[10px] font-black uppercase tracking-widest text-slate-500';

// CHANGE: 2026-12-21 — reset-password polish: labels/autocomplete, consistent 44px controls,
// error alert and the same card shell as the sign-in and forgot-password screens.
function ResetPasswordContent() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [step, setStep] = useState<'verify' | 'reset'>('verify');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const e = params.get('email');
    if (e) setEmail(e);
  }, [params]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/careers/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setResetToken(data.resetToken);
      setStep('reset');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/careers/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resetToken, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setSuccess(true);
      setTimeout(() => router.push('/careers'), 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAF7] p-4 text-slate-900">
        <div className="w-full max-w-md rounded-2xl border border-[#E5F4F4] bg-white p-6 text-center shadow-sm">
          <h1 className="text-xl font-black">Password reset successful</h1>
          <p className="mt-2 text-sm text-slate-600">Redirecting to sign in...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAF7] p-4 text-slate-900">
      <div className="w-full max-w-md rounded-2xl border border-[#E5F4F4] bg-white p-5 shadow-sm sm:p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5F4F4] bg-[#F5F4ED]/60 px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-[#006569]">
          <span className="h-1 w-1 rounded-full bg-[#006569]" aria-hidden="true" />
          Candidate Portal
        </span>
        <h1 className="mt-3 text-xl font-black tracking-tight text-slate-900">
          {step === 'verify' ? 'Verify OTP' : 'Set new password'}
        </h1>
        <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-500">
          {step === 'verify'
            ? 'Enter the email and the one-time password sent to your inbox.'
            : 'Choose a new password of at least 6 characters.'}
        </p>

        {step === 'verify' ? (
          <form onSubmit={handleVerify} className="mt-5 space-y-4">
            <div>
              <label htmlFor="reset-email" className={LABEL_CLASS}>
                Email *
              </label>
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={FIELD_CLASS}
                required
              />
            </div>
            <div>
              <label htmlFor="reset-otp" className={LABEL_CLASS}>
                OTP *
              </label>
              <input
                id="reset-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className={FIELD_CLASS}
                required
              />
            </div>
            {error && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="flex min-h-11 w-full items-center justify-center rounded-xl bg-[#006569] px-4 text-xs font-black uppercase tracking-widest text-white transition-colors hover:bg-[#005559] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="mt-5 space-y-4">
            <div>
              <label htmlFor="reset-password" className={LABEL_CLASS}>
                New Password *
              </label>
              <input
                id="reset-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={FIELD_CLASS}
                minLength={6}
                placeholder="At least 6 characters"
                required
              />
            </div>
            {error && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="flex min-h-11 w-full items-center justify-center rounded-xl bg-[#006569] px-4 text-xs font-black uppercase tracking-widest text-white transition-colors hover:bg-[#005559] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        <div className="mt-4 border-t border-[#E5F4F4] pt-3 text-center text-xs">
          <Link href="/careers" className="inline-flex min-h-9 items-center font-bold text-[#006569] hover:underline">
            Back to Careers
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#FAFAF7] text-sm text-slate-500">Loading...</div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
