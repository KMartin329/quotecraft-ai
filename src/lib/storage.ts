import { BrandProfile, QuoteRecord, RateCardItem } from "@/types/quote";
import {
  DEFAULT_BRAND_PROFILE,
  STARTER_RATE_CARD_PACKS,
  createInitialSeedQuotes,
} from "@/lib/presets";

const BRAND_KEY = "quotecraft_brand_profile_v2";
const RATE_CARD_KEY = "quotecraft_rate_card_v2";
const QUOTES_KEY = "quotecraft_quotes_cache_v2";
const STUDIO_ID_KEY = "quotecraft_studio_id_v2";

export function getOrCreateStudioId(): string {
  if (typeof window === "undefined") return "default";
  try {
    const existing = localStorage.getItem(STUDIO_ID_KEY);
    if (existing) return existing;
    const id = `studio_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(STUDIO_ID_KEY, id);
    return id;
  } catch {
    return "default";
  }
}

export function loadBrandProfile(): BrandProfile {
  if (typeof window === "undefined") return DEFAULT_BRAND_PROFILE;
  try {
    const raw = localStorage.getItem(BRAND_KEY);
    if (!raw) return DEFAULT_BRAND_PROFILE;
    return { ...DEFAULT_BRAND_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_BRAND_PROFILE;
  }
}

export function saveBrandProfile(profile: BrandProfile): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(BRAND_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage errors
  }
}

export function loadRateCard(): RateCardItem[] {
  if (typeof window === "undefined") {
    return STARTER_RATE_CARD_PACKS["Digital & Web Studio"];
  }
  try {
    const raw = localStorage.getItem(RATE_CARD_KEY);
    if (!raw) return STARTER_RATE_CARD_PACKS["Digital & Web Studio"];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? (parsed as RateCardItem[])
      : STARTER_RATE_CARD_PACKS["Digital & Web Studio"];
  } catch {
    return STARTER_RATE_CARD_PACKS["Digital & Web Studio"];
  }
}

export function saveRateCard(items: RateCardItem[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(RATE_CARD_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export function loadLocalQuotes(): QuoteRecord[] {
  if (typeof window === "undefined") return createInitialSeedQuotes();
  try {
    const raw = localStorage.getItem(QUOTES_KEY);
    if (!raw) {
      const seeds = createInitialSeedQuotes();
      localStorage.setItem(QUOTES_KEY, JSON.stringify(seeds));
      return seeds;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as QuoteRecord[])
      : createInitialSeedQuotes();
  } catch {
    return createInitialSeedQuotes();
  }
}

export function saveLocalQuotes(quotes: QuoteRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(QUOTES_KEY, JSON.stringify(quotes));
  } catch {
    // Ignore storage errors
  }
}
