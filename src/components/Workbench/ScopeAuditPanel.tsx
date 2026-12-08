"use client";

import React from "react";
import {
  ShieldAlert,
  Plus,
  X,
  MessageSquare,
  CheckCircle2,
} from "lucide-react";
import { QuoteComment, ScopeRisk, formatMoney } from "@/types/quote";

interface ScopeAuditPanelProps {
  risks: ScopeRisk[];
  comments: QuoteComment[];
  currency: string;
  language: string;
  onApplyRisk: (risk: ScopeRisk) => void;
  onDismissRisk: (riskId: string) => void;
  onResolveComment: (commentId: string) => void;
}

export function ScopeAuditPanel({
  risks,
  comments,
  currency,
  language,
  onApplyRisk,
  onDismissRisk,
  onResolveComment,
}: ScopeAuditPanelProps) {
  const activeRisks = risks.filter((r) => !r.dismissed);
  const openComments = comments.filter((c) => !c.resolved);

  if (activeRisks.length === 0 && openComments.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {/* Client Comments / Change Requests */}
      {openComments.length > 0 && (
        <section className="rounded-lg border border-amber-300 bg-amber-50/70 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-950">
            <MessageSquare className="h-4 w-4 text-amber-700" />
            <span>Client Feedback ({openComments.length})</span>
          </div>
          <div className="space-y-2">
            {openComments.map((c) => (
              <div
                key={c.id}
                className="rounded-md bg-white border border-amber-200 p-3 flex items-start justify-between gap-3"
              >
                <div className="space-y-0.5 text-xs">
                  <div className="font-semibold text-[#141413]">
                    {c.authorName}
                    <span className="ml-2 font-mono text-[10.5px] font-normal text-[#8A857C]">
                      {new Date(c.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[#3F3D38] leading-relaxed">{c.message}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onResolveComment(c.id)}
                  className="inline-flex items-center gap-1 rounded border border-[#E2DFD7] px-2 py-1 text-[11px] font-medium text-[#3F3D38] hover:bg-[#F6F5F1] shrink-0"
                >
                  <CheckCircle2 className="h-3 w-3 text-emerald-700" />
                  Resolve
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Commercial Scope Risks (Private — Never shown to client) */}
      {activeRisks.length > 0 && (
        <section className="rounded-lg border border-[#E2DFD7] bg-white p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-[#C2410C]" />
              <span className="text-xs font-semibold text-[#141413]">
                Commercial Scope Audit ({activeRisks.length})
              </span>
            </div>
            <span className="text-[10.5px] font-mono uppercase tracking-wider text-[#8A857C]">
              Private · Hidden from client
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {activeRisks.map((risk) => (
              <div
                key={risk.id}
                className="rounded-md border border-[#E2DFD7] bg-[#FAF9F6] p-3 flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[9.5px] font-mono font-semibold uppercase px-1.5 py-0.5 rounded ${
                          risk.severity === "high"
                            ? "bg-rose-100 text-rose-800"
                            : risk.severity === "medium"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-[#EAE7DF] text-[#57544D]"
                        }`}
                      >
                        {risk.severity}
                      </span>
                      <h4 className="text-xs font-semibold text-[#141413]">
                        {risk.title}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDismissRisk(risk.id)}
                      aria-label="Dismiss risk"
                      className="text-[#8A857C] hover:text-[#141413]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-[11.5px] text-[#57544D] leading-relaxed">
                    {risk.explanation}
                  </p>
                </div>

                {(risk.suggestedItem || risk.suggestedNote) && (
                  <div className="pt-2 border-t border-[#EAE7DF] flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-[#6B6860] truncate">
                      {risk.suggestedItem
                        ? `+ ${risk.suggestedItem.name} (${formatMoney(
                            risk.suggestedItem.quantity *
                              risk.suggestedItem.unitPrice,
                            currency,
                            language
                          )})`
                        : "Add protective clause to Notes"}
                    </span>
                    <button
                      type="button"
                      onClick={() => onApplyRisk(risk)}
                      className="inline-flex items-center gap-1 rounded bg-[#141413] px-2.5 py-1 text-[11px] font-medium text-[#F6F5F1] hover:bg-[#2A2926] shrink-0 transition-colors"
                    >
                      <Plus className="h-3 w-3" />
                      Add to Quote
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
