import {
  BrandProfile,
  QuoteRecord,
  RateCardItem,
  recalculateQuoteMath,
} from "@/types/quote";

export interface DemoIntake {
  id: string;
  label: string;
  trade: string;
  prompt: string;
}

export const DEFAULT_BRAND_PROFILE: BrandProfile = {
  name: "Studio Nord",
  roleOrTagline: "Digital Product & Commercial Architecture",
  email: "proposals@studionord.co",
  phone: "+1 (415) 890-2314",
  address: "548 Market St, San Francisco, CA",
  defaultCurrency: "USD",
  defaultTaxRate: 0,
  paymentInstructions:
    "Wire / ACH to Studio Nord LLC · Routing 021000021 · Account 8842-9910 (Reference quote/invoice number)",
  paymentLinkUrl: "",
  defaultNotes: [
    "Valid for 30 days from the date of issue.",
    "Includes two rounds of consolidated revisions per milestone.",
    "Additional scope outside listed deliverables is quoted separately prior to work.",
  ],
};

export const STARTER_RATE_CARD_PACKS: Record<string, RateCardItem[]> = {
  "Digital & Web Studio": [
    {
      id: "rc-brand",
      name: "Brand Identity & Design System",
      description:
        "Logo system, color palette, typography hierarchy, and reusable Figma component library.",
      category: "Design",
      unit: "project",
      unitPrice: 2800,
      unitCost: 1100,
      defaultOptional: false,
    },
    {
      id: "rc-uiux",
      name: "UX Architecture & High-Fidelity UI",
      description:
        "Interactive desktop and mobile prototypes across core marketing or product flows.",
      category: "Design",
      unit: "page",
      unitPrice: 650,
      unitCost: 260,
      defaultOptional: false,
    },
    {
      id: "rc-dev",
      name: "Senior Frontend & Next.js Engineering",
      description:
        "Production TypeScript implementation, responsive layouts, CMS wiring, and Core Web Vitals tuning.",
      category: "Engineering",
      unit: "hrs",
      unitPrice: 135,
      unitCost: 65,
      defaultOptional: false,
    },
    {
      id: "rc-seo",
      name: "Technical SEO & Analytics Launch Pack",
      description:
        "Structured schema markup, sitemap, conversion tracking, and post-launch QA.",
      category: "Add-On",
      unit: "project",
      unitPrice: 950,
      unitCost: 300,
      defaultOptional: true,
    },
    {
      id: "rc-retainer",
      name: "90-Day Post-Launch Care & Iterations",
      description:
        "Priority bug fixes, dependency updates, and up to 6 hours/month of landing page experiments.",
      category: "Add-On",
      unit: "month",
      unitPrice: 850,
      unitCost: 320,
      defaultOptional: true,
    },
  ],
  "Renovation & Construction": [
    {
      id: "rc-demo",
      name: "Site Protection, Demolition & Haul-Away",
      description:
        "Dust barriers, fixture removal, licensed waste disposal, and subfloor prep.",
      category: "Prep",
      unit: "job",
      unitPrice: 1950,
      unitCost: 1100,
      defaultOptional: false,
    },
    {
      id: "rc-plumb",
      name: "Licensed Plumbing Rough-In & Trim",
      description:
        "Supply/drain rerouting, pressure testing, and fixture installation.",
      category: "Trade",
      unit: "hrs",
      unitPrice: 135,
      unitCost: 78,
      defaultOptional: false,
    },
    {
      id: "rc-tile",
      name: "Large-Format Porcelain Tiling",
      description:
        "Waterproofing membrane, leveling system, mortar, grout, and precision installation.",
      category: "Finish",
      unit: "m²",
      unitPrice: 155,
      unitCost: 88,
      defaultOptional: false,
    },
    {
      id: "rc-heated-floor",
      name: "Radiant Underfloor Heating Upgrade",
      description:
        "Electric hydronic heating mat with programmable smart thermostat.",
      category: "Add-On",
      unit: "zone",
      unitPrice: 1450,
      unitCost: 760,
      defaultOptional: true,
    },
  ],
  "Video & Creative Production": [
    {
      id: "rc-preprod",
      name: "Creative Direction, Script & Storyboard",
      description:
        "Concept treatment, shot list, casting coordination, and production schedule.",
      category: "Pre-Production",
      unit: "project",
      unitPrice: 1400,
      unitCost: 550,
      defaultOptional: false,
    },
    {
      id: "rc-shoot",
      name: "Full Production Shoot Day (4K Cinema)",
      description:
        "Director/DP, cinema camera package, lighting kit, and on-set audio capture.",
      category: "Production",
      unit: "days",
      unitPrice: 2100,
      unitCost: 1150,
      defaultOptional: false,
    },
    {
      id: "rc-edit",
      name: "Post-Production, Color & Sound Design",
      description:
        "Narrative edit, DaVinci Resolve color grade, sound mix, and licensed music.",
      category: "Post",
      unit: "hrs",
      unitPrice: 110,
      unitCost: 48,
      defaultOptional: false,
    },
    {
      id: "rc-drone",
      name: "Licensed Aerial Drone B-Roll Package",
      description:
        "Part 107 certified pilot, 4K RAW exterior aerials, and airspace clearance.",
      category: "Add-On",
      unit: "session",
      unitPrice: 750,
      unitCost: 340,
      defaultOptional: true,
    },
  ],
};

export const DEMO_INTAKES: DemoIntake[] = [
  {
    id: "messy-email-web",
    label: "Messy Client Email (Web)",
    trade: "Digital & Web Studio",
    prompt: `Forwarded email from Clara Vance (clara@luminabotanics.co, Lumina Botanics):
"Hey! Loved your portfolio. We're launching our new skincare line in 6 weeks and desperately need a brand refresh plus a 5-page marketing website we can edit ourselves. Also thinking maybe we should get SEO/analytics dialed in and someone on call after launch, though budget is tight so maybe quote those as optional? Let's do 40% upfront, 30% on design signoff, 30% on launch. Also we'll probably want you to handle domain/hosting setup and unlimited tweaks until launch."`,
  },
  {
    id: "site-visit-reno",
    label: "Site Visit Notes (Renovation)",
    trade: "Renovation & Construction",
    prompt: `Walkthrough voice notes — Miller apartment (David & Hannah Miller, 68m² condo).
Bathroom + kitchen refresh. Need full demo & haul-away, about 18 hrs plumbing rough-in, 32 m2 large-format porcelain tiling, plus custom oak cabinets & quartz countertops ($6,400, our supplier cost is $4,100). Hannah asked if heated bathroom floors could be an optional upgrade so they can decide later. Keep timeline at 4 weeks. 30% deposit, 40% mid-build, 30% handover. Note: HOA elevator booking + permit fees aren't decided yet.`,
  },
  {
    id: "rfp-video",
    label: "Launch Film Brief (Video)",
    trade: "Video & Creative Production",
    prompt: `Apex Robotics — Marcus Chen (VP Marketing, marcus@apexrobotics.io).
2-minute hardware launch film for CES. Need creative direction/script, 2 shoot days at their warehouse in Munich (in EUR, 19% VAT), plus 26 hours of post-production & color grading. Make aerial drone shots of the test facility and 3 vertical social cutdowns optional add-ons so Marcus can toggle them for his CFO. 50% booking deposit, 50% before final 4K master delivery.`,
  },
];

const PEN_SVG = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>`;
const GRID_SVG = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>`;
const HAMMER_SVG = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m15 12-8.5 8.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L12 9"/><path d="M17.64 15 22 10.64"/><path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91"/></svg>`;
const COMPASS_SVG = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`;

export function createInitialSeedQuotes(): QuoteRecord[] {
  const seedTimestamp = "2026-12-08T09:00:00.000Z";

  const luminaData = recalculateQuoteMath({
    quoteNumber: "Q-2026-0412",
    issueDate: "2026-12-08",
    validUntil: "2027-01-07",
    language: "en",
    currency: "USD",
    sender: {
      name: DEFAULT_BRAND_PROFILE.name,
      roleOrTagline: DEFAULT_BRAND_PROFILE.roleOrTagline,
      email: DEFAULT_BRAND_PROFILE.email,
      phone: DEFAULT_BRAND_PROFILE.phone,
      address: DEFAULT_BRAND_PROFILE.address,
      paymentInstructions: DEFAULT_BRAND_PROFILE.paymentInstructions,
    },
    client: {
      name: "Clara Vance",
      company: "Lumina Botanics",
      email: "clara@luminabotanics.co",
    },
    projectTitle: "Brand Refresh & Skincare Launch Website",
    executiveSummary:
      "A cohesive brand refresh and fast, editorial 5-page marketing website built to power Lumina Botanics' upcoming skincare launch. Optional growth add-ons below can be toggled directly to tailor the engagement to your launch budget.",
    items: [
      {
        id: "item-1",
        name: "Brand Identity & Design System",
        description:
          "Logo refinement, color palette, editorial typography hierarchy, and reusable Figma component library.",
        quantity: 1,
        unit: "project",
        unitPrice: 2800,
        unitCost: 1100,
        lineTotal: 2800,
        lineCost: 1100,
        isOptional: false,
        isSelected: true,
        matchedRateCardId: "rc-brand",
      },
      {
        id: "item-2",
        name: "UX Architecture & High-Fidelity UI",
        description:
          "Interactive desktop and mobile prototypes across 5 core pages (Home, Collection, Story, Journal, Contact).",
        quantity: 5,
        unit: "page",
        unitPrice: 650,
        unitCost: 260,
        lineTotal: 3250,
        lineCost: 1300,
        isOptional: false,
        isSelected: true,
        matchedRateCardId: "rc-uiux",
      },
      {
        id: "item-3",
        name: "Senior Frontend & Next.js Engineering",
        description:
          "Production Next.js build, headless CMS setup so your team can edit pages easily, and performance tuning.",
        quantity: 36,
        unit: "hrs",
        unitPrice: 135,
        unitCost: 65,
        lineTotal: 4860,
        lineCost: 2340,
        isOptional: false,
        isSelected: true,
        matchedRateCardId: "rc-dev",
      },
      {
        id: "item-4",
        name: "Technical SEO & Analytics Launch Pack",
        description:
          "Structured schema markup, XML sitemap, GA4/conversion events, and pre-launch speed QA.",
        quantity: 1,
        unit: "project",
        unitPrice: 950,
        unitCost: 300,
        lineTotal: 950,
        lineCost: 300,
        isOptional: true,
        isSelected: true,
        matchedRateCardId: "rc-seo",
      },
      {
        id: "item-5",
        name: "90-Day Post-Launch Care & Iterations",
        description:
          "Priority support, dependency updates, and up to 6 hours/month of conversion experiments.",
        quantity: 3,
        unit: "month",
        unitPrice: 850,
        unitCost: 320,
        lineTotal: 2550,
        lineCost: 960,
        isOptional: true,
        isSelected: false,
        matchedRateCardId: "rc-retainer",
      },
    ],
    discountPercent: 0,
    discountAmount: 0,
    taxRatePercent: 0,
    taxLabel: "Tax (0%)",
    subtotal: 0,
    optionalAvailableTotal: 0,
    taxAmount: 0,
    grandTotal: 0,
    totalInternalCost: 0,
    grossProfit: 0,
    profitMarginPercent: 0,
    milestones: [
      {
        id: "ms-1",
        label: "Kickoff Deposit",
        percent: 40,
        dueTrigger: "Upon quote approval",
        amount: 0,
      },
      {
        id: "ms-2",
        label: "Design Sign-Off",
        percent: 30,
        dueTrigger: "After Figma approval",
        amount: 0,
      },
      {
        id: "ms-3",
        label: "Launch Handover",
        percent: 30,
        dueTrigger: "Prior to production go-live",
        amount: 0,
      },
    ],
    timeline: "5–6 weeks from deposit",
    paymentTerms: "40% deposit, 30% on design sign-off, 30% prior to launch",
    notes: [
      "Valid for 30 days from the date of issue.",
      "Includes two rounds of consolidated revisions per phase to keep launch on schedule.",
      "Third-party domain, hosting, and paid font licenses are billed directly to Lumina Botanics.",
    ],
    scopeRisks: [
      {
        id: "risk-1",
        severity: "high",
        title: "Client asked for 'unlimited tweaks until launch'",
        explanation:
          "Uncapped revisions commonly erode 20–30% of studio margin. We added a 2-round revision cap in Terms, or you can add a dedicated buffer block.",
        suggestedItem: {
          name: "Dedicated Pre-Launch Polish Buffer (8 hrs)",
          description:
            "Pre-allocated design and copy iteration block before public launch.",
          quantity: 8,
          unit: "hrs",
          unitPrice: 135,
          unitCost: 65,
          isOptional: true,
        },
        dismissed: false,
      },
      {
        id: "risk-2",
        severity: "medium",
        title: "Domain & DNS / Hosting migration unpriced",
        explanation:
          "Client mentioned wanting you to handle domain & hosting setup. Add a clear fixed-fee deployment line so it doesn't turn into unbilled DevOps time.",
        suggestedItem: {
          name: "Domain, DNS & Production Hosting Setup",
          description:
            "Vercel/CMS environment setup, SSL verification, and zero-downtime DNS cutover.",
          quantity: 1,
          unit: "project",
          unitPrice: 450,
          unitCost: 150,
          isOptional: false,
        },
        dismissed: false,
      },
    ],
    themePack: {
      themeName: "Botanical Editorial",
      layoutStyle: "editorial",
      accentHex: "#B45309",
      surfaceHex: "#FFFFFF",
      headerBgHex: "#FAF8F5",
      headerInkHex: "#141413",
      useSerifHeadings: true,
      topicSvgs: [
        { id: "svg-1", label: "Design craft", svg: PEN_SVG },
        { id: "svg-2", label: "Web architecture", svg: GRID_SVG },
      ],
    },
    labels: {
      quoteHeading: "PROPOSAL & QUOTE",
      invoiceHeading: "INVOICE",
      preparedFor: "Prepared For",
      preparedBy: "Prepared By",
      issueDate: "Issue Date",
      validUntil: "Valid Until",
      description: "Deliverable",
      qty: "Qty",
      unitPrice: "Rate",
      total: "Amount",
      subtotal: "Subtotal",
      discount: "Discount",
      grandTotal: "Total Investment",
      optionalAddOns: "Optional Add-Ons (Select to Include)",
      paymentSchedule: "Payment Schedule",
      termsAndNotes: "Terms & Assumptions",
      timeline: "Timeline",
      paymentTerms: "Payment Terms",
    },
  });

  const millerData = recalculateQuoteMath({
    quoteNumber: "Q-2026-0409",
    issueDate: "2026-12-05",
    validUntil: "2027-01-04",
    language: "en",
    currency: "USD",
    sender: {
      name: "Oakridge Interiors LLC",
      roleOrTagline: "Licensed Residential Architecture & Build",
      email: "estimates@oakridgebuild.com",
      phone: "+1 (312) 555-0194",
      address: "1140 W Fulton Market, Chicago, IL",
      paymentInstructions:
        "ACH Transfer to Oakridge Interiors LLC · Chase Bank · Ref Invoice #",
    },
    client: {
      name: "David & Hannah Miller",
      company: "Unit 4B Residence",
      email: "david.miller@example.com",
    },
    projectTitle: "Kitchen & Bathroom Architectural Renovation",
    executiveSummary:
      "Turnkey kitchen and bathroom renovation covering demolition, licensed plumbing rough-in, large-format porcelain tiling, and custom matte oak millwork with quartz countertops.",
    items: [
      {
        id: "m-1",
        name: "Site Protection, Demolition & Haul-Away",
        description:
          "Full dust containment, removal of existing fixtures/tile, and licensed disposal.",
        quantity: 1,
        unit: "job",
        unitPrice: 1950,
        unitCost: 1100,
        lineTotal: 1950,
        lineCost: 1100,
        isOptional: false,
        isSelected: true,
      },
      {
        id: "m-2",
        name: "Licensed Plumbing Rough-In & Trim",
        description:
          "Supply/drain updates and installation of shower valve, vanity, and kitchen sink.",
        quantity: 18,
        unit: "hrs",
        unitPrice: 135,
        unitCost: 78,
        lineTotal: 2430,
        lineCost: 1404,
        isOptional: false,
        isSelected: true,
      },
      {
        id: "m-3",
        name: "Large-Format Porcelain Tiling",
        description:
          "Schluter waterproofing, leveling clips, thin-set, and 32 m² porcelain install.",
        quantity: 32,
        unit: "m²",
        unitPrice: 155,
        unitCost: 88,
        lineTotal: 4960,
        lineCost: 2816,
        isOptional: false,
        isSelected: true,
      },
      {
        id: "m-4",
        name: "Custom Matte Oak Cabinetry & Quartz Countertops",
        description:
          "Fabrication, delivery, soft-close hardware, and templated quartz installation.",
        quantity: 1,
        unit: "package",
        unitPrice: 6400,
        unitCost: 4100,
        lineTotal: 6400,
        lineCost: 4100,
        isOptional: false,
        isSelected: true,
      },
      {
        id: "m-5",
        name: "Radiant Underfloor Heating Upgrade",
        description:
          "Bathroom subfloor electric heating mat with Wi-Fi programmable thermostat.",
        quantity: 1,
        unit: "zone",
        unitPrice: 1450,
        unitCost: 760,
        lineTotal: 1450,
        lineCost: 760,
        isOptional: true,
        isSelected: true,
      },
    ],
    discountPercent: 0,
    discountAmount: 0,
    taxRatePercent: 0,
    taxLabel: "Tax (0%)",
    subtotal: 0,
    optionalAvailableTotal: 0,
    taxAmount: 0,
    grandTotal: 0,
    totalInternalCost: 0,
    grossProfit: 0,
    profitMarginPercent: 0,
    milestones: [
      {
        id: "mms-1",
        label: "Booking & Materials Deposit",
        percent: 30,
        dueTrigger: "Upon approval",
        amount: 0,
      },
      {
        id: "mms-2",
        label: "Rough-In & Tile Completion",
        percent: 40,
        dueTrigger: "End of Week 2",
        amount: 0,
      },
      {
        id: "mms-3",
        label: "Final Walkthrough & Handover",
        percent: 30,
        dueTrigger: "Upon completion",
        amount: 0,
      },
    ],
    timeline: "4 weeks from permit clearance",
    paymentTerms: "30% deposit, 40% mid-build, 30% on final walkthrough",
    notes: [
      "Municipal permit fees and HOA freight elevator deposits are billed at cost with receipts.",
      "Work hours conform to condo association rules (Mon–Fri, 8:00 AM – 5:00 PM).",
    ],
    scopeRisks: [],
    themePack: {
      themeName: "Architectural Blueprint",
      layoutStyle: "blueprint",
      accentHex: "#166534",
      surfaceHex: "#FFFFFF",
      headerBgHex: "#F4F6F4",
      headerInkHex: "#141413",
      useSerifHeadings: false,
      topicSvgs: [
        { id: "svg-h", label: "Construction craft", svg: HAMMER_SVG },
        { id: "svg-c", label: "Spatial blueprint", svg: COMPASS_SVG },
      ],
    },
    labels: {
      quoteHeading: "ESTIMATE & SCOPE",
      invoiceHeading: "INVOICE",
      preparedFor: "Prepared For",
      preparedBy: "Contractor",
      issueDate: "Date",
      validUntil: "Valid Until",
      description: "Scope Item",
      qty: "Qty",
      unitPrice: "Rate",
      total: "Line Total",
      subtotal: "Subtotal",
      discount: "Discount",
      grandTotal: "Contract Total",
      optionalAddOns: "Optional Upgrades",
      paymentSchedule: "Draw Schedule",
      termsAndNotes: "Conditions & Notes",
      timeline: "Estimated Duration",
      paymentTerms: "Draw Terms",
    },
  });

  return [
    {
      id: "seed-lumina",
      studioId: "default",
      publicToken: "lumina-botanics-0412",
      status: "viewed",
      viewCount: 3,
      lastViewedAt: seedTimestamp,
      comments: [],
      sourceBrief: DEMO_INTAKES[0].prompt,
      data: luminaData,
      createdAt: seedTimestamp,
      updatedAt: seedTimestamp,
    },
    {
      id: "seed-miller",
      studioId: "default",
      publicToken: "miller-residence-0409",
      status: "approved",
      viewCount: 5,
      lastViewedAt: seedTimestamp,
      comments: [],
      signature: {
        signerName: "David Miller",
        signerEmail: "david.miller@example.com",
        signatureDataUrl: "",
        signedAt: "2026-12-06T15:42:00.000Z",
        selectedOptionalIds: ["m-5"],
        lockedGrandTotal: millerData.grandTotal,
      },
      sourceBrief: DEMO_INTAKES[1].prompt,
      data: millerData,
      createdAt: "2026-12-05T10:00:00.000Z",
      updatedAt: "2026-12-06T15:42:00.000Z",
    },
  ];
}
