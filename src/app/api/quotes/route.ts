import { NextRequest, NextResponse } from "next/server";
import { QuoteRecordSchema } from "@/types/quote";
import { isSupabaseConfigured, listQuotes, upsertQuote } from "@/lib/db";

export async function GET(req: NextRequest) {
  const studioId = req.nextUrl.searchParams.get("studioId") || "default";
  const quotes = await listQuotes(studioId);
  return NextResponse.json({
    quotes,
    supabaseEnabled: isSupabaseConfigured(),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = QuoteRecordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid quote record." },
        { status: 400 }
      );
    }
    const saved = await upsertQuote(parsed.data);
    return NextResponse.json({
      quote: saved,
      supabaseEnabled: isSupabaseConfigured(),
    });
  } catch (err) {
    console.error("[QuoteCraft POST /api/quotes]", err);
    return NextResponse.json(
      { error: "Failed to save quote." },
      { status: 500 }
    );
  }
}
