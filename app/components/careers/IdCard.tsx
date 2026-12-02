'use client';

import { useState, useEffect } from 'react';
import { ResumeManager } from './ResumeManager';
import ChangePasswordModal from './ChangePasswordModal';
// CHANGE: 2026-10-16 — careers referral system: member's own code + share controls, shown in
// the post-login settings (this card is used on /careers and /careers/profile).
import { ReferralCard } from './ReferralCard';
// CHANGE: 2026-10-17 — candidate's own details, locked by default (unlock to edit).
import { PersonalDetailsCard } from './PersonalDetailsCard';

type CareersApplicationSummary = { jobId: string; jobTitle: string; appliedAt: string | null };

interface IdCardProps {
  user: any;
  onLogout: () => Promise<void>;
  // CHANGE: 2026-10-17 — lets the account cards push a freshly-updated user back to the page so
  // the header (name/email) and application autofill reflect a saved edit without a reload.
  onUpdate?: (user: any) => void;
  applications?: CareersApplicationSummary[];
}

// CHANGE: 2026-10-05 — the outer wrapper's `mb-6` was removed. It assumed IdCard was always the top
// of a full-width section; inside the new /careers auth column that trailing margin pushed the
// layout around. The gap is now owned by the call site (careers-client.tsx, profile/page.tsx).
export function IdCard({ user, onLogout, onUpdate, applications = [] }: IdCardProps) {
  const [loggingOut, setLoggingOut] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showChangePwd, setShowChangePwd] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    await onLogout();
    setLoggingOut(false);
  };

  const initials = user.fullName
    ? user.fullName
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'C';

  return (
    <div
      className="bg-white/95 backdrop-blur-xl rounded-2xl border border-[#E5F4F4] p-4 md:p-5 shadow-sm hover:shadow-lg hover:border-[#006569]/20 transition-all duration-500 relative overflow-hidden group"
      style={{
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.995)',
        transition: 'all 600ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Decorative gradient glow */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br from-[#006569]/5 to-transparent rounded-full blur-2xl group-hover:from-[#006569]/10 transition-all duration-700" />
      <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-gradient-to-tr from-teal-100/20 to-transparent rounded-full blur-2xl group-hover:from-teal-100/40 transition-all duration-700" />

      <div className="flex items-start justify-between gap-4 relative z-10">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Avatar with gradient */}
          <div className="relative flex-shrink-0">
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-gradient-to-br from-[#006569] via-[#005559] to-[#004548] text-white flex items-center justify-center text-sm md:text-base font-black shadow-lg shadow-[#006569]/20 group-hover:shadow-xl group-hover:shadow-[#006569]/30 group-hover:scale-105 transition-all duration-500">
              {initials}
            </div>
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent pointer-events-none" />
            {/* Subtle pulse ring */}
            <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-br from-[#006569]/20 to-transparent opacity-0 group-hover:opacity-100 blur transition-opacity duration-700" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-base md:text-lg font-black text-slate-900 truncate group-hover:text-[#006569] transition-colors duration-300">
              {user.fullName || 'Candidate'}
            </h3>
            <p className="text-xs md:text-sm text-slate-500 truncate mt-1 group-hover:text-slate-600 transition-colors duration-300">
              {user.email}
            </p>
            {user.phone && (
              <p className="text-xs text-slate-400 mt-1 group-hover:text-slate-500 transition-colors duration-300">
                {user.phone}
              </p>
            )}
          </div>
        </div>

        {/* CHANGE: 2026-10-17 — owner: "proper gap between Change Password and Logout". Gap was
            gap-1 (4px); now gap-2, and Change Password's padding matches Logout's py-1.5 so the
            two pills read as an evenly-spaced pair instead of a cramped stack. */}
        <div className="flex flex-col gap-2 items-end">
          <button
            onClick={() => setShowChangePwd(true)}
            className="px-3 py-1.5 rounded-full text-[9px] md:text-[10px] font-bold uppercase tracking-widest bg-teal-50 text-[#006569] hover:bg-teal-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]/30"
          >
            Change Password
          </button>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="px-3 py-1.5 rounded-full text-[10px] md:text-xs font-black uppercase tracking-widest bg-slate-50 text-slate-600 hover:bg-slate-900 hover:text-white shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.995] transition-all duration-300 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-slate-900/20"
          >
            {loggingOut ? (
              <span className="flex items-center gap-1.5">
                <svg className="h-3 w-3 animate-spin" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Logging out...
              </span>
            ) : (
              'Logout'
            )}
          </button>
        </div>
      </div>

      {/* CHANGE: 2026-10-16 — referral code card sits with the other account settings
          (Change Password / Resume) because it is a per-account, display-only detail. */}
      <ReferralCard user={user} />

      {/* CHANGE: 2026-12-02 — make application state explicit. Users were creating accounts
          but not submitting forms; show "no applications yet" or list applied positions. */}
      <div className="mt-4 rounded-2xl border border-[#E5F4F4] bg-[#F5F4ED]/30 p-4 relative z-10">
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-xs font-black uppercase tracking-widest text-slate-500">Applications</h4>
          <span className="text-[10px] font-bold text-slate-400">{applications.length}</span>
        </div>
        {applications.length === 0 ? (
          <p className="mt-2 text-sm font-semibold text-slate-600">
            You have not applied for any positions yet.
          </p>
        ) : (
          <div className="mt-2 space-y-2">
            <p className="text-xs font-semibold text-slate-500">You have applied for the following positions:</p>
            <ul className="space-y-1.5">
              {applications.map((app, idx) => (
                <li key={`${app.jobId}-${app.jobTitle}-${idx}`} className="flex items-start justify-between gap-3 text-sm">
                  <span className="font-semibold text-slate-800">{app.jobTitle}</span>
                  {app.appliedAt ? (
                    <span className="shrink-0 text-[11px] text-slate-400">{new Date(app.appliedAt).toLocaleDateString('en-IN')}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* CHANGE: 2026-10-17 — candidate details (locked by default; unlock to edit). Sits with
          the other account sections; the same values autofill the job application form. */}
      <PersonalDetailsCard user={user} onUpdate={onUpdate} />

      {/* Mobile drawer-like slide-up effect on expand if needed - subtle */}
      <div className="mt-4 relative z-10 transition-all duration-500">
        <ResumeManager user={user} onUpdate={onUpdate} />
      </div>
      <ChangePasswordModal isOpen={showChangePwd} onClose={() => setShowChangePwd(false)} />
    </div>
  );
}
