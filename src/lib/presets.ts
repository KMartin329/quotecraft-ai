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
  customDesign: {
    themeName: "Botanical Studio",
    css: `
      .qc-doc {
        width: 794px;
        min-height: 1123px;
        box-sizing: border-box;
        background: #ffffff;
        color: #0f172a;
        padding: 48px 52px;
        font-family: var(--font-inter), system-ui, sans-serif;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }
      .qc-doc .qc-top {
        background: linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%);
        border: 1px solid #dbeafe;
        border-radius: 16px;
        padding: 32px;
        margin-bottom: 28px;
        position: relative;
      }
      .qc-doc .qc-badge-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 18px;
      }
      .qc-doc .qc-badge {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        background: #2563eb;
        color: #ffffff;
        font-family: var(--font-jetbrains-mono), monospace;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.08em;
        padding: 6px 12px;
        border-radius: 999px;
      }
      .qc-doc .qc-dates {
        font-family: var(--font-jetbrains-mono), monospace;
        font-size: 11px;
        color: #475569;
        display: flex;
        gap: 14px;
      }
      .qc-doc .qc-title {
        font-size: 28px;
        font-weight: 700;
        letter-spacing: -0.02em;
        color: #0f172a;
        margin: 0 0 10px 0;
        line-height: 1.18;
      }
      .qc-doc .qc-summary {
        font-size: 13.5px;
        line-height: 1.6;
        color: #475569;
        margin: 0;
        max-width: 620px;
      }
      .qc-doc .qc-parties {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
        margin-bottom: 28px;
      }
      .qc-doc .qc-card {
        border: 1px solid #e2e8f0;
        background: #f8fafc;
        border-radius: 12px;
        padding: 16px 20px;
      }
      .qc-doc .qc-label {
        font-family: var(--font-jetbrains-mono), monospace;
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.14em;
        color: #94a3b8;
        margin: 0 0 6px 0;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .qc-doc .qc-name {
        font-size: 14px;
        font-weight: 600;
        color: #0f172a;
        margin: 0 0 2px 0;
      }
      .qc-doc .qc-meta {
        font-size: 12px;
        color: #64748b;
        margin: 2px 0 0 0;
      }
      .qc-doc table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 24px;
      }
      .qc-doc th {
        font-family: var(--font-jetbrains-mono), monospace;
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.12em;
        color: #64748b;
        text-align: left;
        padding: 10px 0;
        border-bottom: 2px solid #e2e8f0;
      }
      .qc-doc th.num, .qc-doc td.num {
        text-align: right;
      }
      .qc-doc td {
        padding: 14px 0;
        border-bottom: 1px solid #f1f5f9;
        vertical-align: top;
      }
      .qc-doc .qc-item-name {
        font-size: 13.5px;
        font-weight: 600;
        color: #0f172a;
      }
      .qc-doc .qc-item-desc {
        font-size: 12px;
        color: #64748b;
        margin-top: 3px;
        line-height: 1.5;
      }
      .qc-doc .qc-mono {
        font-family: var(--font-jetbrains-mono), monospace;
        font-size: 12.5px;
        color: #334155;
        white-space: nowrap;
      }
      .qc-doc .qc-totals-wrap {
        display: flex;
        justify-content: flex-end;
      }
      .qc-doc .qc-totals {
        width: 300px;
        background: #eff6ff;
        border: 1px solid #dbeafe;
        border-radius: 14px;
        padding: 18px 20px;
      }
      .qc-doc .qc-total-row {
        display: flex;
        justify-content: space-between;
        font-size: 12.5px;
        color: #475569;
        margin-bottom: 8px;
      }
      .qc-doc .qc-grand-row {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        padding-top: 12px;
        margin-top: 8px;
        border-top: 1px solid #bfdbfe;
      }
      .qc-doc .qc-grand-label {
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: #1e3a8a;
      }
      .qc-doc .qc-grand-val {
        font-family: var(--font-jetbrains-mono), monospace;
        font-size: 22px;
        font-weight: 700;
        color: #2563eb;
      }
      .qc-doc .qc-footer {
        margin-top: 36px;
        padding-top: 22px;
        border-top: 1px solid #e2e8f0;
        display: grid;
        grid-template-columns: 5fr 7fr;
        gap: 24px;
        font-size: 12px;
      }
      .qc-doc .qc-term-box {
        background: #f8fafc;
        border-radius: 10px;
        padding: 10px 14px;
        margin-bottom: 10px;
      }
      .qc-doc .qc-term-val {
        font-weight: 600;
        color: #0f172a;
        margin-top: 2px;
      }
      .qc-doc ul.qc-notes {
        margin: 0;
        padding-left: 16px;
        color: #475569;
        line-height: 1.6;
      }
    `,
    html: `<div class="qc-doc">
      <div>
        <header class="qc-top">
          <div class="qc-badge-row">
            <span class="qc-badge">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/></svg>
              QUOTE · Q-2026-0412
            </span>
            <div class="qc-dates">
              <span>Issued: 2026-12-02</span>
              <span>Valid: 2027-01-01</span>
            </div>
          </div>
          <h1 class="qc-title">Brand Refresh &amp; Marketing Website</h1>
          <p class="qc-summary">A cohesive brand refresh and high-converting 5-page marketing website crafted to elevate Lumina Botanics' digital presence. Every deliverable is structured for visual clarity, fast performance, and effortless content management.</p>
        </header>

        <section class="qc-parties">
          <div class="qc-card">
            <p class="qc-label">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
              Prepared By
            </p>
            <p class="qc-name">Studio Nord</p>
            <p class="qc-meta">Brand &amp; Digital Product Studio</p>
            <p class="qc-meta">hello@studionord.design · San Francisco, CA</p>
          </div>
          <div class="qc-card">
            <p class="qc-label">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              Prepared For
            </p>
            <p class="qc-name">Clara Vance</p>
            <p class="qc-meta">Lumina Botanics</p>
            <p class="qc-meta">clara@luminabotanics.co</p>
          </div>
        </section>

        <table>
          <thead>
            <tr>
              <th>Deliverable</th>
              <th class="num" style="width:90px;">Qty</th>
              <th class="num" style="width:110px;">Unit Price</th>
              <th class="num" style="width:120px;">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <div class="qc-item-name">Brand Identity &amp; Visual System</div>
                <div class="qc-item-desc">Logo refinements, curated typography pairing, color palette, and comprehensive brand guidelines PDF.</div>
              </td>
              <td class="num qc-mono">1 project</td>
              <td class="num qc-mono">$2,400.00</td>
              <td class="num qc-mono" style="font-weight:600;">$2,400.00</td>
            </tr>
            <tr>
              <td>
                <div class="qc-item-name">UX Wireframes &amp; High-Fidelity UI</div>
                <div class="qc-item-desc">Interactive Figma prototypes for 5 core pages with responsive desktop and mobile layouts.</div>
              </td>
              <td class="num qc-mono">1 project</td>
              <td class="num qc-mono">$3,200.00</td>
              <td class="num qc-mono" style="font-weight:600;">$3,200.00</td>
            </tr>
            <tr>
              <td>
                <div class="qc-item-name">Frontend Development &amp; CMS</div>
                <div class="qc-item-desc">Production Next.js build, headless CMS integration, animations, and technical SEO setup.</div>
              </td>
              <td class="num qc-mono">40 hrs</td>
              <td class="num qc-mono">$110.00</td>
              <td class="num qc-mono" style="font-weight:600;">$4,400.00</td>
            </tr>
            <tr>
              <td>
                <div class="qc-item-name">Copywriting Polish &amp; Launch QA</div>
                <div class="qc-item-desc">Conversion-focused copy refinement, cross-browser QA, accessibility audit, and launch support.</div>
              </td>
              <td class="num qc-mono">1 project</td>
              <td class="num qc-mono">$650.00</td>
              <td class="num qc-mono" style="font-weight:600;">$650.00</td>
            </tr>
          </tbody>
        </table>

        <div class="qc-totals-wrap">
          <div class="qc-totals">
            <div class="qc-total-row">
              <span>Subtotal</span>
              <span class="qc-mono">{{SUBTOTAL}}</span>
            </div>
            <div class="qc-total-row">
              <span>Sales Tax (8.5%)</span>
              <span class="qc-mono">{{TAX_AMOUNT}}</span>
            </div>
            <div class="qc-grand-row">
              <span class="qc-grand-label">Grand Total</span>
              <span class="qc-grand-val">{{GRAND_TOTAL}}</span>
            </div>
          </div>
        </div>
      </div>

      <footer class="qc-footer">
        <div>
          <div class="qc-term-box">
            <p class="qc-label">Timeline</p>
            <div class="qc-term-val">4–5 weeks from deposit</div>
          </div>
          <div class="qc-term-box">
            <p class="qc-label">Payment Terms</p>
            <div class="qc-term-val">50% upfront deposit, 50% upon launch</div>
          </div>
        </div>
        <div>
          <p class="qc-label">Terms &amp; Notes</p>
          <ul class="qc-notes">
            <li>Quote is valid for 30 days from the issue date.</li>
            <li>Includes two rounds of consolidated design revisions per phase.</li>
            <li>Third-party hosting, domain, or font licenses are billed separately if required.</li>
          </ul>
        </div>
      </footer>
    </div>`,
  },
});
