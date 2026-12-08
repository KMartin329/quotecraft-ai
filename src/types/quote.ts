import { z } from "zod";

export const QuoteStatusSchema = z.enum([
  "draft",
  "sent",
  "viewed",
  "changes_requested",
  "approved",
  "invoiced",
]);

export type QuoteStatus = z.infer<typeof QuoteStatusSchema>;

export const QuoteItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  quantity: z.number().nonnegative(),
  unit: z.string(),
  unitPrice: z.number().nonnegative(),
  unitCost: z.number().nonnegative().default(0),
  lineTotal: z.number().nonnegative().default(0),
  lineCost: z.number().nonnegative().default(0),
  isOptional: z.boolean().default(false),
  isSelected: z.boolean().default(true),
  matchedRateCardId: z.string().optional(),
});

export type QuoteItem = z.infer<typeof QuoteItemSchema>;

export const PaymentMilestoneSchema = z.object({
  id: z.string(),
  label: z.string(),
  percent: z.number().min(0).max(100),
  dueTrigger: z.string().default("Upon milestone"),
  amount: z.number().nonnegative().default(0),
});

export type PaymentMilestone = z.infer<typeof PaymentMilestoneSchema>;

export const ScopeRiskSchema = z.object({
  id: z.string(),
  severity: z.enum(["high", "medium", "low"]).default("medium"),
  title: z.string(),
  explanation: z.string(),
  suggestedItem: z
    .object({
      name: z.string(),
      description: z.string(),
      quantity: z.number().nonnegative(),
      unit: z.string(),
      unitPrice: z.number().nonnegative(),
      unitCost: z.number().nonnegative().default(0),
      isOptional: z.boolean().default(true),
    })
    .optional(),
  suggestedNote: z.string().optional(),
  dismissed: z.boolean().default(false),
});

export type ScopeRisk = z.infer<typeof ScopeRiskSchema>;

export const TopicSvgSchema = z.object({
  id: z.string(),
  label: z.string(),
  svg: z.string(),
});

export type TopicSvg = z.infer<typeof TopicSvgSchema>;

export const ThemePackSchema = z.object({
  themeName: z.string().default("Editorial Studio"),
  layoutStyle: z
    .enum(["editorial", "blueprint", "studio", "obsidian"])
    .default("editorial"),
  accentHex: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .catch("#C2410C"),
  surfaceHex: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .catch("#FFFFFF"),
  headerBgHex: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .catch("#F8F7F4"),
  headerInkHex: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .catch("#141413"),
  useSerifHeadings: z.boolean().default(true),
  topicSvgs: z.array(TopicSvgSchema).default([]),
});

export type ThemePack = z.infer<typeof ThemePackSchema>;

export const QuoteLabelsSchema = z.object({
  quoteHeading: z.string().default("QUOTE"),
  invoiceHeading: z.string().default("INVOICE"),
  preparedFor: z.string().default("Prepared For"),
  preparedBy: z.string().default("Prepared By"),
  issueDate: z.string().default("Issue Date"),
  validUntil: z.string().default("Valid Until"),
  description: z.string().default("Deliverable"),
  qty: z.string().default("Qty"),
  unitPrice: z.string().default("Unit Price"),
  total: z.string().default("Total"),
  subtotal: z.string().default("Subtotal"),
  discount: z.string().default("Discount"),
  grandTotal: z.string().default("Grand Total"),
  optionalAddOns: z.string().default("Optional Add-Ons"),
  paymentSchedule: z.string().default("Payment Schedule"),
  termsAndNotes: z.string().default("Terms & Assumptions"),
  timeline: z.string().default("Timeline"),
  paymentTerms: z.string().default("Payment Terms"),
});

export type QuoteLabels = z.infer<typeof QuoteLabelsSchema>;

export const ClientSignatureSchema = z.object({
  signerName: z.string(),
  signerEmail: z.string().optional(),
  signatureDataUrl: z.string(),
  signedAt: z.string(),
  selectedOptionalIds: z.array(z.string()),
  lockedGrandTotal: z.number().nonnegative(),
});

export type ClientSignature = z.infer<typeof ClientSignatureSchema>;

export const QuoteCommentSchema = z.object({
  id: z.string(),
  authorName: z.string(),
  authorEmail: z.string().optional(),
  itemId: z.string().optional(),
  message: z.string(),
  createdAt: z.string(),
  resolved: z.boolean().default(false),
});

export type QuoteComment = z.infer<typeof QuoteCommentSchema>;

export const RateCardItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  description: z.string().default(""),
  category: z.string().default("General"),
  unit: z.string().default("project"),
  unitPrice: z.number().nonnegative(),
  unitCost: z.number().nonnegative().default(0),
  defaultOptional: z.boolean().default(false),
});

export type RateCardItem = z.infer<typeof RateCardItemSchema>;

export const BrandProfileSchema = z.object({
  name: z.string().default("Your Studio"),
  roleOrTagline: z.string().default(""),
  email: z.string().default(""),
  phone: z.string().default(""),
  address: z.string().default(""),
  logoDataUrl: z.string().optional(),
  defaultCurrency: z.string().default("USD"),
  defaultTaxRate: z.number().min(0).max(100).default(0),
  paymentInstructions: z
    .string()
    .default("Bank transfer or card payment upon invoice."),
  paymentLinkUrl: z.string().default(""),
  defaultNotes: z.array(z.string()).default([
    "This quote is valid for 30 days from the issue date.",
    "Includes two rounds of consolidated revisions per deliverable.",
  ]),
});

export type BrandProfile = z.infer<typeof BrandProfileSchema>;

export const QuoteDataSchema = z.object({
  quoteNumber: z.string(),
  issueDate: z.string(),
  validUntil: z.string(),
  language: z.string().default("en"),
  currency: z.string().default("USD"),
  sender: z.object({
    name: z.string(),
    roleOrTagline: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
    logoDataUrl: z.string().optional(),
    paymentInstructions: z.string().optional(),
    paymentLinkUrl: z.string().optional(),
  }),
  client: z.object({
    name: z.string(),
    company: z.string().optional(),
    email: z.string().optional(),
  }),
  projectTitle: z.string(),
  executiveSummary: z.string(),
  items: z.array(QuoteItemSchema).min(1),
  discountPercent: z.number().min(0).max(100).default(0),
  discountAmount: z.number().nonnegative().default(0),
  taxRatePercent: z.number().min(0).max(100).default(0),
  taxLabel: z.string().default("Tax"),
  subtotal: z.number().nonnegative().default(0),
  optionalAvailableTotal: z.number().nonnegative().default(0),
  taxAmount: z.number().nonnegative().default(0),
  grandTotal: z.number().nonnegative().default(0),
  // Private commercial metrics (stripped before sending to public client portal)
  totalInternalCost: z.number().nonnegative().default(0),
  grossProfit: z.number().default(0),
  profitMarginPercent: z.number().default(0),
  milestones: z.array(PaymentMilestoneSchema).default([]),
  timeline: z.string().optional(),
  paymentTerms: z.string(),
  notes: z.array(z.string()).default([]),
  scopeRisks: z.array(ScopeRiskSchema).default([]),
  themePack: ThemePackSchema,
  labels: QuoteLabelsSchema,
});

export type QuoteData = z.infer<typeof QuoteDataSchema>;

export const QuoteRecordSchema = z.object({
  id: z.string(),
  studioId: z.string().default("default"),
  publicToken: z.string(),
  status: QuoteStatusSchema.default("draft"),
  viewCount: z.number().int().nonnegative().default(0),
  lastViewedAt: z.string().optional(),
  comments: z.array(QuoteCommentSchema).default([]),
  signature: ClientSignatureSchema.optional(),
  invoiceNumber: z.string().optional(),
  invoiceIssuedAt: z.string().optional(),
  sourceBrief: z.string().optional(),
  data: QuoteDataSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type QuoteRecord = z.infer<typeof QuoteRecordSchema>;

export interface ClientQuoteView {
  id: string;
  publicToken: string;
  status: QuoteStatus;
  comments: QuoteComment[];
  signature?: ClientSignature;
  invoiceNumber?: string;
  invoiceIssuedAt?: string;
  data: Omit<
    QuoteData,
    | "totalInternalCost"
    | "grossProfit"
    | "profitMarginPercent"
    | "scopeRisks"
    | "items"
  > & {
    items: Array<Omit<QuoteItem, "unitCost" | "lineCost">>;
  };
}

export const IntakeAttachmentSchema = z.object({
  name: z.string(),
  mimeType: z.string(),
  base64Data: z.string(),
});

export type IntakeAttachment = z.infer<typeof IntakeAttachmentSchema>;

export const IntakeRequestSchema = z.object({
  prompt: z.string().trim().max(12000).default(""),
  attachment: IntakeAttachmentSchema.optional(),
  rateCard: z.array(RateCardItemSchema).default([]),
  brandProfile: BrandProfileSchema.optional(),
  clientName: z.string().trim().max(120).optional(),
  currency: z.string().trim().max(12).optional(),
  taxRatePercent: z.number().min(0).max(100).optional(),
  refinementInstruction: z.string().trim().max(800).optional(),
  existingQuote: QuoteDataSchema.optional(),
});

export type IntakeRequest = z.infer<typeof IntakeRequestSchema>;

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Deterministically recalculates all line totals, optional selections, discounts,
 * tax, grand total, payment milestones (penny-accurate), and private profit margins.
 */
export function recalculateQuoteMath(quote: QuoteData): QuoteData {
  const items: QuoteItem[] = quote.items.map((item, idx) => {
    const qty =
      Number.isFinite(item.quantity) && item.quantity >= 0 ? item.quantity : 0;
    const unitPrice =
      Number.isFinite(item.unitPrice) && item.unitPrice >= 0
        ? item.unitPrice
        : 0;
    const unitCost =
      Number.isFinite(item.unitCost) && item.unitCost >= 0 ? item.unitCost : 0;
    const isOptional = Boolean(item.isOptional);
    const isSelected = isOptional ? Boolean(item.isSelected) : true;

    return {
      ...item,
      id: item.id || `item-${idx + 1}`,
      quantity: qty,
      unitPrice,
      unitCost,
      isOptional,
      isSelected,
      lineTotal: roundCurrency(qty * unitPrice),
      lineCost: roundCurrency(qty * unitCost),
    };
  });

  const activeItems = items.filter((item) => !item.isOptional || item.isSelected);
  const unselectedOptionals = items.filter(
    (item) => item.isOptional && !item.isSelected
  );

  const subtotal = roundCurrency(
    activeItems.reduce((sum, item) => sum + item.lineTotal, 0)
  );
  const optionalAvailableTotal = roundCurrency(
    unselectedOptionals.reduce((sum, item) => sum + item.lineTotal, 0)
  );

  const discountPercent =
    Number.isFinite(quote.discountPercent) && quote.discountPercent >= 0
      ? Math.min(100, quote.discountPercent)
      : 0;
  const discountAmount = roundCurrency(subtotal * (discountPercent / 100));
  const taxableBase = Math.max(0, roundCurrency(subtotal - discountAmount));

  const taxRatePercent =
    Number.isFinite(quote.taxRatePercent) && quote.taxRatePercent >= 0
      ? Math.min(100, quote.taxRatePercent)
      : 0;
  const taxAmount = roundCurrency(taxableBase * (taxRatePercent / 100));
  const grandTotal = roundCurrency(taxableBase + taxAmount);

  // Private margin calculation (based on net pre-tax revenue vs internal costs)
  const totalInternalCost = roundCurrency(
    activeItems.reduce((sum, item) => sum + item.lineCost, 0)
  );
  const grossProfit = roundCurrency(taxableBase - totalInternalCost);
  const profitMarginPercent =
    taxableBase > 0
      ? Math.round(((grossProfit / taxableBase) * 100 + Number.EPSILON) * 10) / 10
      : 0;

  // Deterministic milestone amounts (penny-exact sum when percentages total 100%)
  const rawMilestones = quote.milestones || [];
  const totalMilestonePct = rawMilestones.reduce(
    (sum, m) => sum + (Number.isFinite(m.percent) ? m.percent : 0),
    0
  );
  let allocated = 0;
  const milestones: PaymentMilestone[] = rawMilestones.map((m, idx) => {
    const pct =
      Number.isFinite(m.percent) && m.percent >= 0
        ? Math.min(100, m.percent)
        : 0;
    const isLastOfFullSplit =
      idx === rawMilestones.length - 1 &&
      Math.abs(totalMilestonePct - 100) < 0.01;
    const amount = isLastOfFullSplit
      ? roundCurrency(Math.max(0, grandTotal - allocated))
      : roundCurrency(grandTotal * (pct / 100));
    allocated = roundCurrency(allocated + amount);
    return {
      ...m,
      id: m.id || `ms-${idx + 1}`,
      percent: pct,
      amount,
    };
  });

  return {
    ...quote,
    items,
    discountPercent,
    discountAmount,
    taxRatePercent,
    subtotal,
    optionalAvailableTotal,
    taxAmount,
    grandTotal,
    totalInternalCost,
    grossProfit,
    profitMarginPercent,
    milestones,
  };
}

/**
 * Strips all private commercial fields (unitCost, lineCost, internal profit, margin, scopeRisks)
 * before serving a quote to the public client portal (/q/[token]).
 */
export function sanitizeQuoteForClient(record: QuoteRecord): ClientQuoteView {
  const recalculated = recalculateQuoteMath(record.data);
  const {
    totalInternalCost: _cost,
    grossProfit: _profit,
    profitMarginPercent: _margin,
    scopeRisks: _risks,
    items,
    ...publicData
  } = recalculated;

  void _cost;
  void _profit;
  void _margin;
  void _risks;

  const publicItems = items.map((item) => {
    const { unitCost: _uc, lineCost: _lc, ...rest } = item;
    void _uc;
    void _lc;
    return rest;
  });

  return {
    id: record.id,
    publicToken: record.publicToken,
    status: record.status,
    comments: record.comments,
    signature: record.signature,
    invoiceNumber: record.invoiceNumber,
    invoiceIssuedAt: record.invoiceIssuedAt,
    data: {
      ...publicData,
      items: publicItems,
    },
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

  const iso =
    symbolToIso[normalizedCurrency] ||
    (normalizedCurrency.length === 3 ? normalizedCurrency : "USD");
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
