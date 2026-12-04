import { z } from "zod";

export const QuoteItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  quantity: z.number().nonnegative(),
  unit: z.string(),
  unitPrice: z.number().nonnegative(),
  lineTotal: z.number().nonnegative(),
});

export const QuoteLabelsSchema = z.object({
  quoteHeading: z.string(),
  preparedFor: z.string(),
  preparedBy: z.string(),
  issueDate: z.string(),
  validUntil: z.string(),
  description: z.string(),
  qty: z.string(),
  unitPrice: z.string(),
  total: z.string(),
  subtotal: z.string(),
  grandTotal: z.string(),
  termsAndNotes: z.string(),
  timeline: z.string(),
  paymentTerms: z.string(),
});

export const CustomDesignSchema = z.object({
  themeName: z.string(),
  html: z.string(),
  css: z.string(),
});

export type CustomDesign = z.infer<typeof CustomDesignSchema>;

export const QuoteDataSchema = z.object({
  quoteNumber: z.string(),
  issueDate: z.string(),
  validUntil: z.string(),
  language: z.string(),
  currency: z.string(),
  suggestedAccentHex: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .catch("#2563EB"),
  sender: z.object({
    name: z.string(),
    roleOrTagline: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
  }),
  client: z.object({
    name: z.string(),
    company: z.string().optional(),
    email: z.string().optional(),
  }),
  projectTitle: z.string(),
  executiveSummary: z.string(),
  items: z.array(QuoteItemSchema).min(1),
  taxRatePercent: z.number().min(0).max(100),
  taxLabel: z.string(),
  subtotal: z.number().nonnegative(),
  taxAmount: z.number().nonnegative(),
  grandTotal: z.number().nonnegative(),
  timeline: z.string().optional(),
  paymentTerms: z.string(),
  notes: z.array(z.string()),
  labels: QuoteLabelsSchema,
  customDesign: CustomDesignSchema.optional(),
});

export type QuoteItem = z.infer<typeof QuoteItemSchema>;
export type QuoteLabels = z.infer<typeof QuoteLabelsSchema>;
export type QuoteData = z.infer<typeof QuoteDataSchema>;

export type TemplateId = "minimal" | "corporate" | "modern" | "dark";
export type TemplateMode = "ai" | TemplateId;

export interface QuoteTemplateProps {
  data: QuoteData;
  accentColor: string;
}

export const GenerateRequestSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(10, "Please describe your project or service in at least 10 characters.")
    .max(6000, "Prompt is too long (maximum 6,000 characters)."),
  senderName: z.string().trim().max(120).optional(),
  clientName: z.string().trim().max(120).optional(),
  currency: z.string().trim().max(12).optional(),
  taxRatePercent: z.number().min(0).max(100).optional(),
  refinementInstruction: z.string().trim().max(600).optional(),
  existingQuote: QuoteDataSchema.optional(),
});

export type GenerateRequest = z.infer<typeof GenerateRequestSchema>;

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Deterministically recalculates all line totals, subtotal, taxAmount, and grandTotal.
 * Never trust LLM arithmetic blindly — always run this on server and after inline edits.
 */
export function recalculateQuoteMath(quote: QuoteData): QuoteData {
  const items = quote.items.map((item, idx) => {
    const qty = Number.isFinite(item.quantity) && item.quantity >= 0 ? item.quantity : 0;
    const unitPrice =
      Number.isFinite(item.unitPrice) && item.unitPrice >= 0 ? item.unitPrice : 0;
    return {
      ...item,
      id: item.id || `item-${idx + 1}`,
      quantity: qty,
      unitPrice,
      lineTotal: roundCurrency(qty * unitPrice),
    };
  });

  const subtotal = roundCurrency(items.reduce((sum, item) => sum + item.lineTotal, 0));
  const taxRate =
    Number.isFinite(quote.taxRatePercent) && quote.taxRatePercent >= 0
      ? Math.min(100, quote.taxRatePercent)
      : 0;
  const taxAmount = roundCurrency(subtotal * (taxRate / 100));
  const grandTotal = roundCurrency(subtotal + taxAmount);

  return {
    ...quote,
    items,
    taxRatePercent: taxRate,
    subtotal,
    taxAmount,
    grandTotal,
  };
}

/**
 * Formats a numeric amount using the quote's currency code/symbol and detected language.
 */
export function formatMoney(
  amount: number,
  currency: string = "USD",
  language: string = "en"
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const normalizedCurrency = currency.trim().toUpperCase();

  const symbolToIso: Record<string, string> = {
    $: "USD",
    "€": "EUR",
    "£": "GBP",
    FT: "HUF",
    HUF: "HUF",
    USD: "USD",
    EUR: "EUR",
    GBP: "GBP",
    CHF: "CHF",
    CAD: "CAD",
    AUD: "AUD",
    JPY: "JPY",
    PLN: "PLN",
    CZK: "CZK",
  };

  const iso = symbolToIso[normalizedCurrency] || (normalizedCurrency.length === 3 ? normalizedCurrency : "USD");
  const zeroDecimal = iso === "HUF" || iso === "JPY";

  try {
    return new Intl.NumberFormat(language || "en", {
      style: "currency",
      currency: iso,
      minimumFractionDigits: zeroDecimal ? 0 : 2,
      maximumFractionDigits: zeroDecimal ? 0 : 2,
    }).format(safeAmount);
  } catch {
    return `${currency} ${safeAmount.toLocaleString("en-US", {
      minimumFractionDigits: zeroDecimal ? 0 : 2,
      maximumFractionDigits: zeroDecimal ? 0 : 2,
    })}`;
  }
}
