# QuoteCraft

**Live Demo:** https://quotecraft-ai-mu.vercel.app

**QuoteCraft** is an end-to-end commercial quoting, margin-pricing, and interactive client-approval platform built for freelancers, agencies, and trade contractors.

Unlike a chat prompt that spits out static text, QuoteCraft connects your **private Rate Card & internal costs**, **multi-modal deal intake** (emails, RFP PDFs, screenshots, or voice notes), **commercial scope-risk auditing**, **interactive client quote links (`/q/[token]`) with live optional add-ons & canvas e-signatures**, and **1-click quote-to-invoice conversion**.

---

## Demo Screenshots

### 1. Workbench: Smart Deal Intake, Commercial Scope Audit & Private Margin Calculator
![Workbench & Commercial Scope Audit](public/screenshots/01-workbench-pricing.png)

### 2. Editorial Client Preview with Topic SVGs
![Editorial Client Preview](public/screenshots/02-client-preview.png)

### 3. Quotes Pipeline Dashboard (Open Value, Signed Revenue & Margins)
![Quotes Pipeline Dashboard](public/screenshots/03-quotes-pipeline.png)

### 4. Rate Card & Brand Kit (Client Rates vs. Private Internal Costs)
![Rate Card and Brand Kit](public/screenshots/04-rate-card.png)

### 5. Live Client Portal (`/q/[token]`): Interactive Optional Add-Ons, Milestones & E-Signature
![Live Client Portal and E-Signature](public/screenshots/05-client-portal-esign.png)

---

## What Makes It Different From a Chat Prompt

1. **Interactive Live Client Quotes & E-Signature (`/q/[token]`):** Send a live link where clients toggle optional add-ons (watching totals and payment milestones recalculate live), submit change requests, or draw their signature on an HTML5 canvas to approve and lock the quote.
2. **Private Cost, Profit Margin & Milestone Engine:** Track internal costs vs. client rates on every row with real-time Gross Profit and Margin % health indicators—completely stripped before serving the public client link. Split totals into penny-exact payment milestones (`40% / 30% / 30%`).
3. **Personal Rate Card + Grounded Multi-Modal Intake:** Save your real services/materials and internal costs once. Paste a messy email, attach a client RFP PDF/image, or dictate site-visit voice notes—Gemini matches scope against your actual Rate Card.
4. **Commercial Scope-Risk Auditor:** Automatically catches margin traps (*"unlimited revisions"*, unpriced hosting/permits, vague deliverables) and surfaces 1-click **Add to Quote** fixes.
5. **Deals Pipeline & 1-Click Invoice:** Track deal status (`Draft → Sent → Viewed → Changes Requested → Signed & Approved → Invoiced`), view counts, open pipeline value, and convert approved quotes into ready-to-send invoices with payment instructions and optional payment links.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 + `lucide-react` (Warm paper-and-ink editorial studio theme)
- **AI SDK:** `@google/genai` with automatic model fallback (`gemini-4-hydrogen` → `gemini-3.5-flash-lite` → `gemini-3.5-flash` → `gemini-3.5-pro`)
- **Validation:** `zod`
- **Persistence:** Zero-config local workspace persistence + URL-encoded interactive client links (`/q/[token]`) for instant Vercel deployment
- **Export:** `html-to-image` (`2x` PNG) & multi-page A4 `@media print` PDF

---

## Getting Started Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   - `GEMINI_API_KEY` — Required for Smart Deal Intake (or enter via **API Key** in the header).
   - `GEMINI_MODEL` *(optional)* — Preferred primary model before automatic fallback.

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Build production bundle
- `npm run start` — Start production server
- `npm run lint` — Run ESLint

---

## Contribution & AI-Assisted Development

I conceived the product direction, led the overhaul from a static prompt generator into a commercial quoting workbench (Rate Cards, private profit margin tracking, commercial scope-risk auditing, interactive client links with e-signatures, and 1-click invoicing), directed the editorial paper-and-ink visual design, deployed the app on Vercel, and tested the full deal lifecycle.

**AI-Assisted Tools Used:** Built with **Google Antigravity** for Next.js App Router implementation, TypeScript/Zod schema design, API routes, and verification. The application itself runs on the **Google Gemini API** (`@google/genai`) with structured JSON schemas, multimodal PDF/image intake, and automatic model fallback.
