# QuoteCraft AI

**QuoteCraft AI** is an AI-powered business quote & proposal generator built for the **"Build Your First AI App 2026"** hackathon.

Paste messy, unstructured project notes in any language and QuoteCraft AI transforms them into a polished, client-ready business quote with a **project-tailored HTML & CSS layout**, **topic-matching inline SVGs** (such as hammers and blueprints for construction, cinema cameras for video production, or pen nibs for web design), **deterministic pricing math**, quick inline editing, and high-resolution **PNG / PDF export**.

---

## Key Features

- **Bespoke AI-Crafted HTML, CSS & SVGs:** Instead of forcing every project into a rigid template, Gemini generates a custom `794px` A4 layout, typography, color palette, and 2–4 inline `<svg>` graphics matched to the project's industry and tone.
- **Deterministic Server-Side Math:** All line totals, subtotals, tax amounts, and grand totals are recalculated deterministically in TypeScript—never trusting LLM arithmetic.
- **Multilingual Localization:** Automatically detects the input language and localizes all quote headings, labels, tax descriptions, and copy.
- **Preset Layout Switcher:** Includes 4 optional designer presets (*Swiss Minimal*, *Executive Corporate*, *Modern Studio*, *Obsidian Dark*) with customizable accent swatches.
- **Quick Inline Editing:** Tweak project titles, summaries, client/sender details, line items, currency, tax rate, and terms in a live drawer without re-calling the AI.
- **High-Res PNG & Print-Ready PDF Export:** Export at `2x` pixel ratio via `html-to-image` (`toPng`) or print cleanly to A4 PDF via `@media print`.
- **BYOK (Bring Your Own Key) + Rate Limiting:** Built-in IP sliding-window rate limiter (15 requests per 10 minutes) for the shared server key, plus an optional **API Key** modal stored only in browser `sessionStorage`.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 + `lucide-react`
- **AI SDK:** `@google/genai` (defaults to `gemini-3.5-flash-lite`)
- **Validation:** `zod`
- **Export:** `html-to-image` (`toPng` with `pixelRatio: 2`)
- **Fonts:** `Inter`, `Instrument Serif`, and `JetBrains Mono` via `next/font/google`

---

## Project Structure

```text
src/
├── app/
│   ├── api/generate/route.ts    # POST endpoint: validation, rate limit, Gemini call, math
│   ├── globals.css              # Tailwind v4, A4 @media print rules, dialog backdrop styles
│   ├── layout.tsx               # Google Fonts & root metadata
│   └── page.tsx                 # Split-screen workspace, PNG/PDF export, sessionStorage key
├── components/
│   ├── QuoteTemplates/          # 4 optional preset React templates (Minimal, Corporate, Modern, Dark)
│   ├── ApiKeyModal.tsx          # Native <dialog> modal for custom Gemini API key
│   ├── EditorPanel.tsx          # Demo presets, raw prompt input, overrides, design mode
│   ├── InlineEditDrawer.tsx     # Live post-generation quote & line-item editor
│   └── QuoteCanvas.tsx          # Scaled A4 preview + unscaled export/print target
├── lib/
│   ├── gemini.ts                # Gemini client, structured JSON schema & bespoke HTML/CSS/SVG prompt
│   ├── presets.ts               # 3 one-click demo prompts + initial sample quote
│   ├── rate-limit.ts            # Sliding-window IP rate limiter
│   └── sanitize-html.ts         # HTML & CSS sanitizer for AI-generated layouts
└── types/
    └── quote.ts                 # Zod schemas, TypeScript types, recalculateQuoteMath, formatMoney
```

---

## Getting Started Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and add your Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey):
   ```bash
   cp .env.example .env.local
   ```
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   # Optional: override default model (defaults to gemini-3.5-flash-lite)
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
   *(Alternatively, you can click **API Key** in the app header to supply a key in `sessionStorage`.)*

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Deploying to Vercel

1. Import the repository into [Vercel](https://vercel.com).
2. Under **Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` — your Google Gemini API key
   - `GEMINI_MODEL` *(optional)* — defaults to `gemini-3.5-flash-lite`
3. Deploy.

---

## Scripts

- `npm run dev` — Start local development server
- `npm run build` — Build production bundle
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
