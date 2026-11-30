import { seoMetadata } from '@/lib/seo';

// CHANGE: 2026-11-30 — new premium consulting service destination. No price is advertised
// anywhere, so the metadata deliberately makes no pricing or rating claim.
export const metadata = seoMetadata({
  title: 'Get Expert Tally Usage Advice',
  description: 'Premium Tally consulting for MSMEs. We review how your business uses Tally and help your team get the most out of it.',
  path: '/services/expert-advice',
  keywords: [
    'Tally consultant', 'optimum Tally usage', 'Tally expert advice',
    'Tally consultant for MSME', 'business process consulting', 'expert advice on Tally usage',
  ],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
