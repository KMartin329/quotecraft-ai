import { NextRequest, NextResponse } from "next/server";
import { IntakeRequestSchema } from "@/types/quote";
import { generateGroundedQuote } from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rate-limit";

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
]);

export async function POST(req: NextRequest) {
  try {
    const customApiKey = req.headers.get("x-gemini-api-key")?.trim();
    const serverApiKey = process.env.GEMINI_API_KEY?.trim();
    const apiKey = customApiKey || serverApiKey;

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "No Gemini API key configured. Add GEMINI_API_KEY on the server or click 'Key' in the header to supply your own key.",
          code: "MISSING_API_KEY",
        },
        { status: 401 }
      );
    }

    if (!customApiKey) {
      const ip = getClientIp(req);
      const limit = checkRateLimit(ip);
      if (!limit.allowed) {
        return NextResponse.json(
          {
            error: `Rate limit exceeded. Wait ${limit.resetInSeconds}s or add your own Gemini API key.`,
            code: "RATE_LIMITED",
          },
          {
            status: 429,
            headers: { "Retry-After": String(limit.resetInSeconds) },
          }
        );
      }
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = IntakeRequestSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Invalid input.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const { prompt, attachment } = parsed.data;
    if (!attachment && prompt.length < 10) {
      return NextResponse.json(
        {
          error:
            "Enter at least 10 characters of project notes or attach a client PDF / image.",
        },
        { status: 400 }
      );
    }

    if (attachment) {
      if (!ALLOWED_MIME_TYPES.has(attachment.mimeType)) {
        return NextResponse.json(
          { error: "Unsupported file type. Upload a PDF, PNG, JPEG, or WebP file." },
          { status: 400 }
        );
      }
      // ~5MB raw file ≈ 6.8MB base64
      if (attachment.base64Data.length > 7_000_000) {
        return NextResponse.json(
          { error: "Attachment exceeds 5 MB limit." },
          { status: 400 }
        );
      }
    }

    const quote = await generateGroundedQuote(parsed.data, apiKey);
    return NextResponse.json({ quote }, { status: 200 });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to analyze brief.";
    const lower = message.toLowerCase();

    if (
      lower.includes("api key") ||
      lower.includes("401") ||
      lower.includes("permission")
    ) {
      return NextResponse.json(
        { error: "Invalid or unauthorized Gemini API key.", code: "INVALID_API_KEY" },
        { status: 401 }
      );
    }
    if (
      lower.includes("quota") ||
      lower.includes("429") ||
      lower.includes("resource_exhausted")
    ) {
      return NextResponse.json(
        {
          error:
            "Free-tier quota reached across fallback models. Try again shortly or add your own API key.",
          code: "QUOTA_EXCEEDED",
        },
        { status: 429 }
      );
    }
    if (
      lower.includes("503") ||
      lower.includes("unavailable") ||
      lower.includes("high demand")
    ) {
      return NextResponse.json(
        {
          error:
            "All fallback models are temporarily experiencing high demand. Please try again in a few seconds.",
          code: "SERVICE_UNAVAILABLE",
        },
        { status: 503 }
      );
    }

    console.error("[QuoteCraft Intake API Error]", err);
    return NextResponse.json(
      { error: message || "Unexpected error while analyzing project brief." },
      { status: 500 }
    );
  }
}
