import fs from "fs";
import path from "path";
import {
  ClientSignature,
  QuoteComment,
  QuoteRecord,
  recalculateQuoteMath,
} from "@/types/quote";

const LOCAL_DB_PATH = path.join("/tmp", "quotecraft-store-v2.json");

interface LocalStoreShape {
  quotes: Record<string, QuoteRecord>;
}

const globalForStore = globalThis as unknown as {
  __qcLocalStore?: LocalStoreShape;
};

function loadLocalStore(): LocalStoreShape {
  if (globalForStore.__qcLocalStore) {
    return globalForStore.__qcLocalStore;
  }
  try {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      const raw = fs.readFileSync(LOCAL_DB_PATH, "utf-8");
      const parsed = JSON.parse(raw) as LocalStoreShape;
      if (parsed && parsed.quotes) {
        globalForStore.__qcLocalStore = parsed;
        return parsed;
      }
    }
  } catch {
    // Ignore read errors in read-only runtimes
  }
  globalForStore.__qcLocalStore = { quotes: {} };
  return globalForStore.__qcLocalStore;
}

function saveLocalStore(store: LocalStoreShape): void {
  globalForStore.__qcLocalStore = store;
  try {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(store), "utf-8");
  } catch {
    // Ignore write failures in read-only runtimes
  }
}

export async function listQuotes(
  studioId: string = "default"
): Promise<QuoteRecord[]> {
  const store = loadLocalStore();
  return Object.values(store.quotes)
    .filter((q) => q.studioId === studioId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getQuoteById(id: string): Promise<QuoteRecord | null> {
  const store = loadLocalStore();
  return store.quotes[id] ?? null;
}

export async function getQuoteByToken(
  token: string
): Promise<QuoteRecord | null> {
  const store = loadLocalStore();
  return Object.values(store.quotes).find((q) => q.publicToken === token) ?? null;
}

export async function upsertQuote(record: QuoteRecord): Promise<QuoteRecord> {
  const now = new Date().toISOString();
  const normalized: QuoteRecord = {
    ...record,
    data: recalculateQuoteMath(record.data),
    updatedAt: now,
    createdAt: record.createdAt || now,
  };

  const store = loadLocalStore();
  store.quotes[normalized.id] = normalized;
  saveLocalStore(store);
  return normalized;
}

export async function deleteQuote(id: string): Promise<boolean> {
  const store = loadLocalStore();
  if (store.quotes[id]) {
    delete store.quotes[id];
    saveLocalStore(store);
    return true;
  }
  return false;
}

export async function recordQuoteView(
  token: string
): Promise<QuoteRecord | null> {
  const existing = await getQuoteByToken(token);
  if (!existing) return null;

  const updated: QuoteRecord = {
    ...existing,
    viewCount: (existing.viewCount || 0) + 1,
    lastViewedAt: new Date().toISOString(),
    status:
      existing.status === "sent" || existing.status === "draft"
        ? "viewed"
        : existing.status,
  };
  return upsertQuote(updated);
}

export async function approveQuoteByToken(
  token: string,
  input: {
    signerName: string;
    signerEmail?: string;
    signatureDataUrl: string;
    selectedOptionalIds: string[];
  }
): Promise<QuoteRecord | null> {
  const existing = await getQuoteByToken(token);
  if (!existing) return null;
  if (existing.status === "approved" || existing.status === "invoiced") {
    return existing;
  }

  const selectedSet = new Set(input.selectedOptionalIds);
  const updatedItems = existing.data.items.map((item) =>
    item.isOptional ? { ...item, isSelected: selectedSet.has(item.id) } : item
  );
  const recalculated = recalculateQuoteMath({
    ...existing.data,
    items: updatedItems,
  });

  const signature: ClientSignature = {
    signerName: input.signerName.trim(),
    signerEmail: input.signerEmail?.trim() || undefined,
    signatureDataUrl: input.signatureDataUrl,
    signedAt: new Date().toISOString(),
    selectedOptionalIds: input.selectedOptionalIds,
    lockedGrandTotal: recalculated.grandTotal,
  };

  const updated: QuoteRecord = {
    ...existing,
    status: "approved",
    signature,
    data: recalculated,
  };
  return upsertQuote(updated);
}

export async function addCommentByToken(
  token: string,
  input: {
    authorName: string;
    authorEmail?: string;
    itemId?: string;
    message: string;
  }
): Promise<QuoteRecord | null> {
  const existing = await getQuoteByToken(token);
  if (!existing) return null;

  const comment: QuoteComment = {
    id: `cmt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    authorName: input.authorName.trim(),
    authorEmail: input.authorEmail?.trim() || undefined,
    itemId: input.itemId,
    message: input.message.trim(),
    createdAt: new Date().toISOString(),
    resolved: false,
  };

  const updated: QuoteRecord = {
    ...existing,
    status:
      existing.status === "approved" || existing.status === "invoiced"
        ? existing.status
        : "changes_requested",
    comments: [...existing.comments, comment],
  };
  return upsertQuote(updated);
}

export async function convertQuoteToInvoice(
  id: string
): Promise<QuoteRecord | null> {
  const existing = await getQuoteById(id);
  if (!existing) return null;

  const invoiceNum =
    existing.invoiceNumber ||
    existing.data.quoteNumber.replace(/^Q-/i, "INV-");

  const updated: QuoteRecord = {
    ...existing,
    status: "invoiced",
    invoiceNumber: invoiceNum,
    invoiceIssuedAt:
      existing.invoiceIssuedAt || new Date().toISOString().slice(0, 10),
  };
  return upsertQuote(updated);
}
