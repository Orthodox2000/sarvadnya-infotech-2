import { seoMetadata } from '@/lib/seo';

// CHANGE: 2026-11-30 — new Products destination for the CRM line the owner is moving into.
// Per-route metadata lives here because page.tsx is a server component without a metadata export.
export const metadata = seoMetadata({
  title: 'Get CRM Solution for Sales Teams',
  description: 'Discuss a CRM setup for leads, customers and follow-ups, connected with your TallyPrime data and shaped for small teams.',
  path: '/products/crm',
  keywords: [
    'CRM for TallyPrime', 'CRM solution for MSME', 'CRM solution Navi Mumbai',
    'lead management software', 'customer follow-up software', 'sales follow-up CRM',
  ],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
