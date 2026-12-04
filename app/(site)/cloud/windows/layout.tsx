import { seoMetadata } from "@/lib/seo";

// CHANGE: 2026-08-27 — Next.js forbids metadata exports from Client Components,
// so per-route metadata lives in this colocated server layout.
// CHANGE: 2026-08-27 — SEO metadata for AI/search indexing.
// CHANGE: 2026-10-29 — action-first title + tightened description for CTR (impressions without clicks).
// CHANGE: 2026-12-01 — owner: SEO title pass. Descriptive label -> action intent.
export const metadata = seoMetadata({
  title: "Run TallyPrime on Cloud Windows",
  description: "A full Windows desktop in the cloud for teams that print invoices and use Excel with Tally — from anywhere.",
  path: "/cloud/windows",
  keywords: ["windows cloud desktop", "tally windows cloud", "tally virtual desktop", "tally cloud desktop", "windows vps tally"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}