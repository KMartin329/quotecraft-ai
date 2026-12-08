import { NextRequest, NextResponse } from "next/server";
import { recordQuoteView } from "@/lib/db";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const updated = await recordQuoteView(token);
  if (!updated) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }
  return NextResponse.json({
    ok: true,
    viewCount: updated.viewCount,
    status: updated.status,
  });
}
