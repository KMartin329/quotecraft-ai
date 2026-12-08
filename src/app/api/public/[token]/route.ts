import { NextRequest, NextResponse } from "next/server";
import { getQuoteByToken } from "@/lib/db";
import { sanitizeQuoteForClient } from "@/types/quote";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const record = await getQuoteByToken(token);
  if (!record) {
    return NextResponse.json({ error: "Quote not found." }, { status: 404 });
  }
  return NextResponse.json({ quote: sanitizeQuoteForClient(record) });
}
