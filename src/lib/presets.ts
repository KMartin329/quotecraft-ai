import { QuoteData, recalculateQuoteMath } from "@/types/quote";

export interface DemoPreset {
  id: string;
  label: string;
  category: string;
  prompt: string;
  recommendedTemplate: "minimal" | "corporate" | "modern" | "dark";
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: "web-design",
    label: "Web Design & Branding",
    category: "Digital Studio",
    recommendedTemplate: "modern",
    prompt: `Client: Clara Vance at Lumina Botanics (clara@luminabotanics.co).
From: Studio Nord — Brand & Digital Design.
Need a complete brand refresh + 5-page marketing website in Next.js/Webflow.
- Brand identity & visual system (logo refinements, typography, color palette, guidelines PDF): $2,400
- UX wireframes & high-fidelity UI design in Figma (5 core pages + mobile): $3,200
- Frontend development, CMS setup & SEO optimization: 40 hrs @ $110/hr
- Copywriting polish & launch QA: $650
Timeline: 4-5 weeks from deposit. 50% upfront, 50% on launch. 8.5% sales tax. Keep tone warm, confident, modern.`,
  },
  {
    id: "video-production",
    label: "Freelance Video Production",
    category: "Creative / Media",
    recommendedTemplate: "dark",
    prompt: `2-minute product launch film for Apex Robotics (contact: Marcus Chen, VP Marketing).
Shooter/director: Kova Films.
Pre-production & scripting + storyboard: 1 project @ €1,200
2 full shoot days with 4K cinema camera, lighting kit & sound engineer: 2 days @ €1,850/day
Drone aerial B-roll (licensed pilot): €600
Post-production: editing, color grading, sound design + 3 social cutdowns (16:9, 9:16, 1:1): 28 hrs @ €95/hr
Music licensing & stock SFX: €280
VAT 21%. Delivery within 3 weeks after shoot. 40% booking deposit, 60% upon final master delivery.`,
  },
  {
    id: "apartment-renovation",
    label: "Apartment Renovation",
    category: "Architecture & Build",
    recommendedTemplate: "corporate",
    prompt: `Full bathroom & kitchen refresh for 68m2 city apartment. Client: David & Hannah Miller.
Contractor: Oakridge Interiors LLC.
Demolition & debris haul-away: 1 job @ $1,800
Plumbing rough-in & fixture installation (shower, vanity, kitchen sink): 18 hrs @ $125/hr
Electrical rewiring, recessed LED spots & under-cabinet lighting: 14 hrs @ $130/hr
Large-format porcelain floor & wall tiling (materials + labor): 32 m2 @ $145/m2
Custom matte oak kitchen cabinetry & quartz countertop installation: $6,400
Painting & final site cleanup: $950
Tax: 0% (materials taxed at source / labor exempt). 4 weeks duration, 30% deposit, 40% mid-point, 30% on handover.`,
  },
];

export const INITIAL_SAMPLE_QUOTE: QuoteData = recalculateQuoteMath({
  quoteNumber: "Q-2026-0412",
  issueDate: "2026-12-02",
  validUntil: "2027-01-01",
  language: "en",
  currency: "USD",
  suggestedAccentHex: "#2563EB",
  sender: {
    name: "Studio Nord",
    roleOrTagline: "Brand & Digital Product Studio",
    email: "hello@studionord.design",
    phone: "+1 (415) 890-2314",
    address: "548 Market St, San Francisco, CA",
  },
  client: {
    name: "Clara Vance",
    company: "Lumina Botanics",
    email: "clara@luminabotanics.co",
  },
  projectTitle: "Brand Refresh & Marketing Website",
  executiveSummary:
    "A cohesive brand refresh and high-converting 5-page marketing website crafted to elevate Lumina Botanics' digital presence. Every deliverable is structured for visual clarity, fast performance, and effortless content management.",
  items: [
    {
      id: "item-1",
      name: "Brand Identity & Visual System",
      description:
        "Logo refinements, curated typography pairing, color palette, and comprehensive brand guidelines PDF.",
      quantity: 1,
      unit: "project",
      unitPrice: 2400,
      lineTotal: 2400,
    },
    {
      id: "item-2",
      name: "UX Wireframes & High-Fidelity UI",
      description:
        "Interactive Figma prototypes for 5 core pages with responsive desktop and mobile layouts.",
      quantity: 1,
      unit: "project",
      unitPrice: 3200,
      lineTotal: 3200,
    },
    {
      id: "item-3",
      name: "Frontend Development & CMS",
      description:
        "Production Next.js build, headless CMS integration, animations, and technical SEO setup.",
      quantity: 40,
      unit: "hrs",
      unitPrice: 110,
      lineTotal: 4400,
    },
    {
      id: "item-4",
      name: "Copywriting Polish & Launch QA",
      description:
        "Conversion-focused copy refinement, cross-browser QA, accessibility audit, and launch support.",
      quantity: 1,
      unit: "project",
      unitPrice: 650,
      lineTotal: 650,
    },
  ],
  taxRatePercent: 8.5,
  taxLabel: "Sales Tax (8.5%)",
  subtotal: 10650,
  taxAmount: 905.25,
  grandTotal: 11555.25,
  timeline: "4–5 weeks from deposit",
  paymentTerms: "50% upfront deposit, 50% upon launch",
  notes: [
    "Quote is valid for 30 days from the issue date.",
    "Includes two rounds of consolidated design revisions per phase.",
    "Third-party hosting, domain, or font licenses are billed separately if required.",
  ],
  labels: {
    quoteHeading: "QUOTE",
    preparedFor: "Prepared For",
    preparedBy: "Prepared By",
    issueDate: "Issue Date",
    validUntil: "Valid Until",
    description: "Deliverable",
    qty: "Qty",
    unitPrice: "Unit Price",
    total: "Total",
    subtotal: "Subtotal",
    grandTotal: "Grand Total",
    termsAndNotes: "Terms & Notes",
    timeline: "Timeline",
    paymentTerms: "Payment Terms",
  },
});
