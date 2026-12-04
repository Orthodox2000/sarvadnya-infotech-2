import { seoMetadata } from "@/lib/seo";

// CHANGE: 2026-08-27 — Next.js forbids metadata exports from Client Components,
// so per-route metadata lives in this colocated server layout.
// CHANGE: 2026-08-27 — SEO metadata for AI/search indexing.
// CHANGE: 2026-10-29 — action-first title + tightened description for CTR (impressions without clicks).
// CHANGE: 2026-11-02 — action-oriented listing title/description to lift low click-through.
// WHY: impressions were high but clicks low; the old title read generic, the new one names
// the outcome (billing/operations) and stays under the brand-truncated limit.
// CHANGE: 2026-12-01 — owner: SEO title pass. Descriptive label -> action intent; the old
// 50-char title was already past the 60-char SERP budget once the brand suffix was added.
export const metadata = seoMetadata({
  title: "Find TallyPrime Industry Modules",
  description:
    "Ready-made TallyPrime modules for CFA, transport, container handling, societies, agents and garments — with a free demo.",
  path: "/modules",
  keywords: [
    "tally modules",
    "tallyprime modules",
    "industry modules tally",
    "tally tdl modules",
    "tally customization",
    "tally add ons",
    "tallyprime addons",
  ],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
