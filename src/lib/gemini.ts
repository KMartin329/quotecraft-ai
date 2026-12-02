import { GoogleGenAI, Type, type Schema } from "@google/genai";
import {
  QuoteData,
  QuoteDataSchema,
  recalculateQuoteMath,
  type GenerateRequest,
} from "@/types/quote";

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
  ],
};

function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function generateQuoteWithGemini(
  input: GenerateRequest,
  apiKey: string
): Promise<QuoteData> {
  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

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
   - If sender or client details are missing, infer sensible placeholders like "Your Studio" or "Valued Client" (never leave required strings empty).`;

  const userContent = [
    "Unstructured project notes:",
    input.prompt,
    overrides.length > 0 ? `\nExplicit user overrides:\n${overrides.join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n");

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

  const rawText = response.text;
  if (!rawText) {
    throw new Error("Gemini returned an empty response.");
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
  return recalculateQuoteMath(validated);
}
