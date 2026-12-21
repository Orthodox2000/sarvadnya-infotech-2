'use client';

import { useCallback, useEffect, useState } from 'react';

// CHANGE: 2026-10-05 — was `CareersAuthGate`, which HATED the openings list: when signed out it
// returned `<AuthForms />` and never called `children`, so a logged-out visitor saw a login card
// and NO job openings at all. It is no longer a gate. The contract is now a plain provider that
// always renders `children` and merely SUPPLIES auth state, so the /careers two-column layout can
// render openings on the left and the login/profile card on the right at the same time.
// CHANGE: 2026-12-21 — applications now carry the editable submission fields (id, phone,
// resume, profile answers) so /careers can open an existing application in edit mode.
// Imported as a type only from lib/jobs so this client file ships no server code.
import type { CareersApplication } from '@/lib/jobs';

export type CareersApplicationSummary = CareersApplication;

export interface CareersAuthState {
  /** The signed-in candidate, or null while signed out / before the check resolves. */
  user: any;
  /** Job applications linked to the signed-in account email. */
  applications: CareersApplication[];
  /** False until the `/api/auth/careers/me` round-trip settles. The auth COLUMN waits on this;
   *  the openings list never does. */
  isAuthReady: boolean;
  /** Adopt a freshly authenticated candidate. Handed to <AuthForms onSuccess>. */
  setUser: (user: any) => void;
  /** Re-fetch account + applications from /me. */
  refreshAuth: () => Promise<void>;
  /** POST logout, then drop the local user so the column falls back to the login form. */
  signOut: () => Promise<void>;
}

interface CareersAuthProviderProps {
  children: (props: CareersAuthState) => React.ReactNode;
}

export function CareersAuthProvider({ children }: CareersAuthProviderProps) {
  const [user, setUser] = useState<any>(null);
  const [applications, setApplications] = useState<CareersApplication[]>([]);
  const [isAuthReady, setIsAuthReady] = useState(false);

  const refreshAuth = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/careers/me', { cache: 'no-store' });
      if (response.ok) {
        const data = await response.json();
        setUser(data.user || null);
        setApplications(Array.isArray(data.applications) ? data.applications : []);
        return;
      }
    } catch (err) {
      console.error('Auth check failed:', err);
    }
    setUser(null);
    setApplications([]);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch('/api/auth/careers/me', { cache: 'no-store' });
        if (!cancelled && response.ok) {
          const data = await response.json();
          setUser(data.user || null);
          setApplications(Array.isArray(data.applications) ? data.applications : []);
        } else if (!cancelled) {
          setUser(null);
          setApplications([]);
        }
      } catch (err) {
        console.error('Auth check failed:', err);
        if (!cancelled) {
          setUser(null);
          setApplications([]);
        }
      } finally {
        if (!cancelled) setIsAuthReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setUserAndRefresh = useCallback((nextUser: any) => {
    setUser(nextUser);
    if (nextUser) {
      void refreshAuth();
    } else {
      setApplications([]);
    }
  }, [refreshAuth]);

  const signOut = useCallback(async () => {
    await fetch('/api/auth/careers/logout', { method: 'POST' });
    setUser(null);
    setApplications([]);
  }, []);

  return <>{children({ user, applications, isAuthReady, setUser: setUserAndRefresh, refreshAuth, signOut })}</>;
}