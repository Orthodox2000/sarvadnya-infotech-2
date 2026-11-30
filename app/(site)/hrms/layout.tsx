import { seoMetadata } from "@/lib/seo";

// CHANGE: 2026-08-27 — Next.js forbids metadata exports from Client Components,
// so per-route metadata lives in this colocated server layout.
// CHANGE: 2026-08-27 — SEO metadata for AI/search indexing.
// CHANGE: 2026-10-29 — action-first title + tightened description for CTR (impressions without clicks).
// CHANGE: 2026-11-03 — GSC 28d: /hrms 39 impressions, 0 clicks, position 7.6; the only visible
// query is "tally hrms". "Get HRMS Built Into TallyPrime" never contains that phrase.
// CHANGE: 2026-11-30 — owner: target MSMEs and the exact GSC forms (tally hr software,
// tally hrms tdl, payroll features in tally prime). PF and geofencing copy is owner-supplied.
export const metadata = seoMetadata({
  title: "Get Tally HRMS Software for MSMEs",
  description: "Integrated Tally HRMS for PF, automated salary slips, GPS sales visits and geofenced attendance - built for small teams.",
  path: "/hrms",
  keywords: [
    "tally hrms", "tally hr software", "tally hr", "tallyprime hrms", "tally hrms tdl",
    "hrms tdl", "tally payroll", "payroll features in tally prime",
    "employee cash advances with tally integration", "PF registration payroll",
    "GPS attendance software", "sales visit tracking software", "labour law compliance hrms",
  ],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
