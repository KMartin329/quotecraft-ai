import { GoogleGenAI, Type, type Schema } from "@google/genai";
import {
  IntakeRequest,
  QuoteData,
  QuoteDataSchema,
  recalculateQuoteMath,
} from "@/types/quote";
import { sanitizeSvg } from "@/lib/sanitize-html";

const DEFAULT_MODEL_CHAIN = [
  "gemini-4-hydrogen",
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.5-pro",
];

function getModelFallbackChain(): string[] {
  const envModel = process.env.GEMINI_MODEL?.trim();
  const list = envModel ? [envModel, ...DEFAULT_MODEL_CHAIN] : DEFAULT_MODEL_CHAIN;
  return Array.from(new Set(list));
}

function isRetryableModelError(err: unknown): boolean {
  const msg =
    err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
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

const QUOTE_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    quoteNumber: { type: Type.STRING },
    issueDate: { type: Type.STRING },
    validUntil: { type: Type.STRING },
    language: { type: Type.STRING },
    currency: { type: Type.STRING },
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
          unitCost: { type: Type.NUMBER },
          isOptional: { type: Type.BOOLEAN },
          isSelected: { type: Type.BOOLEAN },
          matchedRateCardId: { type: Type.STRING },
        },
        required: [
          "id",
          "name",
          "description",
          "quantity",
          "unit",
          "unitPrice",
          "unitCost",
          "isOptional",
          "isSelected",
        ],
      },
    },
    discountPercent: { type: Type.NUMBER },
    taxRatePercent: { type: Type.NUMBER },
    taxLabel: { type: Type.STRING },
    milestones: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          percent: { type: Type.NUMBER },
          dueTrigger: { type: Type.STRING },
        },
        required: ["id", "label", "percent", "dueTrigger"],
      },
    },
    timeline: { type: Type.STRING },
    paymentTerms: { type: Type.STRING },
    notes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    scopeRisks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          severity: { type: Type.STRING },
          title: { type: Type.STRING },
          explanation: { type: Type.STRING },
          suggestedItem: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              quantity: { type: Type.NUMBER },
              unit: { type: Type.STRING },
              unitPrice: { type: Type.NUMBER },
              unitCost: { type: Type.NUMBER },
              isOptional: { type: Type.BOOLEAN },
            },
            required: [
              "name",
              "description",
              "quantity",
              "unit",
              "unitPrice",
              "unitCost",
              "isOptional",
            ],
          },
          suggestedNote: { type: Type.STRING },
        },
        required: ["id", "severity", "title", "explanation"],
      },
    },
    themePack: {
      type: Type.OBJECT,
      properties: {
        themeName: { type: Type.STRING },
        layoutStyle: { type: Type.STRING },
        accentHex: { type: Type.STRING },
        surfaceHex: { type: Type.STRING },
        headerBgHex: { type: Type.STRING },
        headerInkHex: { type: Type.STRING },
        useSerifHeadings: { type: Type.BOOLEAN },
        topicSvgs: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              label: { type: Type.STRING },
              svg: { type: Type.STRING },
            },
            required: ["id", "label", "svg"],
          },
        },
      },
      required: [
        "themeName",
        "layoutStyle",
        "accentHex",
        "surfaceHex",
        "headerBgHex",
        "headerInkHex",
        "useSerifHeadings",
        "topicSvgs",
      ],
    },
    labels: {
      type: Type.OBJECT,
      properties: {
        quoteHeading: { type: Type.STRING },
        invoiceHeading: { type: Type.STRING },
        preparedFor: { type: Type.STRING },
        preparedBy: { type: Type.STRING },
        issueDate: { type: Type.STRING },
        validUntil: { type: Type.STRING },
        description: { type: Type.STRING },
        qty: { type: Type.STRING },
        unitPrice: { type: Type.STRING },
        total: { type: Type.STRING },
        subtotal: { type: Type.STRING },
        discount: { type: Type.STRING },
        grandTotal: { type: Type.STRING },
        optionalAddOns: { type: Type.STRING },
        paymentSchedule: { type: Type.STRING },
        termsAndNotes: { type: Type.STRING },
        timeline: { type: Type.STRING },
        paymentTerms: { type: Type.STRING },
      },
      required: [
        "quoteHeading",
        "invoiceHeading",
        "preparedFor",
        "preparedBy",
        "issueDate",
        "validUntil",
        "description",
        "qty",
        "unitPrice",
        "total",
        "subtotal",
        "discount",
        "grandTotal",
        "optionalAddOns",
        "paymentSchedule",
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
    "sender",
    "client",
    "projectTitle",
    "executiveSummary",
    "items",
    "discountPercent",
    "taxRatePercent",
    "taxLabel",
    "milestones",
    "paymentTerms",
    "notes",
    "scopeRisks",
    "themePack",
    "labels",
  ],
};

function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function generateGroundedQuote(
  input: IntakeRequest,
  apiKey: string
): Promise<QuoteData> {
  const ai = new GoogleGenAI({ apiKey });
  const models = getModelFallbackChain();

  const today = new Date();
  const validUntilDate = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
  const todayIso = formatIsoDate(today);
  const validUntilIso = formatIsoDate(validUntilDate);

  const rateCardText =
    input.rateCard && input.rateCard.length > 0
      ? `\nSender's Private Rate Card Catalog (ALWAYS match deliverables to these exact unitPrice, unitCost, unit, and set matchedRateCardId when a deliverable corresponds to a catalog item):\n${JSON.stringify(
          input.rateCard
        )}`
      : "";

  const brandText = input.brandProfile
    ? `\nSender Brand Profile (use as sender defaults unless the brief explicitly specifies a different sender):\n${JSON.stringify(
        {
          name: input.brandProfile.name,
          roleOrTagline: input.brandProfile.roleOrTagline,
          email: input.brandProfile.email,
          phone: input.brandProfile.phone,
          address: input.brandProfile.address,
          defaultCurrency: input.brandProfile.defaultCurrency,
          defaultTaxRate: input.brandProfile.defaultTaxRate,
        }
      )}`
    : "";

  const overrides: string[] = [];
  if (input.clientName) overrides.push(`Client Name override: ${input.clientName}`);
  if (input.currency) overrides.push(`Currency override: ${input.currency}`);
  if (typeof input.taxRatePercent === "number") {
    overrides.push(`Tax Rate override: ${input.taxRatePercent}%`);
  }

  const refinementBlock = input.refinementInstruction
    ? `\nRefinement Instruction from Sender:\n${input.refinementInstruction}\n${
        input.existingQuote
          ? `\nExisting Quote JSON (preserve unmodified items, rates, and details):\n${JSON.stringify(
              input.existingQuote
            )}`
          : ""
      }`
    : "";

  const systemInstruction = `You are QuoteCraft's senior commercial estimator, deal strategist, and design director.
Your job is to transform messy client emails, site-visit voice transcripts, RFP PDFs, or screenshots into a commercially airtight, high-converting interactive quote.

Rules:
1. Language & Localization:
   - Detect the primary language of the input ("en", "hu", "de", "es", "fr", etc.).
   - Write ALL copy, item names, descriptions, milestones, notes, scopeRisks, taxLabel, and ALL fields in \`labels\` in that language.
2. Grounded Rate Card Matching & Internal Costing:
   - If the sender's Rate Card Catalog is provided, match every applicable deliverable to its exact \`unitPrice\`, \`unitCost\`, \`unit\`, and \`matchedRateCardId\`.
   - For items NOT in the Rate Card, use any explicit price from the brief; if missing, estimate a realistic market \`unitPrice\` and a realistic internal \`unitCost\` (~45–60% of unitPrice) so the sender's margin calculator works immediately.
3. Interactive Optional Add-Ons (\`isOptional\`):
   - Mark upsell, nice-to-have, or client-requested "maybe / optional" deliverables with \`isOptional: true\`.
   - Set \`isSelected: true\` if recommended by default or \`false\` if it's an extra upgrade. Always include at least 1 smart optional add-on when relevant so the client can customize their scope on the live link.
4. Payment Milestones (\`milestones\`):
   - Extract or propose a clear 2–3 stage payment schedule whose \`percent\` values sum to exactly 100 (e.g., 40% Deposit / 30% Midpoint / 30% Launch, or 50% Deposit / 50% Delivery).
5. Commercial Scope-Risk Audit (\`scopeRisks\` — CRITICAL VALUE ADD):
   - Carefully audit the messy client brief/attachment for margin traps, vague promises ("unlimited revisions", "handle hosting/permits", "fast turnaround"), or unpriced dependencies.
   - Return 2 to 3 specific, sharp \`scopeRisks\` with \`severity\` ("high" | "medium" | "low"), a concise \`title\`, an actionable \`explanation\`, and whenever possible a ready-to-insert \`suggestedItem\` (with realistic \`unitPrice\` & \`unitCost\`) or \`suggestedNote\` so the sender can protect their margin in one click.
6. Project-Tailored Visual Theme & Topic SVGs (\`themePack\`):
   - Pick \`layoutStyle\` from: "editorial" (warm refined serif/print), "blueprint" (architectural/technical construction grid), "studio" (clean modern agency), or "obsidian" (dark charcoal cinema/creative).
   - Pick tasteful, high-contrast hex colors (\`accentHex\`, \`surfaceHex\`, \`headerBgHex\`, \`headerInkHex\`) tailored to the industry.
   - Generate 2 crisp, clean inline \`<svg>\` icons in \`topicSvgs\` (each \`width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"\`) that match the exact trade/topic (e.g., hammer & drafting compass for construction, cinema camera & clapperboard for video, pen nib & wireframe grid for web design). Never include scripts or external URLs.
7. Dates & Quote Number:
   - \`issueDate\`: "${todayIso}"
   - \`validUntil\`: "${validUntilIso}"
   - \`quoteNumber\`: "Q-${today.getFullYear()}-XXXX" (4 random digits).`;

  const textPrompt = [
    input.prompt ? `Client Brief / Notes:\n${input.prompt}` : "Extract the full project scope and quote from the attached document/image.",
    brandText,
    rateCardText,
    overrides.length > 0 ? `\nOverrides:\n${overrides.join("\n")}` : "",
    refinementBlock,
  ]
    .filter(Boolean)
    .join("\n");

  const parts: Array<
    | { text: string }
    | { inlineData: { mimeType: string; data: string } }
  > = [{ text: textPrompt }];

  if (input.attachment?.base64Data && input.attachment?.mimeType) {
    parts.push({
      inlineData: {
        mimeType: input.attachment.mimeType,
        data: input.attachment.base64Data,
      },
    });
  }

  let rawText: string | undefined;
  let lastError: unknown;

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts }],
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: QUOTE_RESPONSE_SCHEMA,
          temperature: 0.3,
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
    throw new Error("Model returned invalid JSON.");
  }

  // Normalize layoutStyle & severity safely before strict Zod validation
  const rawObj = parsedJson as Record<string, unknown>;
  if (rawObj.themePack && typeof rawObj.themePack === "object") {
    const tp = rawObj.themePack as Record<string, unknown>;
    const validLayouts = ["editorial", "blueprint", "studio", "obsidian"];
    if (!validLayouts.includes(String(tp.layoutStyle))) {
      tp.layoutStyle = "editorial";
    }
    if (Array.isArray(tp.topicSvgs)) {
      tp.topicSvgs = tp.topicSvgs
        .map((s: Record<string, unknown>, idx: number) => ({
          id: String(s.id || `svg-${idx + 1}`),
          label: String(s.label || "Topic icon"),
          svg: sanitizeSvg(String(s.svg || "")),
        }))
        .filter((s: { svg: string }) => s.svg.length > 0);
    }
  }

  if (Array.isArray(rawObj.scopeRisks)) {
    rawObj.scopeRisks = rawObj.scopeRisks.map(
      (r: Record<string, unknown>, idx: number) => ({
        ...r,
        id: String(r.id || `risk-${idx + 1}`),
        severity: ["high", "medium", "low"].includes(String(r.severity))
          ? r.severity
          : "medium",
        dismissed: false,
      })
    );
  }

  const validated = QuoteDataSchema.parse(rawObj);

  // Merge sender brand logo & payment instructions if configured
  if (input.brandProfile) {
    validated.sender = {
      ...validated.sender,
      logoDataUrl: input.brandProfile.logoDataUrl,
      paymentInstructions: input.brandProfile.paymentInstructions,
      paymentLinkUrl: input.brandProfile.paymentLinkUrl,
    };
  }

  if (input.clientName) validated.client.name = input.clientName;
  if (input.currency) validated.currency = input.currency;
  if (typeof input.taxRatePercent === "number") {
    validated.taxRatePercent = input.taxRatePercent;
  }

  return recalculateQuoteMath(validated);
}
