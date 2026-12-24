export type ProductSubItem = {
  id: string;
  label: string;
  href: string;
  description?: string;
  subItems?: ProductSubItem[];
};

export type ProductItem = {
  label: string;
  href: string;
  subItems: ProductSubItem[];
  /** CHANGE: 2026-10-23 — desktop-only entry (hidden below md). Keeps the 360px row in budget. */
  desktopOnly?: boolean;
};

export const productItems: ProductItem[] = [
  {
    label: "Products",
    href: "/products",
    subItems: [
      // CHANGE: 2026-11-30 — owner sales priority. Server leads the Products menu so the
      // enterprise product gets the strongest position; it is no longer buried under a group.
      {
        id: "tp-server",
        label: "TallyPrime Server",
        href: "/products/server",
        description: "Enterprise-grade, true concurrent access with zero downtime.",
      },
      {
        id: "tp-products",
        label: "TallyPrime Products",
        href: "/products",
        description: "Core business management software.",
        subItems: [
          // CHANGE: 2026-11-30 — nested items lifted into the Products hover panel need a
          // description too; without one the row renders as a bare label with an empty gap.
          { id: "tp-silver", label: "TallyPrime Silver", href: "/products/silver", description: "Single-user TallyPrime — billing, inventory and tax compliance on your own computer." },
          { id: "tp-gold", label: "TallyPrime Gold", href: "/products/gold", description: "Multi-user TallyPrime — your team works on the same live data across your LAN." },
        ]
      },
      // CHANGE: 2026-11-30 — moved from Services to Products at the owner's request.
      {
        id: "p-tss",
        label: "TSS Renewal",
        href: "/services/tss",
        description: "Stay updated with latest statutory and product releases.",
      },
      // CHANGE: 2026-11-30 — moved from Services to Products at the owner's request.
      {
        id: "p-mobile",
        label: "Tally on Mobile",
        href: "/services/mobile-app-biz",
        description: "Access real-time Tally reports from your smartphone.",
      },
      // CHANGE: 2026-11-30 — promoted out of "Do More with Tally" to a first-class product.
      {
        id: "p-hrms",
        label: "HRMS Solution",
        href: "/hrms",
        description: "Payroll, attendance and HR reports for your TallyPrime team.",
      },
      // CHANGE: 2026-11-30 — new Products entry for the CRM line the owner is moving into.
      {
        id: "p-crm",
        label: "CRM Solution",
        href: "/products/crm",
        description: "Manage leads, customers and follow-ups alongside TallyPrime.",
      },
      // CHANGE: 2026-11-30 — Customized Ready modules called out for the sales push.
      {
        id: "p-ready-modules",
        label: "Customized Ready Modules",
        href: "/shop",
        description: "Ready TDL modules, Excel importers and business boosters.",
      },
      {
        id: "tp-do-more",
        label: "Do More with Tally",
        href: "/do-more",
        description: "Powerful solutions built for TallyPrime.",
        subItems: [
          { id: "tp-cloud", label: "Tally Cloud Access", href: "/cloud/tallycloudaccess", description: "Use the same TallyPrime screens from any device, hosted on AWS, Oracle or Windows Server." },
          { id: "tallydrive", label: "TallyDrive Backup", href: "/products/tallydrive", description: "Encrypted cloud backup of your Tally data and local files, with 1-click restore." },
          { id: "tp-backup", label: "Cloud Backup Solution", href: "/cloud/backup-for-tally", description: "AES-256 encrypted backup of your whole computer with instant 1-click restore." },
          { id: "tp-capital", label: "TallyCapital", href: "/products/tallycapital", description: "Check MSME loan eligibility and compare lender offers from inside TallyPrime." },
        ]
      },
    ],
  },
  {
    label: "Modules",
    href: "/modules",
    // CHANGE: 2026-08-21 — Split Modules dropdown into 2 groups (like Products): Business Modules + new Addons column.
    // Productbar merge logic fills group "m-group" subItems with dynamic modules from /api/modules.
    subItems: [
      {
        id: "m-group",
        label: "Business Modules",
        href: "/modules",
        description: "Industry modules for TallyPrime.",
        subItems: [
          // CHANGE: 2026-11-02 — each module has its own page (/modules/<id>), replacing the
          // earlier /modules#<id> fragment deep-links. Keep these in sync with the DB module ids.
          { id: "m-cf", label: "CFA Module", href: "/modules/cf-agencies" },
          { id: "m-soc", label: "Housing Society Module", href: "/modules/housing-societies" },
          { id: "m-sales", label: "SalesMan / Agent Module", href: "/modules/sales-commission" },
          { id: "m-trans", label: "Transport Module", href: "/modules/logistics-transport" },
          { id: "m-container", label: "Container Handling Module", href: "/modules/container-handling" },
          { id: "m-garment", label: "Garment / Footwear Module", href: "/modules/garment-retail" },
          // CHANGE: 2026-11-16 — DMS page is curated in lib/module-details.ts, not the modules
          // collection, so it is deliberately linked here instead of relying on a DB row.
          { id: "m-dms", label: "Document Management", href: "/modules/document-management" },
          // {
          //   id: "m-excel",
          //   label: "Excel to Tally",
          //   href: "/modules/excel-to-tally",
          //   description: "Bulk data import tools.",
          // },
        ]
      },
      {
        id: "a-group",
        label: "Addons",
        href: "/addons",
        description: "Ready TDL add-ons for TallyPrime.",
        subItems: [
          { id: "a-email-inv", label: "Auto Email Sales Invoices", href: "/addons#auto-email-sales-invoices" },
          { id: "a-double-disc", label: "Double Discount", href: "/addons#double-discount" },
          { id: "a-maker-checker", label: "Single Level Maker & Checker", href: "/addons#single-level-maker-checker" },
          { id: "a-lock-rate", label: "Lock Sales Below Last Purchase Rate", href: "/addons#lock-sales-below-last-purchase-rate" },
          { id: "a-auto-receipt", label: "Auto Receipt in Sales", href: "/addons#auto-receipt-in-sales" },
          { id: "a-view-all", label: "View All Add-ons", href: "/addons" },
        ]
      },
    ],
  },
  {
    label: "Services",
    href: "/services",
    subItems: [
      // CHANGE: 2026-11-30 — TSS Renewal moved to Products; the URL is unchanged.
      {
        id: "s-amc",
        label: "AMC",
        href: "/services/amc",
        description: "Priority troubleshooting, maintenance visits and support.",
      },
      {
        id: "s-train",
        label: "Corporate Training",
        href: "/services/corporate-training",
        description: "Hands-on Tally training sessions for your accounting staff.",
      },
      {
        id: "s-custom",
        label: "TDL Customization",
        href: "/services/tdl",
        description: "Bespoke Tally features developed to fit your workflow.",
      },
      // CHANGE: 2026-11-30 — Tally on Mobile moved to Products; the URL is unchanged.
      {
        id: "s-whatsapp",
        label: "Tally to WhatsApp",
        href: "/services/tally-on-whatsapp",
        description: "Send invoices and alerts directly to customers on WhatsApp.",
      },
      // CHANGE: 2026-11-30 — premium consulting service. No standard price by design:
      // scope and fee are designed from the customer's requirement and shared scenario.
      {
        id: "s-expert-advice",
        label: "Expert Advice on Optimum Tally Usage",
        href: "/services/expert-advice",
        description: "Premium consultant-led review, tailored to your business — no standard pricing.",
      },
    ],
  },
  {
    label: "Learning",
    href: "/tutorials",
    subItems: [
      {
        id: "l-insights",
        label: "Tally Insights",
        // CHANGE: 2026-11-24 — /tally-insights is a 301, not a page. Link straight to the
        // entry section so the navbar never adds a redirect hop.
        href: "/tally-insights/fundamentals-version-transitions",
        description: "Section-wise guides focused on solving business challenges.",
      },
      // CHANGE: 2026-12-24 — Social Zone moved to its own Learning page.
      {
        id: "l-social",
        label: "Social Zone",
        href: "/learning/social",
        description: "Videos, reels, stories and updates from our social channels.",
      },
      // CHANGE: 2026-12-24 — removed the duplicate "Learn from Sara" entry: /learn-sara is
      // already linked once in the AI & Learning panel (Learn with Sara) and repeating it
      // under Learning showed two Sara learning entries.
      {
        id: "l-video",
        label: "Video Learning",
        href: "/tutorials",
        description: "Watch and learn with step-by-step guides.",
      },
      {
        id: "l-capabilities",
        label: "Capabilities of Tally",
        href: "/capabilities",
        description: "Explore the full power of TallyPrime.",
      },
    ],
  },
  {
    label: "Company",
    href: "/",
    subItems: [
      {
        id: "c-news",
        label: "Latest News",
        href: "/news",
        description: "Industry announcements, Tally updates and statutory changes.",
      },
      {
        id: "c-about",
        label: "About Us",
        href: "/about",
        description: "Our story, mission, vision and what drives us forward.",
      },
      // CHANGE: 2026-12-24 — Awards has its own page under About Us (Social lives under Learning).
      {
        id: "c-awards",
        label: "Awards & Recognition",
        href: "/about/awards",
        description: "Tally awards, recognition and milestones.",
      },
      {
        id: "c-team",
        label: "Our Team",
        href: "/team",
        description: "Meet the Tally experts behind our solutions and support.",
      },
      {
        id: "c-contact",
        label: "Contact",
        href: "/contact",
        description: "Reach out for sales inquiries, support or partnership queries.",
      },
      {
        id: "c-careers",
        label: "Careers",
        href: "/careers",
        description: "Join our growing team and build your career with us.",
      },
      // CHANGE: 2026-08-26 — Admin Access link removed for frontend-only deployment.
      // Admin panel lives in a separate deployment. Restore from admin-panel-backup if needed.
      // {
      //   id: "c-admin",
      //   label: "Admin Access",
      //   href: "/admin",
      //   description: "Secure administrative dashboard for internal management.",
      // },
    ],
  },
];
