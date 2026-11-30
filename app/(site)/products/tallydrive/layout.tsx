import { seoMetadata } from "@/lib/seo";

// CHANGE: 2026-08-27 — Next.js forbids metadata exports from Client Components,
// so per-route metadata lives in this colocated server layout.
// CHANGE: 2026-08-27 — SEO metadata for AI/search indexing.
// CHANGE: 2026-10-29 — action-first title + tightened description for CTR (impressions without clicks).
export const metadata = seoMetadata({
  title: "I Have U - Cloud Backup for Tally and Your Files",
  description: "I Have U backs up your Tally data, documents and local files to an AES-256 encrypted cloud vault, with instant 1-click restore.",
  path: "/products/tallydrive",
  keywords: ["i have u", "cloud backup", "tally backup", "tally data recovery", "encrypted backup"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
