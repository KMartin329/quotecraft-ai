"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Printer,
  MessageSquare,
  Eraser,
  Loader2,
  AlertCircle,
  Send,
  FileSpreadsheet,
} from "lucide-react";
import {
  ClientQuoteView,
  QuoteData,
  formatMoney,
  recalculateQuoteMath,
} from "@/types/quote";
import { decodeClientQuoteSnapshot } from "@/lib/share-codec";
import { InteractiveQuoteDocument } from "./InteractiveQuoteDocument";

interface ClientPortalProps {
  token: string;
  initialView: ClientQuoteView | null;
  encodedSnapshot?: string;
}

export function ClientPortal({
  token,
  initialView,
  encodedSnapshot,
}: ClientPortalProps) {
  const [view, setView] = useState<ClientQuoteView | null>(() => {
    if (initialView) return initialView;
    if (encodedSnapshot) return decodeClientQuoteSnapshot(encodedSnapshot);
    return null;
  });

  const [signerName, setSignerName] = useState(
    initialView?.data.client.name || ""
  );
  const [signerEmail, setSignerEmail] = useState(
    initialView?.data.client.email || ""
  );
  const [hasDrawn, setHasDrawn] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentSent, setCommentSent] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  // Record read receipt on load
  useEffect(() => {
    if (!token) return;
    fetch(`/api/public/${encodeURIComponent(token)}/view`, {
      method: "POST",
    }).catch(() => {
      // Ignore if snapshot-only link
    });
  }, [token]);

  const handleToggleOptional = (itemId: string) => {
    if (!view || view.signature || view.status === "invoiced") return;
    const nextItems = view.data.items.map((item) =>
      item.id === itemId && item.isOptional
        ? { ...item, isSelected: !item.isSelected }
        : item
    );

    const recalculated = recalculateQuoteMath({
      ...view.data,
      totalInternalCost: 0,
      grossProfit: 0,
      profitMarginPercent: 0,
      scopeRisks: [],
      items: nextItems.map((i) => ({ ...i, unitCost: 0, lineCost: 0 })),
    } as QuoteData);

    setView({
      ...view,
      data: {
        ...view.data,
        items: recalculated.items.map((i) => {
          const { unitCost: _uc, lineCost: _lc, ...rest } = i;
          void _uc;
          void _lc;
          return rest;
        }),
        subtotal: recalculated.subtotal,
        optionalAvailableTotal: recalculated.optionalAvailableTotal,
        discountAmount: recalculated.discountAmount,
        taxAmount: recalculated.taxAmount,
        grandTotal: recalculated.grandTotal,
        milestones: recalculated.milestones,
      },
    });
  };

  // HTML5 Signature Pad pointer events
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getCanvasPoint(e);
    ctx.strokeStyle = "#141413";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    setHasDrawn(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const handleApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!view) return;
    if (signerName.trim().length < 2) {
      setActionError("Please enter your full name to approve.");
      return;
    }

    setActionError(null);
    setIsSubmitting(true);

    const signatureDataUrl =
      hasDrawn && canvasRef.current
        ? canvasRef.current.toDataURL("image/png")
        : "";
    const selectedOptionalIds = view.data.items
      .filter((i) => i.isOptional && i.isSelected)
      .map((i) => i.id);

    try {
      const res = await fetch(
        `/api/public/${encodeURIComponent(token)}/approve`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            signerName: signerName.trim(),
            signerEmail: signerEmail.trim(),
            signatureDataUrl,
            selectedOptionalIds,
          }),
        }
      );

      if (res.ok) {
        const json = await res.json();
        setView(json.quote);
      } else {
        // Snapshot-only fallback: lock signature cleanly in client view so user can download signed PDF
        setView({
          ...view,
          status: "approved",
          signature: {
            signerName: signerName.trim(),
            signerEmail: signerEmail.trim() || undefined,
            signatureDataUrl,
            signedAt: new Date().toISOString(),
            selectedOptionalIds,
            lockedGrandTotal: view.data.grandTotal,
          },
        });
      }
    } catch {
      setActionError("Could not reach server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!view || commentText.trim().length < 3) return;
    setIsSubmitting(true);
    setActionError(null);

    try {
      const res = await fetch(
        `/api/public/${encodeURIComponent(token)}/comment`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            authorName: signerName.trim() || view.data.client.name,
            authorEmail: signerEmail.trim() || view.data.client.email || "",
            message: commentText.trim(),
          }),
        }
      );
      if (res.ok) {
        const json = await res.json();
        setView(json.quote);
      }
      setCommentText("");
      setCommentSent(true);
      setShowCommentForm(false);
    } catch {
      setActionError("Could not submit feedback.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!view) {
    return (
      <div className="min-h-screen bg-[#F6F5F1] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-lg border border-[#E2DFD7] bg-white p-8 text-center space-y-3">
          <FileSpreadsheet className="h-8 w-8 text-[#8A857C] mx-auto" />
          <h1 className="font-serif text-2xl text-[#141413]">
            Quote link not found
          </h1>
          <p className="text-xs text-[#6B6860] leading-relaxed">
            This quote link may have expired or was deleted by the sender. Ask the sender to share a fresh link.
          </p>
        </div>
      </div>
    );
  }

  const money = (v: number) =>
    formatMoney(v, view.data.currency, view.data.language);
  const isApproved = Boolean(view.signature) || view.status === "invoiced";

  return (
    <div className="min-h-screen bg-[#EAE7DF] flex flex-col">
      {/* Top Client Bar */}
      <header className="sticky top-0 z-20 bg-white border-b border-[#E2DFD7] px-4 sm:px-6 h-14 flex items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-serif text-xl text-[#141413] truncate">
            {view.data.sender.name}
          </span>
          <span className="hidden sm:inline-block font-mono text-[11px] text-[#8A857C] border-l border-[#E2DFD7] pl-2.5">
            {view.invoiceNumber || view.data.quoteNumber}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:block text-right mr-2">
            <span className="block text-[10px] font-mono uppercase text-[#8A857C]">
              {view.data.labels.grandTotal}
            </span>
            <span className="font-mono text-sm font-bold text-[#141413]">
              {money(view.data.grandTotal)}
            </span>
          </div>

          {!isApproved && (
            <button
              type="button"
              onClick={() => setShowCommentForm((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E2DFD7] bg-white px-3 py-1.5 text-xs font-medium text-[#3F3D38] hover:bg-[#F6F5F1]"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#78746B]" />
              <span>Request Change</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-3.5 py-1.5 text-xs font-medium text-[#F6F5F1] hover:bg-[#2A2926]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Download PDF</span>
          </button>
        </div>
      </header>

      {/* Main Scrollable Document + Decision Area */}
      <main className="flex-1 py-8 px-4 flex flex-col items-center gap-6 overflow-x-auto">
        {commentSent && (
          <div className="w-full max-w-[794px] rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 flex items-center gap-2 no-print">
            <CheckCircle2 className="h-4 w-4 text-amber-700 shrink-0" />
            <span>
              Your adjustment request has been sent to {view.data.sender.name}.
            </span>
          </div>
        )}

        {showCommentForm && !isApproved && (
          <form
            onSubmit={handleSendComment}
            className="w-full max-w-[794px] rounded-lg border border-[#E2DFD7] bg-white p-5 space-y-3 shadow-sm no-print"
          >
            <h2 className="text-sm font-semibold text-[#141413]">
              Request an Adjustment or Ask a Question
            </h2>
            <textarea
              rows={3}
              required
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="e.g. Could we adjust the timeline by 1 week or swap the SEO package?"
              className="w-full rounded-md border border-[#D6D2C9] px-3 py-2 text-sm focus:border-[#141413] focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCommentForm(false)}
                className="rounded-md px-3 py-1.5 text-xs text-[#6B6860] hover:bg-[#F6F5F1]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-4 py-1.5 text-xs font-medium text-[#F6F5F1] hover:bg-[#2A2926]"
              >
                <Send className="h-3.5 w-3.5" />
                Send Note
              </button>
            </div>
          </form>
        )}

        {/* Interactive Quote Document (also the print target) */}
        <div className="shadow-[0_20px_50px_rgba(20,20,19,0.12)] rounded-sm overflow-hidden ring-1 ring-black/5 print-only-container">
          <InteractiveQuoteDocument
            data={view.data}
            mode={view.status === "invoiced" ? "invoice" : "quote"}
            interactive={!isApproved}
            onToggleOptional={handleToggleOptional}
            signature={view.signature}
            invoiceNumber={view.invoiceNumber}
            invoiceIssuedAt={view.invoiceIssuedAt}
          />
        </div>

        {/* Client E-Signature Approval Card */}
        {!isApproved && (
          <section className="w-full max-w-[794px] rounded-lg border border-[#E2DFD7] bg-white p-6 shadow-sm space-y-4 no-print">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1EFEA] pb-3">
              <div>
                <h2 className="font-serif text-2xl text-[#141413]">
                  Approve &amp; Sign Proposal
                </h2>
                <p className="text-xs text-[#6B6860] mt-0.5">
                  Confirm your selected options above and sign below to lock in this quote.
                </p>
              </div>
              <div className="text-right">
                <span className="block text-[10px] font-mono uppercase text-[#8A857C]">
                  Total to Approve
                </span>
                <span className="font-mono text-xl font-bold text-[#141413]">
                  {money(view.data.grandTotal)}
                </span>
              </div>
            </div>

            {actionError && (
              <div
                role="alert"
                className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 flex items-center gap-2 text-xs text-rose-900"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            <form onSubmit={handleApprove} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="signer-name"
                    className="block text-xs font-medium text-[#3F3D38] mb-1"
                  >
                    Full Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="signer-name"
                    type="text"
                    required
                    value={signerName}
                    onChange={(e) => setSignerName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-md border border-[#D6D2C9] px-3 py-2 text-sm focus:border-[#141413] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="signer-email"
                    className="block text-xs font-medium text-[#3F3D38] mb-1"
                  >
                    Email Address
                  </label>
                  <input
                    id="signer-email"
                    type="email"
                    value={signerEmail}
                    onChange={(e) => setSignerEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-md border border-[#D6D2C9] px-3 py-2 text-sm focus:border-[#141413] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-[#3F3D38]">
                    Draw Signature (optional — typed name also valid)
                  </span>
                  <button
                    type="button"
                    onClick={clearSignature}
                    className="inline-flex items-center gap-1 text-[11px] text-[#6B6860] hover:text-[#141413]"
                  >
                    <Eraser className="h-3 w-3" />
                    Clear
                  </button>
                </div>
                <canvas
                  ref={canvasRef}
                  width={700}
                  height={130}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                  className="w-full h-[130px] rounded-md border border-dashed border-[#C8C3B8] bg-[#FCFBF9] touch-none cursor-crosshair"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-[11px] text-[#8A857C]">
                  By clicking Approve &amp; Sign, you accept the deliverables, timeline, and payment schedule above.
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-md bg-emerald-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-900 disabled:opacity-50 transition-colors"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Recording Approval...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Approve &amp; Sign ({money(view.data.grandTotal)})
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
