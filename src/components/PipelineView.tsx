"use client";

import React, { useState } from "react";
import {
  Plus,
  ExternalLink,
  Check,
  Receipt,
  Trash2,
  Eye,
  MessageSquare,
  FileCheck2,
  Files,
} from "lucide-react";
import { QuoteRecord, QuoteStatus, formatMoney } from "@/types/quote";

interface PipelineViewProps {
  quotes: QuoteRecord[];
  onOpenQuote: (quote: QuoteRecord) => void;
  onCreateNew: () => void;
  onCopyClientLink: (quote: QuoteRecord) => Promise<void>;
  onConvertToInvoice: (quote: QuoteRecord) => void;
  onDuplicateQuote: (quote: QuoteRecord) => void;
  onDeleteQuote: (id: string) => void;
}

const STATUS_BADGE: Record<
  QuoteStatus,
  { label: string; className: string }
> = {
  draft: {
    label: "Draft",
    className: "bg-[#F1EFEA] text-[#57544D] border-[#E2DFD7]",
  },
  sent: {
    label: "Sent",
    className: "bg-sky-50 text-sky-800 border-sky-200",
  },
  viewed: {
    label: "Viewed",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  changes_requested: {
    label: "Changes Requested",
    className: "bg-rose-50 text-rose-800 border-rose-200",
  },
  approved: {
    label: "Signed & Approved",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  invoiced: {
    label: "Invoiced",
    className: "bg-[#141413] text-[#F6F5F1] border-[#141413]",
  },
};

export function PipelineView({
  quotes,
  onOpenQuote,
  onCreateNew,
  onCopyClientLink,
  onConvertToInvoice,
  onDuplicateQuote,
  onDeleteQuote,
}: PipelineViewProps) {
  const [filter, setFilter] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const primaryCurrency = quotes[0]?.data.currency || "USD";

  const openPipelineValue = quotes
    .filter((q) =>
      ["draft", "sent", "viewed", "changes_requested"].includes(q.status)
    )
    .reduce((sum, q) => sum + q.data.grandTotal, 0);

  const wonValue = quotes
    .filter((q) => ["approved", "invoiced"].includes(q.status))
    .reduce((sum, q) => sum + q.data.grandTotal, 0);

  const avgMargin =
    quotes.length > 0
      ? quotes.reduce((s, q) => s + q.data.profitMarginPercent, 0) /
        quotes.length
      : 0;

  const filtered =
    filter === "all"
      ? quotes
      : quotes.filter((q) =>
          filter === "active"
            ? ["sent", "viewed", "changes_requested"].includes(q.status)
            : q.status === filter
        );

  const handleCopy = async (q: QuoteRecord) => {
    await onCopyClientLink(q);
    setCopiedId(q.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#141413] leading-tight">
            Quotes Pipeline
          </h1>
          <p className="text-sm text-[#6B6860] mt-1">
            Track live client views, optional upsells, e-signatures, and invoices.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-2 rounded-md bg-[#141413] px-4 py-2.5 text-xs font-medium text-[#F6F5F1] hover:bg-[#2A2926] transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Quote
        </button>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-lg border border-[#E2DFD7] bg-white p-4">
          <span className="block text-[10.5px] font-mono uppercase tracking-wider text-[#8A857C]">
            Open Pipeline
          </span>
          <span className="block font-mono text-2xl font-bold text-[#141413] mt-1">
            {formatMoney(openPipelineValue, primaryCurrency)}
          </span>
        </div>

        <div className="rounded-lg border border-[#E2DFD7] bg-white p-4">
          <span className="block text-[10.5px] font-mono uppercase tracking-wider text-[#8A857C]">
            Signed &amp; Invoiced
          </span>
          <span className="block font-mono text-2xl font-bold text-emerald-800 mt-1">
            {formatMoney(wonValue, primaryCurrency)}
          </span>
        </div>

        <div className="rounded-lg border border-[#E2DFD7] bg-white p-4">
          <span className="block text-[10.5px] font-mono uppercase tracking-wider text-[#8A857C]">
            Average Margin
          </span>
          <span className="block font-mono text-2xl font-bold text-[#141413] mt-1">
            {avgMargin.toFixed(1)}%
          </span>
        </div>

        <div className="rounded-lg border border-[#E2DFD7] bg-white p-4">
          <span className="block text-[10.5px] font-mono uppercase tracking-wider text-[#8A857C]">
            Total Deals
          </span>
          <span className="block font-mono text-2xl font-bold text-[#141413] mt-1">
            {quotes.length}
          </span>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: "all", label: "All" },
          { id: "draft", label: "Drafts" },
          { id: "active", label: "Sent / Viewed" },
          { id: "approved", label: "Signed" },
          { id: "invoiced", label: "Invoiced" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium border transition-colors ${
              filter === tab.id
                ? "border-[#141413] bg-[#141413] text-[#F6F5F1]"
                : "border-[#E2DFD7] bg-white text-[#57544D] hover:border-[#141413]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Quotes List */}
      <section className="rounded-lg border border-[#E2DFD7] bg-white overflow-hidden divide-y divide-[#EAE7DF]">
        {filtered.length === 0 ? (
          <div className="py-16 text-center px-4">
            <FileCheck2 className="h-8 w-8 text-[#C8C3B8] mx-auto mb-3" />
            <p className="text-sm font-medium text-[#141413]">
              No quotes in this view
            </p>
            <p className="text-xs text-[#6B6860] mt-1">
              Create a new quote from a messy client email, PDF brief, or voice note.
            </p>
          </div>
        ) : (
          filtered.map((q) => {
            const badge = STATUS_BADGE[q.status];
            const openComments = q.comments.filter((c) => !c.resolved).length;

            return (
              <div
                key={q.id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FCFBF9] transition-colors"
              >
                <div
                  className="min-w-0 flex-1 cursor-pointer"
                  onClick={() => onOpenQuote(q)}
                >
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-mono text-[11px] text-[#8A857C]">
                      {q.invoiceNumber || q.data.quoteNumber}
                    </span>
                    <span
                      className={`text-[10.5px] font-medium px-2 py-0.5 rounded border ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                    {q.viewCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#6B6860]">
                        <Eye className="h-3 w-3" />
                        {q.viewCount}×
                      </span>
                    )}
                    {openComments > 0 && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-rose-700">
                        <MessageSquare className="h-3 w-3" />
                        {openComments}
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-semibold text-[#141413] truncate">
                    {q.data.projectTitle}
                  </h3>
                  <p className="text-xs text-[#6B6860] mt-0.5 truncate">
                    {q.data.client.name}
                    {q.data.client.company ? ` · ${q.data.client.company}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 shrink-0">
                  <div className="text-right">
                    <div className="font-mono text-sm font-bold text-[#141413]">
                      {formatMoney(
                        q.data.grandTotal,
                        q.data.currency,
                        q.data.language
                      )}
                    </div>
                    <div className="font-mono text-[11px] text-[#6B6860]">
                      Margin:{" "}
                      <span
                        className={
                          q.data.profitMarginPercent >= 35
                            ? "text-emerald-700 font-semibold"
                            : "text-amber-700 font-semibold"
                        }
                      >
                        {q.data.profitMarginPercent.toFixed(0)}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenQuote(q)}
                      className="rounded-md border border-[#E2DFD7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#F6F5F1]"
                    >
                      Open
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopy(q)}
                      title="Copy interactive client link"
                      className="inline-flex items-center gap-1 rounded-md border border-[#E2DFD7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#3F3D38] hover:bg-[#F6F5F1]"
                    >
                      {copiedId === q.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" />
                          Copied
                        </>
                      ) : (
                        <>
                          <ExternalLink className="h-3.5 w-3.5 text-[#78746B]" />
                          Client Link
                        </>
                      )}
                    </button>

                    {q.status === "approved" && (
                      <button
                        type="button"
                        onClick={() => onConvertToInvoice(q)}
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-800 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-900"
                      >
                        <Receipt className="h-3.5 w-3.5" />
                        Invoice
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onDuplicateQuote(q)}
                      title="Duplicate quote"
                      aria-label={`Duplicate ${q.data.projectTitle}`}
                      className="rounded-md p-1.5 text-[#78746B] hover:bg-[#F1EFEA] hover:text-[#141413]"
                    >
                      <Files className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteQuote(q.id)}
                      title="Delete quote"
                      aria-label={`Delete ${q.data.projectTitle}`}
                      className="rounded-md p-1.5 text-[#78746B] hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
