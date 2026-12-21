import { seoMetadata } from "@/lib/seo";

// CHANGE: 2026-10-05 — keywords now include the candidate-portal terms the redesigned page targets
// ("candidate login", "create account"), since sign-in is now visible on /careers itself.
// CHANGE: 2026-08-27 — Next.js forbids metadata exports from Client Components,
// so per-route metadata lives in this colocated server layout.
// CHANGE: 2026-08-27 — SEO metadata for AI/search indexing.
// CHANGE: 2026-09-17 — keywords refreshed for the new Sales/Marketing/CRE openings.
// CHANGE: 2026-10-29 — action-first title + tightened description for CTR (impressions without clicks).
// CHANGE: 2026-12-21 — SEO + content pass: title now names the location and the exact job
// families, the description covers sign-in/apply/edit, and the keywords include the role and
// city searches people use for Tally/cloud jobs in Navi Mumbai.
export const metadata = seoMetadata({
  title: "Tally & Cloud Jobs in Navi Mumbai",
  description: "Explore Tally, cloud, support and marketing jobs in CBD Belapur, Navi Mumbai. Sign in to apply and save your resume.",
  path: "/careers",
  keywords: [
    "sarvadnya careers",
    "tally jobs navi mumbai",
    "tally jobs belapur",
    "cloud jobs navi mumbai",
    "business development jobs mumbai",
    "marketing jobs navi mumbai",
    "customer relations jobs",
    "application support jobs navi mumbai",
    "join sarvadnya",
    "candidate login",
    "careers portal",
  ],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
