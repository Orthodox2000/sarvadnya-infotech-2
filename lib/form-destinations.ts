export type DestinationCategory = 'products' | 'services' | 'cloud' | 'modules' | 'addons' | 'others';

export type FormDestination = {
  key: string;
  label: string;
  paths: string[];
  category: DestinationCategory;
};

// Ordered categories shown in the admin email config. Each page's form routes
// to its destination receiver (configured per-page in the admin panel → DB),
// grouped so Products / Services / Cloud / Modules enquiries are kept separate.
export const DESTINATION_CATEGORIES: { key: DestinationCategory; label: string; description: string }[] = [
  { key: 'products', label: 'Products Enquiries', description: 'TallyPrime products, licensing & related page forms.' },
  { key: 'services', label: 'Services Enquiries', description: 'TSS, TDL, AMC, training and other service page forms.' },
  { key: 'cloud', label: 'Cloud Enquiries', description: 'AWS / Windows / Cloud Backup Solution Backup / Tally Cloud Access page forms.' },
  { key: 'modules', label: 'Modules Enquiries', description: 'Custom Tally modules page forms.' },
  { key: 'addons', label: 'Addons Enquiries', description: 'Tally TDL add-on requirement submissions from /addons.' },
  { key: 'others', label: 'Other Pages', description: 'Home, demo, HRMS, contact and any other form pages.' },
];

export const FORM_DESTINATIONS: FormDestination[] = [
  // Products
  { key: 'products', label: 'Products Hub', paths: ['/products'], category: 'products' },
  { key: 'silver', label: 'TallyPrime Silver', paths: ['/products/silver'], category: 'products' },
  { key: 'gold', label: 'TallyPrime Gold', paths: ['/products/gold'], category: 'products' },
  { key: 'server', label: 'Tally Server', paths: ['/products/server'], category: 'products' },
  { key: 'tallydrive', label: 'TallyDrive Backup', paths: ['/products/tallydrive'], category: 'products' },
  { key: 'tallycapital', label: 'TallyCapital', paths: ['/products/tallycapital'], category: 'products' },

  // Services
  { key: 'services', label: 'Services Hub', paths: ['/services'], category: 'services' },
  { key: 'tss', label: 'TSS Service', paths: ['/services/tss'], category: 'services' },
  { key: 'tss-renewal', label: 'TSS Renewal', paths: [], category: 'services' },
  { key: 'tdl', label: 'TDL Service', paths: ['/services/tdl'], category: 'services' },
  { key: 'whatsapp', label: 'Tally on WhatsApp', paths: ['/services/tally-on-whatsapp'], category: 'services' },
  { key: 'amc', label: 'AMC Service', paths: ['/services/amc'], category: 'services' },
  { key: 'corporate-training', label: 'Corporate Training', paths: ['/services/corporate-training'], category: 'services' },
  { key: 'mobile-app-biz', label: 'Mobile App Biz', paths: ['/services/mobile-app-biz'], category: 'services' },

  // Cloud
  { key: 'cloud', label: 'Cloud Hub', paths: ['/cloud'], category: 'cloud' },
  { key: 'aws', label: 'AWS Cloud', paths: ['/cloud/aws'], category: 'cloud' },
  { key: 'windows', label: 'Windows Cloud', paths: ['/cloud/windows'], category: 'cloud' },
  { key: 'backup-for-tally', label: 'Cloud Backup Solution', paths: ['/cloud/backup-for-tally'], category: 'cloud' },
  { key: 'tallycloudaccess', label: 'Tally Cloud Access', paths: ['/cloud/tallycloudaccess'], category: 'cloud' },

  // Modules
  { key: 'modules', label: 'Modules', paths: ['/modules'], category: 'modules' },

  // Addons
  { key: 'addons', label: 'Tally Add-ons', paths: ['/addons'], category: 'addons' },

  // Other pages
  { key: 'home', label: 'Home Page', paths: ['/'], category: 'others' },
  // CHANGE: 2026-10-02 — /demo is now the test-only cart scaffold (SP-1), not a booking page.
  // The key is KEPT deliberately: removing it would orphan the stored
  // EMAIL_DESTINATION_RECIPIENTS.demo recipient in MongoDB and silently stop
  // email routing for that page. Only the label and the /demo checkout path below
  // carry the real traffic; 'paths' is kept for that recipient mapping to resolve.
  { key: 'demo', label: 'Demo Cart (TEST ONLY - not indexed)', paths: ['/demo'], category: 'others' },
  { key: 'hrms', label: 'HRMS', paths: ['/hrms'], category: 'others' },
  { key: 'do-more', label: 'Do More', paths: ['/do-more'], category: 'others' },
  { key: 'contact', label: 'Contact Page', paths: ['/contact'], category: 'others' },
  { key: 'find-solution', label: 'Find Solution', paths: ['/find-solution'], category: 'others' },
  { key: 'report-problem', label: 'Report a Problem', paths: ['/report-problem'], category: 'others' },
  // CHANGE: 2026-10-07 — Ask Sara chat leads. The chat modal's detail-capture
  // submits with destination 'ask-sara' (a chat has no page path, so paths=[]
  // — the destination prop drives routing, not getDestinationFromPath). OPT-IN:
  // no 'ask-sara' recipient is configured until the owner adds one in the admin
  // panel, so chat leads SAVE to the DB but email NOBODY until then (the safety
  // contract: a misconfiguration can never fire an unwanted email on live).
  { key: 'ask-sara', label: 'Ask Sara Chat Leads', paths: [], category: 'others' },
  // CHANGE: 2026-10-30 — Careers emails (owner: "send to both applicant and
  // company"). The job-application form action and the resume route both submit
  // with destination 'careers' (they are server actions / API routes with no
  // page path, so paths=[] — the explicit destination drives routing). OPT-IN:
  // until EMAIL_DESTINATION_RECIPIENTS.careers is seeded, these send nothing.
  { key: 'careers', label: 'Careers / Job Applications', paths: ['/careers'], category: 'others' },
];

// CHANGE: 2026-09-18 — removed unused KNOWN_DESTINATION_KEYS export (zero importers).

export function getDestinationFromPath(pathname: string | null | undefined): string | undefined {
  const path = (pathname || '').replace(/\/+$/, '') || '/';
  const match = FORM_DESTINATIONS.find((d) => d.paths.includes(path));
  return match?.key;
}
