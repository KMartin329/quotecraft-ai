import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { addCommentByToken } from "@/lib/db";
import { sanitizeQuoteForClient } from "@/types/quote";

const CommentSchema = z.object({
  authorName: z.string().trim().min(2, "Please enter your name.").max(120),
  authorEmail: z.string().trim().email().optional().or(z.literal("")),
  itemId: z.string().optional(),
  message: z.string().trim().min(3, "Please enter your comment.").max(2000),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const body = await req.json();
    const parsed = CommentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid comment." },
        { status: 400 }
      );
    }

    const updated = await addCommentByToken(token, {
      authorName: parsed.data.authorName,
      authorEmail: parsed.data.authorEmail || undefined,
      itemId: parsed.data.itemId,
      message: parsed.data.message,
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Quote record not found on server.", code: "SNAPSHOT_ONLY" },
        { status: 404 }
      );
    }

    return NextResponse.json({ quote: sanitizeQuoteForClient(updated) });
  } catch (err) {
    console.error("[QuoteCraft POST /api/public/[token]/comment]", err);
    return NextResponse.json(
      { error: "Failed to submit comment." },
      { status: 500 }
    );
  }
}
