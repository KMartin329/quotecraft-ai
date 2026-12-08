# QuoteCraft

**QuoteCraft** is an end-to-end commercial quoting, margin-pricing, and interactive client-approval platform built for freelancers, agencies, and trade contractors.

Unlike a chat prompt that spits out static text, QuoteCraft connects your **private Rate Card & internal costs**, **multi-modal deal intake** (emails, RFP PDFs, screenshots, or voice notes), **commercial scope-risk auditing**, **interactive client quote links (`/q/[token]`) with live optional add-ons & canvas e-signatures**, and **1-click quote-to-invoice conversion**.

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
- **Persistence:** Optional **Supabase Postgres** (`supabase/migrations/001_initial_schema.sql`) with zero-config local + URL-encoded fallback links for instant Vercel deployment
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
   - `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` *(optional)* — Connects a dedicated Supabase Postgres project for cross-device live `/q/[token]` persistence, view receipts, client comments, and saved e-signatures. Run `supabase/migrations/001_initial_schema.sql` in your Supabase SQL Editor.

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
