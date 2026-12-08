import { NextRequest, NextResponse } from "next/server";
import { convertQuoteToInvoice } from "@/lib/db";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const invoiced = await convertQuoteToInvoice(id);
  if (!invoiced) {
    return NextResponse.json({ error: "Quote not found." }, { status: 404 });
  }
  return NextResponse.json({ quote: invoiced });
}
