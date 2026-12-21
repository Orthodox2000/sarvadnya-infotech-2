'use client';

import { useState } from 'react';
import Link from 'next/link';

// CHANGE: 2026-12-21 — forgot-password polish for the careers sign-in flow: branded card,
// proper labels/autocomplete, 44px touch targets, and a real error check on the API response
// (previously any HTTP response was treated as "sent").
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/careers/forgot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not send the OTP. Please try again.');
      setSent(true);
    } catch (err: any) {
      setError(err?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAF7] p-4 text-slate-900">
      <div className="w-full max-w-md rounded-2xl border border-[#E5F4F4] bg-white p-5 shadow-sm sm:p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5F4F4] bg-[#F5F4ED]/60 px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-[#006569]">
          <span className="h-1 w-1 rounded-full bg-[#006569]" aria-hidden="true" />
          Candidate Portal
        </span>
        <h1 className="mt-3 text-xl font-black tracking-tight text-slate-900">Forgot password</h1>
        <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-500">
          Enter the email linked to your candidate account and we will send a one-time password (OTP) to reset it.
        </p>

        {sent ? (
          <div className="mt-5 rounded-xl border border-[#B8DEDE] bg-[#E5F4F4]/60 p-4" role="status">
            <p className="text-sm font-semibold text-[#033B38]">
              If an account exists for <strong>{email}</strong>, you will receive an OTP to reset your password.
            </p>
            <Link
              href={`/careers/reset-password${email ? `?email=${encodeURIComponent(email)}` : ''}`}
              className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#006569] px-4 text-xs font-black uppercase tracking-widest text-white transition-colors hover:bg-[#005559]"
            >
              Enter OTP
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="forgot-email" className="mb-1.5 block text-[10px] font-black uppercase tracking-widest text-slate-500">
                Email *
              </label>
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#D9E8E8] bg-[#F7F8F5] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-[#006569]/40 focus:border-[#006569] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#006569]/20"
                placeholder="you@example.com"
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
              {loading ? 'Sending...' : 'Send OTP'}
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
