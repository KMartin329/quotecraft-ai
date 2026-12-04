import { GoogleGenAI, Type, type Schema } from "@google/genai";
import {
  QuoteData,
  QuoteDataSchema,
  recalculateQuoteMath,
  type GenerateRequest,
} from "@/types/quote";
import { sanitizeQuoteCss, sanitizeQuoteHtml } from "@/lib/sanitize-html";

const QUOTE_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    quoteNumber: { type: Type.STRING },
    issueDate: { type: Type.STRING },
    validUntil: { type: Type.STRING },
    language: { type: Type.STRING },
    currency: { type: Type.STRING },
    suggestedAccentHex: { type: Type.STRING },
    sender: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        roleOrTagline: { type: Type.STRING },
        email: { type: Type.STRING },
        phone: { type: Type.STRING },
        address: { type: Type.STRING },
      },
      required: ["name"],
    },
    client: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        company: { type: Type.STRING },
        email: { type: Type.STRING },
      },
      required: ["name"],
    },
    projectTitle: { type: Type.STRING },
    executiveSummary: { type: Type.STRING },
    items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          quantity: { type: Type.NUMBER },
          unit: { type: Type.STRING },
          unitPrice: { type: Type.NUMBER },
          lineTotal: { type: Type.NUMBER },
        },
        required: ["id", "name", "description", "quantity", "unit", "unitPrice", "lineTotal"],
      },
    },
    taxRatePercent: { type: Type.NUMBER },
    taxLabel: { type: Type.STRING },
    subtotal: { type: Type.NUMBER },
    taxAmount: { type: Type.NUMBER },
    grandTotal: { type: Type.NUMBER },
    timeline: { type: Type.STRING },
    paymentTerms: { type: Type.STRING },
    notes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    labels: {
      type: Type.OBJECT,
      properties: {
        quoteHeading: { type: Type.STRING },
        preparedFor: { type: Type.STRING },
        preparedBy: { type: Type.STRING },
        issueDate: { type: Type.STRING },
        validUntil: { type: Type.STRING },
        description: { type: Type.STRING },
        qty: { type: Type.STRING },
        unitPrice: { type: Type.STRING },
        total: { type: Type.STRING },
        subtotal: { type: Type.STRING },
        grandTotal: { type: Type.STRING },
        termsAndNotes: { type: Type.STRING },
        timeline: { type: Type.STRING },
        paymentTerms: { type: Type.STRING },
      },
      required: [
        "quoteHeading",
        "preparedFor",
        "preparedBy",
        "issueDate",
        "validUntil",
        "description",
        "qty",
        "unitPrice",
        "total",
        "subtotal",
        "grandTotal",
        "termsAndNotes",
        "timeline",
        "paymentTerms",
      ],
    },
    customDesign: {
      type: Type.OBJECT,
      properties: {
        themeName: { type: Type.STRING },
        html: { type: Type.STRING },
        css: { type: Type.STRING },
      },
      required: ["themeName", "html", "css"],
    },
  },
  required: [
    "quoteNumber",
    "issueDate",
    "validUntil",
    "language",
    "currency",
    "suggestedAccentHex",
    "sender",
    "client",
    "projectTitle",
    "executiveSummary",
    "items",
    "taxRatePercent",
    "taxLabel",
    "subtotal",
    "taxAmount",
    "grandTotal",
    "paymentTerms",
    "notes",
    "labels",
    "customDesign",
  ],
};

function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

const DEFAULT_MODEL_CHAIN = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
];

function getModelFallbackChain(): string[] {
  const envModel = process.env.GEMINI_MODEL?.trim();
  const list = envModel ? [envModel, ...DEFAULT_MODEL_CHAIN] : DEFAULT_MODEL_CHAIN;
  return Array.from(new Set(list));
}

function isRetryableModelError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    msg.includes("503") ||
    msg.includes("unavailable") ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("429") ||
    msg.includes("resource_exhausted") ||
    msg.includes("404") ||
    msg.includes("not_found") ||
    msg.includes("no longer available")
  );
}

export async function generateQuoteWithGemini(
  input: GenerateRequest,
  apiKey: string
): Promise<QuoteData> {
  const ai = new GoogleGenAI({ apiKey });
  const models = getModelFallbackChain();

  const today = new Date();
  const validUntilDate = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
  const todayIso = formatIsoDate(today);
  const validUntilIso = formatIsoDate(validUntilDate);

  const overrides: string[] = [];
  if (input.senderName) overrides.push(`Sender Name (use verbatim): ${input.senderName}`);
  if (input.clientName) overrides.push(`Client Name (use verbatim): ${input.clientName}`);
  if (input.currency) overrides.push(`Currency (use this currency): ${input.currency}`);
  if (typeof input.taxRatePercent === "number") {
    overrides.push(`Tax Rate Percent (use exact value): ${input.taxRatePercent}%`);
  }

  const systemInstruction = `You are QuoteCraft AI, a senior commercial proposal writer and pricing strategist.
Your task is to transform messy, unstructured project notes into a polished, client-ready business quote in strict JSON.

Rules:
1. Language & Localization: Detect the primary language of the user's input (e.g., "en", "hu", "de", "es", "fr"). Write ALL copy, item names, descriptions, notes, taxLabel, and ALL fields in \`labels\` in that exact language.
2. Dates & Quote Number:
   - \`issueDate\`: "${todayIso}"
   - \`validUntil\`: "${validUntilIso}" (unless the user specifies another validity window)
   - \`quoteNumber\`: Generate a realistic code like "Q-${today.getFullYear()}-XXXX" (4 random digits).
3. Currency & Pricing:
   - Infer ISO currency code from symbols/text (e.g., $ -> USD, € -> EUR, £ -> GBP, Ft -> HUF). Default to "USD" if unspecified.
   - Extract all deliverables into structured \`items\`. If the user gives a total budget without item prices, break it down sensibly. If prices are missing entirely, estimate realistic market rates for the described scope.
   - Ensure \`quantity >= 0\` and \`unitPrice >= 0\`. Set \`lineTotal = quantity * unitPrice\`.
   - Set \`taxRatePercent\` to 0 if not mentioned or tax-exempt. Set \`taxLabel\` appropriately in the detected language (e.g., "Sales Tax (8.5%)", "VAT (27%)", "ÁFA (27%)", "Tax (0%)").
4. Visual Accent:
   - \`suggestedAccentHex\`: Pick a tasteful, high-contrast, accessible hex color (#RRGGBB) suited to the industry (e.g., #2563EB for tech/SaaS, #0F766E for architecture/sustainability, #7C3AED for creative/video, #B45309 for craft/renovation, #1E293B for legal/consulting).
5. Copy Quality:
   - \`executiveSummary\`: 2-3 crisp, persuasive, client-focused sentences.
   - \`items[].description\`: 1 clear, professional sentence detailing the deliverable.
   - \`notes\`: 2-4 concise bullet points covering assumptions, revisions, validity, and next steps.
   - If sender or client details are missing, infer sensible placeholders like "Your Studio" or "Valued Client" (never leave required strings empty).
6. Bespoke Project-Specific HTML, CSS & Topic SVGs (\`customDesign\`):
   - Do NOT use a generic boilerplate layout. Craft a unique, designer-grade HTML + CSS quote tailored to the exact industry, mood, and project type:
     * \`themeName\`: Short evocative name (e.g. "Architectural Blueprint", "Cinema Slate", "Editorial Studio", "Botanical Craft").
     * \`html\`: Complete inner markup wrapped in a single \`<div class="qc-doc">...</div>\`. Include all quote details (heading, quoteNumber, dates, sender, client, projectTitle, executiveSummary, line items table/cards, totals, timeline, paymentTerms, notes) in the detected language.
     * Topic-Matching Inline SVGs: You MUST include 2 to 4 crisp, hand-crafted inline \`<svg>\` elements (with explicit \`width\`, \`height\`, \`viewBox\`, clean paths/strokes) that visually match the project topic! Examples:
       - Construction / Renovation: hammer, wrench, trowel, or subtle architectural blueprint corner/grid SVG.
       - Video / Film Production: cinema camera, clapperboard, or aperture/filmstrip SVG.
       - Web Design / Branding: vector pen nib, bezier curve, or browser/grid SVG.
       - Consulting / Legal / Finance: balance scale, shield, or seal SVG.
     * Live-Hydrated Semantic Tokens (CRITICAL): Inside \`html\`, you MUST use these exact placeholder tokens so inline edits update the document live without desync:
       - \`{{QUOTE_HEADING}}\`, \`{{QUOTE_NUMBER}}\`, \`{{ISSUE_DATE}}\`, \`{{VALID_UNTIL}}\`
       - \`{{PROJECT_TITLE}}\`, \`{{EXECUTIVE_SUMMARY}}\`
       - \`{{SENDER_NAME}}\`, \`{{SENDER_TAGLINE}}\`, \`{{SENDER_CONTACT}}\`
       - \`{{CLIENT_NAME}}\`, \`{{CLIENT_COMPANY}}\`, \`{{CLIENT_EMAIL}}\`
       - \`{{ITEMS_TABLE}}\` (this injects \`<table class="qc-items-table">\` with \`.qc-th-desc\`, \`.qc-th-num\`, \`.qc-item-row\`, \`.qc-item-name\`, \`.qc-item-desc\`, \`.qc-item-cell-num\`, \`.qc-item-total\`)
       - \`{{SUBTOTAL}}\`, \`{{TAX_LABEL}}\`, \`{{TAX_AMOUNT}}\` (only if \`taxRatePercent > 0\`), \`{{GRAND_TOTAL}}\`
       - \`{{TIMELINE}}\`, \`{{PAYMENT_TERMS}}\`, \`{{NOTES_LIST}}\` (injects \`<ul class="qc-notes-list">\`)
     * \`css\`: Clean, self-contained CSS where EVERY rule is scoped under \`.qc-doc\` (never style \`body\`, \`html\`, or \`*\` globally). Style \`.qc-doc .qc-items-table\`, \`.qc-doc .qc-items-table th\`, \`.qc-doc .qc-items-table td\`, \`.qc-doc .qc-item-name\`, \`.qc-doc .qc-item-desc\`, and \`.qc-doc .qc-notes-list\` to match your bespoke theme! Set \`.qc-doc { width: 794px; min-height: 1123px; box-sizing: border-box; font-family: var(--font-inter), system-ui, sans-serif; }\`. You may also use \`var(--font-serif-accent), Georgia, serif\` for editorial headings and \`var(--font-jetbrains-mono), monospace\` for numbers/codes. Ensure high contrast and print-friendly colors (no external URLs, no \`@import\`, no \`<script>\`).`;

  const refinementBlock = input.refinementInstruction
    ? `\nRefinement Request from User:\n${input.refinementInstruction}\n${
        input.existingQuote
          ? `\nCurrent Quote JSON to refine (preserve existing details unless the refinement asks to change them):\n${JSON.stringify(
              { ...input.existingQuote, customDesign: undefined }
            )}`
          : ""
      }`
    : "";

  const userContent = [
    "Unstructured project notes:",
    input.prompt,
    overrides.length > 0 ? `\nExplicit user overrides:\n${overrides.join("\n")}` : "",
    refinementBlock,
  ]
    .filter(Boolean)
    .join("\n");

  let rawText: string | undefined;
  let lastError: unknown;

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: userContent,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: QUOTE_RESPONSE_SCHEMA,
          temperature: 0.35,
        },
      });
      if (response.text) {
        rawText = response.text;
        break;
      }
    } catch (err) {
      lastError = err;
      if (isRetryableModelError(err)) {
        console.warn(`[QuoteCraft] Model ${model} unavailable, trying next fallback...`);
        continue;
      }
      throw err;
    }
  }

  if (!rawText) {
    if (lastError) throw lastError;
    throw new Error("All Gemini models returned an empty response.");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    throw new Error("Gemini returned invalid JSON.");
  }

  const validated = QuoteDataSchema.parse(parsedJson);

  // Enforce explicit user overrides if provided
  if (input.senderName) validated.sender.name = input.senderName;
  if (input.clientName) validated.client.name = input.clientName;
  if (input.currency) validated.currency = input.currency;
  if (typeof input.taxRatePercent === "number") {
    validated.taxRatePercent = input.taxRatePercent;
  }

  // Deterministically recalculate all totals on the server
  const recalculated = recalculateQuoteMath(validated);
  if (recalculated.customDesign) {
    recalculated.customDesign = {
      themeName: recalculated.customDesign.themeName,
      html: sanitizeQuoteHtml(recalculated.customDesign.html),
      css: sanitizeQuoteCss(recalculated.customDesign.css),
    };
  }
  return recalculated;
}
