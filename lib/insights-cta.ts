// CHANGE: 2026-12-19 — context-matched next step for Tally Insights lesson pages.
// WHY: the top guides carry most of the site's impressions but the old CTA was generic
// ("talk to our team"). Mapping each section to the most relevant commercial or learning
// destination turns a reader into a lead with an honest, topic-matched link (and adds
// internal links from the high-impression docs into /products, /services, /modules and /cloud).
// Every path here is a real, already-published route in the site map.

export type InsightsCta = {
  title: string;
  body: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
};

const BY_SECTION: Record<string, InsightsCta> = {
  'tallyprime-releases': {
    title: 'Updating TallyPrime? Check TSS and test on a backup first.',
    body: 'We check your TSS status, take a readable backup, install the update, test your TDLs and confirm the new release before your team moves.',
    primary: { label: 'Renew or check TSS', href: '/services/tss' },
    secondary: { label: 'Expert Advice', href: '/services/expert-advice' },
  },
  'fundamentals-version-transitions': {
    title: 'Planning an ERP 9 to TallyPrime upgrade?',
    body: 'We handle the licence check, data migration, GST setup and user training so the upgrade does not interrupt billing.',
    primary: { label: 'Explore TallyPrime', href: '/products' },
    secondary: { label: 'Expert Advice', href: '/services/expert-advice' },
  },
  'shortcuts-cheat-sheet': {
    title: 'Want your team faster on TallyPrime?',
    body: 'Shortcuts save seconds on every voucher. We train teams on the screens and workflows they actually use every day.',
    primary: { label: 'Corporate Training', href: '/services/corporate-training' },
    secondary: { label: 'Explore TallyPrime', href: '/products' },
  },
  'company-masters': {
    title: 'Setting up a new company or cleaning old masters?',
    body: 'A clean chart of accounts, GST-ready ledgers and correct opening balances save hours at year-end. Our team can set it up with you.',
    primary: { label: 'Expert Advice', href: '/services/expert-advice' },
    secondary: { label: 'TallyPrime Silver', href: '/products/silver' },
  },
  'vouchers-contra': {
    title: 'Standardise voucher entry across your team?',
    body: 'Ready-made TDL add-ons can enforce voucher rules, approvals and rate controls without changing your daily screens.',
    primary: { label: 'Browse Add-ons', href: '/addons' },
    secondary: { label: 'Explore the Shop', href: '/shop' },
  },
  'gst-compliance': {
    title: 'Need GST filing and e-invoicing set up correctly?',
    body: 'We configure GST, e-invoicing, e-way bills and GSTR workflows on your TallyPrime data and help your team file with confidence.',
    primary: { label: 'Explore TallyPrime', href: '/products' },
    secondary: { label: 'Expert Advice', href: '/services/expert-advice' },
  },
  'bank-reconciliation': {
    title: 'Still reconciling bank statements manually?',
    body: 'TallyPrime can import the statement and auto-match entries. We set up auto-BRS and payment workflows for your bank format.',
    primary: { label: 'TallyPrime Gold', href: '/products/gold' },
    secondary: { label: 'Expert Advice', href: '/services/expert-advice' },
  },
  'cost-centres': {
    title: 'Need department or project-wise reporting?',
    body: 'Cost centres, cost categories and columnar reports handle most needs without a TDL. For a custom view, our technical team can help.',
    primary: { label: 'Expert Advice', href: '/services/expert-advice' },
    secondary: { label: 'TDL Customization', href: '/services/tdl' },
  },
  inventory: {
    title: 'Need inventory, godown or batch control for your business?',
    body: 'Our industry modules and shop add-ons extend TallyPrime for transport, container, garment, housing society, CFA and more.',
    primary: { label: 'Explore Modules', href: '/modules' },
    secondary: { label: 'Browse the Shop', href: '/shop' },
  },
  'payroll-hrms': {
    title: 'Payroll is built in. Need attendance and employee self-service?',
    body: 'TallyPrime handles salary, PF/ESI and payslips natively. Our HRMS adds attendance, leave workflows and employee records.',
    primary: { label: 'Explore HRMS', href: '/hrms' },
    secondary: { label: 'Expert Advice', href: '/services/expert-advice' },
  },
  'reports-analysis': {
    title: 'Need faster, audit-ready reports across branches?',
    body: 'We configure reports, user roles and multi-user access so owners and accountants see the same numbers at the same time.',
    primary: { label: 'TallyPrime Server', href: '/products/server' },
    secondary: { label: 'Expert Advice', href: '/services/expert-advice' },
  },
  integration: {
    title: 'Need TallyPrime connected to Excel, CRM or another system?',
    body: 'Our technical team builds supported Excel, XML/ODBC and CRM integrations around the workflow you actually run.',
    primary: { label: 'TDL Customization', href: '/services/tdl' },
    secondary: { label: 'CRM Solution', href: '/products/crm' },
  },
  'career-prep': {
    title: 'Building a Tally team or preparing for interviews?',
    body: 'Our corporate training covers GST, payroll, inventory and MIS on real TallyPrime screens, with practical exercises.',
    primary: { label: 'Corporate Training', href: '/services/corporate-training' },
    secondary: { label: 'Open Learn Sara', href: '/learn-sara' },
  },
  'tss-licensing-cloud': {
    title: 'TSS expired or planning to move Tally to the cloud?',
    body: 'Renew TSS in-app or through us, and run TallyPrime from anywhere on Tally Cloud Access with secure remote access.',
    primary: { label: 'Renew TSS', href: '/services/tss' },
    secondary: { label: 'Tally Cloud Access', href: '/cloud/tallycloudaccess' },
  },
};

const DEFAULT_CTA: InsightsCta = {
  title: 'Need this working on your own TallyPrime data?',
  body: 'We are a Tally Certified Partner since 2008 in CBD Belapur, Navi Mumbai. Our team configures TallyPrime, TSS renewal, cloud hosting, modules and training for 1500+ businesses.',
  primary: { label: 'Talk to our team', href: '/contact' },
  secondary: { label: 'See our services', href: '/services' },
};

export function getInsightsCta(sectionId: string): InsightsCta {
  return BY_SECTION[sectionId] || DEFAULT_CTA;
}
