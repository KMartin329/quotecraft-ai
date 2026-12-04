"use client";

import React from "react";
import { X, Clock, Trash2, ArrowUpRight, Copy } from "lucide-react";
import { SavedQuoteEntry } from "@/lib/storage";
import { formatMoney } from "@/types/quote";

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  entries: SavedQuoteEntry[];
  onLoadEntry: (entry: SavedQuoteEntry) => void;
  onDuplicateEntry: (entry: SavedQuoteEntry) => void;
  onDeleteEntry: (id: string) => void;
}

export function HistoryDrawer({
  isOpen,
  onClose,
  entries,
  onLoadEntry,
  onDuplicateEntry,
  onDeleteEntry,
}: HistoryDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/35 backdrop-blur-[2px] no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-drawer-title"
    >
      <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-indigo-600" />
            <div>
              <h2
                id="history-drawer-title"
                className="text-sm font-semibold text-slate-900"
              >
                Recent Quotes
              </h2>
              <p className="text-xs text-slate-500">
                Saved locally in your browser (last 15)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close quote history"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {entries.length === 0 ? (
            <div className="text-center py-12 px-4">
              <Clock className="h-8 w-8 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-700">
                No saved quotes yet
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Every quote you generate is automatically saved here so you can revisit or duplicate it anytime.
              </p>
            </div>
          ) : (
            entries.map((entry) => {
              const total = formatMoney(
                entry.quote.grandTotal,
                entry.quote.currency,
                entry.quote.language
              );
              const dateLabel = new Date(entry.savedAt).toLocaleDateString(
                undefined,
                { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }
              );

              return (
                <div
                  key={entry.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 hover:border-indigo-300 transition-colors space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {entry.quote.projectTitle}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {entry.quote.client.name}
                        {entry.quote.client.company
                          ? ` · ${entry.quote.client.company}`
                          : ""}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md shrink-0">
                      {total}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-100">
                    <span className="font-mono">
                      {entry.quote.quoteNumber} · {dateLabel}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onLoadEntry(entry);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                        Open
                      </button>
                      <button
                        type="button"
                        title="Duplicate as new quote"
                        aria-label={`Duplicate ${entry.quote.projectTitle}`}
                        onClick={() => {
                          onDuplicateEntry(entry);
                          onClose();
                        }}
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Delete from history"
                        aria-label={`Delete ${entry.quote.projectTitle}`}
                        onClick={() => onDeleteEntry(entry.id)}
                        className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
