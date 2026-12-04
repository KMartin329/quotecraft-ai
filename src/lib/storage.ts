import { QuoteData, TemplateMode } from "@/types/quote";

export interface BusinessProfile {
  senderName: string;
  currency: string;
  taxRatePercent: string;
  rememberDetails: boolean;
}

export interface SavedQuoteEntry {
  id: string;
  savedAt: string;
  prompt: string;
  quote: QuoteData;
  templateMode: TemplateMode;
  accentColor: string;
}

const PROFILE_KEY = "quotecraft_business_profile_v1";
const HISTORY_KEY = "quotecraft_quote_history_v1";
const MAX_HISTORY = 15;

export function loadBusinessProfile(): BusinessProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as BusinessProfile;
  } catch {
    return null;
  }
}

export function saveBusinessProfile(profile: BusinessProfile | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!profile || !profile.rememberDetails) {
      localStorage.removeItem(PROFILE_KEY);
      return;
    }
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function loadQuoteHistory(): SavedQuoteEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedQuoteEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveQuoteToHistory(entry: Omit<SavedQuoteEntry, "id" | "savedAt">): SavedQuoteEntry[] {
  if (typeof window === "undefined") return [];
  const current = loadQuoteHistory();
  const newEntry: SavedQuoteEntry = {
    ...entry,
    id: `qh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    savedAt: new Date().toISOString(),
  };

  // Deduplicate by quoteNumber if identical, keeping newest at top
  const filtered = current.filter(
    (item) => item.quote.quoteNumber !== entry.quote.quoteNumber
  );
  const next = [newEntry, ...filtered].slice(0, MAX_HISTORY);

  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function deleteQuoteFromHistory(id: string): SavedQuoteEntry[] {
  if (typeof window === "undefined") return [];
  const next = loadQuoteHistory().filter((item) => item.id !== id);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}
