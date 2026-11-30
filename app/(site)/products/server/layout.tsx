import { seoMetadata } from "@/lib/seo";

// CHANGE: 2026-08-27 — Next.js forbids metadata exports from Client Components,
// so per-route metadata lives in this colocated server layout.
// CHANGE: 2026-08-27 — SEO metadata for AI/search indexing.
// CHANGE: 2026-10-29 — action-first title + tightened description for CTR (impressions without clicks).
// CHANGE: 2026-11-30 — owner: target MSMEs with the exact GSC query forms. Every claim below is
// published on /products/server; no price and no rating are implied.
export const metadata = seoMetadata({
  title: "Get TallyPrime Server for MSMEs",
  description: "TallyPrime Server for MSMEs: true concurrent access, zero downtime, hidden data files - no dedicated physical server.",
  path: "/products/server",
  keywords: [
    "tallyprime server", "tally prime server", "tally server", "tallyprime server for MSME",
    "tally server for small business", "tally concurrent access", "tally zero downtime",
    "tally TVU", "tally activity log", "tally server demo",
  ],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
