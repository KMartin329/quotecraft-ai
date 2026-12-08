import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { approveQuoteByToken } from "@/lib/db";
import { sanitizeQuoteForClient } from "@/types/quote";

const ApproveSchema = z.object({
  signerName: z.string().trim().min(2, "Please enter your full name.").max(120),
  signerEmail: z.string().trim().email().optional().or(z.literal("")),
  signatureDataUrl: z.string().max(400_000).default(""),
  selectedOptionalIds: z.array(z.string()).default([]),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const body = await req.json();
    const parsed = ApproveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid approval details." },
        { status: 400 }
      );
    }

    const updated = await approveQuoteByToken(token, {
      signerName: parsed.data.signerName,
      signerEmail: parsed.data.signerEmail || undefined,
      signatureDataUrl: parsed.data.signatureDataUrl,
      selectedOptionalIds: parsed.data.selectedOptionalIds,
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Quote record not found on server.", code: "SNAPSHOT_ONLY" },
        { status: 404 }
      );
    }

    return NextResponse.json({ quote: sanitizeQuoteForClient(updated) });
  } catch (err) {
    console.error("[QuoteCraft POST /api/public/[token]/approve]", err);
    return NextResponse.json(
      { error: "Failed to save signature." },
      { status: 500 }
    );
  }
}
