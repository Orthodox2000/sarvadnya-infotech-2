// CHANGE: 2026-10-19 — Tally Insights curriculum (product-focused, B2B)
// ASCII-only. Keep product-first: modulePromo/moduleWarnings/addonWarnings must point to our own software.

export type VersionNote = {
  from?: string;
  to?: string;
  what: string;
  impact: string;
  warnings?: string[];
};

export type ModuleWarning = {
  title: string;
  text: string;
  moduleSlug?: string;
  moduleUrl?: string;
};

export type AddonWarning = {
  title: string;
  text: string;
  addonSlug?: string;
  addonUrl?: string;
};

export type LeadMagnet = {
  id: string;
  title: string;
  description: string;
  type: 'checklist' | 'pdf' | 'template';
  downloadPath: string;
  requiresLead: boolean;
  fields: ('name' | 'email' | 'phone' | 'company' | 'city')[];
  ctaText?: string;
};

export type ModulePromo = {
  title: string;
  body: string;
  productUrl?: string;
  badge?: string;
};

export type Definition = {
  term: string;
  definition: string;
  example?: string;
};

export type ExampleStep = {
  title: string;
  steps: string[];
  notes?: string[];
};

export type Shortcut = {
  keys: string;
  action: string;
  notes?: string;
};

export type Faq = {
  q: string;
  a: string;
};

// CHANGE: 2026-11-24 — small internal-link model for the docs layout. These are hand-picked,
// already-published guides only; no URL is synthesised from a title, so a link can never point
// at a route that does not exist.
export type RelatedLink = {
  title: string;
  href: string;
};

export type Lesson = {
  id: string;
  slug: string;
  sectionId: string;
  sectionTitle: string;
  order: number;
  title: string;
  intro: string;
  bodyMd: string;
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string[];
  definitions?: Definition[];
  examples?: ExampleStep[];
  shortcuts?: Shortcut[];
  versionNotes?: VersionNote[];
  moduleWarnings?: ModuleWarning[];
  addonWarnings?: AddonWarning[];
  faqs?: Faq[];
  // CHANGE: 2026-11-24 — answer-first snippet placed directly under the H1 in the docs layout.
  // Falls back to seoDescription/intro when a lesson has no explicit value.
  quickAnswer?: string;
  // CHANGE: 2026-11-24 — visible FAQ label; keeps the section heading useful without claiming
  // a count that would go stale when an FAQ is edited.
  faqIntro?: string;
  relatedLinks?: RelatedLink[];
  leadMagnet?: LeadMagnet;
  modulePromo?: ModulePromo;
};

// CHANGE: 2026-10-23 - Section gained optional SEO fields.
// WHY: every section is now its own indexable page at /tally-insights/<section>. A section
// page needs a title/description tuned to the query cluster it targets (shortcuts, GST,
// payroll, ...) instead of reusing the short on-page description, otherwise all 13 pages
// would compete with near-identical metadata.
export type Section = {
  id: string;
  title: string;
  order: number;
  description: string;
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string[];
};

export const SECTIONS: Section[] = [
  {
    id: 'tallyprime-releases',
    title: 'TallyPrime Releases & Updates',
    order: 1,
    description:
      'TallyPrime release notes, version updates and safe upgrade guides. Check what is new before you update your business data.',
    seoTitle: 'TallyPrime Release Notes & Updates',
    // CHANGE: 2026-12-24 — Edit Log release / MCA audit trail lesson added to this section.
    seoDescription:
      'TallyPrime release notes and version updates in one place. See what changed in TallyPrime 7.2.1 and 7.2, and compare TallyPrime Edit Log vs regular TallyPrime.',
    keywords: [
      'tallyprime release notes',
      'tally prime latest release',
      'tallyprime update',
      'tallyprime 7.2.1',
      'tally prime 7.2.1',
      'tallyprime 7.2 release notes',
      'tally prime version update',
      'tallyprime edit log',
      'tallyprime edit log release',
      'tallyprime audit trail'
    ]
  },
  {
    id: 'fundamentals-version-transitions',
    title: 'Tally Fundamentals & Version Transitions',
    order: 2,
    description:
      'Understand Tally ERP 9 vs Tally Prime, latest version, and key considerations before upgrading.',
    // CHANGE: 2026-12-21 — section title differs from the lesson seoTitle ('Tally ERP 9 vs
    // Tally Prime') so the two URLs never share a <title>; this page also covers the upgrade path.
    seoTitle: 'Tally ERP 9 to Tally Prime Upgrade',
    seoDescription:
      'Compare Tally ERP 9 and Tally Prime, check the latest TallyPrime release and plan a safe upgrade for your business.',
    keywords: [
      'tally erp 9 vs tally prime',
      'latest version of tally prime',
      'tally upgrade',
      'tallyprime 7.2',
      // CHANGE: 2026-11-02 — two-word spelling is a separate query (see lib/seo.ts).
      'tally prime 7.2'
    ]
  },
  {
    id: 'shortcuts-cheat-sheet',
    title: 'Tally Prime Shortcuts',
    order: 2,
    // CHANGE: 2026-12-21 — the old description promised a download form that the docs layout
    // removed; the section now describes the searchable shortcut list accurately.
    description:
      'Searchable TallyPrime keyboard shortcut list for vouchers, navigation, reports, GST and printing.',
    // NOTE: keep different from the lesson seoTitle ('Tally Prime Shortcut Keys List') so the
    // section page and the lesson page never render duplicate <title> tags.
    seoTitle: 'Tally Prime Shortcut Keys',
    seoDescription:
      'Tally Prime shortcut keys in one searchable list: F1-F12, voucher keys, Alt+G Go To, navigation, reports, GST and printing. Find the key in seconds.',
    keywords: [
      'tally prime shortcut keys',
      'tally prime shortcuts',
      'tally shortcut keys',
      'shortcut keys of tally prime',
      'tally prime short cut keys',
      'tally prime shortcut keys list',
      'tally prime all shortcut keys',
      'tally keyboard shortcuts',
      'tally prime shortcut list'
    ]
  },
  {
    id: 'company-masters',
    title: 'Company Setup, Masters & Chart of Accounts',
    order: 3,
    description:
      'Step-by-step guidance to create companies, ledgers, groups and maintain clean masters.',
    seoTitle: 'Tally Company Setup & Masters',
    // CHANGE: 2026-12-24 — 2027 intent added to the section description/keywords for the
    // "best Tally settings 2027" cluster (new lesson below).
    seoDescription:
      'Create a company in TallyPrime, build clean ledgers and groups and apply the best Tally settings for 2027 with a chart of accounts that stays audit-ready.',
    keywords: [
      'how to create company in tally',
      'tally ledgers and groups',
      'tally chart of accounts',
      'tallyprime company setup',
      'ledger master in tally prime',
      'tally master',
      'ledger master',
      'best tally settings 2027',
      'tally settings for 2027'
    ]
  },
  {
    id: 'vouchers-contra',
    title: 'Vouchers, Contra & Day-to-Day Entries',
    order: 4,
    description:
      'Record transactions accurately with correct voucher types and best practices.',
    seoTitle: 'Tally Voucher Types & Contra',
    seoDescription:
      'Types of voucher in TallyPrime explained: contra, payment, receipt and journal. See which voucher to use, with real examples.',
    keywords: [
      'types of vouchers in tally',
      'types of voucher',
      'types of vouchers',
      'voucher types',
      'tally voucher types',
      'how many types of vouchers in tally',
      'types of accounting voucher',
      'contra voucher in tally',
      'tally payment entry',
      'tally journal entry'
    ]
  },
  {
    id: 'gst-compliance',
    title: 'GST in Tally Prime',
    order: 5,
    description:
      'Enable GST, configure ledgers, record Intra/Inter-State transactions and generate GST reports.',
    seoTitle: 'GST in Tally Prime',
    seoDescription:
      'Enable GST in TallyPrime, configure ledgers and rates, record intra-state and inter-state sales and generate GST reports.',
    keywords: [
      'gst in tally prime',
      'tally gst setup',
      'gstr-1 in tally',
      'tally gst reports'
    ]
  },
  {
    id: 'bank-reconciliation',
    title: 'Bank Reconciliation & Cash Management',
    order: 6,
    description:
      'Perform accurate BRS, match bank statements, and clear unreconciled entries.',
    seoTitle: 'Bank Reconciliation in Tally',
    seoDescription:
      'Reconcile bank statements in TallyPrime step by step, clear unreconciled entries and keep cash and bank books accurate.',
    keywords: [
      'bank reconciliation in tally',
      'brs in tally prime',
      'tally bank statement',
      'tally cash management'
    ]
  },
  {
    id: 'cost-centres',
    title: 'Cost Centres, Projects & Departmental Accounting',
    order: 8,
    description:
      'Track expenses by department/project for better control and profitability analysis.',
    seoTitle: 'Cost Centres in Tally Prime',
    seoDescription:
      'Set up cost centres in TallyPrime, track expenses by department or project and analyse profitability reports.',
    keywords: [
      'cost centre in tally',
      'tally prime cost centres',
      'departmental accounting tally',
      'project accounting tally'
    ]
  },
  {
    id: 'inventory',
    title: 'Inventory, BOM & Godowns',
    order: 9,
    description:
      'Manage stock items, units, godowns, batches and Bill of Materials in Tally Prime.',
    seoTitle: 'Tally Inventory & Godowns',
    seoDescription:
      'Manage stock items, units, godowns, batches and bills of materials in TallyPrime with practical examples.',
    keywords: [
      'tally inventory',
      'tally prime stock',
      'godown in tally',
      'bom in tally prime'
    ]
  },
  {
    id: 'payroll-hrms',
    title: 'Payroll, HR & Attendance',
    order: 10,
    description:
      'Configure payroll, pay structures, attendance, payslips and compliance requirements.',
    seoTitle: 'Tally Prime Payroll & HRMS',
    seoDescription:
      'Understand native payroll in TallyPrime, what an HRMS add-on covers, pay heads, attendance, payslips and compliance.',
    keywords: [
      'tally payroll',
      'tally hrms',
      'payslip in tally',
      'tally attendance'
    ]
  },
  {
    id: 'reports-analysis',
    title: 'Reports, Analysis & Audit Readiness',
    order: 11,
    description:
      'Use Tally Prime reports for financial analysis, control and year-end audit readiness.',
    seoTitle: 'Tally Prime Reports & Audit',
    seoDescription:
      'Read and use TallyPrime reports for analysis, internal controls and year-end audit readiness with a checklist.',
    keywords: [
      'tally prime reports',
      'balance sheet in tally',
      'profit and loss in tally',
      'tally audit'
    ]
  },
  {
    id: 'integration',
    title: 'Integration (Excel Power Query, XML API, ODBC)',
    order: 12,
    description:
      'Connect Tally Prime with Excel, Power Query, XML API and ODBC for automated data exchange.',
    seoTitle: 'Tally Integration: Excel & API',
    seoDescription:
      'Pull TallyPrime data into Excel with Power Query or export via XML/ODBC for dashboards and automated reports.',
    keywords: [
      'tally odbc',
      'tally xml',
      'tally excel integration',
      'tally power query'
    ]
  },
  {
    id: 'career-prep',
    title: 'Career Preparation (Interview, MCQ & Advanced)',
    order: 13,
    description:
      'Prepare for Tally interviews with structured Q&A, MCQs and practical scenarios.',
    seoTitle: 'Tally Interview Questions & MCQ',
    seoDescription:
      'Practical TallyPrime interview questions with answers, MCQs and scenarios for accountant and implementation roles.',
    keywords: [
      'tally interview questions',
      'tally prime mcq',
      'tally job interview',
      'tally accounting interview'
    ]
  },
  {
    id: 'tss-licensing-cloud',
    title: 'TSS, Licensing, Upgrades & Tally Cloud Access',
    order: 14,
    description:
      'Understand TSS, licensing, ERP 9 to Prime upgrades, Tally Cloud Access and support.',
    seoTitle: 'TSS, Licensing & Tally Cloud',
    seoDescription:
      'Check and verify TSS expiry, renew a Tally licence, upgrade ERP 9 to TallyPrime and set up Tally Cloud Access - with help from a Certified Partner.',
    keywords: [
      'tss in tally',
      'tally software services',
      'tally licence renewal',
      'tally cloud access',
      'tallycloud access',
      'tss verify',
      'verify tss',
      'tss checker',
      'tss full form'
    ]
  }
];

// CHANGE: 2026-11-24 — /tally-insights is a redirect, not a rendered page. Every breadcrumb,
// sidebar "top" link and revalidation default uses this one entry section so the retired hub
// cannot be linked again by accident.
export const INSIGHTS_ENTRY_SECTION_ID = 'tallyprime-releases';
export const INSIGHTS_ENTRY_PATH = `/tally-insights/${INSIGHTS_ENTRY_SECTION_ID}`;

// CHANGE: 2026-10-29 - 13 lesson seoTitles shortened to <=35 characters of body copy.
// WHY: seoMetadata() appends " | Sarvadnya Infotech LLP" (25 chars), so any body over 35
// rendered a <title> longer than the 60-character SERP limit. The old values also carried a
// legacy " | Tally Insights" tail that the lesson page has to strip before calling the helper -
// these replacements are written clean (no tail) so the strip is a no-op and each title is as
// short as possible. Bodies were rewritten, not truncated, and each one is deliberately
// different from its section's seoTitle so the two URLs can never share a <title>.
// Unchanged because they already fit: shortcut-keys (29+25=54), latest-version (32+25=57),
// interview-questions (34+25=59).
export const LESSONS: Lesson[] = [
  {
    id: 'tallyprime-7-2-1-release-notes',
    slug: 'tallyprime-7-2-1-release-notes',
    sectionId: 'tallyprime-releases',
    sectionTitle: 'TallyPrime Releases & Updates',
    order: 1,
    title: 'TallyPrime 7.2.1 Release Notes: What to Check Before You Update',
    intro:
      'TallyPrime 7.2.1 is the latest TallyPrime release update. Use this page to understand what to verify before updating, how to install it safely, and where to confirm the exact release details for your setup.',
    bodyMd:
      "TallyPrime 7.2.1 is a release update in the TallyPrime 7.2 line. The notes below cover the UAE e-Invoicing updates published by Tally (last updated December 18, 2026) and the India e-Invoicing update for RCM purchases and service imports. Before updating a live business, confirm the exact build and release notes for your edition, then apply the update on a backup-first plan.\n\n![TallyPrime 7.2.1 release update](/images/insights/tallyprime-7-2-1.webp)\n\n## UAE: Release 7.2.1 (Last updated December 18, 2026)\n\nTo use e-Invoicing services, you will need a TallyPrime license valid for the UAE region.\n\nTallyPrime 7.2.1 simplifies e-Invoicing setup, makes it easier to download purchase e-Invoices, and gives convenient access to registration details in TallyPrime.\n\n### Seamlessly download Purchase e-Invoices\n\n- Download Purchase e-Invoices and view them along with Purchase Return e-Invoices in an exclusive **Purchase e-Invoices** report.\n- The earlier e-Invoice report has been renamed to **Sales e-Invoices** to view them separately from Purchase e-Invoices.\n\n### Enhanced e-Invoicing setup experience\n\n- The **Enable Value Added Tax (VAT)** option under **F11 (Features)** has been renamed to **Enable Value Added Tax (VAT) and e-Invoicing**, making it easier to configure VAT and e-Invoicing requirements from a single location.\n- Specify if e-Invoicing applies to **Corporate Tax-Registered Companies**, **e-Invoice and VAT**, or **VAT only**.\n- If your company’s base currency is different from AED, specify the **Conversion rate to AED** and override it in transactions, if needed.\n- Update masters with the required **HSN Code, Description and Category of Supplies under Reverse Charge** and conveniently override them in transactions, if needed.\n\n### View e-Invoicing registration details\n\n- The earlier **Reset e-Invoicing Registration Details** option under **Alt+Z (Exchange) > All VAT Options** has been renamed to **View e-Invoicing Registration Details**.\n- You can now view and manage the e-Invoicing registration details, if required.\n\n## India: e-Invoicing for RCM Purchases & Service Imports\n\nTallyPrime now supports e-Invoice generation for purchases for unregistered dealers under RCM and IMPS.\n\nThis helps in:\n\n- Direct exchange of e-Invoices with IRP.\n- Automatic update of IRN details in vouchers, including Acknowledgement Number & Date and QR Code.\n\n| Milestone | Date |\n| :-- | :-- |\n| Voluntary e-Invoice generation available for RCM and IMPS transactions | 15-Dec-2026 |\n| e-Invoice generation mandatory for eligible purchase transactions | 1-Jan-2027 |\n\n## Safe upgrade checklist (before you update)\n\n| Check | Why it matters |\n| :-- | :-- |\n| **Exact release/build** | Confirm 7.2.1 in **F1 (Help) > About** after install so the machine is actually updated. |\n| **TSS status** | A valid TSS is required for eligible product updates and statutory releases. |\n| **TDL/add-ons** | Custom TDLs and add-ons should be tested on a copy of data before the team moves. |\n| **UAE e-Invoicing setup** | Verify VAT/e-Invoicing settings, AED conversion rate, HSN/Reverse Charge masters and registration details. |\n| **India RCM/IMPS flow** | Test RCM/IMPS purchase e-Invoice generation, IRN, acknowledgement and QR code update in vouchers. |\n| **Backup** | A readable backup is the rollback plan if a local customisation fails. |\n\n1. Take a readable backup of every company and store it outside the data folder.\n2. Note the current release from **F1 (Help) > About**.\n3. Update one computer first, not the whole network.\n4. Open TallyPrime, confirm the release shows 7.2.1, and load your company data.\n5. Validate the workflows you use: UAE VAT/e-Invoicing, Purchase/Sales e-Invoices, RCM/IMPS e-Invoices (India), GST/TDS reports and key voucher prints.\n6. Test every custom TDL/add-on on the updated machine.\n7. Roll out to other users only after the first machine matches.\n\n## Need help validating the update?\n\nAs a Tally Certified Partner, Sarvadnya Infotech can check your TSS, back up data, install the update, test TDLs and confirm UAE e-Invoicing or India RCM/IMPS outputs before your full team moves.\n\n**[Contact us for a TallyPrime update check](/contact?service=Tally%20Upgradation)**",
    // CHANGE: 2026-12-21 — title trimmed so the final <title> stays under the 60-char SERP budget.
    seoTitle: 'TallyPrime 7.2.1 Release Notes',
    seoDescription:
      'TallyPrime 7.2.1 release notes: UAE e-Invoicing updates, Purchase e-Invoices, VAT setup, registration details, India RCM/IMPS e-Invoice support and a checklist.',
    quickAnswer:
      'TallyPrime 7.2.1 (UAE notes updated Dec 18, 2026) adds UAE e-Invoicing setup/download improvements and supports India e-Invoice generation for RCM/IMPS purchases (voluntary 15-Dec-2026, mandatory 1-Jan-2027 for eligible transactions). Update after backup, TSS/TDL checks, and workflow validation.',
    relatedLinks: [
      { title: 'TallyPrime 7.2 features and upgrade steps', href: '/tally-insights/tallyprime-releases/latest-version-of-tally-prime' },
      { title: 'Tally ERP 9 vs Tally Prime', href: '/tally-insights/fundamentals-version-transitions/tally-erp9-vs-tally-prime' },
      { title: 'TSS, licensing and upgrades', href: '/tally-insights/tss-licensing-cloud/tss-licensing-upgrades-cloud' },
    ],
    keywords: [
      'tallyprime 7.2.1',
      'tally prime 7.2.1',
      'tallyprime 7.2.1 release notes',
      'tally prime 7.2.1 update',
      'tallyprime 7.2.1 uae',
      'uae e-invoicing tallyprime',
      'tallyprime purchase e-invoice uae',
      'tallyprime rcm imps e-invoice',
      'rcm e-invoice tallyprime',
      'latest tallyprime release',
      'tallyprime update'
    ],
    versionNotes: [
      {
        from: 'TallyPrime 7.2',
        to: 'TallyPrime 7.2.1',
        what: 'Latest release update',
        impact:
          'Review the official release notes for your edition, then validate GST, e-invoice/e-way bill, TDS/TCS, printing and TDLs before rolling out company-wide.',
        warnings: [
          'Take a readable backup before updating.',
          'Test custom TDL modules and add-ons on a copy of data.',
          'Confirm the installed build in F1 (Help) > About after update.'
        ]
      }
    ],
    faqs: [
      {
        q: 'What is new in TallyPrime 7.2.1 for UAE?',
        a: 'For UAE (release notes last updated Dec 18, 2026), TallyPrime 7.2.1 simplifies e-Invoicing setup, adds a dedicated Purchase e-Invoices report (and renames the earlier e-Invoice report to Sales e-Invoices), renames F11 VAT to Enable Value Added Tax (VAT) and e-Invoicing, and renames Reset e-Invoicing Registration Details to View e-Invoicing Registration Details under Alt+Z (Exchange) > All VAT Options.'
      },
      {
        q: 'Does TallyPrime 7.2.1 support RCM/IMPS purchase e-Invoices in India?',
        a: 'Yes. TallyPrime supports e-Invoice generation for purchases for unregistered dealers under RCM and IMPS, with direct IRP exchange and automatic IRN/Acknowledgement/QR details in vouchers. Tally notes voluntary availability from 15-Dec-2026 and mandatory e-Invoice generation for eligible purchase transactions from 1-Jan-2027.'
      },
      {
        q: 'How do I check if TallyPrime 7.2.1 is installed?',
        a: 'Open TallyPrime, press F1 (Help), and open About. The product information screen shows the release/build installed on that computer.'
      },
      {
        q: 'What should I do before updating to TallyPrime 7.2.1?',
        a: 'Take a readable backup, check TSS validity, test custom TDLs/add-ons, update one machine first, and verify your UAE e-Invoicing or India RCM/IMPS e-Invoice workflow, GST/TDS reports and printing before rolling out to all users.'
      }
    ],
    modulePromo: {
      title: 'Need a Safe TallyPrime Update?',
      body: 'We handle backup, update, TDL validation and post-update GST/TDS checks so your team can continue billing without surprises.',
      productUrl: '/contact?service=Tally%20Upgradation',
      badge: 'Upgrade Support'
    }
  },
  {
    id: 'tally-erp9-vs-tally-prime',
    slug: 'tally-erp9-vs-tally-prime',
    sectionId: 'fundamentals-version-transitions',
    sectionTitle: 'Tally Fundamentals & Version Transitions',
    order: 1,
    title: 'Difference Between Tally ERP 9 and Tally Prime',
    intro:
      'Understand the key difference between Tally ERP 9 and Tally Prime. Compare interface, features, usability and upgrade path for your business.',
    bodyMd:
      "Tally Prime is the modern interface built on the same trusted accounting engine that businesses have used in Tally.ERP 9. **TallyPrime 7.2** is the latest version. Both products record the same vouchers, hold the same masters and produce the same core reports, so an upgrade changes the workspace rather than the accounting.\n\n| Feature | **Tally ERP 9** | **Tally Prime (7.2)** |\n| :-- | :-- | :-- |\n| **User Interface (UI/UX)** | Traditional, function-key driven, menu-centric | Modern, clean, graphical and more intuitive |\n| **Navigation** | Mostly Gateway of Tally menus + F-keys | **Go To (Alt+G)** and **Switch To** for instant search and faster navigation |\n| **Keyboard Shortcuts** | Heavily reliant on F-keys and Alt/Ctrl combinations | More consistent and streamlined (e.g., Alt+G for Go To). Easier for new users |\n| **Reporting** | Reports via menus, more steps for customisation | Enhanced reporting via Go To with contextual options to view, filter, print/export |\n| **Printing & Exporting** | Multi-step print/export configuration | Simplified with better preview and flexible formats (PDF, Excel, JPEG) |\n| **Multi-Tasking** | Limited - usually need to close current screen | **Switch To** lets you move between tasks (e.g., voucher entry while checking a report) |\n| **Installation & Upgrade** | Standard installation, upgrades often manual | Smoother, more guided upgrade with better detection of older Tally data |\n| **Data Migration** | N/A | Seamless migration from Tally ERP 9 to Tally Prime supported in most cases |\n| **Licensing** | Legacy licensing model | Existing ERP 9 licenses can be upgraded to Tally Prime if **TSS** is active (no extra license cost in most upgrade cases) |\n\n**Similarities:** Core accounting, inventory, payroll, taxation (GST/TDS/TCS), data integrity, security and largely compatible data structure.\n\n## What has not changed\n\n- **The accounting engine.** A sale is still a sale and the trial balance still has to agree. Nothing about the way debit and credit work changes when you move.\n- **The masters.** Ledgers, groups, stock items, godowns and cost centres keep their meaning, which is why an existing company can be loaded into TallyPrime instead of being rebuilt from scratch.\n- **The report set.** Trial balance, balance sheet, profit and loss, the day book and the GST reports exist in both products.\n\n## Where the daily work differs\n\nIn Tally.ERP 9 almost every task starts from the Gateway of Tally and then moves down through menu levels. TallyPrime replaces that with Go To (**Alt+G**), one search box that reaches vouchers, masters and reports without knowing which menu they live under. **Switch To** keeps several areas open at the same time, so a report can be opened without closing the voucher that was being typed. **F3** switches between the companies already loaded, **Alt+F3** opens the company selection list, and **F1 (Help) > About** shows the exact release installed on that machine.\n\n## Licensing and TSS before you plan the move\n\nA perpetual Tally.ERP 9 licence can be upgraded to TallyPrime. Two dates decide the path a company takes:\n\n- Tally.ERP 9 **TSS renewal was discontinued for all customers from 16 August 2026**.\n- The free upgrade to TallyPrime applies where **TSS was active on or after 9 November 2020**.\n\nTSS is what carried updates, statutory releases and remote access, so an ERP 9 company that was relying on renewal has no renewal left to buy. Check your own licence status with a certified partner before planning the move, because a licence that lapsed before that date follows a different commercial path.\n\n## How an upgrade is usually done\n\n1. Take a readable backup of every company before anything is installed.\n2. Install TallyPrime on one computer only.\n3. Load the companies and compare the trial balance, the GST reports and the TDS reports with the pre-upgrade numbers.\n4. Move the rest of the network only after the first machine matches.\n5. Validate custom TDL modules and add-ons against the new release on a copy of the data.\n\n## Who should plan the move now\n\nAny business still working in Tally.ERP 9 should plan the upgrade rather than wait, because the old release no longer receives the renewal that kept it current. Teams that run custom TDL reports or add-ons should build the module validation step into the schedule, because that is the part that takes time. A single-machine business that only raises standard invoices usually completes the move in an afternoon.\n\n**Recommendation:** **Tally Prime is highly recommended for all businesses.** Moving to TallyPrime 7.2 keeps you on a release that is still supported, and the data already entered moves with you.",
    // CHANGE: 2026-11-03 — GSC 28d: 104 impressions, 0 clicks, position 5.2. Position five and
    // no clicks means the snippet failed, not the ranking; lead with the comparison users type.
    // CHANGE: 2026-12-21 — GSC 16-month report: 2,162 impressions, 5 clicks (0.23%), position 5.6.
    // "Tally ERP 9 vs Tally Prime" is the exact query shape; the description opens with the
    // "difference between" phrase users type.
    seoTitle: 'Tally ERP 9 vs Tally Prime',
    seoDescription:
      'Difference between Tally ERP 9 and Tally Prime: interface, Go To navigation, Switch To, reporting, licensing, TSS and the upgrade path, plus what stays same.',
    keywords: [
      // CHANGE: 2026-12-24 — 2027 intent keyword.
      'tally erp 9 vs tally prime 2027',
      'difference between tally erp 9 and tally prime',
      'tally prime vs tally erp 9',
      'tally erp 9 vs tally prime',
      'difference between erp 9 and tally prime',
      'upgrade tally erp 9 to tally prime'
    ],
    definitions: [
      {
        term: 'Tally ERP 9',
        definition: 'Legacy Tally platform widely used for accounting, inventory and compliance.'
      },
      {
        term: 'Tally Prime',
        definition: 'Current-generation Tally with simplified navigation, GoTo search, and enhanced user experience.'
      }
    ],
    faqs: [
      {
        q: 'What is the main difference between Tally ERP 9 and Tally Prime?',
        a: 'The main difference between Tally ERP 9 and Tally Prime is the modernised user interface with simplified navigation, GoTo search, and improved usability while retaining the same accounting engine.'
      },
      {
        q: 'Is Tally Prime better than Tally ERP 9?',
        a: 'Tally Prime offers a more user-friendly interface, faster navigation, and improved reporting. For most businesses, it is the recommended upgrade path.'
      },
      {
        q: 'Can I upgrade from ERP 9 to Prime?',
        a: 'Yes. Data migration is supported in most cases. Review TSS status and consult your Tally Certified Partner before upgrade.'
      }
    ],
    modulePromo: {
      title: 'Upgrade to TallyPrime 7.2',
      body: 'Need help assessing upgrade, TSS renewal or multi-user setup for your business? Contact us for a free consultation.',
      productUrl: '/contact?service=Tally%20Upgradation',
      badge: 'Free Consultation'
    }
  },
  {
    id: 'latest-version-of-tally-prime',
    slug: 'latest-version-of-tally-prime',
    sectionId: 'tallyprime-releases',
    sectionTitle: 'TallyPrime Releases & Updates',
    order: 2,
    title: 'TallyPrime 7.2 Release Notes: Features & Safe Upgrade',
    intro:
      'TallyPrime 7.2 is a major TallyPrime release with GST, e-invoice, TDS/TCS and printing improvements. Here is what changed in 7.2, what each update does for your team, and how to move your business onto it safely.',
    // CHANGE: 2026-10-27 — the page was two lines of text ("no data in it" per the owner) and the
    // only content was a raw-markdown CTA. The body is now the complete 7.2 page and every release
    // fact comes from the owner's own TallyPrime 7.2 artwork that ships with this site
    // (public/images/insights/tallyprime-7.2.webp): the five new features, the three benefits, and
    // the entitlement of each feature are transcribed from it — nothing about 7.2 is invented.
    // The release/build behaviour described below (F1 > About shows the release; the About screen
    // only changes once the update is installed) matches the same F1 (Help) product-information
    // screen already documented for the licence pages.
    // NOTE: written as a template literal, not a quoted string — the body is long enough that
    // quoting it would mean one unreadable line, and a stray apostrophe inside a single-quoted
    // literal silently breaks the file (the failure mode that corrupted a seed script before).
    bodyMd: `**TallyPrime 7.2** (also written Tally Prime 7.2) is a major TallyPrime release focused on compliance and day-to-day speed. If you are checking the newest update in this line, see [TallyPrime 7.2.1 release notes](/tally-insights/tallyprime-releases/tallyprime-7-2-1-release-notes).

TallyPrime 7.2 adds features that reduce manual work in GST returns, purchase order printing, e-way bill/e-invoice sessions, tobacco cess calculations and TDS filing, without changing the way you record day-to-day vouchers.

## New features in TallyPrime 7.2

| Feature | What it does |
| :-- | :-- |
| Personalized print of purchase orders | Customize and print purchase orders with personalized formats directly from your system. |
| GSTR-9 export to Excel utility | Seamlessly export annual GSTR-9 returns directly into Excel format with ease. |
| Extended login session for e-invoice / e-way bill generation | Login sessions of up to 30 days are supported for e-Invoicing and e-Way Bill, in addition to the earlier 6-hour session validity. |
| Deemed taxable value support for tobacco products | Accurate tax calculations and compliance updates specifically for tobacco products and cess. |
| TDS file now supports the latest FVU format | Fully compliant with the latest FVU formats for error-free TDS file generation and returns. |

## What each 7.2 update means for your team

- **Personalized print of purchase orders** - your purchase order layout is stored in TallyPrime, so the same format prints every time instead of being rebuilt in Word or Excel.
- **GSTR-9 export to Excel utility** - the annual return moves straight into a spreadsheet, which is what your accountant needs for reconciliation before filing.
- **Extended login session for e-invoice and e-way bill generation** - TallyPrime supports sessions of up to 30 days for these services, in addition to the earlier 6-hour validity, so frequent sign-ins no longer interrupt a dispatch schedule.
- **Deemed taxable value for tobacco products** - deemed value and cess follow the statutory rule for tobacco inside TallyPrime instead of being calculated outside it.
- **TDS file with the latest FVU format** - the TDS file is generated in the format the FVU validation utility expects, so the validation step stops failing on an old format.

## Why businesses upgrade to 7.2

| Benefit | Where it shows up in 7.2 |
| :-- | :-- |
| Better GST compliance | GSTR-9 export to Excel, deemed taxable value for tobacco, and the latest TDS FVU format |
| Save time | Purchase orders print from a saved format and e-way bills generate without a mid-day re-login |
| Reduce manual effort | Fewer spreadsheets, fewer re-typed documents and fewer validation failures |

## How to check which TallyPrime version you are on

1. Open TallyPrime.
2. Press **F1 (Help)** and open **About**. The product information screen shows the TallyPrime release you are running.
3. Compare that release with 7.2. If it shows an older release, you are not on the latest version.

The release shown on the About screen changes only when the newer build is actually installed on that machine. If it still shows an older release after an update attempt, the update has not been applied there.

## Upgrade to TallyPrime 7.2 safely

An update is quick, but the order of the steps is what protects your books:

1. Take a backup of every company you work in, and confirm the backup is readable before you start.
2. Update one computer first, then open your regular reports - trial balance, GST reports and TDS - and compare the figures with the pre-update numbers.
3. Update the other computers on the network only after the first one matches.
4. If you use custom TDL modules or Tally add-ons, have them validated against 7.2 before the rest of the team moves.

Customisation is the usual reason an update stalls. A TDL written for an older release has to be checked against the new build before it is trusted with live data, which is why we test modules on a copy of your data first.

## Need help with the upgrade?

We install and validate the update, keep your data on a verified backup, and check your GST and TDS outputs before the team goes back to work.

**[Contact us for a free consultation regarding upgrades](/contact?service=Tally%20Upgradation)**`,
    // CHANGE: 2026-11-03 — GSC 28d: 333 impressions, 2 clicks, position 9.7. The query is
    // literally "tally prime 7.2" (169 impressions, 0 clicks), so the release number now
    // leads the title instead of sitting after "Latest Version of".
    // CHANGE: 2026-12-19 — moved into the new TallyPrime Releases section and reframed as a
    // release-notes page so future versions can sit beside it without rewriting the whole hub.
    // CHANGE: 2026-12-21 — GSC 16-month report: "tally prime 7.2" carried 184 impressions and
    // 0 clicks at position 9.6. Title is trimmed to the release-notes query.
    seoTitle: 'TallyPrime 7.2 Release Notes',
    seoDescription:
      'TallyPrime 7.2 release notes: GSTR-9 export to Excel, 30-day e-invoice and e-way bill sessions, TDS FVU format, purchase order print and an upgrade checklist.',
    quickAnswer:
      'TallyPrime 7.2 (also written Tally Prime 7.2) adds purchase-order print templates, GSTR-9 data export from Annual Computation, e-invoice/e-way bill login sessions up to 30 days, TDS/TCS support for the latest FVU, and GST/tobacco deemed-taxable-value updates. For the latest 7.2.1 update notes (UAE e-Invoicing and India RCM/IMPS), see the 7.2.1 release page.',
    relatedLinks: [
      { title: 'Tally ERP 9 vs Tally Prime', href: '/tally-insights/fundamentals-version-transitions/tally-erp9-vs-tally-prime' },
      { title: 'Tally Prime shortcut keys', href: '/tally-insights/shortcuts-cheat-sheet/tally-prime-shortcuts-complete-list' },
      { title: 'TSS, licensing and cloud basics', href: '/tally-insights/tss-licensing-cloud/tss-licensing-upgrades-cloud' },
    ],
    keywords: [
      // CHANGE: 2026-12-24 — 2027 intent keywords.
      'tally prime 2027',
      'latest tallyprime 2027',
      'latest version of tally',
      'latest version of tally prime',
      'tally prime latest version',
      'tallyprime 7.2',
      'tally prime 7.2',
      'what is new in tallyprime 7.2',
      'tallyprime 7.2 features',
      'tally prime 7.2 features',
      'tallyprime 7.2 release',
      'tally prime 7.2 release',
      'tallyprime 7.2 vs tally prime 7.2'
    ],
    versionNotes: [
      {
        from: 'Previous releases',
        to: 'TallyPrime 7.2',
        what: 'Latest stable release',
        impact:
          'Better GST compliance (GSTR-9 export to Excel), personalized purchase order print, extended login sessions of up to 30 days for e-invoice and e-way bill, deemed taxable value for tobacco products and the latest FVU format for TDS files',
        warnings: [
          'Custom TDL modules may need validation against TallyPrime 7.2',
          'Add-ons should be tested on a backed-up copy of the data before upgrading',
          'Keep TSS active for smooth statutory updates'
        ]
      }
    ],
    faqs: [
      {
        // CHANGE: 2026-11-02 — naming FAQ so the page answers BOTH spellings, and the
        // FAQPage JSON-LD carries them too (the same array feeds both).
        q: 'Is it TallyPrime 7.2 or Tally Prime 7.2?',
        a: 'Both names refer to the same release. Tally writes the product name as one word, TallyPrime 7.2, while Tally Prime 7.2 is the two-word spelling most people type into search. The version, the five features and the upgrade steps are identical.'
      },
      {
        // CHANGE: 2026-12-21 — 7.2.1 shipped on 2026-12-19, so the old "7.2 is the latest"
        // answer was stale. 7.2 remains the major release whose features are listed here.
        q: 'What is the latest version of Tally Prime?',
        a: 'TallyPrime 7.2.1 is the latest release update in the TallyPrime 7.2 line (UAE e-Invoicing and India RCM/IMPS updates). TallyPrime 7.2 introduced five major features: personalized print of purchase orders, GSTR-9 export to Excel, an extended e-invoice/e-way bill login session of up to 30 days, deemed taxable value support for tobacco products, and TDS files in the latest FVU format.'
      },
      {
        q: 'What are the new features in TallyPrime 7.2?',
        a: 'TallyPrime 7.2 brings personalized print of purchase orders, a GSTR-9 export to Excel utility, extended login sessions of up to 30 days for e-invoice and e-way bill, deemed taxable value support for tobacco products with cess, and TDS file support for the latest FVU format.'
      },
      {
        q: 'How do I check which Tally Prime version I am using?',
        a: 'Open TallyPrime, press F1 (Help) and open About. The product information screen shows the release you are running. If it is older than 7.2.1, you are not on the latest release update.'
      },
      {
        q: 'What should I do before updating to TallyPrime 7.2?',
        a: 'Take a backup of every company you work in, update one computer first, and compare your trial balance, GST reports and TDS outputs with the pre-update figures before updating the rest of the network.'
      },
      {
        q: 'Do custom TDL modules need to be checked after upgrading to 7.2?',
        a: 'Yes. A custom TDL module or Tally add-on built for an older release should be validated against TallyPrime 7.2 on a copy of your data before it is used in live work.'
      }
    ],
    modulePromo: {
      title: 'Release Validation for Custom Modules',
      body: 'Our custom TDL modules are validated for compatibility. We test and adjust your modules against TallyPrime 7.2 on a copy of your data before you go live.',
      productUrl: '/modules',
      badge: 'Our Modules'
    }
  },
  {
    // CHANGE: 2026-12-24 — New explainer: TallyPrime Edit Log Release vs regular TallyPrime.
    // Facts come from the owner-supplied Tally Solutions audit-trail page content and its two
    // TallyPrime screenshots (saved as /images/insights/tally-edit-log-screen.webp and
    // tally-edit-log-reports.webp). ASCII-only; no invented rules, prices or dates.
    id: 'tallyprime-edit-log-vs-regular-tallyprime',
    slug: 'tallyprime-edit-log-vs-regular-tallyprime',
    sectionId: 'tallyprime-releases',
    sectionTitle: 'TallyPrime Releases & Updates',
    order: 3,
    title: 'TallyPrime Edit Log vs Regular TallyPrime: What Is the Difference?',
    intro:
      'The core difference between TallyPrime Edit Log (built for MCA compliance) and regular TallyPrime is whether the edit log feature can be turned off. Here is the complete comparison, what the edit log tracks, who needs which release and how to enable it.',
    bodyMd: `The core difference between **TallyPrime Edit Log** and **regular TallyPrime** is simple: in the TallyPrime Edit Log Release the edit log is enabled by default and cannot be disabled, while in regular TallyPrime the edit log is off by default and can be turned on or off whenever the business needs it. Everything else - accounting, inventory, GST, payroll and reporting - is identical.

This guide explains what TallyPrime's edit log (audit trail) does, the MCA audit trail rule, the exact difference between the two releases, who needs which one, how to enable the edit log, and what changes when you migrate.

## What is the edit log (audit trail) in TallyPrime?

TallyPrime's edit log feature maintains the edit logs for each transaction along with the date and time of each change. It also records the user name who initiated the change and tracks deleted transactions.

The edit log is not limited to transactions. It tracks changes made to:

- Accounting ledgers
- Accounting groups
- Stock item masters
- Company masters

You can track a modified transaction from reports and compare it with the previous version to see exactly which elements were changed.

![TallyPrime Edit Log screen showing Version, Activity, Username and Date & Time for a voucher](/images/insights/tally-edit-log-screen.webp)

## Example 1: Reading a TallyPrime Edit Log table

The screenshot above shows a real Edit Log table for one voucher. Read it from the bottom up:

- **Version 1 - Created** by user-1 on 10-Mar-22 at 10:34
- **Version 2 - Altered** by user-2 on 10-Mar-22 at 10:35
- **Version 3 - Altered** by Admin on 10-Mar-22 at 10:36
- **Version 4 - Deleted** by Admin on 10-Mar-22 at 10:56

In one screen you can see who created the voucher, who altered it twice, who deleted it, and the exact date and time of every action.

## Edit log reports: filter altered and deleted transactions

All the reports such as Day Book and voucher registers are enhanced with an option to filter and sort edited and deleted transactions quickly. In the report details screen, **Type of Vouchers** lets you choose between:

- All Vouchers (Altered & Non-Altered)
- Altered Vouchers
- Non-Altered Vouchers

![TallyPrime report details filter showing All Vouchers, Altered Vouchers and Non-Altered Vouchers](/images/insights/tally-edit-log-reports.webp)

That filter turns an audit question such as "which invoices were changed after billing?" into a short list you can review immediately.

## The MCA audit trail requirement in accounting software

The Ministry of Corporate Affairs (MCA) issued a notification that seeks to bring the audit trail rule into accounting software. The mandate to maintain an edit log in accounting software was initially planned for April 2022, but it was deferred. Starting from **1st April 2023**, companies under the purview of MCA using accounting software to maintain books of accounts must have an audit trail feature comprising of:

- Create an edit log of every transaction with changes made in the books of account
- Capture the date details when such changes (edits) are made
- Ensure the software's edit trail cannot be disabled

Under MCA rules, using accounting software where the audit trail can be disabled is a violation for MCA-governed companies.

## TallyPrime Edit Log vs regular TallyPrime: the exact difference

Given the audit trail requirements from MCA, Tally released **TallyPrime Edit Log Release** with the edit log feature enabled by default and no option to disable it. Regular TallyPrime keeps the choice with the business.

| Difference | TallyPrime Edit Log Release | Regular TallyPrime |
| :-- | :-- | :-- |
| Features and capabilities | Same | Same |
| Edit log enabled by default | Yes, enabled by default from the moment data is created or migrated | No, the user can enable the feature whenever the business needs it |
| Disabling the edit log | No option to disable the edit log | Businesses can disable the feature when not required |
| MCA compliance | Fully compliant with the MCA Audit Trail mandate (effective 1 April 2023) | Not compliant for MCA-governed companies because the log can be switched off |
| Primary use case | Statutory compliance for companies governed by MCA | Internal control, management review and intermittent tracking for non-MCA businesses |
| License and pricing | Uses the exact same TallyPrime license at no extra software cost | Standard TallyPrime license |

## Which entity needs which version?

**Use TallyPrime Edit Log if:** your business is regulated by the MCA. This includes Private Limited Companies, Public Limited Companies, One Person Companies (OPCs), Section 8 (Not-for-Profit) Companies, Government Companies and Nidhi Companies. Under MCA rules, using accounting software where the audit trail can be disabled is a violation.

**Use regular TallyPrime if:** your business is exempt from the MCA audit trail rules - such as a Sole Proprietorship, Partnership Firm or Limited Liability Partnership (LLP) - and you want the flexibility to track changes internally without permanently locking the feature on.

## Example 2: A private limited company changes a sales invoice after filing

A private limited company (MCA-governed) runs TallyPrime Edit Log Release. After the GST return is filed, an accountant alters the value on a sales invoice. Because the edit log cannot be disabled, TallyPrime records a new version with the user name, date and time, and keeps the previous version for comparison. When the auditor asks what changed, the team opens the voucher's Edit Log, compares the versions and filters Altered Vouchers in the Day Book. No one can switch the trail off to hide the change.

## Example 3: An LLP enables the edit log only when needed

An LLP is outside the MCA audit trail mandate and uses regular TallyPrime. During an internal review, the partners want to see who changed a ledger's credit period or deleted a stock item. They enable the edit log, review the version history and report filters, and can disable it again when the review is over. They keep the same accounting and reporting features throughout.

## How to manage the audit trail in TallyPrime

Managing the audit trail in TallyPrime is simple. You do not need to do anything to manage it in the Edit Log release:

1. Download and install the latest **TallyPrime Edit Log Release** (required if your company is under MCA's purview, or if you want the log always on by default).
2. Load your company data.
3. That is it. Any edits or changes are captured automatically and tracked in the logs.

If you use regular TallyPrime and want to maintain an edit log for internal purposes or view logs intermittently:

1. Download and install the latest release of TallyPrime.
2. Load company data.
3. Press **Alt+K** (Company Menu) > **Alter**.
4. Press **F12** (Configure) > enable **Set Edit Log Applicability**.
5. Set **Enable Edit Log** to **Yes** in the company alteration screen.
6. If you are creating a new company, follow the steps from the F12 configuration onwards.

## Key operational notes before you migrate

- **What is tracked:** both versions record the creation, alteration and deletion of vouchers (transactions) and masters (ledgers, stock items and groups), capturing the username, date, timestamp and version-by-version differences.
- **Data size:** every modification creates a new version history, so company data size grows faster with frequent edits. Plan backups and periodic review accordingly.
- **Voucher numbering:** if you migrate to TallyPrime Edit Log, automatic voucher numbering automatically switches to **Automatic (Manual Override)** so that inserting or deleting a backdated voucher does not trigger cascading edit logs across subsequent vouchers.

## Which one should you use?

- If your business needs to track all activities for better internal control or statutory requirements such as the Audit Trail mandated by MCA, India, use **TallyPrime Edit Log Release**.
- If you want to maintain trails for internal audit purposes or view logs intermittently, you can use the edit log feature in **regular TallyPrime** in your day-to-day business operations.

## Frequently asked questions

**What is the difference between TallyPrime Edit Log and regular TallyPrime?**
TallyPrime Edit Log has the edit log enabled by default with no option to disable it. Regular TallyPrime has the edit log off by default and lets you enable or disable it when needed. All features and capabilities are the same, and both use the same TallyPrime license at no extra software cost.

**Who needs TallyPrime Edit Log?**
Companies governed by the MCA need it for audit trail compliance: Private Limited Companies, Public Limited Companies, One Person Companies (OPCs), Section 8 (Not-for-Profit) Companies, Government Companies and Nidhi Companies. Sole Proprietorships, Partnership Firms and LLPs are outside the MCA mandate and can use regular TallyPrime or choose the Edit Log release.

**How do I enable the edit log in TallyPrime?**
In regular TallyPrime: Alt+K (Company) > Alter, press F12 (Configure), enable Set Edit Log Applicability, then set Enable Edit Log to Yes. In the TallyPrime Edit Log Release it is already enabled and cannot be disabled.

**Can I disable the edit log in TallyPrime Edit Log Release?**
No. The TallyPrime Edit Log Release has no option to disable the edit log. Regular TallyPrime lets businesses disable the feature when not required.

**What happens to voucher numbering when I move to TallyPrime Edit Log?**
Automatic voucher numbering switches to Automatic (Manual Override) so inserting or deleting a backdated voucher does not create cascading edit logs across later vouchers. Company data also grows faster because each modification keeps a new version.

## Need help choosing or migrating?

As a Tally Certified Partner since 2008, Sarvadnya Infotech helps MCA-governed companies move to TallyPrime Edit Log Release, configure the audit trail and validate company data after migration.

**[Talk to our team about TallyPrime Edit Log](/contact?service=Tally%20Upgradation)**`,
    seoTitle: 'TallyPrime Edit Log vs TallyPrime',
    seoDescription:
      'TallyPrime Edit Log vs regular TallyPrime: Edit Log keeps the audit trail on with no disable option for MCA compliance; standard TallyPrime can toggle it.',
    quickAnswer:
      'The core difference is whether the edit log can be turned off. TallyPrime Edit Log Release is enabled by default with no option to disable, for MCA audit trail compliance from 1 April 2023. Regular TallyPrime has the edit log off by default and lets you enable or disable it when needed.',
    keywords: [
      'tallyprime edit log vs tallyprime',
      'tallyprime edit log vs regular tallyprime',
      'difference between tallyprime edit log and tallyprime',
      'tallyprime edit log release',
      'edit log in tallyprime',
      'audit trail in tallyprime',
      'mca audit trail tallyprime',
      'how to enable edit log in tallyprime',
      'tally edit log report',
      'tallyprime audit trail'
    ],
    faqs: [
      {
        q: 'What is the difference between TallyPrime Edit Log and regular TallyPrime?',
        a: 'TallyPrime Edit Log has the edit log enabled by default with no option to disable it. Regular TallyPrime has the edit log off by default and lets you enable or disable it when needed. All features and capabilities are the same, and both use the same TallyPrime license at no extra software cost.'
      },
      {
        q: 'Who needs TallyPrime Edit Log?',
        a: 'Companies governed by the MCA need it for audit trail compliance: Private Limited Companies, Public Limited Companies, One Person Companies (OPCs), Section 8 (Not-for-Profit) Companies, Government Companies and Nidhi Companies. Sole Proprietorships, Partnership Firms and LLPs are outside the MCA mandate and can use regular TallyPrime or choose the Edit Log release.'
      },
      {
        q: 'How do I enable the edit log in TallyPrime?',
        a: 'In regular TallyPrime: Alt+K (Company) > Alter, press F12 (Configure), enable Set Edit Log Applicability, then set Enable Edit Log to Yes. In the TallyPrime Edit Log Release it is already enabled and cannot be disabled.'
      },
      {
        q: 'Can I disable the edit log in TallyPrime Edit Log Release?',
        a: 'No. The TallyPrime Edit Log Release has no option to disable the edit log. Regular TallyPrime lets businesses disable the feature when not required.'
      },
      {
        q: 'What happens to voucher numbering when I move to TallyPrime Edit Log?',
        a: 'Automatic voucher numbering switches to Automatic (Manual Override) so inserting or deleting a backdated voucher does not create cascading edit logs across later vouchers. Company data also grows faster because each modification keeps a new version.'
      }
    ],
    relatedLinks: [
      { title: 'TallyPrime 7.2.1 release notes', href: '/tally-insights/tallyprime-releases/tallyprime-7-2-1-release-notes' },
      { title: 'TallyPrime 7.2 release notes', href: '/tally-insights/tallyprime-releases/latest-version-of-tally-prime' },
      { title: 'How to lock data in TallyPrime', href: '/news/how-to-lock-data-in-tallyprime' },
      { title: 'TallyPrime reports and audit readiness', href: '/tally-insights/reports-analysis/tally-reports-analysis' }
    ],
    modulePromo: {
      title: 'Need Help Choosing the Right TallyPrime Release?',
      body: 'We help MCA-governed companies move to TallyPrime Edit Log, configure the audit trail and validate company data after migration.',
      productUrl: '/contact?service=Tally%20Upgradation',
      badge: 'Audit Trail Setup'
    }
  },
  {
    id: 'tally-prime-shortcuts-complete-list',
    slug: 'tally-prime-shortcuts-complete-list',
    sectionId: 'shortcuts-cheat-sheet',
    sectionTitle: 'Tally Prime Shortcuts',
    order: 1,
    // CHANGE: 2026-12-24 — 2027 framing added (seoTitle stays query-matched; slug unchanged).
    title: 'Tally Prime Shortcut Keys: Complete List for 2027',
    intro:
      'This is the complete Tally Prime shortcut keys list for TallyPrime 7.2: F1 to F12 function keys, voucher keys, navigation, report shortcuts and a printable cheat sheet to speed up data entry.',
    bodyMd:
      "Shortcut keys in TallyPrime are primarily used to simplify the recording of transactions, navigation, and reporting. They help you work faster without relying heavily on the mouse.\n\n## Function Keys F1 to F12 in TallyPrime\n| Key | What it does |\n| :-- | :-- |\n| F1 | Help / contextual TallyHelp for the screen you are on |\n| F2 | Change the date of voucher entry, or the date/period of a report |\n| F3 | Switch to another open company |\n| F4 | Contra voucher |\n| F5 | Payment voucher |\n| F6 | Receipt voucher |\n| F7 | Journal voucher |\n| F8 | Sales voucher |\n| F9 | Purchase voucher |\n| F10 | List of all voucher types |\n| F11 | Company Features screen |\n| F12 | Configuration for the current report/view |\n\n## Hidden/Essential Keys\n| Action | Shortcut Key |\n| :-- | :-- |\n| Go back to previous screen / close current screen | Esc |\n| Remove input provided/selected for a field | Backspace |\n| Open Company Features screen | F11 |\n| Move between fields/menus/lines/columns | Arrow Keys, Tab / Shift+Tab, Up/Down, Left/Right |\n| Move to beginning/end of text or list | Home / End / PgUp / PgDn |\n| Move to first/last field or line | Ctrl+Home / Ctrl+End |\n| Accept or save a screen | Ctrl+A |\n| Expand or collapse group in a table | Alt+Enter |\n| Rewrite data | Ctrl+Alt+R |\n| Quit the application | Alt+F4 |\n| View build information / TDL/Add-on details | Ctrl+Alt+B / Ctrl+Alt+T |\n| Open or hide calculator panel | Ctrl+N |\n| Exit a screen or application | Ctrl+Q |\n\n## Navigation in TallyPrime\n| Action | Shortcut Key |\n| :-- | :-- |\n| Go To (search & jump to masters/reports/vouchers) | Alt+G |\n| Switch To (move between tasks without losing context) | Ctrl+G |\n| Open Company menu | Alt+K |\n| Switch to another company / Open another company / Shut company | F3 / Alt+F3 / Ctrl+F3 |\n| Change date/period for voucher entry or reports | F2 / Alt+F2 |\n| Configuration (applicable for current report/view) | F12 |\n| Help / Contextual TallyHelp | F1 / Ctrl+F1 |\n| Change display language / data entry language | Ctrl+K / Ctrl+W |\n| Import / Export / Print / Email menus | Alt+O / Alt+E / Alt+P / Alt+M |\n\n## Voucher Shortcuts\n| Voucher Type | Shortcut Key |\n| :-- | :-- |\n| Contra Voucher | F4 |\n| Payment Voucher | F5 |\n| Receipt Voucher | F6 |\n| Journal Voucher | F7 |\n| Sales Voucher | F8 |\n| Purchase Voucher | F9 |\n| Credit Note | Alt+F6 |\n| Debit Note | Alt+F5 |\n| Stock Journal | Alt+F7 |\n| Physical Stock | Ctrl+F7 |\n| Delivery Note | Alt+F8 |\n| Receipt Note | Alt+F9 |\n| Sales Order / Purchase Order | Ctrl+F8 / Ctrl+F9 |\n| Rejection In / Rejection Out | Ctrl+F6 / Ctrl+F5 |\n| Payroll Voucher | Ctrl+F4 |\n| List of all vouchers | F10 |\n\n## Voucher Operations\n| Action | Shortcut Key |\n| :-- | :-- |\n| Create master on-the-fly | Alt+C |\n| Open calculator panel (from amount field) | Alt+C |\n| Retrieve narration from previous ledger / previous voucher | Alt+R / Ctrl+R |\n| Delete voucher/transaction | Alt+D |\n| Cancel voucher | Alt+X |\n| Remove item/ledger line | Ctrl+D |\n| Mark as Optional / Post-Dated | Ctrl+L / Ctrl+T |\n| Autofill details | Ctrl+F |\n| Change voucher mode | Ctrl+H |\n| Open Stock Query for selected stock item | Alt+S |\n| Copy/Paste from input field | Ctrl+C / Ctrl+V (or Ctrl+Alt+C / Ctrl+Alt+V) |\n\n## Report Shortcuts\n| Action | Shortcut Key |\n| :-- | :-- |\n| Detailed/Condensed view | Alt+F1 / Alt+F5 |\n| Drill down from a line | Enter |\n| Insert/Add voucher in report / Create entry by duplicating | Alt+I / Alt+A / Alt+2 |\n| Delete/Cancel voucher from report / Remove entry | Alt+D / Alt+X / Ctrl+R |\n| Hide/Show details / Unhide lines | Alt+T / Alt+U / Ctrl+U |\n| Expand/Collapse information | Shift+Enter / Alt+Enter |\n| Alter master during voucher entry or from drill-down | Ctrl+Enter |\n| Select/Deselect lines / Range selection / Select all / Invert selection | Spacebar / Shift+Spacebar / Shift+Up/Down / Ctrl+Spacebar / Ctrl+Shift+Home/End / Ctrl+Alt+I |\n| Add/Alter/Delete/Auto-repeat columns | Alt+C / Alt+A / Alt+D / Alt+N |\n| Filter / Conditional filter / Exception reports | Alt+F12 / Ctrl+F12 / Ctrl+J |\n| Change view / Navigate to Voucher View | Ctrl+H / Ctrl+B |\n\n## Import/Export/Print/Email\n| Action | Shortcut Key |\n| :-- | :-- |\n| Print / Export / Email current voucher or report | Ctrl+P / Ctrl+E / Ctrl+M |\n\nTip: In TallyPrime 7.2, use Alt+G (Go To) as your fastest way to discover and jump to any action, report or master from anywhere. Use the searchable table on this page to quickly find the shortcut you need.",
    // CHANGE: 2026-11-03 — GSC 28d: 708 impressions, 0 clicks, position 9.8 (the largest
    // zero-click page on the site). Impressions come from long-tail shortcut queries
    // ("tally shortcut keys", "delivery note shortcut key in tally"), so the title now says
    // "shortcut keys" in the order people type it and names what the page actually is.
    // CHANGE: 2026-11-03 — same page, same facts, re-pointed at the actual query set. GSC
    // shows 60+ long-tail queries under this one page and they are overwhelmingly
    // "<key> is used for in tally" and "F1 to F12" shapes. "The Complete List" said nothing a
    // searcher typed; "Complete F1-F12 List" matches "tally function keys", "tally keys name",
    // "complete shortcut keys" and "what is f1, f2 ... f12 in tally" at once.
    // CHANGE: 2026-11-24 — GSC 28d: 11,254 impressions but only 15 clicks (0.13%). The
    // old "Complete F1-F12 List" promised more than the page showed and pushed the title over
    // the SERP budget once the brand suffix is appended. This names the exact query shape.
    // CHANGE: 2026-12-21 — GSC 16-month report: 42,097 impressions, 100 clicks (0.24%), position 7.2.
    // The query cluster is "tally prime shortcut keys" (674), "tally shortcut keys" (466),
    // "tally prime shortcut keys pdf" and "sales voucher shortcut key". The title keeps the exact
    // query and the description now names the PDF/cheat-sheet intent and the shortcut keys.
    seoTitle: 'Tally Prime Shortcut Keys List',
    seoDescription:
      'Tally Prime shortcut keys list: F1-F12 function keys, voucher keys F4-F9, Alt+F5 to Alt+F9 notes, Alt+G Go To, Ctrl+N calculator and a printable PDF.',
    quickAnswer:
      'Use F1-F12 for the main TallyPrime actions: F1 Help, F2 Date, F3 Company, F4 Contra, F5 Payment, F6 Receipt, F7 Journal, F8 Sales, F9 Purchase, F10 Voucher Types, F11 Features and F12 Configuration. Alt+G opens Go To, Alt+F8 is Delivery Note and Ctrl+N opens the calculator.',
    relatedLinks: [
      { title: 'Voucher types and their shortcut keys', href: '/tally-insights/vouchers-contra/vouchers-types-contra' },
      { title: 'Create a company in Tally Prime', href: '/tally-insights/company-masters/how-to-create-company-in-tally' },
      { title: 'TallyPrime 7.2 features and upgrade steps', href: '/tally-insights/tallyprime-releases/latest-version-of-tally-prime' },
    ],
    keywords: [
      // CHANGE: 2026-12-24 — 2027 intent keywords.
      'tally prime shortcut keys 2027',
      'tally shortcut keys 2027',
      'tally prime shortcut keys pdf',
      'tally prime shortcut keys list pdf',
      'tally shortcut keys list pdf',
      'tally shortcuts',
      'sales voucher shortcut key',
      'in tally what is the shortcut for sales voucher',
      'tally calculator shortcut',
      'how to open calculator in tally',
      'shut company shortcut key in tally',
      'shortcut key to delete company in tally',
      'shortcut key to create ledger in tally',
      'how to delete a ledger in tally shortcut',
      'shortcut for payment voucher in tally',
      'alt f12 in tally',
      'alt+g in tally prime',
      // CHANGE: 2026-11-03 — the exact strings from the 4-31 Oct GSC export, so the page
      // stops relying on Google connecting "cheat sheet" to "shortcut key". Every one of
      // these is now answered on the page (tables + FAQ), nothing is listed that the page
      // does not answer.
      'tally shortcut keys',
      'tally prime shortcut keys',
      'tally prime short cut keys',
      'shortcut keys of tally prime',
      'tally prime shortcut keys list',
      'tally prime all shortcut keys',
      'tally all shortcut keys',
      'tally function keys',
      'tally keys name',
      'delivery note shortcut key in tally',
      'receipt note shortcut key in tally prime',
      'contra voucher shortcut key',
      'payment voucher shortcut key',
      'tally prime narration shortcut key',
      'shortcut key for narration in tally prime',
      'tally unhide shortcut key',
      'duplicate entry shortcut key in tally prime',
      'stock query shortcut key in tally prime',
      'tally prime copy paste shortcut key',
      'alt f7 is used for in tally',
      'alt f6 in tally',
      'alt f8 is used for in tally',
      'alt f2 in tally',
      'ctrl f8 shortcut key is used for in tally',
      'sales order in tally prime shortcut keys',
      'shortcut to create ledger in tally',
      'company create in tally shortcut keys',
      'tally prime rewrite shortcut key',
      'how to open calculator in tally prime'
    ],
    // CHANGE: 2026-10-26 — factual audit against Tally Solutions' official keyboard-shortcut
    // reference (help.tallysolutions.com). Five entries were WRONG and are corrected here:
    //   Alt+F2 was labelled "Change Date"        -> F2 is the date/period key; Alt+F2 changes
    //                                               the period of the company.
    //   Alt+F3 was labelled "Company Info Menu"   -> Alt+K opens the Company menu; Alt+F3 selects
    //                                               and opens another company.
    //   Alt+F12 was labelled "Advanced Config"    -> Alt+F12 filters data in a report.
    //   Ctrl+F8 was labelled "Credit Note"        -> Ctrl+F8 opens Sales Order (Credit Note = Alt+F6).
    //   Ctrl+F9 was labelled "Debit Note"         -> Ctrl+F9 opens Purchase Order (Debit Note = Alt+F5).
    // Missing essentials (Ctrl+G, Alt+K, F2, F3, Ctrl+F3, Alt+F6, Alt+F5, Ctrl+F4, Ctrl+N) added
    // so this quick-reference table covers the same keys the tables above teach.
    shortcuts: [
      { keys: 'Alt+G', action: 'Go To - search and jump to any menu, report, ledger or voucher' },
      { keys: 'Ctrl+G', action: 'Switch To - move between open tasks without losing context' },
      { keys: 'Alt+K', action: 'Company menu (create / alter / select / shut / delete company)' },
      { keys: 'Alt+C', action: 'Create master on-the-fly' },
      { keys: 'Ctrl+A', action: 'Accept / save the current screen' },
      { keys: 'Esc', action: 'Cancel / go back to the previous screen' },
      { keys: 'Ctrl+Q', action: 'Exit the screen or quit TallyPrime' },
      { keys: 'F2', action: 'Change the date of voucher entry or the report date/period' },
      { keys: 'Alt+F2', action: 'Change the period of the company' },
      { keys: 'F3', action: 'Switch to another open company' },
      { keys: 'Alt+F3', action: 'Select and open another company' },
      { keys: 'Ctrl+F3', action: 'Shut the currently loaded companies' },
      { keys: 'Ctrl+N', action: 'Open or hide the calculator panel' },
      { keys: 'F11', action: 'Company Features' },
      { keys: 'F12', action: 'Configure (current report/view)' },
      { keys: 'Alt+F12', action: 'Filter data in a report' },
      { keys: 'F4', action: 'Contra Voucher' },
      { keys: 'F5', action: 'Payment Voucher' },
      { keys: 'F6', action: 'Receipt Voucher' },
      { keys: 'F7', action: 'Journal Voucher' },
      { keys: 'F8', action: 'Sales Voucher' },
      { keys: 'F9', action: 'Purchase Voucher' },
      { keys: 'Alt+F6', action: 'Credit Note Voucher' },
      { keys: 'Alt+F5', action: 'Debit Note Voucher' },
      { keys: 'Ctrl+F8', action: 'Sales Order Voucher' },
      { keys: 'Ctrl+F9', action: 'Purchase Order Voucher' },
      { keys: 'Ctrl+F4', action: 'Payroll Voucher' },
      // CHANGE: 2026-11-03 — the queries that dominate this page name these keys directly
      // (delivery note, receipt note, stock journal, duplicate entry, narration, unhide,
      // stock query). They were in the tables above but missing from this quick reference,
      // which is the block most likely to be lifted into a featured snippet.
      { keys: 'Alt+F7', action: 'Stock Journal Voucher' },
      { keys: 'Alt+F8', action: 'Delivery Note Voucher' },
      { keys: 'Alt+F9', action: 'Receipt Note Voucher' },
      { keys: 'Ctrl+F7', action: 'Physical Stock Voucher' },
      { keys: 'Ctrl+F6', action: 'Rejection In Voucher' },
      { keys: 'Ctrl+F5', action: 'Rejection Out Voucher' },
      { keys: 'F10', action: 'List of all voucher types' },
      { keys: 'Alt+2', action: 'Create entry by duplicating in a report' },
      { keys: 'Alt+R', action: 'Retrieve narration from the previous ledger/voucher' },
      { keys: 'Alt+S', action: 'Stock Query for the selected stock item' },
      { keys: 'Alt+T / Alt+U', action: 'Hide/Show details, unhide lines in a report' },
      { keys: 'F1', action: 'Help / contextual TallyHelp' }
    ],
    faqs: [
      {
        q: 'What is the shortcut key to create a ledger in Tally Prime?',
        a: 'In Tally Prime, you can create a ledger on-the-fly using Alt+C from most screens, or go to Gateway of Tally > Create > Ledger. Using Alt+G (Go To) and searching "Create Ledger" is the fastest way in TallyPrime 7.2.'
      },
      {
        q: 'What is the shortcut key to delete a ledger in Tally Prime?',
        a: 'Select the ledger from the list and press Alt+D to delete (where deletion is allowed). Some system/default ledgers cannot be deleted. For exact context, check the screen prompt or refer to the printable cheat sheet below.'
      },
      {
        q: 'What is the shortcut for a Payment voucher in Tally Prime?',
        a: 'Use F5 from the Accounting Vouchers screen to open a Payment Voucher. You can also use Alt+G (Go To) and search "Payment Voucher".'
      },
      {
        q: 'What is the sales voucher shortcut key in Tally Prime?',
        a: 'F8 opens the Sales voucher. The matching purchase voucher is F9, and the other plain function-key vouchers are F4 Contra, F5 Payment, F6 Receipt and F7 Journal.'
      },
      {
        q: 'How do I shut a company in Tally Prime?',
        a: 'Press Alt+K (Company) > Shut Company and select the company, or press Ctrl+F3 to shut every loaded company at once. F3 only switches between companies that are already open.'
      },
      {
        q: 'How is navigation different in TallyPrime 7.2 vs Tally ERP 9?',
        a: 'TallyPrime 7.2 uses Alt+G (Go To) to search and jump to any report, master or voucher from anywhere, and Switch To to move between tasks without losing context. This is far faster than menu-hopping in Tally ERP 9.'
      },
      {
        // CHANGE: 2026-11-24 — the docs layout no longer renders a download form, so the old
        // "PDF below" answer pointed at a missing asset. The tables above are the source of
        // truth and the browser's own Print command produces the printable copy.
        q: 'Where can I find a printable Tally Prime shortcut keys PDF?',
        a: 'The complete F1-F12 and voucher-key list is in the tables above. Use your browser Print command to save this page as a PDF; no separate download or form is needed.'
      },
      // CHANGE: 2026-11-03 — GSC long-tail pass. The 60 queries below the head term are all
      // "what is <key> used for" or "shortcut key for <document>" shapes, and the page already
      // answered every one of them in the tables above - it just never said so in a sentence
      // Google could lift into a snippet. Each answer restates a key mapping from those tables;
      // no new shortcut is introduced, and nothing here is a claim about Tally's behaviour.
      {
        q: 'What is Alt+F7 used for in Tally?',
        a: 'Alt+F7 opens the Stock Journal voucher. The plain function keys F4 to F9 are the regular voucher types (Contra, Payment, Receipt, Journal, Sales, Purchase); the Alt+F combinations open the rest: Alt+F5 Debit Note, Alt+F6 Credit Note, Alt+F7 Stock Journal, Alt+F8 Delivery Note, Alt+F9 Receipt Note.'
      },
      {
        q: 'What is Alt+F6 used for in Tally?',
        a: 'Alt+F6 opens the Credit Note voucher. The matching Debit Note is Alt+F5.'
      },
      {
        q: 'What is Alt+F8 used for in Tally?',
        a: 'Alt+F8 opens the Delivery Note voucher. Receipt Note, the inward counterpart, is Alt+F9, and Physical Stock is Ctrl+F7.'
      },
      {
        q: 'What is the delivery note shortcut key in Tally Prime?',
        a: 'Alt+F8. From any screen press Alt+F8 to open the Delivery Note voucher, the same way F8 opens the Sales voucher.'
      },
      {
        q: 'What is the receipt note shortcut key in Tally Prime?',
        a: 'Alt+F9. Receipt Note sits next to Alt+F8 Delivery Note, Ctrl+F7 Physical Stock and Alt+F7 Stock Journal.'
      },
      {
        q: 'What is the contra voucher shortcut key in Tally Prime?',
        a: 'F4. Contra is the first of the six plain function-key vouchers: F4 Contra, F5 Payment, F6 Receipt, F7 Journal, F8 Sales, F9 Purchase.'
      },
      {
        q: 'What is the narration shortcut in Tally Prime?',
        a: 'Alt+R retrieves the narration used on the previous ledger or voucher so you do not retype it; Ctrl+R retrieves the previous ledger. Both are listed under Voucher Operations above.'
      },
      {
        q: 'What is the unhide shortcut key in Tally Prime?',
        a: 'Alt+U unhides the lines you hid in a report, Alt+T toggles Hide/Show details, and Ctrl+U is the report-level unhide. The hide and unhide keys are on the same row of the Report Shortcuts table above.'
      },
      {
        q: 'What is the duplicate entry shortcut key in Tally Prime?',
        a: 'Alt+2 creates an entry by duplicating an existing one in a report. Alt+I and Alt+A insert or add a voucher from the same screen.'
      },
      {
        q: 'What is the stock query shortcut key in Tally Prime?',
        a: 'Alt+S opens the Stock Query for the stock item selected on the screen.'
      },
      {
        q: 'What is Ctrl+F8 used for in Tally?',
        a: 'Ctrl+F8 opens the Sales Order voucher and Ctrl+F9 opens Purchase Order. Do not confuse them with F8 (Sales voucher) or Alt+F8 (Delivery Note) - the Ctrl and Alt prefixes are different vouchers.'
      },
      {
        q: 'Which keys are in the sales order cycle in Tally Prime?',
        a: 'Sales Order Ctrl+F8, Delivery Note Alt+F8, Rejection In Ctrl+F6, Sales voucher F8. Ctrl+F7 is Physical Stock, not a rejection, so a pair that maps Ctrl+F7 to Rejection In is the incorrect one in that question.'
      },
      {
        q: 'What is Alt+F2 and Alt+F3 used for in Tally?',
        a: 'Alt+F2 changes the period of the company. Alt+F3 selects and opens another company. F2 is the date key for voucher entry and reports, F3 switches between already-open companies, and Ctrl+F3 shuts the loaded companies.'
      },
      {
        q: 'What is Alt+K used for in Tally?',
        a: 'Alt+K opens the Company menu - create, alter, select, shut or delete a company. Alt+F3 opens another company directly, and F11 opens Company Features.'
      },
      {
        q: 'What is the shortcut key for company features in Tally Prime?',
        a: 'F11 opens Company Features. F12 opens Configure for the report or view you are currently on.'
      },
      {
        q: 'What is Ctrl+A in Tally?',
        a: 'Ctrl+A accepts or saves the current screen. Esc cancels and goes back to the previous screen.'
      },
      {
        q: 'Which keys copy and paste in Tally Prime?',
        a: 'Ctrl+C and Ctrl+V from an input field, or Ctrl+Alt+C and Ctrl+Alt+V where the plain combination is already taken by the screen.'
      },
      {
        q: 'What is the rewrite shortcut key in Tally Prime?',
        a: 'Ctrl+Alt+R rewrites data. Ctrl+Alt+B shows build information and Ctrl+Alt+T shows TDL/add-on details.'
      },
      {
        q: 'How do I open the calculator in Tally Prime?',
        a: 'Ctrl+N opens or hides the calculator panel. From an amount field, Alt+C also opens it. A cloud or remote TallyPrime session uses exactly the same keys, because you are typing into TallyPrime itself rather than into a browser page.'
      }
    ],
    leadMagnet: {
      id: 'lm-shortcuts',
      title: 'Tally Prime Shortcuts Cheat-Sheet (Printable PDF)',
      description: 'Concise printable list of essential shortcuts for faster Tally Prime data entry.',
      type: 'pdf',
      downloadPath: '/downloads/tally-prime-shortcuts-cheatsheet.pdf',
      requiresLead: true,
      fields: ['name', 'email', 'phone'],
      ctaText: 'Download Cheat-Sheet'
    },
    modulePromo: {
      title: 'Boost Team Productivity',
      body: 'Need multi-user setup or faster workflows for larger teams? Explore Tally Gold/Server for optimal performance.',
      productUrl: '/products/gold',
      badge: 'Recommended'
    }
  },
  {
    id: 'how-to-create-company-in-tally',
    slug: 'how-to-create-company-in-tally',
    sectionId: 'company-masters',
    sectionTitle: 'Company Setup, Masters & Chart of Accounts',
    order: 1,
    // CHANGE: 2026-12-24 — 2027 framing added (seoTitle stays query-matched; slug unchanged).
    title: 'How to Create a Company in Tally Prime (2027 Guide)',
    intro:
      'Set up your company in TallyPrime step by step with the right financial year, base currency, GST details and security settings from the first screen.',
    // CHANGE: 2026-10-26 — every path in this body used Alt+F3, which is the Select Company
    // shortcut, not the company menu. In TallyPrime the Company menu is Alt+K (TallyHelp: "To
    // open the company menu with the list of actions related to managing your company");
    // F3 switches between already-open companies and Ctrl+F3 shuts every loaded company.
    bodyMd:
      "Accurate company setup ensures correct reporting and compliance. Define the financial year, address, GST details (if applicable) and security settings at the start, and keep your masters clean to avoid reconciliation issues later.\n\n## Steps to create a company (TallyPrime 7.2)\n\n1. Open TallyPrime and press **Alt+K** (Company) > **Create Company**.\n2. Fill Company Name, Mailing Name, Address, State, Country and Contact details.\n3. Set Financial Year From (for example 01-04-YYYY) and Books Beginning From.\n4. Set the Base Currency Symbol, which is INR for an Indian company.\n5. Configure GST details if the business is registered.\n6. Accept with **Ctrl+A**.\n\n## Decide these before you start\n\n| Field | Why it matters later |\n| :-- | :-- |\n| Company Name | Appears on every invoice, report and payslip. Changing it later changes how historical prints look. |\n| Financial Year From | Sets the reporting year. A wrong year surfaces months later as a period error. |\n| Books Beginning From | The date from which vouchers may be entered. It can be earlier than the financial year start when opening balances go further back. |\n| State | Decides the place of supply on GST invoices, and therefore CGST/SGST versus IGST. |\n| GSTIN | Needed before the first tax invoice is raised. A missing GSTIN blocks the GST reports. |\n\n## Open, switch, alter and shut a company\n\n- **Select a company:** Alt+K (Company) > Select Company, then choose the company and press Enter. Alt+F3 opens the same selection list from anywhere.\n- **Switch between companies already open:** press **F3** and pick from the list.\n- **Alter company details:** Alt+K (Company) > Alter > select the company > edit > **Ctrl+A**.\n- **Shut a company:** Alt+K (Company) > Shut Company > select the company > Enter. **Ctrl+F3** shuts every loaded company at once.\n- **Delete a company:** Alt+K (Company) > Alter > select the company > **Alt+D** > confirm twice. Take a backup first, because this is not reversible.\n\n## Security and access\n\nThe company is only protected if access is controlled. User Access Control is configured from **Alt+K (Company) > Alter**, then **F12 > Use User Access Control = Yes**. A separate password policy sits under **Alt+K > Password Policy**. Configure both before the books go live, not after the first dispute.\n\n## After the company is created\n\n1. Press **F11** (Company Features) and switch on only the features the business uses: GST, TDS, cost centres, payroll, inventory.\n2. Create the masters. Groups and ledgers first, then stock items if inventory is enabled.\n3. Enter opening balances through a Journal voucher or through the opening balance of each ledger.\n4. Check the trial balance before a single live transaction is entered.\n\n## One company is one set of books\n\nA company in TallyPrime holds one balance sheet, one profit and loss statement and one GST registration, so the unit to think in is the legal entity rather than the office. Two branches of the same entity belong in one company and are separated with cost centres, godowns or branch ledgers. Two different legal entities need two companies, even when the same people run both, because the books and the tax registration belong to the entity. A newly created company also starts empty: it has the default groups, but no ledgers, no stock items and no carried-over masters, so the chart of accounts has to be built before the first voucher.\n\n## Common mistakes\n\n- Creating a second company for the next year instead of altering the existing one.\n- Leaving the state blank, then discovering that GST invoices split the wrong way.\n- Enabling every feature at once, which clutters the voucher menu for a team that only raises invoices.\n- Skipping opening balances, so the first balance sheet has nothing to compare against.",
    // CHANGE: 2026-11-03 — GSC 28d: 58 impressions, 0 clicks, position 11.7. The page was
    // missing the "how to" that every query for it starts with.
    // CHANGE: 2026-11-24 — GSC 28d: 482 impressions on "how to create company in tally".
    // Keeping the query's exact opening words in the title; the brand suffix still fits.
    // CHANGE: 2026-12-21 — GSC 16-month report: 1,998 impressions, 2 clicks (0.10%), position 8.3.
    // The exact query is "how to create company in tally" / "...in tally prime step by step".
    seoTitle: 'How to Create a Company in Tally',
    seoDescription:
      'How to create a company in TallyPrime step by step: Alt+K > Create Company, enter name, address, state, financial year, books beginning and GSTIN, then Ctrl+A.',
    quickAnswer:
      'Press Alt+K (Company) > Create Company in TallyPrime. Fill the company and mailing names, address, state, financial year and books-beginning date, set the base currency and GST details, then accept with Ctrl+A.',
    relatedLinks: [
      { title: 'Ledger masters and groups', href: '/tally-insights/company-masters/masters-ledgers-groups' },
      { title: 'GST setup, invoicing and reports', href: '/tally-insights/gst-compliance/tally-gst' },
    ],
    keywords: [
      'how to create company in tally',
      'create company in tally prime',
      'how to create a company in tally prime step by step',
      'company creation in tally prime'
    ],
    examples: [
      {
        title: 'Create New Company',
        steps: [
          'Open TallyPrime and press Alt+K (Company) > Create Company',
          'Enter Company Name, Mailing Name, Address, State and Country',
          'Set Financial Year From and Books Beginning From',
          'Configure Currency, GST and other statutory details',
          'Review and Accept (Ctrl+A)'
        ],
        notes: [
          'Set correct Financial Year to avoid period selection errors',
          'Enable GST only if registered'
        ]
      }
    ],
    faqs: [
      {
        q: 'How to create a company in Tally Prime step by step?',
        a: 'Press Alt+K to open the Company menu, choose Create Company, fill the company and mailing name, address, financial year and books beginning date, set the base currency and statutory details, then save with Ctrl+A.'
      },
      {
        q: 'Can I edit company details later?',
        a: 'Yes. Use Alt+K (Company) > Alter, select the company, change the details and accept with Ctrl+A. TallyPrime restricts some fields once books have started, so the fields it allows are the ones you can edit.'
      },
      {
        q: 'What is the difference between F3 and Alt+F3 in Tally Prime?',
        a: 'F3 switches between companies that are already loaded and open. Alt+F3 opens the company selection list so you can load and open a different company from the same or another data path. Ctrl+F3 shuts all loaded companies. To reach the menu with Create, Alter, Select, Shut and Delete, press Alt+K.'
      }
    ],
    modulePromo: {
      title: 'Get Your Tally Setup Right',
      body: 'Need help with initial setup, chart of accounts structuring or multi-location setup?',
      productUrl: '/contact',
      badge: 'Consulting'
    }
  },
  {
    id: 'masters-ledgers-groups',
    slug: 'masters-ledgers-groups',
    sectionId: 'company-masters',
    sectionTitle: 'Company Setup, Masters & Chart of Accounts',
    order: 2,
    title: 'Masters, Ledgers & Groups in Tally Prime',
    intro:
      'Learn how a ledger master and groups form the chart of accounts in TallyPrime, with the shortcut keys to create, alter and display ledgers so your reports stay clean.',
    bodyMd:
      "Groups are the skeleton of every report. A ledger holds the balance; the group above it decides where that balance lands in the balance sheet or the profit and loss statement. Get the grouping right at the start and the reports take care of themselves.\n\n## Groups versus ledgers\n\n- **Group:** a classification. TallyPrime ships a fixed set of primary groups - Assets, Liabilities, Income and Expenses - with sub-groups such as Current Assets, Fixed Assets, Investments, Sundry Debtors, Sundry Creditors, Bank Accounts, Cash-in-Hand, Duties and Taxes, Loans, Capital Account, Sales Accounts, Purchase Accounts, Branch/Divisions and the direct and indirect income and expense groups.\n- **Ledger:** an actual account. A customer, a supplier, a bank, a rent account or a salary account is a ledger.\n\nA ledger inherits its position in the reports from the group it sits under. That is why a bank account created under Cash-in-Hand looks wrong on the balance sheet: the section is wrong, not the amount.\n\n## Create a ledger\n\n1. Press **Alt+G** (Go To) and choose **Create Master > Ledger**.\n2. Enter the ledger name.\n3. Choose the group the account belongs to.\n4. Fill the fields that group requires - GST details for a party or a tax ledger, banking details for a bank ledger.\n5. Enter the opening balance when you are migrating from another system.\n6. Accept with **Ctrl+A**.\n\n## Which group for which ledger\n\n| Ledger | Correct group |\n| :-- | :-- |\n| A customer you sell to | Sundry Debtors under Current Assets |\n| A supplier you buy from | Sundry Creditors under Current Liabilities |\n| Current account at a bank | Bank Accounts under Current Assets |\n| Cash box | Cash-in-Hand under Current Assets |\n| GST payable | Duties and Taxes under Current Liabilities |\n| Rent, electricity, stationery | Indirect Expenses |\n| Salary and wages | Indirect Expenses, or Direct Expenses when it is a trading cost |\n| Sales of goods | Sales Accounts |\n| Machinery, furniture, vehicles | Fixed Assets |\n| Owner or partner capital | Capital Account |\n\n## Display and alter a ledger\n\n- **Display:** Alt+G > **Display Report > Ledger**, then select the ledger. The report shows the opening balance, every voucher and the closing balance.\n- **Alter:** Alt+G > **Alter Master > Ledger**, select the ledger, make the correction and accept with **Ctrl+A**.\n\nAlter the ledger instead of creating a second one with a corrected name, otherwise the history splits across two accounts and neither balance is complete.\n\n## Inventory masters\n\nWhen inventory is enabled, the same discipline applies to stock:\n\n- **Stock Group:** Alt+G > Create Master > Stock Group.\n- **Unit of Measure:** Alt+G > Create Master > Unit of Measure.\n- **Stock Item:** Alt+G > Create Master > Stock Item.\n\nA stock item inherits its reporting position from its stock group, and its quantities depend on the unit assigned to it, so create the unit before the item.\n\n## Naming rules worth keeping\n\n- One ledger per real account. Two ledgers for the same bank means two balances to reconcile every month.\n- Use the party name exactly as it appears on its GST registration, so the invoice and the return agree.\n- Keep the naming pattern consistent, for example a prefix per bank, because Go To searches names rather than meanings.\n- Do not delete a ledger that already has vouchers. Alter or rename it.\n\n## Checking that the structure is right\n\nOpen the balance sheet and read the groups, not the totals. If a balance appears in a section you did not expect, the ledger is under the wrong group. Correct the group on the ledger and the reports follow it.",
    // CHANGE: 2026-11-03 — GSC 28d: 137 impressions, 1 click, position 8.4. "ledger master in
    // tally prime" (34 impressions, 0 clicks) was the visible query; "Create Ledgers & Groups"
    // contained none of its words.
    // CHANGE: 2026-11-24 — GSC 28d: 1,341 impressions, 4 clicks. The query cluster is
    // "ledger master / ledger group", not "create & alter", so both nouns now lead.
    // CHANGE: 2026-12-21 — GSC 16-month report: 3,880 impressions, 12 clicks (0.31%), position 7.2.
    // Queries are "ledger master in tally prime" (87), "create ledger in tally prime shortcut keys"
    // (62) and "ledger alter shortcut in tally prime" (61). Title and answer lead with the
    // ledger master term and the actual shortcut keys.
    seoTitle: 'Ledger Master in TallyPrime',
    seoDescription:
      'Ledger master in TallyPrime: create with Alt+G > Create Master > Ledger, pick the right group, alter with Ctrl+Enter and keep the balance sheet and P&L correct.',
    quickAnswer:
      'A group classifies accounts; a ledger holds the actual balance. Create a ledger with Alt+G (Go To) > Create Master > Ledger, or press Alt+C on the fly, pick its group, then accept with Ctrl+A. Alter it with Ctrl+Enter during voucher entry. The group decides where the ledger appears in reports.',
    relatedLinks: [
      { title: 'Create a company in Tally Prime', href: '/tally-insights/company-masters/how-to-create-company-in-tally' },
      { title: 'Voucher types and when to use them', href: '/tally-insights/vouchers-contra/vouchers-types-contra' },
    ],
    keywords: [
      'masters in tally',
      'ledgers in tally',
      'groups in tally',
      'ledger master in tally prime',
      'how to create ledger in tally prime',
      'create ledger in tally prime shortcut keys',
      'ledger alter shortcut in tally prime',
      'shortcut to create ledger in tally',
      'ledger group in tally prime'
    ],
    definitions: [
      {
        term: 'Group',
        definition: 'Pre-defined or user-defined classification used to auto-group ledgers in reports.'
      },
      {
        term: 'Ledger',
        definition: 'An account for a party, expense, income, asset or liability.'
      },
      {
        term: 'Voucher',
        definition: 'A document used to record transactions in Tally.'
      }
    ],
    examples: [
      {
        title: 'Create Ledger Example',
        steps: [
          'Alt+G (Go To) > Create Master > Ledger',
          'Enter Ledger Name',
          'Select appropriate Group',
          'Fill relevant fields (GST, Opening Balance)',
          'Accept (Ctrl+A)'
        ]
      }
    ],
    faqs: [
      {
        q: 'What is the difference between group and ledger in Tally?',
        a: 'Groups classify ledgers for reporting; ledgers are the individual accounts for parties, expenses, incomes, assets and liabilities. The group decides which section of the balance sheet or profit and loss statement the ledger appears in.'
      },
      {
        q: 'Which group should I choose for GST in TallyPrime?',
        a: 'GST payable and GST input accounts sit under Duties and Taxes, which is a sub-group of Current Liabilities. Keeping them there is what makes the GST reports and the balance sheet agree.'
      },
      {
        q: 'Can I create my own group in TallyPrime?',
        a: 'Yes. Press Alt+G and choose Create Master > Group, then create the group under one of the primary groups. A ledger placed under your group inherits the nature of that primary group, so it still reports correctly.'
      },
      {
        q: 'How do I correct a ledger that was created under the wrong group?',
        a: 'Open Alt+G > Alter Master > Ledger and select the ledger. Choose the correct group and accept with Ctrl+A. Every voucher already posted to that ledger moves with it, so the balance sheet and profit and loss statement correct themselves.'
      },
      {
        q: 'Why is my ledger missing from the balance sheet?',
        a: 'Almost always because the group is wrong. A ledger under Indirect Expenses appears in the profit and loss statement, not the balance sheet. Check the group on the ledger and alter it if needed.'
      }
    ],
    modulePromo: {
      title: 'Industry-Specific Chart of Accounts',
      body: 'Our custom TDL modules and consulting help structure masters for transport, housing societies, CFA, and other industries.',
      productUrl: '/modules',
      badge: 'Our Modules'
    }
  },
  {
    // CHANGE: 2026-12-24 — 2027-focused flagship guide ("best Tally settings in 2027").
    // Every fact is from the published on-page/Tally documentation already used across this
    // site: F11/F12 menus, the user-access and back-dated controls in the lock-data article,
    // TallyPrime 7.2.1 RCM/IMPS e-Invoice dates (voluntary 15-Dec-2026, mandatory 1-Jan-2027
    // for eligible purchase transactions), native payroll under Maintain Payroll, and the pinned
    // TSS facts (F1 > Settings > License > Manage License, Alt+R when renewal is due, 1 or 2
    // years, no advertised discount, ERP 9 TSS closed 16 August 2026). ASCII-only.
    id: 'best-tally-settings-2027',
    slug: 'best-tally-settings-2027',
    sectionId: 'company-masters',
    sectionTitle: 'Company Setup, Masters & Chart of Accounts',
    order: 3,
    title: 'Best Tally Settings for 2027: The Complete Setup Checklist',
    intro:
      'The best Tally settings for 2027 keep TallyPrime compliant, secure and fast for the way your team works. Use this checklist for company features, F12 configuration, user access, GST and e-Invoice readiness, TSS, backup and reports.',
    bodyMd: `The best Tally settings for 2027 are the ones that keep TallyPrime compliant, secure and quick for the way your team actually works. You do not need to change every option. You need a small set of deliberate choices that hold up through the year.

This checklist covers the settings we review first on a TallyPrime company: company features, F12 configuration, security, GST and e-Invoice readiness, TSS, backup and reporting.

## 1. Turn on only the features your business uses (F11)

Press **F11 (Company Features)** and enable what the business actually needs: accounting, GST, e-Invoice and e-Way Bill where they apply, TDS/TCS if you deduct or collect it, inventory if you hold stock, and payroll if you pay salaries.

Payroll is native to TallyPrime. Press **F11**, press **F11** again on that screen to **Show more features**, and set **Maintain Payroll** to **Yes**. Extra features add screens and choices your team has to skip every day.

## 2. Standardise F12 configuration across users

**F12 (Configure)** controls the current screen or report. Set a consistent pattern for voucher entry, voucher numbering, date format, printing and report columns, and make sure every user works from the same pattern. Standard settings reduce entry mistakes and make reports comparable month to month.

## 3. Lock down access and back-dated entries

Open **Alt+K (Company) > Alter**, select the company, and set **Control User Access to Company Data** to **Yes**. If the option is not visible, press **F12** on that screen and set **Use User Access Control** to **Yes**.

Then open **Alt+K > User Roles** and set **Days Allowed for Back Dated Vouchers** and **Cut-off Date for Back Dated Vouchers** for each role. If both are set, TallyPrime applies whichever is more restrictive.

## 4. Get GST and e-Invoice ready for 2027

Check that GST is enabled with the correct GSTIN, state and HSN/SAC details on ledgers and stock items, and that e-Invoice and e-Way Bill features are enabled where your business needs them.

For 2027, one Tally release note matters: **TallyPrime 7.2.1** supports e-Invoice generation for purchases from unregistered dealers under **RCM and IMPS**, with voluntary availability from **15-Dec-2026** and mandatory e-Invoice generation for eligible purchase transactions from **1-Jan-2027**. Test the flow on a copy of data before the deadline.

## 5. Keep TSS active and update from a backup

Press **F1 (Help) > Settings > License > Manage License** to see your licence and TSS coverage end date. **Alt+R (Manage TSS Renewal)** appears on the Gateway of Tally when renewal is due.

TSS renewal is for **1 or 2 years**, there is **no advertised discount**, and the licence must be updated before the new date shows. Tally.ERP 9 TSS renewal closed for all customers on **16 August 2026**, so any ERP 9 user still planning the move should upgrade to TallyPrime first.

## 6. Make backup a setting, not an afterthought

Take a readable backup of every company and keep it outside the data folder, on a second location or cloud storage. Test that the backup restores before you need it. Before any TallyPrime update, take a fresh backup and update one computer first.

## 7. Check reports and printing before year-end

Open the **Balance Sheet**, **Profit and Loss**, **Day Book** and **GST reports** and confirm the columns, date format and print layout your team expects. Set the print and export preferences once so invoices, reports and returns look the same every time.

## 2027 Tally settings checklist

- **F11:** only the features the business uses (GST, e-Invoice/e-Way Bill, TDS/TCS, inventory, payroll if needed)
- **F12:** consistent voucher entry, numbering, date format, printing and report columns
- **Security:** user access control on, user roles and back-dated cut-off set
- **GST:** correct GSTIN, state and HSN/SAC; RCM/IMPS e-Invoice tested before 1-Jan-2027
- **TSS:** checked in F1 > Settings > License > Manage License; renew 1 or 2 years as needed
- **Backup:** readable backup outside the data folder, restore tested, update one machine first
- **Reports:** Balance Sheet, Profit and Loss, Day Book and GST reports verified

## Need help applying the 2027 settings?

As a Tally Certified Partner since 2008, Sarvadnya Infotech can review your company features, security roles, GST setup, TSS status and backup plan on a working copy before your team moves.

**[Talk to our team](/contact?service=Tally%20Upgradation)**`,
    seoTitle: 'Best Tally Settings for 2027',
    seoDescription:
      'Best Tally settings for 2027: F11 features, F12 configuration, security, GST and e-Invoice readiness, TSS, backup and reporting checks.',
    quickAnswer:
      'The best Tally settings for 2027 start with only the features your business uses in F11, a consistent F12 configuration, security control with user roles and a back-dated voucher cut-off, GST and e-Invoice readiness, an active TSS and a tested backup.',
    keywords: [
      'best tally settings 2027',
      'tally settings for 2027',
      'tallyprime settings 2027',
      'tally configuration 2027',
      'tally gst settings 2027',
      'tally security settings',
      'tally e-invoice 2027',
      'tally tss 2027',
      'best settings in tally prime',
      'tallyprime setup checklist'
    ],
    faqs: [
      {
        q: 'What are the best Tally settings for 2027?',
        a: 'Start with only the features your business uses in F11 (Company Features), a consistent F12 configuration, security control with user roles and a back-dated voucher cut-off, GST and e-Invoice readiness, an active TSS and a tested backup.'
      },
      {
        q: 'Which Tally settings matter most for GST and e-Invoice in 2027?',
        a: 'Keep GST enabled with the right GSTIN, state and HSN/SAC details, make sure e-Invoice and e-Way Bill are enabled where they apply, and note that TallyPrime 7.2.1 supports e-Invoice generation for RCM/IMPS purchases - voluntary from 15-Dec-2026 and mandatory for eligible purchase transactions from 1-Jan-2027.'
      },
      {
        q: 'Where do I check TSS before changing Tally settings?',
        a: 'Press F1 (Help) > Settings > License > Manage License. That screen shows your licence and TSS coverage end date; Alt+R (Manage TSS Renewal) appears on the Gateway of Tally when renewal is due. Renewal is for 1 or 2 years, and the licence must be updated before the new date shows.'
      },
      {
        q: 'Do I need to change every F12 option?',
        a: 'No. Change the settings your team uses every day - voucher entry, numbering, printing and report columns - then standardise them across users. A few deliberate settings beat a long list nobody follows.'
      }
    ],
    relatedLinks: [
      { title: 'How to create a company in Tally Prime', href: '/tally-insights/company-masters/how-to-create-company-in-tally' },
      { title: 'GST in Tally Prime: setup and reports', href: '/tally-insights/gst-compliance/tally-gst' },
      { title: 'TSS, licensing and cloud access', href: '/tally-insights/tss-licensing-cloud/tss-licensing-upgrades-cloud' },
      { title: 'TallyPrime 7.2.1 release notes', href: '/tally-insights/tallyprime-releases/tallyprime-7-2-1-release-notes' }
    ],
    modulePromo: {
      title: 'Get Your 2027 Tally Setup Reviewed',
      body: 'We check company features, security roles, GST setup, TSS status and backup so your team starts 2027 on a clean TallyPrime setup.',
      productUrl: '/contact?service=Tally%20Upgradation',
      badge: 'Setup Review'
    }
  },
  {
    id: 'vouchers-types-contra',
    slug: 'vouchers-types-contra',
    sectionId: 'vouchers-contra',
    sectionTitle: 'Vouchers, Contra & Day-to-Day Entries',
    order: 1,
    title: 'Types of Vouchers in Tally Prime',
    intro: 'Types of vouchers in Tally Prime explained with shortcut keys and examples: accounting, inventory and order vouchers, and which voucher to use for each transaction.',
    bodyMd:
      "Every transaction in TallyPrime is recorded through a voucher, and the voucher type decides which ledgers it can touch and which report it lands in. Pick the wrong type and the amount is still in the books, but the report built on that type will be wrong.\n\n## The three voucher families\nTally groups the vouchers a business uses every day into three families - accounting, inventory and order. Each family maps to its own set of reports.\n\n### Accounting vouchers\n\n| Voucher | Shortcut | Use it for |\n| :-- | :-- | :-- |\n| Contra | **F4** | Cash deposited into a bank, cash withdrawn from a bank, or a transfer between two bank accounts |\n| Payment | **F5** | Money going out to a party, an expense, a fixed asset or a creditor; the cheque can be printed from the same screen |\n| Receipt | **F6** | Money coming in from a customer; TallyPrime shows the pending invoices so the receipt can be tagged against one |\n| Journal | **F7** | Adjustments between non-cash ledgers, including credit purchases and credit sales |\n| Sales | **F8** | Selling goods or services to a customer |\n| Purchase | **F9** | Buying goods or services from a supplier |\n| Debit Note | **Alt+F5** | A purchase return, or a reduction in what the business owes a supplier |\n| Credit Note | **Alt+F6** | A sales return, or a reduction in what a customer owes the business |\n\nAll eight are accounting voucher types, and all eight work in a company that has only accounting enabled. Sales and Purchase carry stock only when they are raised in invoice mode; in accounting-invoice or As-voucher mode the same voucher posts a plain debit/credit entry and no stock moves, which is how service bills are recorded.\n\nPayment and Receipt do more than post an amount. A Payment voucher can print the cheque, and Banking > Cheque Printing lists the cheques still to be printed; TallyPrime supports over 500 banks in India and abroad, and a Payment Advice can be generated and shared with the supplier. A Receipt records whether the money came by cash, cheque, NEFT or RTGS, along with the instrument number, and can be emailed to the customer.\n\nA Credit Note lets you quote the original invoice, and once the party is selected TallyPrime lists the invoices raised against that party. A Debit Note also accepts the original invoice numbers, and can be passed as an invoice when the inventory value has to change.\n\n### Inventory vouchers\n\n| Voucher | Shortcut | Use it for |\n| :-- | :-- | :-- |\n| Physical Stock | **Ctrl+F7** | Adjust the books to the stock actually counted during physical verification |\n| Stock Journal | **Alt+F7** | Move stock between godowns, convert raw material into finished goods, or adjust stock |\n| Delivery Note | **Alt+F8** | Record goods dispatched - a delivery challan carrying transporter, lorry, dispatch document and bill of lading details |\n| Receipt Note | **Alt+F9** | Record a consignment received from a supplier |\n| Material In / Material Out | **F10** (voucher type list) | Track inventory sent for job work and inventory received back |\n\nRejection In (**Ctrl+F6**) and Rejection Out (**Ctrl+F5**) sit in the same list for goods returned to and from a customer.\n\n### Order vouchers\n\n| Voucher | Shortcut | Use it for |\n| :-- | :-- | :-- |\n| Purchase Order | **Ctrl+F9** | An order placed on a supplier, with rates and expected dates |\n| Sales Order | **Ctrl+F8** | An order received from a customer |\n\nAn order voucher is not a bill. It records the commitment, and once it is converted the order can be fulfilled in part, tracked for the balance, or pre-closed when the rest will not arrive. Purchase Order and Sales Order record the commitment; Delivery Note and Receipt Note record the goods actually moving. Together they keep the whole order-to-delivery cycle visible inside TallyPrime.\n\n### Choosing the mode for a sale or a purchase\nTallyPrime records a sale or a purchase in invoice mode, accounting-invoice mode or As-voucher mode. Invoice mode is the one to use when you are billing inventory; accounting-invoice mode suits service bills; As-voucher mode posts the transaction as a plain debit/credit entry. You can convert a voucher into an invoice, or the other way round, with the toggle button - TallyPrime auto-adjusts the fields instead of making you re-enter the voucher. F12 (Configure) on the voucher screen turns on the extra detail fields.\n\n## What a contra entry actually is\n\nA contra entry moves money between two accounts that both belong to the same business - cash to bank, bank to cash, or one bank account to another. It is not income and it is not an expense, which is why the two ledgers sit on opposite sides of the same voucher and the combined cash and bank balance does not change.\n\n- **Cash deposited into the bank:** debit the bank ledger, credit Cash-in-Hand.\n- **Cash withdrawn for office use:** debit Cash-in-Hand, credit the bank ledger.\n- **Transfer between two bank accounts:** debit the receiving bank, credit the sending bank.\n\nTallyPrime can also print a cash deposit slip for the deposit and break the amount into note denominations, so the slip matches the cash actually handed over.\n\nRecord a deposit as a Receipt instead of a Contra and the bank balance rises while the cash balance never falls, so together they overstate the money the business actually holds. That single mistake is the most common reason a cash and bank summary will not reconcile.\n\n## Recording a day of entries in the right order\n\n1. Purchases and expenses first, so the ledgers exist with the right balances.\n2. Sales and receipts next, so debtors reflect what was actually collected.\n3. Contra entries last, so the cash and bank position matches the day's physical count and the bank statement.\n\n## Finding a voucher later\n\nPress **Alt+G** (Go To) and type **Day Book**, or open Display More Reports > Day Book, to see every voucher for a date range, or open the relevant register and drill into the voucher. Editing a posted voucher changes the reports immediately, so alter only the voucher that actually needs correcting.\n\n## Common mistakes\n\n- Using a Payment voucher for a bank-to-bank transfer, which posts an expense that never happened.\n- Recording a sales return as a Receipt, which reduces the debtor without reducing the sale.\n- Raising a Journal for cash, which leaves the cash ledger out of the cash summary.\n- Using a Sales voucher in accounting-invoice or As-voucher mode and expecting stock to move. Stock moves only in invoice mode.\n\n## Standardize Voucher Entry\n\nStandardize Voucher Entry is our Tally customization for teams where more than one person posts vouchers. It is not a new voucher type - it adds rules on top of the types above, so the same mistake cannot keep happening across operators, branches or shifts.\n\n- **Voucher routing:** limits which ledgers a voucher type can touch, so a cash-to-bank movement has to go through Contra instead of being posted as a Payment or Receipt.\n- **Mandatory fields:** makes the details your books actually depend on compulsory before the voucher saves - cheque or UTR number, narration, cost centre, reference number, or the party tax details.\n- **User-level limits:** applies the rules per user, so a data entry operator follows them while the owner or accountant keeps full access.\n\nThe result shows up in reconciliation and audit: fewer mis-posted entries, a bank reconciliation that matches without a hunt, and reports that say what actually happened rather than what someone typed in a hurry.",
    // CHANGE: 2026-11-03 — GSC 28d (4-31 Oct): 853 impressions, 1 click, position 8.0. The
    // searcher's own words are "types of voucher in tally" (58), "tally voucher types" (34),
    // "types of vouchers in tally" (22) — 114 impressions at 0 clicks — and the Oct-29
    // "Record Vouchers..." title contained none of them. The query now leads the title and the
    // verb moved into the tail: action-first does not mean verb-first.
    // CHANGE: 2026-11-03 - validated line by line against Tally Solutions' own "Vouchers in
    // TallyPrime" page (updated 28 Aug 2025). Tally groups the commonly used vouchers into
    // accounting, inventory and order vouchers; the old table flattened all three families into
    // one list, left out Physical Stock, Material In/Out, Delivery Note, Receipt Note, Purchase
    // Order and Sales Order, and wrongly implied Sales/Purchase need inventory enabled (they
    // work in accounting-only mode). Shortcuts come from the same source set already pinned in
    // the shortcut lesson, so the two pages cannot disagree.
    // CHANGE: 2026-11-24 — GSC 28d: 7,714 impressions but only 21 clicks (0.27%). No count is
    // claimed: Tally's published voucher families are the verified structure on this page.
    // CHANGE: 2026-12-19 — GSC 3-month report: broad "types of voucher in tally" queries
    // land here (22k impressions, 0.25% CTR). Lead the SERP title with the exact query
    // shape instead of "Tally Voucher Types & Uses".
    // CHANGE: 2026-12-21 — GSC 16-month report: 22,938 impressions, 60 clicks (0.26%), position 6.5.
    // Description now names the voucher shortcut keys and examples so the snippet matches
    // "types of voucher in tally" plus the long-tail "voucher entry in tally with example".
    seoTitle: 'Types of Vouchers in TallyPrime',
    seoDescription:
      'Types of vouchers in TallyPrime with shortcut keys: Contra F4, Payment F5, Receipt F6, Journal F7, Sales F8, Purchase F9, Debit Note Alt+F5, Credit Note Alt+F6.',
    quickAnswer:
      'TallyPrime groups vouchers into accounting (Contra F4, Payment F5, Receipt F6, Journal F7, Sales F8, Purchase F9, Debit Note Alt+F5, Credit Note Alt+F6), inventory (Physical Stock Ctrl+F7, Stock Journal Alt+F7, Delivery Note Alt+F8, Receipt Note Alt+F9) and order vouchers (Sales Order Ctrl+F8, Purchase Order Ctrl+F9).',
    relatedLinks: [
      { title: 'Complete Tally Prime shortcut key list', href: '/tally-insights/shortcuts-cheat-sheet/tally-prime-shortcuts-complete-list' },
      { title: 'Ledger masters and groups', href: '/tally-insights/company-masters/masters-ledgers-groups' },
      { title: 'Bank reconciliation in TallyPrime', href: '/tally-insights/bank-reconciliation/how-to-record-bank-reconciliation-in-tally' },
    ],
    keywords: [
      'types of vouchers in tally',
      'types of voucher',
      'types of vouchers',
      'voucher types',
      'tally voucher types',
      'tally vouchers list',
      'tally vouchers',
      'voucher in tally',
      'type of voucher',
      'types of voucher in accounting',
      'how many types of vouchers in tally',
      'types of accounting voucher',
      'what is contra entry in tally',
      'contra entry in tally',
      'voucher entry in tally prime',
      'debit note and credit note in tally',
      'inventory vouchers in tally prime',
      'order voucher in tally prime',
      'delivery note voucher in tally',
      'standardize voucher entry in tally'
    ],
    faqs: [
      { q: 'What are the types of vouchers in Tally?', a: 'Tally groups the commonly used vouchers into three families. Accounting vouchers: Contra (F4), Payment (F5), Receipt (F6), Journal (F7), Sales (F8), Purchase (F9), Debit Note (Alt+F5) and Credit Note (Alt+F6). Inventory vouchers: Physical Stock (Ctrl+F7), Stock Journal (Alt+F7), Delivery Note (Alt+F8), Receipt Note (Alt+F9), Material In and Material Out. Order vouchers: Sales Order (Ctrl+F8) and Purchase Order (Ctrl+F9). Payroll is Ctrl+F4 once payroll is enabled.' },
      { q: 'What is the difference between an accounting voucher and an inventory voucher?', a: 'An accounting voucher moves money between ledgers - Payment, Receipt, Contra, Journal, Sales, Purchase and the two notes. An inventory voucher moves or adjusts stock: Physical Stock for a counted difference, Stock Journal for a godown transfer, Delivery Note and Receipt Note for goods going out and coming in, and Material In / Material Out for job work.' },
      { q: 'Which voucher is used for a delivery challan in TallyPrime?', a: 'The Delivery Note voucher, Alt+F8. It records goods dispatched and carries transporter details such as the lorry number, dispatch document number and bill of lading. The inward counterpart is the Receipt Note, Alt+F9.' },
      { q: 'What is the shortcut for Sales Order and Purchase Order?', a: 'Sales Order is Ctrl+F8 and Purchase Order is Ctrl+F9. They are order vouchers, not bills - you can fulfil an order in part, track the balance and pre-close it. Do not confuse them with F8 (Sales) and F9 (Purchase).' },
      { q: 'What is contra entry in Tally?', a: 'Contra entry records transfer between cash and bank (cash deposit/withdrawal). Use F4: Contra voucher.' },
      { q: 'What is Standardize Voucher Entry in TallyPrime?', a: 'It is a Tally customization that enforces entry rules on top of the standard voucher types: it restricts which ledgers a voucher can use (for example, forcing Contra for a cash-to-bank movement instead of Payment or Receipt) and makes fields such as cheque number, narration, cost centre or reference number compulsory before the voucher saves. Rules can be applied per user, so data entry follows the company process while the accountant keeps full access.' }
    ],
    modulePromo: { title: 'Standardize Voucher Entry', body: 'Our custom modules help enforce voucher entry rules for teams.', productUrl: '/modules', badge: 'Our Modules' }
  },
  {
    id: 'how-to-record-bank-reconciliation-in-tally',
    slug: 'how-to-record-bank-reconciliation-in-tally',
    sectionId: 'bank-reconciliation',
    sectionTitle: 'Bank Reconciliation & Cash Management',
    order: 1,
    title: 'TallyPrime Bank Reconciliation (BRS): Step-by-Step Guide',
    intro: 'Learn how to do Bank Reconciliation in TallyPrime to match your bank statement with your books, find differences and keep them audit-ready.',
    bodyMd:
      "## What is Bank Reconciliation in TallyPrime?\nBank Reconciliation (BRS) matches transactions recorded in your Bank Ledger in TallyPrime with the entries shown in your bank statement. Any difference is usually due to cheques issued but not cleared, cheques deposited but not credited, bank charges, interest, etc.\n\n## What you will learn\n- How to start Bank Reconciliation in TallyPrime\n- How to match entries by date/amount/reference\n- How to handle unreconciled items\n- A month-end BRS checklist\n\n## Why the reconciliation column is not the ledger balance\n\nThe ledger balance is what your books say. The reconciliation column records which of those entries the bank has actually processed. The two are deliberately different: a cheque written on the 29th is in your books that day, but the bank may only clear it next week. Reconciliation stores that knowledge so the next statement can be matched against the entries still outstanding, instead of being re-checked from the beginning.\n\n## Steps to do Bank Reconciliation in TallyPrime\n1. Go To (Alt+G) > Display Report > Ledger or open the Bank Ledger directly.\n2. Select your Bank Ledger (e.g., HDFC Bank, SBI Current A/c).\n3. Press Alt+R (Reconcile) to open the Bank Reconciliation screen.\n4. Enter the Bank Statement Date range or the statement closing balance if prompted.\n5. TallyPrime will show all vouchers for that bank ledger with a reconciliation column.\n6. Compare with your bank statement line by line.\n7. Press Spacebar (or select) to mark entries as Reconciled when they match.\n8. Leave entries unmarked if they are not present in the bank statement.\n9. Press Ctrl+A to accept/save the reconciliation.\n\n## What a difference usually means\n\n| What you see | What it normally is | What to do |\n| :-- | :-- | :-- |\n| A cheque you issued is unmatched | The cheque has not been presented yet | Leave it unreconciled and carry it forward |\n| A deposit you recorded is unmatched | Cleared after the statement date, or bounced | Check the next statement before treating it as income |\n| A bank entry with no voucher in TallyPrime | Charges, interest, or a direct debit not yet entered | Enter the entry, then reconcile it |\n| Matched entries still differ by a small amount | Charges or GST on charges entered in a lump sum | Split the entry so the bank line matches exactly |\n\n## Reconciling when the books are wrong\n\nIf the bank shows a charge, interest credit, NEFT or ECS entry that TallyPrime does not have, do not adjust the bank ledger directly. Post the missing entry through a Payment or Receipt voucher against the correct expense or income ledger, then reconcile it in the same session. The bank ledger must always be built from real vouchers, never from a manual correction, because the next reconciliation has to match that entry again.\n\n## Tips for accurate BRS\n- Reconcile regularly (weekly or monthly) instead of waiting for year-end.\n- Match by cheque number/reference wherever possible.\n- Check bank charges, interest, ECS/NEFT entries added by the bank.\n- Verify the opening balance matches the previous reconciliation.\n- Keep your bank statement PDF/Excel handy while reconciling.\n\n## Month-End BRS Checklist\n| Task | Done (Y/N) |\n| :-- | :-- |\n| Get latest bank statement up to month-end date | |\n| Open correct bank ledger and start reconciliation (Alt+R) | |\n| Match all cleared entries | |\n| Account for bank charges/interest not yet entered | |\n| Review unreconciled list and note reasons | |\n| Save reconciliation (Ctrl+A) and take a print/export if needed | |\n\n## Common Errors & Fixes\n| Error | Reason | Fix |\n| :-- | :-- | :-- |\n| Balance not tallying | Missed bank charges/interest or wrong date range | Add missing entries via Journal/Payment or adjust statement date range |\n| Cheque showing unreconciled for long | Cheque not yet cleared by bank | Leave as unreconciled and follow up with the party/bank |\n| Duplicate entries | Voucher entered twice | Correct by deleting/altering only if allowed, else pass a reversal with caution |\n| Reconciliation lost after a data restore | The backup was taken before the last reconciliation | Reconcile again from the oldest unmatched entry |\n\n## Reconciling more than one bank account\n\nEach bank ledger is reconciled separately, so a company with three current accounts has three reconciliations every month. Do the busiest account first while the statement is fresh, then the others. A bank account that is never reconciled accumulates unmatched entries until the report stops being useful, and that backlog is what usually surfaces during an audit.",
    // CHANGE: 2026-12-21 — GSC 16-month report: 246 impressions, 0 clicks, position 20.3.
    // Lead the title with the exact query "bank reconciliation in tallyprime".
    seoTitle: 'Bank Reconciliation in TallyPrime',
    seoDescription:
      "Do bank reconciliation in TallyPrime step by step: open the bank ledger, press Alt+R, match entries, handle charges and uncleared cheques, and close the month.",
    keywords: [
      'bank reconciliation in tally prime',
      'brs in tally prime',
      'how to do bank reconciliation in tally',
      'tally bank statement reconciliation',
      'bank reconciliation statement format in tally'
    ],
    examples: [
      { title: 'Do Bank Reconciliation', steps: ['Open Bank Ledger > Press Alt+R (Reconcile)', 'Compare with bank statement by date/amount/reference', 'Mark matching entries with Spacebar as reconciled', 'Handle bank charges/interest separately if missing', 'Accept with Ctrl+A'], notes: ['Reconcile monthly at minimum', 'Verify opening balance before starting'] }
    ],
    faqs: [
      { q: 'How to do bank reconciliation in TallyPrime?', a: 'Open the bank ledger, press Alt+R (Reconcile), match entries with your bank statement by date/amount/reference, mark reconciled with Spacebar and accept with Ctrl+A.' },
      { q: 'What is BRS in TallyPrime?', a: 'Bank Reconciliation Statement (BRS) matches your bank ledger balance in TallyPrime with your bank statement balance and helps identify differences like uncleared cheques or bank charges.' },
      { q: 'Why does my bank reconciliation not match?', a: 'Common reasons are uncleared cheques, direct debits/credits not entered, bank charges/interest, wrong date range or incorrect opening balance. Add missing entries and reconcile again.' }
    ],
    leadMagnet: { id: 'lm-bank-reco', title: 'Bank Reconciliation Month-End Audit Checklist (PDF)', description: 'Checklist to close bank reconciliation accurately every month.', type: 'pdf', downloadPath: '/downloads/bank-reconciliation-month-end-checklist.pdf', requiresLead: true, fields: ['name','email','phone'], ctaText: 'Download Checklist' },
    modulePromo: { title: 'Automate Bank Reconciliation Workflows', body: 'Looking to streamline BRS for high-volume transactions? Explore our custom Tally solutions for reconciliation automation.', productUrl: '/modules', badge: 'Our Modules' }
  },
  {
    id: 'cost-centre-in-tally',
    slug: 'cost-centre-in-tally',
    sectionId: 'cost-centres',
    sectionTitle: 'Cost Centres, Projects & Departmental Accounting',
    order: 1,
    title: 'TallyPrime Cost Centres & Cost Categories: Departmental & Project Tracking',
    intro: 'Learn the difference between Cost Centre and Cost Category, how to enable them, create them and allocate expenses/incomes for department/project-wise analysis.',
    bodyMd:
      "## What are Cost Centres and Cost Categories?\n- **Cost Centre:** A unit like Department, Branch, Sales Team or Project used to track costs/revenues. Example: Marketing, Sales, HR, Production.\n- **Cost Category:** Used when the same voucher needs to be split across different dimensions. Example: allocate an expense by Department and by Project at the same time.\n\n## What you will learn\n- How to enable Cost Centres in TallyPrime\n- Difference between Cost Centre and Cost Category\n- How to create Cost Centres and Cost Categories\n- How to allocate in vouchers\n- How to view Cost Centre reports\n\n## 1. Enable Cost Centres\n1. Press F11 (Company Features) > Accounting Features.\n2. Set Maintain Cost Centres to Yes.\n3. If you need multiple dimensions, set More than one payroll / cost category as required.\n4. Accept with Ctrl+A.\n\n## 2. Create Cost Centres\n1. Go To (Alt+G) > Create Master > Cost Centre (or Accounts Info > Cost Centres > Create).\n2. Enter the Cost Centre Name (e.g., Sales, Marketing, Accounts).\n3. Under - select Primary or parent cost centre if creating sub-centres.\n4. Accept with Ctrl+A.\n\n## 3. Create Cost Categories (optional but useful)\nUse this only if you need to track by more than one classification in the same voucher.\n\n1. Go To (Alt+G) > Create Master > Cost Category > Create.\n2. Enter Category Name (e.g., Projects, Regions).\n3. Create Cost Centres under that Cost Category.\n4. Accept with Ctrl+A.\n\n## 4. Allocate in Vouchers\nWhen booking an expense, income or journal voucher:\n1. In the ledger allocation screen, TallyPrime will prompt for Cost Centre details if Maintain Cost Centres is enabled.\n2. Select the relevant Cost Centre (or Cost Category + Cost Centre).\n3. Enter the amount for that allocation.\n4. Accept and continue.\n\n**Example:** Book a Salary voucher and allocate to different departments using cost centres to see department-wise salary cost.\n\n## 5. View Cost Centre Reports\n| Report | Path | Purpose |\n| :-- | :-- | :-- |\n| Cost Category Summary | Display > Statement of Accounts > Cost Centres > Cost Category Summary | Summary by cost category |\n| Cost Centre Breakup | Display > Statement of Accounts > Cost Centres > Cost Centre Breakup | Detailed breakup of a cost centre |\n| Ledger Breakup | Open any cost centre report > drill down | See which ledgers contributed to that cost centre |\n\n## Cost centre versus a group\n\nA group decides where a balance lands on the balance sheet. A cost centre divides an amount that has already been booked, without changing the ledger it sits in. Rent is still rent in the profit and loss statement whether it is allocated to two departments or twenty; the cost centre report is what tells you how much of it belongs to each department. That is why cost centres never replace ledgers - they sit alongside them.\n\n## Allocating in a sales or purchase voucher\n\nCost centres are not limited to expenses. On a sales voucher, allocating the line to a branch cost centre gives revenue by branch. On a purchase voucher it gives purchase cost by project. The allocation screen appears once the feature is enabled and the ledger is one that supports it, so if the prompt does not appear, check that Maintain Cost Centres is still set to Yes and that the voucher has an amount to allocate.\n\n## What cost centres do not do\n\n- They do not change the ledger balance or the trial balance; they only split an amount for analysis.\n- They do not replace a separate company for a different business; that needs its own books.\n- They are not a substitute for inventory godowns, which track stock quantities rather than money.\n- They do not report on their own unless you open the cost centre reports rather than the standard statements.\n\n## When to use Cost Centres vs Cost Categories\n| Scenario | Recommendation |\n| :-- | :-- |\n| Track by Department only (Sales/HR/Accounts) | Use Cost Centres only |\n| Track by Department and Project together on the same entry | Use Cost Categories + Cost Centres |\n| Track branch-wise expenses | Use Cost Centres with branch names |\n| Simple profitability by team | Use Cost Centres only (easier to manage) |\n\n## Tips\n- Keep cost centre names short and consistent (avoid duplicates).\n- Don't create too many cost centres at the start - add as needed.\n- Use cost centres mainly for expenses/incomes where analysis is required.\n- Review Cost Centre Breakup reports monthly for better cost control.\n- Decide the naming convention before the first allocation, because renaming later leaves old vouchers under the old name.",
    // CHANGE: 2026-11-03 — GSC 28d: 59 impressions, 0 clicks, position 10.7.
    // CHANGE: 2026-12-21 — GSC 16-month report: 1,256 impressions, 0 clicks, position 7.8.
    // Title now matches the exact query "cost centre in tally prime".
    seoTitle: 'Cost Centre in Tally Prime',
    seoDescription:
      "Cost centre in TallyPrime: enable from F11 > Accounting Features, create cost centres and categories, allocate expenses in vouchers and read the Breakup report.",
    keywords: [
      'cost centre in tally prime',
      'cost category in tally prime',
      'departmental accounting in tally',
      'project tracking in tally prime',
      'how to enable cost centre in tally prime'
    ],
    faqs: [
      { q: 'What is the difference between Cost Centre and Cost Category in TallyPrime?', a: 'A Cost Centre is a single unit (Department/Project). A Cost Category allows you to use two dimensions together (e.g., Department + Project) in the same voucher.' },
      { q: 'How to enable Cost Centres in TallyPrime?', a: 'Press F11 (Company Features) > Accounting Features and set Maintain Cost Centres to Yes. Accept with Ctrl+A.' },
      { q: 'Can I track expenses department-wise in TallyPrime?', a: 'Yes. Enable Cost Centres, create cost centres for each department, and allocate the relevant ledgers/amounts in vouchers. Then view Cost Centre Breakup reports.' },
      { q: 'Do I need Cost Categories for every business?', a: 'No. Most businesses only need Cost Centres. Use Cost Categories only if you need to analyse by two classifications at the same time.' }
    ],
    leadMagnet: { id: 'lm-cost-centre', title: 'Cost Centre Setup Checklist (PDF)', description: 'Checklist for enabling and using cost centres effectively.', type: 'pdf', downloadPath: '/downloads/cost-centre-setup-checklist.pdf', requiresLead: true, fields: ['name','email','phone'], ctaText: 'Download Checklist' },
    modulePromo: { title: 'Departmental Accounting Made Easy', body: 'Our industry-specific modules extend cost centre capabilities.', productUrl: '/modules', badge: 'Our Modules' }
  },
  {
    id: 'tally-inventory-bom-godowns',
    slug: 'tally-inventory-bom-godowns',
    sectionId: 'inventory',
    sectionTitle: 'Inventory, BOM & Godowns',
    order: 1,
    title: 'TallyPrime Inventory Masters: Stock Items, Units, Godowns & Bill of Materials (BOM)',
    intro: 'Learn how to set up and manage inventory masters in TallyPrime - Stock Groups, Units of Measure, Stock Items, Godowns/Locations and Bill of Materials (BOM).',
    bodyMd: '## What you will learn\n- How to enable inventory features in TallyPrime\n- How to create and manage Units of Measure\n- How to create Stock Groups and Stock Items\n- How to create Godowns/Locations for multi-location tracking\n- How to create and use a Bill of Materials (BOM) for assembly/manufacturing\n- How to review stock reports for better control\n\n## 1. Enable Inventory Features\nBefore creating any stock masters, enable inventory in your company.\n\n1. Press F11 (Company Features) > Inventory Features.\n2. Set Maintain Inventory to Yes.\n3. Set other options (Batches, Godowns, BOM) as per your business requirement.\n4. Accept with Ctrl+A.\n\n## 2. Units of Measure\nEvery Stock Item must be linked to a Unit of Measure (UOM). You can create simple units (Nos, Pcs, Kg) or compound units as needed.\n\n1. Go To (Alt+G) > Create Master > Unit of Measure (or Inventory Info > Units of Measure > Create).\n2. Select the type (Simple/Compound).\n3. Enter the unit symbol and formal name.\n4. Accept with Ctrl+A.\n\n## 3. Stock Groups\nStock Groups help classify similar Stock Items for better reporting.\n\n1. Go To (Alt+G) > Create Master > Stock Group (or Inventory Info > Stock Groups > Create).\n2. Enter the Group Name (e.g., Raw Materials, Finished Goods).\n3. Under which group - select Primary if it is a top-level group, else select the parent group.\n4. Accept with Ctrl+A.\n\n## 4. Stock Items\nStock Items are the actual products you buy/sell or manufacture.\n\n1. Go To (Alt+G) > Create Master > Stock Item (or Inventory Info > Stock Items > Create).\n2. Enter the Stock Item Name.\n3. Select the Stock Group.\n4. Select the Unit of Measure.\n5. Set GST details (HSN/SAC) if applicable.\n6. Set opening balance if needed (Quantity, Rate, Value).\n7. Accept with Ctrl+A.\n\n**Tip:** Always create Units of Measure first, then Stock Groups, then Stock Items. This avoids errors while creating Stock Items.\n\n## 5. Godowns/Locations\nGodowns (also called Locations) help track stock across multiple warehouses, stores or godowns.\n\n1. Go To (Alt+G) > Create Master > Godown (or Inventory Info > Godowns > Create).\n2. Enter the Godown Name (e.g., Main Godown, Branch Store).\n3. Under - select Primary or a parent godown if you want sub-locations.\n4. Accept with Ctrl+A.\n\nWhen recording purchase/sales vouchers, you can specify the godown to track stock movement accurately.\n\n## 6. Bill of Materials (BOM)\nA Bill of Materials (BOM) is used in manufacturing/assembly. It defines the list of raw materials/components required to produce one unit of a finished good, along with their quantities.\n\n**When to use BOM:** Use BOM only when you manufacture/assemble a finished item from raw materials. For trading (buy/sell as-is), BOM is not required.\n\n### Create a BOM\n1. Go To (Alt+G) > Create Master > Stock Item and create/open the finished goods Stock Item.\n2. Set "Set components (Bill of Materials)" to Yes.\n3. In the BOM screen, add each raw material/component, its Unit of Measure and Quantity required to make 1 unit of the finished item.\n4. Accept with Ctrl+A.\n\n### Use BOM in Stock Journal (Manufacturing Entry)\nTo record production using BOM:\n1. Press Alt+F7 (Stock Journal) or Go To (Alt+G) > Create Voucher > Stock Journal.\n2. In the Source column, select the raw materials/components and enter quantities consumed.\n3. In the Destination column, select the finished goods item. TallyPrime will pick components from the BOM (or you can enter manually).\n4. Accept with Ctrl+A.\n\n## 7. Key Inventory Reports to Review\n| Report | Path | Purpose |\n| :-- | :-- | :-- |\n| Stock Summary | Display > Inventory Reports > Stock Summary | Overall stock position by Stock Group/Item |\n| Stock Item Ledger | Display > Inventory Reports > Stock Item > Stock Item Ledger | Movement of a single Stock Item (receipts/issues) |\n| Godown Summary | Display > Inventory Reports > Godown Summary | Stock position per godown/location |\n| Stock Aging Analysis | Display > Inventory Reports > Movement Analysis > Stock Aging | Identify slow/old stock |\n\n## Quick Tips\n- Use Go To (Alt+G) for faster access to any master or report in TallyPrime.\n- Keep your Stock Groups logical (Raw Materials, Semi-Finished, Finished Goods) for cleaner reports.\n- If you track by batches/expiry, enable Batches in F11 > Inventory Features.\n- Always verify stock reports after entries to catch quantity/rate issues early.',
    seoTitle: 'TallyPrime Inventory, Godowns & BOM',
    seoDescription: 'Create Stock Items, Units of Measure, Stock Groups, Godowns and Bill of Materials (BOM) in TallyPrime with step-by-step instructions and reports to check.',
    // CHANGE: 2026-12-24 — 2027 intent keyword added.
    keywords: ['tally prime inventory', 'tally inventory 2027', 'stock items in tally prime', 'units of measure in tally prime', 'godown in tally prime', 'bill of materials in tally prime', 'bom in tally prime'],
    faqs: [
      { q: 'How to enable inventory in TallyPrime?', a: 'Press F11 (Company Features) > Inventory Features and set Maintain Inventory to Yes. Accept with Ctrl+A.' },
      { q: 'What is the difference between Stock Group and Stock Item?', a: 'A Stock Group is a classification (e.g., Raw Materials), while a Stock Item is the actual product/item you buy, sell or manufacture.' },
      { q: 'How to create a godown in TallyPrime?', a: 'Go To (Alt+G) > Create Master > Godown, enter the godown name, set under Primary (or parent godown), and accept with Ctrl+A.' },
      { q: 'What is BOM in TallyPrime and when to use it?', a: 'Bill of Materials (BOM) defines raw materials/components required to make a finished good. Use it for manufacturing/assembly. For trading (buy/sell as-is), BOM is not needed.' },
      { q: 'Can I track stock across multiple locations in TallyPrime?', a: 'Yes. Create multiple Godowns/Locations under Inventory Masters and specify the godown in purchase/sales/stock journal vouchers to track location-wise stock.' }
    ],
    modulePromo: { title: 'Advanced Inventory Control', body: 'Our add-ons/modules enhance inventory for trading/manufacturing with smarter reports and controls.', productUrl: '/modules', badge: 'Our Modules' }
  },
  // CHANGE: 2026-10-22 — the six sections below (gst-compliance, payroll-hrms,
  // reports-analysis, integration, career-prep, tss-licensing-cloud) existed in SECTIONS but
  // had NO lessons, so the sidebar opened an empty panel and the owner reported a section
  // with no content. Every one of them now carries a real, version-specific guide.
  {
    id: 'tally-gst',
    slug: 'tally-gst',
    sectionId: 'gst-compliance',
    sectionTitle: 'GST in Tally Prime',
    order: 1,
    // CHANGE: 2026-12-24 — 2027 framing added (slug unchanged).
    title: 'GST in Tally Prime: Setup, Invoicing and GST Reports (2027)',
    intro:
      'Enable GST in TallyPrime 7.2, set GSTIN, HSN/SAC and tax ledgers, raise a GST invoice and generate or export GSTR-1, GSTR-3B and GST reports step by step.',
    bodyMd:
      "GST is built into TallyPrime 7.2 - there is no separate GST add-on to buy. Once GST is switched on in Company Features, TallyPrime adds GST fields to your masters and vouchers, prints GST-compliant invoices, and produces the statutory reports you need for filing.\n\n## 1. Enable GST in Company Features\nPress F11 (Company Features) and switch on the GST options you need. Every option is independent, so most businesses enable plain GST first and add e-Invoicing or e-Way Bills later.\n\n| Option | What it turns on | When you need it |\n| :-- | :-- | :-- |\n| Maintain GST | GST fields on ledgers and vouchers, plus the GST report set | Every GST-registered business |\n| Maintain GST with TDS | TDS deducted on GST payments, with reporting for it | Businesses that deduct TDS while paying GST |\n| Maintain GST with TCS | Tax collected at source on GST | Businesses receiving large GST payments from registered buyers |\n| Enable e-Invoicing | IRP invoice numbering and IRN capture on invoices | Turnover above the notified e-Invoice threshold (Rs 5 crore) |\n| Enable e-Way Bills | e-Way Bill details on sales and purchase documents | Goods movement above the notified e-Way Bill threshold (Rs 50,000) |\n\nAccept the screen with Ctrl+A. The change applies to the company immediately.\n\n## 2. Create the ledgers that GST needs\n| Ledger type | Where it goes | Key settings |\n| :-- | :-- | :-- |\n| Party ledger (customer / supplier) | Any of the normal groups | Enable GST = Yes, Applicable for = Goods or Services, HSN code or SAC, GSTIN and State for registered parties |\n| GST output ledgers (CGST, SGST, IGST at each rate) | Duties and Taxes | One ledger per rate, for example GST 5, 12, 18 and 28 |\n| Input tax credit ledgers (Input CGST, Input SGST, Input IGST) | Duties and Taxes | Without these, the tax you pay on purchases is treated as an expense instead of a credit |\n| Non-GST ledgers | Normal groups | Leave Enable GST = No so that no tax is calculated against them |\n\nSet the HSN code to the number of digits the law asks for (2, 4, 6 or 8) and make sure the state on the party ledger matches the state in its GSTIN - a mismatch is the most common reason for a wrong tax split.\n\n## Add or change a GSTIN on a ledger\n1. Press **Alt+G** (Go To) > **Alter Master > Ledger** and select the customer or supplier ledger.\n2. Keep **Enable GST = Yes**, set **Applicable for** to Goods or Services, and enter the GSTIN.\n3. Set the **State** to the state encoded in that GSTIN, then accept with **Ctrl+A**.\n\nThe GSTIN on the party ledger is what TallyPrime prints on the invoice and uses to decide the tax split, so correct it before the first voucher for that party.\n\n## 3. Raise a GST invoice\n1. Press F8 for a Sales voucher and pick the customer ledger.\n2. Enter the item name, quantity and rate. The GST rate and HSN/SAC flow in from the ledger setup.\n3. Check the tax split - CGST plus SGST for an intra-state sale, IGST for an inter-state sale.\n4. Press Alt+P to print. Choose Original for Recipient, Duplicate for Transporter or Counterfoil.\n5. Set invoice numbering under F11 > Accounts Info > Invoice Numbering so every invoice number is generated and reused consistently across the GST reports.\n\nA GST invoice must carry the supplier GSTIN, the buyer GSTIN and state, a sequential invoice number and date, the HSN/SAC, the taxable value, the tax split and the total. The printed invoice from TallyPrime already carries all of these.\n\n## 4. Work with the GST reports\nGateway of Tally > Display > Statutory Reports > GST Reports gives you GSTR-1, GSTR-3B, GST Summary, GST Invoice details and the input tax credit reconciliation. Press Alt+E on any report to export it to Excel, XML or JSON, which is how most accountants hand data to their filing software.\n\nDownloading GSTR-2A and GSTR-2B from the portal, e-Invoice and e-Way Bill utilities all need an active TSS. When TSS expires, TallyPrime keeps your accounting working but those statutory utilities are restricted until it is renewed.",
    // CHANGE: 2026-11-03 — GSC 28d: 347 impressions, 1 click (0.29%), position 6.7. The
    // snippet now promises the three things people ask for (enable, invoice, report) instead
    // of listing report names.
    // CHANGE: 2026-11-24 — GSC 28d: 945 impressions, 2 clicks. A shorter title leaves room
    // for the full brand suffix while still carrying the three queries people type.
    // CHANGE: 2026-12-21 — GSC 16-month report: 3,073 impressions, 8 clicks (0.26%), position 6.9.
    // Title now names GSTR-3B (the query people type) and the description spells out the
    // enable -> ledger -> invoice -> report path with the actual export key.
    // CHANGE: 2026-12-24 — 2027 keyword added to the SERP title (24 chars + brand suffix).
    seoTitle: 'GST in Tally Prime 2027',
    seoDescription:
      'Enable GST in TallyPrime, set GSTIN, HSN/SAC and tax ledgers, raise a GST invoice and generate or export GSTR-1 and GSTR-3B from GST Reports with Alt+E.',
    quickAnswer:
      'GST is built into TallyPrime: press F11 (Company Features), switch on Maintain GST, add GSTIN, HSN/SAC and State on the party ledger, then record the voucher. GST reports are under Display > Statutory Reports > GST Reports.',
    faqIntro: 'Short answers to the GST questions most often asked by Tally users.',
    relatedLinks: [
      { title: 'Create a company and set GST details', href: '/tally-insights/company-masters/how-to-create-company-in-tally' },
      { title: 'Ledger masters and groups', href: '/tally-insights/company-masters/masters-ledgers-groups' },
      { title: 'TallyPrime shortcut keys', href: '/tally-insights/shortcuts-cheat-sheet/tally-prime-shortcuts-complete-list' },
    ],
    keywords: [
      // CHANGE: 2026-12-24 — 2027 intent keywords.
      'gst in tally prime 2027',
      'tally gst setup 2027',
      'gst in tally prime',
      'how to enable gst in tally prime',
      'gstr 1 in tally prime',
      'gstr 3b in tally prime',
      'hsn code in tally prime',
      'gst invoice in tally prime'
    ],
    examples: [
      {
        title: 'Intra-state GST sale',
        steps: [
          'Enable GST in Company Features (F11) and accept with Ctrl+A',
          'Create the customer ledger with Enable GST = Yes, HSN/SAC and GSTIN',
          'Create GST ledgers for each applicable rate under Duties and Taxes',
          'Press F8, select the customer, enter item, quantity and rate',
          'Verify CGST and SGST split, then print with Alt+P'
        ],
        notes: [
          'Inter-state sales show IGST instead of CGST plus SGST',
          'Create input tax credit ledgers before your first purchase voucher'
        ]
      }
    ],
    faqs: [
      {
        q: 'How do I enable GST in TallyPrime 7.2?',
        a: 'Press F11 to open Company Features, switch on Maintain GST in the GST section, enable e-Invoicing or e-Way Bills if you need them, then accept with Ctrl+A.'
      },
      {
        q: 'Where do I enter the HSN code in Tally Prime?',
        a: 'While creating the ledger (Enable GST = Yes, then Applicable for and the HSN/SAC field) and on the voucher line when the ledger does not already carry one.'
      },
      {
        q: 'How do I generate GSTR-1 and GSTR-3B from Tally Prime?',
        a: 'Go to Display > Statutory Reports > GST Reports, pick GSTR-1 or GSTR-3B, set the period and press Alt+E to export to Excel, XML or JSON.'
      },
      {
        q: 'Why is the e-Way Bill option unavailable in Tally Prime?',
        a: 'e-Way Bills must be enabled in Company Features and they need an active TSS. If TSS has expired, the statutory utilities are restricted until it is renewed.'
      },
      {
        q: 'Do I need a separate GST add-on for Tally Prime?',
        a: 'No. GST, TDS and TCS are built into TallyPrime 7.2. The statutory download and e-Invoice utilities need an active TSS, not an add-on.'
      }
    ],
    modulePromo: {
      title: 'GST-Ready Setup for Your Business',
      body: 'We set up ledgers, tax rates, invoice numbering and GST reports for your industry, then hand over a working company.',
      productUrl: '/contact?service=GST%20Implementation',
      badge: 'Implementation'
    }
  },
  {
    id: 'tally-payroll-hrms',
    slug: 'tally-payroll-hrms',
    sectionId: 'payroll-hrms',
    sectionTitle: 'Payroll, HR & Attendance',
    order: 1,
    title: 'Payroll in TallyPrime: The Built-In Payroll Module Explained',
    intro:
      'TallyPrime 7.2 ships with a complete payroll module that is switched off by default. This guide shows how to enable it, what it handles natively for salary, PF, ESI, Professional Tax and TDS, and the few cases that genuinely need an HRMS add-on.',
    bodyMd:
      "Most teams assume payroll needs a separate software licence. It does not. TallyPrime has a full payroll module built in - it is simply switched off by default, which is why so many businesses conclude the feature does not exist. Switch it on and employees, salary structures, attendance, pay sheets and payslips all live inside TallyPrime, and the salary cost posts to your books automatically.\n\n## Turning payroll on\n1. Open Company Features (F11).\n2. Press F11 again on the Features screen to show more features.\n3. Set Maintain Payroll to Yes and accept with Ctrl+A.\n\nThe Payroll menus and voucher types only appear after this step.\n\n## What TallyPrime payroll does natively\n| Capability | Where it lives in TallyPrime 7.2 |\n| :-- | :-- |\n| Employee groups and employees | Create Master > Payroll Masters > Employee Group / Employee |\n| Salary structure | Salary Details inside the employee record - earnings and deductions per employee |\n| Pay heads | Payroll Masters > Pay Head, with the calculation type that suits the head |\n| Attendance | Attendance voucher for the month, or attendance imported from a device |\n| Monthly salary run | Payroll voucher (Ctrl+F4), one per employee per month |\n| Statutory deductions | PF, ESI, NPS, Professional Tax and Income Tax through pay heads and the statutory records |\n| Pay sheet | Payroll Reports > Pay Sheet - one line per employee for the month |\n| Payroll register and statements | Payroll Register plus employee-wise and pay-head-wise statements |\n| Payslips | Print or email a payslip for an employee from inside TallyPrime |\n| Department-wise salary cost | Tag payroll vouchers with cost centres |\n\n## Setting up a pay head\n\nA pay head is one line of the salary structure - Basic, House Rent Allowance, Conveyance, Provident Fund, Professional Tax, and so on. Each pay head is created once with the calculation type that matches how it is computed, and then attached to employees through Salary Details. Two things go wrong here more often than anywhere else in payroll:\n\n- **A pay head created as a fixed amount** stays the same for every employee, even when it should scale with salary.\n- **A pay head left out of Salary Details** is never applied, so the pay sheet silently prints a lower total than the offer letter.\n\nSet the pay heads up once, review the structure with the accounts team, and only then run the first month.\n\n## The monthly payroll cycle\n\n1. Record attendance for the month, either through the Attendance voucher or from the device that tracks it.\n2. Raise the Payroll voucher (Ctrl+F4) for each employee, with the pay heads and the attendance already in place.\n3. Open the Pay Sheet and check one employee against their salary structure before accepting the batch.\n4. Print or email the payslips.\n5. Check the statutory reports for PF, ESI, Professional Tax and TDS before the payment is released.\n\nRunning the cycle in this order keeps the pay sheet, the payslips and the statutory reports describing the same month.\n\n## What is genuinely not native\n| Requirement | What it actually needs |\n| :-- | :-- |\n| Biometric or mobile check-in | A device or app that writes attendance into TallyPrime - the payroll calculation still happens in Tally |\n| Employee self-service (leave requests, own payslips, documents) | An HRMS or web portal |\n| Recruitment, onboarding, appraisals | An HRMS - TallyPrime has no HR process workflows |\n| Group-wide HR dashboards across many companies | An HRMS or a reporting layer on top of Tally data |\n\n## The honest split\nUse TallyPrime payroll when the requirement is to pay employees correctly, apply PF, ESI, Professional Tax and TDS as applicable, and keep salary cost in the same books as the rest of the business. That covers most small and mid-sized businesses, and it costs nothing extra beyond your existing licence.\n\nLook at an HRMS when the requirement moves from paying people to managing people - self-service, biometric attendance, leave workflows, appraisals, multi-company HR reporting.\n\n## Common payroll mistakes\n\n- Paying salary through a Payment voucher for months, then enabling payroll and finding no attendance history to run it from.\n- Editing a posted Payroll voucher instead of passing a correction, which breaks the month-wise payroll register.\n- Forgetting that a new joiner needs both an employee record and a salary structure before the first payroll run.\n- Leaving statutory pay heads out of the structure, so PF or Professional Tax has to be added by hand every month.\n\n## One rule worth keeping\nSalary is a book-of-record transaction. If payroll is calculated in a separate system, post the result into TallyPrime systematically instead of re-typing it. A gap between the outside payroll register and the Tally salary ledger is the most common payroll audit problem we see, and it is entirely avoidable.",
    // CHANGE: 2026-12-21 — GSC 16-month report: 257 impressions, 1 click, position 10.1.
    seoTitle: 'Payroll in Tally Prime',
    seoDescription:
      "Payroll in TallyPrime is built in, not an add-on. Enable Maintain Payroll, set up pay heads, run salary vouchers and get payslips, PF, ESI and TDS reports.",
    keywords: [
      // CHANGE: 2026-12-24 — 2027 intent keywords.
      'tally payroll 2027',
      'tally hrms 2027',
      'payroll in tally prime',
      'tally prime payroll module',
      'maintain payroll in tally prime',
      'how to enable payroll in tally prime',
      'payslip in tally prime',
      'tds on salary in tally prime',
      'tally prime hrms'
    ],
    faqs: [
      {
        q: 'Does Tally Prime have a built-in payroll module?',
        a: 'Yes. TallyPrime ships with a full payroll module, it is just hidden until you enable it. Open Company Features with F11, press F11 again on that screen to show more features, set Maintain Payroll to Yes and accept with Ctrl+A. The Payroll masters, the Attendance voucher and the Payroll voucher (Ctrl+F4) then become available.'
      },
      {
        q: 'How do I record salary expenses in Tally Prime?',
        a: 'Once payroll is enabled, raise a Payroll voucher (Ctrl+F4) for each employee for the month. The voucher posts the earnings to your salary ledgers and the deductions to the PF, ESI, Professional Tax and TDS ledgers you mapped in the pay heads. A one-off payment outside payroll can still be booked with a Payment or Journal voucher against the Salary and Wages ledger.'
      },
      {
        q: 'Is TDS on salary computed automatically in Tally Prime?',
        a: 'Yes. Once TDS on salary is enabled and the employee tax details are recorded, TallyPrime computes the deduction on the payroll voucher and reports it in the TDS reports and Form 24Q.'
      },
      {
        q: 'Can I email payslips from Tally Prime?',
        a: 'Yes. Open the Pay Sheet or the employee payroll report and print or email the payslip directly from TallyPrime, with the company details and month already filled in.'
      },
      {
        q: 'When do I need an HRMS instead of Tally payroll?',
        a: 'When the requirement is managing people rather than paying them: employee self-service, biometric or mobile attendance, leave approval workflows, appraisals, recruitment, and group-wide HR dashboards across several companies. For calculating salary and statutory deductions, TallyPrime payroll is sufficient.'
      }
    ],
    modulePromo: {
      title: 'HRMS That Posts Straight Into TallyPrime',
      body: 'Employee records, one-click payroll, attendance, payslips and statutory compliance - integrated with TallyPrime.',
      productUrl: '/hrms',
      badge: 'Our HRMS'
    }
  },
  {
    id: 'tally-reports-analysis',
    slug: 'tally-reports-analysis',
    sectionId: 'reports-analysis',
    sectionTitle: 'Reports, Analysis & Audit Readiness',
    order: 1,
    // CHANGE: 2026-12-24 — 2027 framing added (slug unchanged).
    title: 'TallyPrime Reports: Balance Sheet, Profit and Loss, Cash Flow and Audit Readiness (2027)',
    intro:
      'A practical map of the TallyPrime 7.2 report suite - how to reach every report, what it answers, and how to use the reports to close the books audit-ready.',
    bodyMd:
      "TallyPrime has more reports than most people ever open, and most of them are one Alt+G away. Knowing which report answers which question is the difference between a five-minute review and an afternoon of exporting Excel.\n\n## The report map\n| Report | Where to find it | The question it answers |\n| :-- | :-- | :-- |\n| Balance Sheet | Display > Financial Reports > Balance Sheet | What do we own and owe on this date? |\n| Profit and Loss | Display > Financial Reports > Profit and Loss | Did we make money this period, and from where? |\n| Cash Flow | Display > Cash Flow | Where did the cash come from and where did it go? |\n| Trial Balance | Display > Financial Reports > Trial Balance | Do the ledger balances agree with the group totals? |\n| Day Book | Display > Day Book | What exactly happened on one day, voucher by voucher? |\n| Books of Accounts (Ledger, Journal, Voucher) | Display > Books of Accounts | Full detail for one ledger, the journal, or a voucher type |\n| Receivables and Payables (aged) | Display > Financial Reports > Receivables / Payables | Who owes us, who do we owe, and for how long? |\n| Stock / Godown / Item reports | Display > Inventory Reports | What stock do we hold, where, and at what value? |\n| GST and TDS reports | Display > Statutory Reports | What has to be filed, and what is the position on each party? |\n| Audit and analysis | Gateway of Tally > Display > Audit and Analysis | Turnover, profitability and trend views for a given period |\n\n## Faster navigation\n- Alt+G (Go To) opens a search box - type Balance Sheet, Cash Flow or Receivables and jump straight there.\n- F12 (Configure) changes the report on screen: period, columns, ledger grouping, cost centre split.\n- Alt+P prints, Alt+E exports to Excel, XML, JSON or JPEG.\n- Ctrl+G (Switch To) moves to another task without losing the report you had open - useful while a voucher is on screen.\n\n## A month-end review routine that actually closes the books\n1. Run Bank Reconciliation for every bank account and clear the unreconciled list. An unreconciled book is the most common audit query.\n2. Review the Cash Flow statement, not just the P&L - profit that has not turned into cash is the first thing an auditor asks about.\n3. Compare the Balance Sheet with the previous period and investigate every movement that is not explained by a known transaction.\n4. Reconcile the TDS payable ledger with the TDS reports before you pay, so the challan and the books agree.\n5. Match the stock report with the physical count for at least the high-value items, and record the difference through a Stock Journal rather than a Journal.\n6. Export the Trial Balance and the Balance Sheet and keep them with the voucher print for the period.\n\n## Audit-ready habits that cost nothing\n- Give every user a separate login and set security levels so only the right people can alter masters.\n- Make sure the Books Beginning From date is right, because every report is calculated from it.\n- Use narration on Journal and Payment vouchers - it is the first thing an auditor reads.\n- Keep vouchers dated in the period they belong to; back-dated entries are the second most common query.\n- Take a backup before any rewriting of data, and never rewrite data to fix a report.",
    // CHANGE: 2026-12-21 — GSC 16-month report: 358 impressions, 3 clicks, position 10.0.
    seoTitle: 'TallyPrime Reports: Daybook & P&L',
    seoDescription:
      'TallyPrime reports guide: balance sheet, profit and loss, cash flow, trial balance, daybook, GST and TDS, plus a month-end audit routine and export tips.',
    keywords: [
      // CHANGE: 2026-12-24 — 2027 intent keywords.
      'tally reports 2027',
      'tally prime reports 2027',
      'tally prime reports',
      'how to check balance sheet in tally',
      'cash flow statement in tally prime',
      'trial balance in tally prime',
      'audit ready tally books',
      'tally prime go to shortcut reports'
    ],
    faqs: [
      {
        q: 'How do I open the Balance Sheet in Tally Prime?',
        a: 'Press Alt+G (Go To), type Balance Sheet and press Enter. F12 then lets you set the period and the columns you want.'
      },
      {
        q: 'Does Tally Prime have a cash flow statement?',
        a: 'Yes. Open it from Display > Cash Flow, or search for Cash Flow with Alt+G. Review it monthly alongside the profit and loss account.'
      },
      {
        q: 'How do I export a Tally report to Excel?',
        a: 'Open the report and press Alt+E, then choose Excel. The export respects the period and configuration you have set on screen.'
      },
      {
        q: 'What is the fastest way to find a report in TallyPrime 7.2?',
        a: 'Use Alt+G (Go To) and type part of the report name. It searches masters, reports and voucher types from anywhere in the product.'
      }
    ],
    modulePromo: {
      title: 'Custom Reports For Your Business',
      body: 'Need a report TallyPrime does not ship with - MIS packs, branch-wise MIS, custom ageing or statutory formats? We build them as TDL modules.',
      productUrl: '/modules',
      badge: 'Our Modules'
    }
  },
  {
    id: 'tally-integration-excel-xml-odbc',
    slug: 'tally-integration-excel-xml-odbc',
    sectionId: 'integration',
    sectionTitle: 'Integration (Excel Power Query, XML API, ODBC)',
    order: 1,
    title: 'TallyPrime Integration: Excel, XML API, ODBC and Power Query',
    intro:
      'Move data in and out of TallyPrime 7.2 - Excel import and export, the XML API for automation, ODBC connectivity and Power Query reporting.',
    bodyMd:
      "TallyPrime is a closed accounting book, but it is not a closed data silo. It exports, it imports, and it serves data over an API - which is how a finance team stops re-keying numbers between Tally and Excel.\n\n## Choose the right route\n| What you want to do | Tool to use | How it works |\n| :-- | :-- | :-- |\n| Bring ledgers, items and opening balances in from Excel | Excel import | Gateway of Tally > Import of Data > Masters, point at an Excel sheet and map the columns |\n| Take a report out for analysis | Export (Alt+E) | Export any report to Excel, XML, JSON or JPEG |\n| Push and pull data automatically | XML API | TallyPrime serves XML over HTTP on your own machine, so any script or service can read and write |\n| Build dashboards in Excel or Power BI | ODBC or Power Query | Connect to the Tally data source and treat the ledgers as tables |\n| Send data to a website or portal | XML API | Post vouchers, masters and reports from your own server to the Tally API |\n\n## Excel import, step by step\n1. Prepare one row per master, with a header row that names each field exactly as Tally expects.\n2. Gateway of Tally > Import of Data > Masters (or Vouchers for voucher data).\n3. Choose the file, then map each spreadsheet column to the Tally field in the mapping screen.\n4. Create or alter masters as part of the import - tick the option if you want the import to create masters that do not exist yet.\n5. Import, then review the log. Every rejected row is listed with the reason.\n6. Verify with a display list before you close the screen - an import that half worked is worse than no import.\n\n## Where a direct Excel import goes wrong\n\nTally's own import screen works, but every check is yours:\n\n- Column headers have to match the field names Tally expects. Rename a header and that column simply stays unmapped.\n- The import log lists rejected rows with a reason. Somebody still has to read it, and rejected rows are common when dates, GSTINs and numbers arrive in a different format.\n- Excel can change a date or a number while formatting a cell, so the value you typed is not always the value Tally receives.\n- Creating masters during an import can add duplicates when the same ledger already exists under a slightly different name. Most companies already have masters, so they should be maintained in Tally rather than re-imported every month.\n- A partly successful import is the dangerous one: some rows land, some do not, and the books look plausible until somebody checks a report.\n\n## How our integration team handles it\n\nOur Data Integration service is built for exactly this. It maps your Excel columns to Tally fields once instead of every month, applies error validation logic before values reach the books, and can schedule recurring bulk imports so a monthly file is not a manual chore. The same secure API bridges cover XML API posting, ODBC/data-bridge reporting and marketplace or CRM sync.\n\nThat is the difference between a menu path you found online and a repeatable workflow configured and supported for your company. If your file shape changes, you are not the one debugging a rejected-row log.\n\n## The XML API\nTallyPrime can run as a server on your workstation or server and answer requests over HTTP, typically on port 9000. You send a request that names the company and the data you want, and TallyPrime returns XML (JSON is supported as well).\n\n- Point the request at the local host and the company, so the data never leaves the office network unless you build it that way.\n- The usual pattern is a scheduled script that reads the day's vouchers and writes them into your own reporting store.\n- Keep the request templates in version control and log every request - an integration that nobody can debug is worse than a manual export.\n- Always open and close the company session inside a single request. A half-open session is the most common cause of empty responses.\n\n## ODBC and Power Query\nInstall the Tally ODBC driver, enable the ODBC connection from Company Features, then connect any ODBC-compliant tool (Excel Power Query, Power BI, Tableau) to the Tally data source and treat masters, ledgers and vouchers as tables.\n\nWith Power Query the same job is done through the API: choose Get Data > Web, point it at the Tally request URL and let Power Query parse the XML response. Refresh on a schedule and your dashboard updates without anybody exporting anything.\n\n## Practical advice\n- Import masters once and maintain them in Tally. Re-importing the same masters every month is how duplicates appear.\n- Export to CSV rather than Excel for anything that will be loaded into another system - it avoids date and number formatting surprises.\n- Keep a sandbox company for integration testing so a bad request never touches live books.\n- Log every automated write. Automation without a log is an audit finding waiting to happen.",
    seoTitle: 'TallyPrime Excel, XML API & ODBC',
    seoDescription:
      'Import Excel into TallyPrime without the rejected-row surprises. Excel import limits, XML API, ODBC and Power Query explained by a Tally Certified Partner.',
    keywords: [
      // CHANGE: 2026-12-24 — 2027 intent keywords.
      'tally integration 2027',
      'tally excel import 2027',
      'tally prime integration',
      'tally xml api',
      'import data from excel to tally',
      'excel to tally import',
      'import excel to tally prime',
      'excel import in tally',
      'tally excel import',
      'tally power query',
      'tally odbc connectivity',
      'tally prime data export'
    ],
    faqs: [
      {
        q: 'How do I import ledgers from Excel into Tally Prime?',
        a: 'Use Gateway of Tally > Import of Data > Masters, select the Excel file, map the columns to Tally fields and import. Always check the import log for rejected rows.'
      },
      {
        q: 'What is the Tally XML API used for?',
        a: 'It lets your own scripts or services read and write TallyPrime data over HTTP - typically for automated exports, website posting or a reporting warehouse.'
      },
      {
        q: 'Can I connect Power BI or Power Query to TallyPrime?',
        a: 'Yes, through the ODBC driver or by calling the XML API from Power Query. Both give you ledgers, masters and vouchers as refreshable tables.'
      },
      {
        q: 'Which export format should I use for another accounting system?',
        a: 'Prefer CSV for structured data and XML for systems that accept it. Excel is fine for analysis, but date and number formatting can change values on import.'
      }
    ],
    modulePromo: {
      title: 'Stop Fighting Excel Imports',
      body: 'Our Data Integration service maps your columns once, validates values before they reach the books and schedules recurring bulk imports. XML API, ODBC and marketplace sync too.',
      productUrl: '/contact?service=Tally%20Integration',
      badge: 'Our Service'
    }
  },
  {
    id: 'tally-career-prep',
    slug: 'tally-career-prep',
    sectionId: 'career-prep',
    sectionTitle: 'Career Preparation (Interview, MCQ & Advanced)',
    order: 1,
    title: 'Tally Interview Questions and MCQs: Career Preparation Guide',
    intro:
      'Prepare for a Tally job or a client implementation role - the questions interviewers actually ask, MCQs with answers, and how to build a portfolio that gets you hired.',
    bodyMd:
      "Most Tally interviews are not about theory. The interviewer wants to know whether you can take a company from a blank screen to a working set of books, and whether you will notice when something is wrong with the data. These are the questions that come up most often, with the answer they are looking for.\n\n## Interview questions and how to answer them\n| Question | What the interviewer is really testing | How to answer it well |\n| :-- | :-- | :-- |\n| Difference between ERP 9 and Tally Prime | Whether you know the current product | Cover the interface, Go To navigation, multi-tasking and the data migration path - then say which one you would recommend and why |\n| How do you create a ledger with GST? | Whether you can set up statutory masters | Company Features first, then the ledger with Enable GST, Applicable for, HSN or SAC, GSTIN and state |\n| A customer says their books do not match the bank statement | Whether you can debug, not just operate | Bank reconciliation first, then unreconciled items, then the audit trail - never edit the books to make them agree |\n| How would you plan a new company implementation? | Whether you can run a project | Chart of accounts, masters, opening balances, voucher checks, GST setup, user roles, go-live plan |\n| What is contra and when do you use it? | Core accounting fundamentals | Movement between cash and bank only, and never for a receipt from a customer or a payment to a supplier |\n| How do you fix a wrong GST invoice after it is issued? | Whether you know the correction flow | Credit or debit note as per the situation, never an edit of the issued invoice |\n| Where do you check the TSS expiry? | Whether you understand licensing | F1 (Help) > Settings > License > Manage License shows the TSS validity, and Alt+R appears once a renewal is due |\n| How do you export data for the auditor? | Whether you can hand over cleanly | Export the required reports to Excel or PDF, keep the voucher print and the trial balance for the period |\n\n## Practice MCQs\n| Question | Options | Answer |\n| :-- | :-- | :-- |\n| Which shortcut opens the Go To search in TallyPrime? | A) F11 B) Alt+G C) Alt+F2 D) Ctrl+G | B) Alt+G |\n| Which voucher type records a cash deposit into the bank? | A) Payment B) Receipt C) Contra D) Journal | C) Contra |\n| Where is the HSN code maintained for a ledger? | A) Invoice print settings B) Ledger GST details C) Company Features only D) Bank reconciliation | B) Ledger GST details |\n| What is BRS? | A) Bank Receipt Summary B) Bank Reconciliation Statement C) Balance Sheet Report D) Batch Release Summary | B) Bank Reconciliation Statement |\n| TDS on salary is deducted when? | A) On customer receipts B) On salary payment C) On purchase orders D) On stock transfer | B) On salary payment |\n| Which report shows what you own and owe? | A) Profit and Loss B) Trial Balance C) Balance Sheet D) Cash Flow | C) Balance Sheet |\n\n## How to build a portfolio that gets you hired\n1. Build one complete company end to end - masters, vouchers, GST, bank reconciliation, a year-end close with all the reports exported.\n2. Write it up in two pages: what the business does, the chart of accounts you chose and why, and the checks you ran before go-live.\n3. Learn one add-on or TDL module. Knowing how to extend TallyPrime is what separates an operator from an implementer.\n4. Practise on the free TallyPrime education licence, then demo on a real client company structure.\n5. Keep your shortcuts muscle memory - interview demos are timed and navigation speed is visible.\n\n## Common mistakes to avoid in the interview\n- Claiming to know an add-on you have never opened. Say what you have used and what you would learn.\n- Describing ERP 9 menus as if they were TallyPrime menus - the interviewer will notice immediately.\n- Talking about features instead of outcomes. Say what the business gets, not what the screen does.\n- Forgetting the basics - contra, debit and credit, and why a trial balance must agree. These still get asked.",
    seoTitle: 'Tally Interview Q&A and MCQs',
    seoDescription:
      'TallyPrime interview questions, MCQs with answers, portfolio tips and common mistakes to avoid.',
    keywords: [
      'tally interview questions',
      'tally prime mcq questions',
      'tally job interview preparation',
      'tally accountant interview questions',
      'tally certification guide'
    ],
    faqs: [
      {
        q: 'How do I prepare for a Tally Prime interview?',
        a: 'Build one complete company end to end, know the report suite and the GST setup, practise the shortcuts, and be ready to explain a month-end close and a bank reconciliation.'
      },
      {
        q: 'Is a Tally certification required to get a Tally job?',
        a: 'It helps but it is not the deciding factor. Interviewers mostly test hands-on ability - masters, vouchers, GST, reconciliation and reports.'
      },
      {
        q: 'What is the most common Tally interview mistake?',
        a: 'Answering with ERP 9 habits in a TallyPrime interview, and describing screens rather than outcomes. Use Go To, Switch To and the TallyPrime menu names.'
      }
    ],
    modulePromo: {
      title: 'We Hire And Train Tally Professionals',
      body: 'Sarvadnya Infotech is a Tally Certified Partner and we hire accountants and implementers. See our current openings.',
      productUrl: '/careers',
      badge: 'We Are Hiring'
    }
  },
  {
    id: 'tss-licensing-upgrades-cloud',
    slug: 'tss-licensing-upgrades-cloud',
    sectionId: 'tss-licensing-cloud',
    sectionTitle: 'TSS, Licensing, Upgrades & Tally Cloud Access',
    order: 1,
    // CHANGE: 2026-12-24 — 2027 framing added (slug unchanged).
    title: 'TSS, Licensing, ERP 9 to Prime Upgrades and Tally Cloud Access (2027)',
    intro:
      'What Tally Software Services (TSS) is, which TallyPrime licence your business needs, how an ERP 9 upgrade works and what Tally Cloud Access gives you.',
    bodyMd:
      "TSS - Tally Software Services - is the annual subscription behind TallyPrime. It is what keeps the product compliant, keeps the screens current and unlocks the statutory utilities. Most upgrade questions are really TSS questions, so they are answered together here.\n\n## What TSS gives you\n| With active TSS | Without TSS |\n| :-- | :-- |\n| Statutory updates for GST, e-Invoice, e-Way Bill and payroll compliance | Your accounting keeps working, but statutory utilities and downloads are restricted |\n| GSTR-2A and GSTR-2B download inside TallyPrime | These downloads are blocked |\n| e-Invoice and e-Way Bill generation through the IRP and the e-Way Bill portal | Generation is restricted until it is renewed |\n| Online support and the latest release fixes | You run on whatever version you installed |\n| Tally Cloud Access for remote working | No remote access through Tally Cloud |\n\n## Which licence fits\n| Licence | Who it is for | What it gives |\n| :-- | :-- | :-- |\n| Silver | Single user, single company | Full accounting and compliance for one person |\n| Gold | Multiple users and multiple companies | Multi-user work and more than one company book |\n| Server | A whole office or branch | Unlimited users on the local network, one shared data set |\n| Education | Learners and trainees | A free learning licence with limited company books |\n\nTSS is purchased against the licence type, so a Gold user buys a multi-user TSS and a Silver user buys a single-user TSS. Check what you hold before you buy - press F1 (Help) > Settings > License > Manage License, which shows the licence details together with the TSS coverage end date and the renewal option. From that screen press F9 (Renew TSS), or press Alt+R (Manage TSS Renewal) directly on the Gateway of Tally when your renewal is due.\n\n## Moving from ERP 9 to Tally Prime\n1. Check your TSS position on the ERP 9 licence. TSS renewal for Tally.ERP 9 was discontinued for all customers from 16 August 2026, so there is no new renewal period to buy - what matters now is whether TSS was active on or after 9 November 2020, which is what makes the upgrade to TallyPrime free. If it was not, the upgrade is paid.\n2. Take a complete backup of the ERP 9 data folder and keep it.\n3. Install Tally Prime and choose the upgrade option when it points at the existing ERP 9 data.\n4. Let the upgrade finish, then check the data: ledger balances, opening stock, outstanding bills and the number of vouchers.\n5. Re-check company features - a few of them are not carried over automatically, GST and payroll settings in particular.\n6. Validate any TDL modules and add-ons you use against TallyPrime 7.2 before go-live.\n\n## Tally Cloud Access\nTally Cloud Access lets authorised users open company books remotely over the internet, with role-based control and your data still sitting in your office. It is the usual answer for a founder or an accountant who needs the books away from the office, and it removes the temptation to copy the data onto a laptop.",
    // CHANGE: 2026-12-21 — GSC 16-month report: "tss verify" (438 impressions, 0 clicks) and
    // "tss full form" (162) are answered here. Title names TSS/licence/cloud explicitly and the
    // description opens with the full form.
    seoTitle: 'TSS, Tally Licence & Cloud Access',
    seoDescription:
      'TSS full form is Tally Software Services. What TSS unlocks, how to verify TSS status in Manage License, which TallyPrime licence fits and Tally Cloud Access.',
    keywords: [
      // CHANGE: 2026-12-24 — 2027 intent keywords.
      'tss renewal 2027',
      'tally tss 2027',
      'tally prime tss',
      'tally software services',
      'tally erp 9 to tally prime upgrade',
      'tally prime licence types',
      'tally cloud access',
      'tallycloud access',
      'tss verify',
      'verify tss',
      'tss checker',
      'tss full form',
      'tally prime server license'
    ],
    faqs: [
      {
        q: 'What is TSS in Tally Prime?',
        a: 'Tally Software Services is the annual subscription that keeps TallyPrime compliant and current - statutory updates, e-Invoice and e-Way Bill utilities, GSTR-2A and 2B downloads, support and Tally Cloud Access.'
      },
      {
        q: 'How do I check my TSS validity?',
        a: 'Press F1 (Help) > Settings > License > Manage License. That screen shows the licence details and the TSS coverage end date, and it is where you press F9 (Renew TSS). If the renewal date is near, Alt+R (Manage TSS Renewal) also appears on the Gateway of Tally.'
      },
      {
        q: 'Can I upgrade my ERP 9 licence to Tally Prime?',
        a: 'Yes. The upgrade is free when TSS was active on or after 9 November 2020, and paid otherwise. Note that TSS renewal for Tally.ERP 9 was discontinued for all customers from 16 August 2026, so no new renewal period can be bought for ERP 9. Take a full backup first, install Tally Prime, choose the upgrade option, then verify balances, stock and company features.'
      },
      {
        q: 'What happens if TSS expires?',
        a: 'Your accounting keeps working, but statutory utilities such as e-Invoice, e-Way Bill and GSTR-2A or 2B downloads are restricted until TSS is renewed.'
      },
      {
        q: 'What is Tally Cloud Access?',
        a: 'It lets authorised users open your company books remotely over the internet with role-based control, while the data stays on your own office machine.'
      }
    ],
    modulePromo: {
      title: 'Licensing And Upgrade Support',
      body: 'Not sure which licence or TSS combination fits? We check your current setup and plan the upgrade with you.',
      productUrl: '/contact?service=Tally%20Upgradation',
      badge: 'Free Consultation'
    }
  },
  {
    id: 'tss-offline-renewal-how-to-renew',
    slug: 'tss-offline-renewal-how-to-renew',
    sectionId: 'tss-licensing-cloud',
    sectionTitle: 'TSS, Licensing, Upgrades & Tally Cloud Access',
    order: 2,
    title: 'How to Renew TSS Offline in 2027: Steps and When to Contact Us',
    intro:
      'Renew Tally Software Services offline when the online option will not load - what you need before you start, the exact steps, and how Sarvadnya Infotech processes the renewal.',
    bodyMd:
      "If the online TSS renewal option does not show up, the portal will not load, or the machine has no internet access, the renewal can still be done offline through your Tally Certified Partner. This guide covers both the do-it-yourself checks and the offline path.\n\n## First, check whether you actually need the offline route\n| Symptom | What it usually means | Do this |\n| :-- | :-- | :-- |\n| No Manage TSS Renewal option in the menus | TSS is already active, or the renewal is not yet due | Check F1 (Help) > Settings > License > Manage License for the TSS coverage end date |\n| The renewal screen does not load | A network or browser problem on that machine | Try a different network, or use the offline route below |\n| TSS has expired | The statutory utilities are restricted | Renew as soon as possible - do not wait for month end |\n| The office has no internet access | The machine cannot reach the licence server | Use the offline route below |\n\n## What you need before you start\n- The TallyPrime serial number - press F1 (Help) > Settings > License > Manage License and note it down.\n- Company name and the licence type (Silver, Gold or Server).\n- The registered mobile number and email on the licence.\n- Your existing TSS validity date, so we can check the right renewal period.\n\n## The offline renewal steps\n1. Note the serial number and the current TSS coverage end date from F1 (Help) > Settings > License > Manage License.\n2. Share the serial number and company details with your Tally Certified Partner - for us, that is Sarvadnya Infotech LLP.\n3. We verify the licence and TSS status against the serial number and confirm the renewal period and the amount.\n4. You receive the renewal details and the invoice against your company details.\n5. We process the offline TSS renewal for your serial number.\n6. Update the licence from the Manage License screen and confirm the new coverage end date there.\n\n## Which features come back after the renewal\n| Feature | Effect while TSS is expired | After renewal |\n| :-- | :-- | :-- |\n| GSTR-2A and GSTR-2B download | Not available | Available again from the portal |\n| e-Invoice generation with IRN | Blocked | Works with the IRP settings you already configured |\n| e-Way Bill generation | Blocked | Works again |\n| Direct statutory filing utilities | Restricted | Available |\n| Core accounting, inventory and reports | Unaffected | Unaffected |\n\n## Practical advice\n- Renew before expiry rather than after - it avoids a gap where your team is working on a restricted licence.\n- TSS is available on Silver, Gold and Server licences; it is not a Gold-only feature.\n- Keep the renewal invoice and the serial number on file - they are what you need if the licence is ever re-issued on a new machine.\n- Confirm the coverage start and end dates with your partner when you renew - the period you get depends on your current licence status.\n- TSS renewal for Tally.ERP 9 was discontinued for all customers from 16 August 2026, so an ERP 9 licence can no longer be renewed; the path there is an upgrade to TallyPrime.\n\nFor the full offline renewal walkthrough, see our article on [how to renew Tally TSS offline](/news/how-to-renew-tally-tss-offline), or the [TSS service page](/services/tss).",
    seoTitle: 'Renew TSS Offline in TallyPrime',
    seoDescription:
      'Renew Tally Software Services offline: what you need, the exact steps and which features come back after renewal.',
    keywords: [
      'tally tss offline renewal',
      'how to renew tally tss',
      'renew tally software services offline',
      'tally prime tss renewal steps',
      'tally tss expired features'
    ],
    faqs: [
      {
        q: 'Can TSS be renewed offline?',
        a: 'Yes. Your Tally Certified Partner can process the renewal against your serial number and it can then be applied to your licence.'
      },
      {
        q: 'Where do I find my Tally serial number?',
        a: 'Press F1 (Help) > Settings > License > Manage License in TallyPrime. The licence details, including the serial number, are shown on that screen.'
      },
      {
        q: 'What stops working when TSS expires?',
        a: 'e-Invoice, e-Way Bill, GSTR-2A and 2B downloads and direct statutory filing utilities are restricted. Core accounting, inventory and reports are unaffected.'
      },
      {
        q: 'Is TSS included with Silver licences?',
        a: 'Yes. TSS works on Silver, Gold and Server licences - it is not limited to Gold.'
      }
    ],
    modulePromo: {
      title: 'Offline TSS Renewal, Handled',
      body: 'Send us your serial number and we will verify the licence, process the offline renewal and guide you through applying it.',
      productUrl: '/services/tss',
      badge: 'TSS Renewal'
    }
  },
  // CHANGE: 2026-11-24 (owner correction) — this is the ERP 9 shortcut list, so it lives as its
  // OWN sub-page inside the existing shortcuts section, never merged into the TallyPrime
  // complete-list lesson. All 121 source rows are kept; the Tally.ERP 9 key is the last column
  // and the TallyPrime key is shown beside it for comparison only. SEO targets ERP 9 queries.
  {
    id: 'erp9-shortcut-keys-faster-data-entry',
    slug: 'erp9-shortcut-keys-faster-data-entry',
    sectionId: 'shortcuts-cheat-sheet',
    sectionTitle: 'Tally Prime Shortcuts',
    order: 2,
    title: 'Tally ERP 9 Shortcut Keys for Faster Data Entry',
    intro:
      'Find the Tally.ERP 9 key for a task instead of hunting through menus. This separate reference groups the supplied shortcut list by the area where it works, with the TallyPrime key shown only for comparison.',
    quickAnswer:
      'Look up the action in the tables below and read the Tally.ERP 9 key in the last column. Where it says None, the circulated list gives no ERP 9 key for that TallyPrime action. The middle columns show the TallyPrime key, its menu location and where it works.',
    // CHANGE: 2026-12-21 — GSC 16-month report: 1,853 impressions, 6 clicks (0.32%), position 7.7.
    // The query is "tally erp 9 shortcut keys" (85 impressions, 0 clicks).
    seoTitle: 'Tally ERP 9 Shortcut Keys List',
    seoDescription:
      'Tally.ERP 9 shortcut keys list for faster data entry: general, reports, vouchers, masters and data processing, grouped by action with the TallyPrime key.',
    keywords: [
      'tally erp 9 shortcut keys',
      'erp 9 shortcut keys',
      'tally erp9 shortcuts',
      'tally erp 9 shortcut keys list',
      'tally erp 9 keyboard shortcuts',
      'tally erp 9 data entry shortcuts',
      'tally erp 9 f1 f2 f3 shortcut keys',
      'erp 9 voucher shortcut keys'
    ],
    bodyMd: `Tally.ERP 9 shortcut keys cut the number of steps between a task and the screen that performs it. The tables below group the supplied list by the area where each action is used. For every row, read the **Tally.ERP 9 key** in the last column: where it says **None**, the circulated list gives no ERP 9 key for that action and shows the TallyPrime key only for comparison. The middle columns record that TallyPrime key, its menu location and where it works.

This ERP 9 reference is a separate page from the [complete Tally Prime shortcut list](/tally-insights/shortcuts-cheat-sheet/tally-prime-shortcuts-complete-list), so the two versions can be read on their own. The source list is circulated on professional networks for sharing knowledge. Menu labels can vary slightly by release, so confirm a key on the screen in front of you if it does not respond.

### General shortcuts

| Action | TallyPrime key (for comparison) | Location in TallyPrime | Where does it work | Tally.ERP 9 key |
| :-- | :-- | :-- | :-- | :-- |
| To primarily open a report, and create masters and vouchers in the flow of work | Alt+G | Top menu | Across TallyPrime | None |
| To switch to a different report, and create masters and vouchers in the flow of work | Ctrl+G | Top menu | Across TallyPrime | None |
| To go back to the previous screen by closing the currently open screen / To remove inputs that are provided or selected for a field | Esc | Hidden key | Across TallyPrime | Esc |
| To open Company top menu | Alt+K | Top menu | Across TallyPrime | None |
| To switch to another company from the list of open companies | F3 | Right button | Masters, Vouchers, and Reports | F3 |
| To select and open another company located in the same folder or other data paths | Alt+F3 | Right button | Masters, Vouchers, and Reports | Alt+F3 |
| To shut the currently loaded companies | Ctrl+F3 | Right button | Masters, Vouchers, and Reports | Alt+F1 |
| To open TallyHelp topic based on the context of the screen that is open | Ctrl+F1 | Top menu | Across TallyPrime | Alt+H |
| To open Company Features screen | F11 | Hidden key | Across TallyPrime | F11 |
| To open the list of configurations applicable for the report/view | F12 | Right button | Across TallyPrime | F12 |
| To open the company menu with the list of actions related to managing your company | Alt+K | Top menu | Across TallyPrime | None |
| To open the list of actions applicable to managing the company data | Alt+Y | Top menu | Across TallyPrime | None |
| To open the list of actions applicable to sharing or exchanging your company data | Alt+Z | Top menu | Across TallyPrime | None |
| To open the import menu for importing masters, transactions, and bank statements | Alt+O | Top menu | Across TallyPrime | None |
| To open the e-mail menu for sending transactions or reports | Alt+M | Top menu | Across TallyPrime | None |
| To open the print menu for printing transactions or reports | Alt+P | Top menu | Across TallyPrime | None |
| To open the export menu for exporting masters, transactions, or reports | Alt+E | Top menu | Masters, Vouchers, and Reports | None |
| To open the Help menu | F1 | Top menu | Across TallyPrime | None |
| To open TallyHelp topic based on the context of the screen that is open | Ctrl+F1 | Top menu | Across TallyPrime | Alt+H |
| To select the display language that is applicable across all screens | Ctrl+K | Top menu | Gateway of Tally, About Page and Reports | Alt+G |
| To select the data entry language that is applicable to all screens | Ctrl+W | Top menu | Gateway of Tally, About Page and edit Reports | Alt+K |
| To move to the first/last menu in a section | Ctrl+Up/Down | Hidden key | Top menu, Gateway of Tally | Ctrl+Up/Down |
| To move to the left-most/right-most drop-down top menu | Ctrl+Left/Right | Hidden key | Top menu | None |
| To move from any line to the first line in a list | Home & PgUp | Hidden key | Across TallyPrime | Home & PgUp |
| To move from any point in a field to the beginning of the text in that field | Home | Hidden key | Across TallyPrime | Home |
| To move from any line to the last line in a list | End & PgDn | Hidden key | Across TallyPrime | End & PgDn |
| To move from any point in a field to the end of the text in that field | End | Hidden key | Across TallyPrime | End |
| To move one line up in a list / To move to the previous field | Up arrow | Hidden key | Across TallyPrime | Up arrow |
| To move one line down in a list / To move to the next field | Down arrow | Hidden key | Across TallyPrime | Down arrow |
| To move: one position left in a text field / to the previous column on the left / to the previous menu on the left | Left arrow | Hidden key | Across TallyPrime | Left arrow |
| To move: one position right in a text field / to the next column on the right / to the next menu on the right | Right arrow | Hidden key | Across TallyPrime | Right arrow |

### Shortcuts in reports

| Action | TallyPrime key (for comparison) | Location in TallyPrime | Where does it work | Tally.ERP 9 key |
| :-- | :-- | :-- | :-- | :-- |
| To insert a voucher in a report | Alt+I | Hidden key | Reports | Alt+I |
| To create an entry in the report, by duplicating a voucher | Alt+2 | Hidden key | Reports | Alt+2 |
| To drill down from a line in a report | Enter | Hidden key | Reports | Enter |
| To delete an entry from a report | Alt+D | Hidden key | Reports | Alt+D |
| To add a voucher in a report | Alt+A | Hidden key | Reports | Alt+A |
| To remove an entry from a report | Ctrl+R | Hidden key | Reports | Alt+R |
| To hide or show the details in a table | Alt+T | Hidden key | Reports | Alt+T |
| To display all hidden line entries, if they were removed | Alt+U | Hidden key | Reports | Ctrl+U |
| To display the last hidden line (If multiple lines were hidden, pressing this shortcut repeatedly will restore the last hidden line first and follow the sequence) | Ctrl+U | Hidden key | Reports | Alt+U |
| To expand or collapse information in a report | Shift+Enter | Hidden key | Reports | Shift+Enter |
| To alter a master during voucher entry or from drill-down of a report | Ctrl+Enter | Hidden key | Reports | Ctrl+Enter |
| To view the report in detailed or condensed format | Alt+F1 / Alt+F5 | Right button | Reports | Alt+F1 |
| To select/deselect a line in a report | Space bar | Hidden key | Reports | Space bar |
| To select or deselect a line in a report | Shift+Space bar | Hidden key | Reports | Shift+Spacebar |
| To perform linear selection/deselection of multiple lines in a report | Shift+Up/Down | Hidden key | Reports | None |
| To select or deselect all lines in a report | Ctrl+Space bar | Hidden key | Reports | Ctrl+Alt+A |
| To select or deselect lines till the end | Ctrl+Shift+End | Hidden key | Reports | Ctrl+Shift+End |
| To select or deselect lines till the top | Ctrl+Shift+Home | Hidden key | Reports | Ctrl+Shift+Home |
| To invert selection of line items in a report | Ctrl+Alt+I | Hidden key | Reports | Ctrl+Alt+I |
| To open the GST Portal | Alt+V | Right button | Statutory Reports | Ctrl+O |
| To add a new column | Alt+C | Right button | Reports | Alt+C |
| To alter a column | Alt+A | Right button | Reports | Alt+A |
| To delete a column | Alt+D | Right button | Reports | Alt+D |
| To auto repeat columns | Alt+N | Right button | Reports | Alt+N |
| To filter data in a report, with a selected range of conditions | Alt+F12 | Right button | Reports | Alt+F12 |
| To calculate balances using vouchers that satisfy the selected conditions | Ctrl+F12 | Right button | Reports | Ctrl+F12 |
| To view values in different ways in a report | Ctrl+B | Right button | Reports | None |
| To change view - display report details in different views / To navigate to Voucher View from Summary reports / To navigate to post-dated cheque related transactions report | Ctrl+H | Right button | Reports | F7/F8/F9, Alt+T |
| To view the exceptions related to a report | Ctrl+J | Right button | Reports | None |

### Shortcuts in vouchers

| Action | TallyPrime key (for comparison) | Location in TallyPrime | Where does it work | Tally.ERP 9 key |
| :-- | :-- | :-- | :-- | :-- |
| To open Contra voucher | F4 | Accounting Vouchers | Vouchers | F4 |
| To open Payment voucher | F5 | Accounting Vouchers | Vouchers | F5 |
| To open Receipt voucher | F6 | Accounting Vouchers | Vouchers | F6 |
| To open Journal voucher | F7 | Accounting Vouchers | Vouchers | F7 |
| To open Stock Journal voucher | Alt+F7 | Inventory Vouchers | Vouchers | Alt+F7 |
| To open Physical Stock | Ctrl+F7 | Inventory Vouchers | Vouchers | Alt+F10 |
| To open Sales voucher | F8 | Accounting Vouchers | Vouchers | F8 |
| To open Delivery Note | Alt+F8 | Inventory Vouchers | Vouchers | Alt+F8 |
| To open Sales Order | Ctrl+F8 | Order Vouchers | Vouchers | None |
| To open Purchase voucher | F9 | Accounting Vouchers | Vouchers | F9 |
| To open Receipt Note | Alt+F9 | Inventory Vouchers | Vouchers | Alt+F9 |
| To open Purchase Order | Ctrl+F9 | Order Vouchers | Vouchers | None |
| To open Credit Note | Alt+F6 | Accounting Vouchers | Vouchers | Ctrl+F8 |
| To open Debit Note | Alt+F5 | Accounting Vouchers | Vouchers | Ctrl+F9 |
| To open Payroll voucher | Ctrl+F4 | Payroll Vouchers | Vouchers | None |
| To open Rejection In voucher | Ctrl+F6 | Inventory Vouchers | Vouchers | Ctrl+F6 |
| To open Rejection Out voucher | Ctrl+F5 | Inventory Vouchers | Vouchers | Alt+F6 |
| To view list of all vouchers | F10 | Vouchers | Vouchers | None |
| To retrieve Narration from the previous ledger | Alt+R | Hidden key | Vouchers | Alt+R |
| To open the calculator panel from Amount field | Alt+C | Hidden key | Vouchers | Alt+C |
| To mark a voucher as Post-Dated | Ctrl+T | Right button | Vouchers | Ctrl+T |
| To delete a voucher/transaction | Alt+D | Hidden key | Vouchers | Alt+D |
| To open a manufacturing journal from the Quantity field of a journal voucher | Alt+V | Hidden key | Vouchers | Alt+V |
| To remove item/ledger line in a voucher | Ctrl+D | Hidden key | Vouchers | Ctrl+D |
| To autofill details | Ctrl+F | Right button | Vouchers | Ctrl+A |
| To retrieve the Narration from the previous voucher, for the same voucher type | Ctrl+R | Hidden key | Vouchers | Ctrl+R |
| To change mode - open vouchers in different modes | Ctrl+H | Right button | Vouchers | Ctrl+V (As Voucher mode), Alt+I (As Invoice mode) |
| To open the Stock Query report for the selected stock item | Alt+S | Right button | Vouchers | Alt+S |
| To mark a voucher as Optional | Ctrl+L | Right button | Vouchers | Ctrl+L |

### Shortcuts in masters and vouchers

| Action | TallyPrime key (for comparison) | Location in TallyPrime | Where does it work | Tally.ERP 9 key |
| :-- | :-- | :-- | :-- | :-- |
| To go to the next input field | Tab | Hidden key | Masters & Vouchers | Tab |
| To go to the previous input field | Shift+Tab | Hidden key | Masters & Vouchers | Shift+Tab |
| To remove the value typed | Backspace | Hidden key | Masters & Vouchers | Backspace |
| To create a master, on the fly | Alt+C | Hidden key | Masters & Vouchers | Alt+C |
| To open the calculator panel | Alt+C | Hidden key | Masters & Vouchers | Alt+C |
| To add more details to a master or voucher for the current instance | Ctrl+I | Right button | Masters & Vouchers | None |
| To insert the base currency symbol in an input field | Alt+4 / Ctrl+4 | Hidden key | Masters & Vouchers | Ctrl+4 |
| To open the previously saved master or voucher / To scroll up in reports | Page Up | Hidden key | Masters & Vouchers | Page Up |
| To open the next master or voucher / To scroll down in reports | Page Down | Hidden key | Masters & Vouchers | Page Down |
| To copy text from an input field | Ctrl+C / Ctrl+Alt+C | Hidden key | Masters & Vouchers | Ctrl+Alt+C |
| To paste input copied from a text field | Ctrl+V / Ctrl+Alt+V | Hidden key | Masters & Vouchers | Ctrl+Alt+V |

### Shortcuts for vouchers and reports

| Action | TallyPrime key (for comparison) | Location in TallyPrime | Where does it work | Tally.ERP 9 key |
| :-- | :-- | :-- | :-- | :-- |
| To export the current voucher or report | Ctrl+E | Top menu | Vouchers & Reports | Alt+E |
| To e-mail the current voucher or report | Ctrl+M | Top menu | Vouchers & Reports | Alt+M |
| To print the current voucher or report | Ctrl+P | Top menu | Vouchers & Reports | Alt+P |
| To define stat adjustments | Alt+J | Right button | Vouchers & Statutory Reports | Alt+J |
| To cancel a voucher / To cancel a voucher from a report | Alt+X | Hidden key | Vouchers & Reports | Alt+X |
| To zoom in while on print preview | Alt+Z | Hidden key | Vouchers & Reports | Alt+Z |

### Shortcuts for reports, vouchers and masters

| Action | TallyPrime key (for comparison) | Location in TallyPrime | Where does it work | Tally.ERP 9 key |
| :-- | :-- | :-- | :-- | :-- |
| To navigate to the next artifact in the context / To increment the Report date or next report in a sequence of reports displayed | + | Hidden key | Masters, Vouchers, and Reports | + |
| To navigate to the previous artifact in the context / To decrement Report date or previous report in a sequence of reports displayed | - | Hidden key | Masters, Vouchers, and Reports | - |
| To change the date of voucher entry or period for reports | F2 | Right button | Masters, Vouchers, and Reports | F2 |
| To accept or save a screen | Ctrl+A | Hidden key | Masters, Vouchers, & Reports | Ctrl+A |
| To expand or collapse a group in a table | Alt+Enter | Hidden key | Masters, Vouchers, & Reports | Alt+Enter |
| To move to the last field or last line | Ctrl+End | Hidden key | Masters, Vouchers, & Reports | Ctrl+End |
| To move to the first field or first line | Ctrl+Home | Hidden key | Masters, Vouchers, and Reports | Ctrl+Home |
| To change the date of voucher entry or period for reports | Alt+F2 | Right button | Across TallyPrime | Alt+F2 |
| To open or hide calculator panel | Ctrl+N | Hidden key | Across TallyPrime | Ctrl+N (to Open), Ctrl+M (to Hide) |
| To exit a screen or the application | Ctrl+Q | Hidden key | Across TallyPrime | Ctrl+Q |

### Data processing and keyboard shortcuts across TallyPrime

| Action | TallyPrime key (for comparison) | Location in TallyPrime | Where does it work | Tally.ERP 9 key |
| :-- | :-- | :-- | :-- | :-- |
| To rewrite data | Ctrl+Alt+R | Hidden key | Across TallyPrime | Ctrl+Alt+R |
| To synchronise data | Alt+Z | Top menu | Across TallyPrime | None |
| To quit the application | Alt+F4 | Hidden key | Across TallyPrime | None |
| To view the build information | Ctrl+Alt+B | Hidden key | Across TallyPrime | Ctrl+Alt+B |
| To view TDL/Add-on details | Ctrl+Alt+T | Hidden key | Across TallyPrime | Ctrl+Alt+T |

### How to use this list

- Find the task in the Action column, then read the **Tally.ERP 9 key** in the last column. "None" means the source gives no ERP 9 key for that action; the TallyPrime key beside it is there for comparison only.
- The "Location in TallyPrime" and "Where does it work" columns describe the TallyPrime behaviour recorded in the source. Check "Where does it work" before trying a key: a voucher shortcut will not do the same job in a report.
- "Top menu" and "Right button" keys are visible on screen; "Hidden key" shortcuts are pressed directly.
- Use the search bar above this guide to jump straight to a key, an action or a menu path in any Tally Insights guide.`,
    definitions: [
      {
        term: 'Tally.ERP 9 key',
        definition:
          'The last column of every table in this guide: the key to press in Tally.ERP 9 for the action, where the circulated list gives one.',
        example: 'F4 opens a Contra voucher in Tally.ERP 9.'
      },
      {
        term: 'None',
        definition:
          'Marks an action with no Tally.ERP 9 key in the circulated list. The TallyPrime key is shown beside it for comparison only.',
        example: 'Alt+G (Go To) is marked None for Tally.ERP 9.'
      }
    ],
    faqs: [
      {
        q: 'Where can I find the Tally.ERP 9 key for an action?',
        a: 'Look in the last column of each table. Where it says "None", the circulated list gives no ERP 9 key for that action; the TallyPrime key in the second column is shown for comparison only.'
      },
      {
        q: 'Is there a Tally.ERP 9 equivalent for Alt+G and Ctrl+G?',
        a: 'No. In the circulated list the Tally.ERP 9 key for both Alt+G (Go To) and Ctrl+G (Switch To) is "None". They are TallyPrime shortcuts.'
      },
      {
        q: 'Which Tally.ERP 9 key opens a Contra voucher?',
        a: 'F4. The same action is F4 in TallyPrime.'
      },
      {
        q: 'How do I bring back hidden lines in a report?',
        a: 'In Tally.ERP 9, Ctrl+U displays all hidden line entries and Alt+U displays the last hidden line. The TallyPrime keys for those two actions are Alt+U and Ctrl+U respectively.'
      },
      {
        q: 'Which key accepts or saves a screen in Tally.ERP 9?',
        a: 'Ctrl+A. It is listed under reports, vouchers and masters, with Ctrl+A as the TallyPrime key too.'
      }
    ],
    relatedLinks: [
      { title: 'Complete Tally Prime shortcut key list', href: '/tally-insights/shortcuts-cheat-sheet/tally-prime-shortcuts-complete-list' },
      { title: 'Difference Between Tally ERP 9 and Tally Prime', href: '/tally-insights/fundamentals-version-transitions/tally-erp9-vs-tally-prime' },
      { title: 'Voucher types and their shortcut keys', href: '/tally-insights/vouchers-contra/vouchers-types-contra' }
    ],
    modulePromo: {
      title: 'Learn the keys on your own books',
      body: 'Our corporate training walks your team through these shortcuts on live vouchers and reports, so the list becomes a habit instead of a page you have to look up.',
      productUrl: '/services/corporate-training',
      badge: 'Corporate Training'
    }
  }
];


export function getSectionById(id: string) {
  return SECTIONS.find((s) => s.id === id);
}

export function getLessonsBySection(sectionId: string) {
  return LESSONS.filter((l) => l.sectionId === sectionId).sort((a, b) => a.order - b.order);
}

export function getLessonBySlug(slug: string) {
  return LESSONS.find((l) => l.slug === slug);
}

export function getAllLessonSlugs() {
  return LESSONS.map((l) => ({ section: l.sectionId, slug: l.slug }));
}

// CHANGE: 2026-10-23 - Compact nav model for the client sidebar island.
// WHY: the hub/section/lesson pages all use the same internal nav. Instead of shipping the
// entire LESSONS array (with bodyMd) to the browser, we pass only title+slug per lesson.
// CHANGE: 2026-11-24 — section `description` added so the sidebar shows a short label under
// each expandable section, as requested for the W3-style docs layout. Still no bodyMd.
export type InsightsNavModel = Array<{
  id: string;
  title: string;
  description: string;
  lessons: Array<{ slug: string; title: string }>;
}>;

export function getInsightsNavModel(): InsightsNavModel {
  return SECTIONS.slice()
    .sort((a, b) => a.order - b.order)
    .map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      lessons: getLessonsBySection(s.id).map((l) => ({ slug: l.slug, title: l.title })),
    }));
}
