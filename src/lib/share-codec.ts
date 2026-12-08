import { ClientQuoteView } from "@/types/quote";

/**
 * Encodes a sanitized ClientQuoteView into a URL-safe base64 string for
 * zero-database serverless fallback links (/q/[token]?d=...).
 */
export function encodeClientQuoteSnapshot(view: ClientQuoteView): string {
  // Trim oversized base64 logo or signature if needed for URL safety
  const compact: ClientQuoteView = {
    ...view,
    data: {
      ...view.data,
      sender: {
        ...view.data.sender,
        logoDataUrl:
          view.data.sender.logoDataUrl && view.data.sender.logoDataUrl.length < 4000
            ? view.data.sender.logoDataUrl
            : undefined,
      },
    },
  };
  const json = JSON.stringify(compact);

  if (typeof Buffer !== "undefined") {
    return Buffer.from(json, "utf-8")
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/g, "");
  }

  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function decodeClientQuoteSnapshot(encoded: string): ClientQuoteView | null {
  try {
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const padLength = (4 - (padded.length % 4)) % 4;
    const base64 = padded + "=".repeat(padLength);

    let json: string;
    if (typeof Buffer !== "undefined") {
      json = Buffer.from(base64, "base64").toString("utf-8");
    } else {
      const binary = atob(base64);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      json = new TextDecoder().decode(bytes);
    }

    const parsed = JSON.parse(json) as ClientQuoteView;
    if (!parsed || !parsed.publicToken || !parsed.data || !Array.isArray(parsed.data.items)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
