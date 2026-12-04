import { seoMetadata } from "@/lib/seo";

// CHANGE: 2026-08-27 — Next.js forbids metadata exports from Client Components,
// so per-route metadata lives in this colocated server layout.
// CHANGE: 2026-10-29 — title already action-first (the renew-intent query is the whole point of this
// page). Description now fronts the expiry risk and fits the 160-char display limit incl. suffix.
// CHANGE: 2026-12-01 — owner: 2027 title pass. The renew-intent query goes year-specific for the
// 2027 cycle ("renew tss 2027"); the title stays 48 chars with the 25-char brand suffix, inside
// the 60-char SERP budget that check:seo enforces.
export const metadata = seoMetadata({
  title: "Renew Tally TSS in 2027",
  description: "Renew TSS for 2027: keep e-invoicing, bank reconciliation and compliance running. 1 or 2 years, GST invoice, pay online.",
  path: "/services/tss",
  keywords: ["tss renewal", "tss renewal 2027", "tally software service", "tally renewal", "e-invoicing", "gst", "e-way bill", "renew tss online"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
