import { NextRequest, NextResponse } from "next/server";
import { QuoteRecordSchema } from "@/types/quote";
import { deleteQuote, getQuoteById, upsertQuote } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const quote = await getQuoteById(id);
  if (!quote) {
    return NextResponse.json({ error: "Quote not found." }, { status: 404 });
  }
  return NextResponse.json({ quote });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = QuoteRecordSchema.safeParse({ ...body, id });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid quote update." },
        { status: 400 }
      );
    }
    const saved = await upsertQuote(parsed.data);
    return NextResponse.json({ quote: saved });
  } catch (err) {
    console.error("[QuoteCraft PATCH /api/quotes/[id]]", err);
    return NextResponse.json(
      { error: "Failed to update quote." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  await deleteQuote(id);
  return NextResponse.json({ deleted: true });
}
