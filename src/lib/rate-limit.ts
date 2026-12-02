/**
 * Simple in-memory sliding-window IP rate limiter.
 * Protects the server's free-tier Gemini API key (15 requests per 10 minutes per IP).
 */

interface RateLimitEntry {
  timestamps: number[];
}

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS = 15;

const store = new Map<string, RateLimitEntry>();

// Periodic cleanup to avoid unbounded memory growth
if (typeof setInterval !== "undefined") {
  const timer = setInterval(() => {
    const cutoff = Date.now() - WINDOW_MS;
    for (const [key, entry] of store.entries()) {
      const valid = entry.timestamps.filter((t) => t > cutoff);
      if (valid.length === 0) {
        store.delete(key);
      } else {
        entry.timestamps = valid;
      }
    }
  }, 5 * 60 * 1000);
  if (typeof timer === "object" && "unref" in timer) {
    timer.unref();
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetInSeconds: number;
}

export function checkRateLimit(ip: string): RateLimitResult {
  const now = Date.now();
  const cutoff = now - WINDOW_MS;

  const entry = store.get(ip) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((t) => t > cutoff);

  if (entry.timestamps.length >= MAX_REQUESTS) {
    const oldest = entry.timestamps[0];
    const resetInSeconds = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000));
    store.set(ip, entry);
    return {
      allowed: false,
      remaining: 0,
      resetInSeconds,
    };
  }

  entry.timestamps.push(now);
  store.set(ip, entry);

  return {
    allowed: true,
    remaining: MAX_REQUESTS - entry.timestamps.length,
    resetInSeconds: Math.ceil(WINDOW_MS / 1000),
  };
}
