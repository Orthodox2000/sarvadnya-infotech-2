import AboutClient from './about-client';
import CelebrationZone from '@/app/components/CelebrationZone';

// CHANGE: 2026-12-24 — /about is now a server page so the Celebration Zone + Social Zone is
// rendered into the initial HTML (crawlable award links) and cached with 24h ISR. The existing
// client body (hero, leadership, gallery, its API fetches) is untouched in about-client.tsx and
// receives the server-rendered zone as children. Long TTL only — see lib/mongodb-utils.ts.
export const revalidate = 86400;

export default function AboutPage() {
  return (
    <AboutClient>
      {/* CHANGE: 2026-12-24 — About shows Awards only; Social Zone now has its own Learning page. */}
      <CelebrationZone variant="awards" />
    </AboutClient>
  );
}
