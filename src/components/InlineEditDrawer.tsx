"use client";

import React from "react";
import { X, Plus, Trash2, Check } from "lucide-react";
import { QuoteData, QuoteItem, formatMoney, recalculateQuoteMath } from "@/types/quote";

interface InlineEditDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  quote: QuoteData;
  onChangeQuote: (updated: QuoteData) => void;
}

export function InlineEditDrawer({
  isOpen,
  onClose,
  quote,
  onChangeQuote,
}: InlineEditDrawerProps) {
  if (!isOpen) return null;

  const updateField = (updater: (prev: QuoteData) => QuoteData) => {
    onChangeQuote(recalculateQuoteMath(updater(quote)));
  };

  const updateItem = (index: number, patch: Partial<QuoteItem>) => {
    updateField((prev) => ({
      ...prev,
      items: prev.items.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item
      ),
    }));
  };

  const addItem = () => {
    updateField((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `item-${Date.now()}`,
          name: "New Deliverable",
          description: "Scope and deliverable details.",
          quantity: 1,
          unit: "project",
          unitPrice: 500,
          lineTotal: 500,
        },
      ],
    }));
  };

  const removeItem = (index: number) => {
    if (quote.items.length <= 1) return;
    updateField((prev) => ({
      ...prev,
      items: prev.items.filter((_, idx) => idx !== index),
    }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/35 backdrop-blur-[2px] no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inline-edit-title"
    >
      <div className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div>
            <h2 id="inline-edit-title" className="text-sm font-semibold text-slate-900">
              Quick Inline Edit
            </h2>
            <p className="text-xs text-slate-500">
              Changes update the preview and totals instantly without calling AI
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inline editor"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Core Info */}
          <section className="space-y-3">
            <h3 className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Project & Parties
            </h3>
            <div>
              <label htmlFor="edit-title" className="block text-xs font-medium text-slate-700 mb-1">
                Project Title
              </label>
              <input
                id="edit-title"
                type="text"
                value={quote.projectTitle}
                onChange={(e) =>
                  updateField((p) => ({ ...p, projectTitle: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label htmlFor="edit-summary" className="block text-xs font-medium text-slate-700 mb-1">
                Executive Summary
              </label>
              <textarea
                id="edit-summary"
                rows={3}
                value={quote.executiveSummary}
                onChange={(e) =>
                  updateField((p) => ({ ...p, executiveSummary: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs leading-relaxed focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="edit-sender" className="block text-xs font-medium text-slate-700 mb-1">
                  Sender Name
                </label>
                <input
                  id="edit-sender"
                  type="text"
                  value={quote.sender.name}
                  onChange={(e) =>
                    updateField((p) => ({
                      ...p,
                      sender: { ...p.sender, name: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label htmlFor="edit-client" className="block text-xs font-medium text-slate-700 mb-1">
                  Client Name
                </label>
                <input
                  id="edit-client"
                  type="text"
                  value={quote.client.name}
                  onChange={(e) =>
                    updateField((p) => ({
                      ...p,
                      client: { ...p.client, name: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label htmlFor="edit-sender-tagline" className="block text-xs font-medium text-slate-700 mb-1">
                  Sender Tagline / Role
                </label>
                <input
                  id="edit-sender-tagline"
                  type="text"
                  value={quote.sender.roleOrTagline || ""}
                  onChange={(e) =>
                    updateField((p) => ({
                      ...p,
                      sender: { ...p.sender, roleOrTagline: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label htmlFor="edit-client-company" className="block text-xs font-medium text-slate-700 mb-1">
                  Client Company
                </label>
                <input
                  id="edit-client-company"
                  type="text"
                  value={quote.client.company || ""}
                  onChange={(e) =>
                    updateField((p) => ({
                      ...p,
                      client: { ...p.client, company: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label htmlFor="edit-sender-email" className="block text-xs font-medium text-slate-700 mb-1">
                  Sender Email
                </label>
                <input
                  id="edit-sender-email"
                  type="email"
                  value={quote.sender.email || ""}
                  onChange={(e) =>
                    updateField((p) => ({
                      ...p,
                      sender: { ...p.sender, email: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label htmlFor="edit-client-email" className="block text-xs font-medium text-slate-700 mb-1">
                  Client Email
                </label>
                <input
                  id="edit-client-email"
                  type="email"
                  value={quote.client.email || ""}
                  onChange={(e) =>
                    updateField((p) => ({
                      ...p,
                      client: { ...p.client, email: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>
          </section>

          {/* Line Items */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                Line Items ({quote.items.length})
              </h3>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Item
              </button>
            </div>

            <div className="space-y-3">
              {quote.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      aria-label={`Item ${idx + 1} name`}
                      value={item.name}
                      onChange={(e) => updateItem(idx, { name: e.target.value })}
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      disabled={quote.items.length <= 1}
                      aria-label={`Remove item ${idx + 1}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <input
                    type="text"
                    aria-label={`Item ${idx + 1} description`}
                    value={item.description}
                    onChange={(e) =>
                      updateItem(idx, { description: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-600 focus:border-indigo-500 focus:outline-none"
                  />

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-500 mb-0.5">
                        Qty
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(idx, {
                            quantity: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 mb-0.5">
                        Unit
                      </label>
                      <input
                        type="text"
                        value={item.unit}
                        onChange={(e) => updateItem(idx, { unit: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 mb-0.5">
                        Unit Price
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={item.unitPrice}
                        onChange={(e) =>
                          updateItem(idx, {
                            unitPrice: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Tax & Terms */}
          <section className="space-y-3">
            <h3 className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Tax & Terms
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="edit-tax-rate" className="block text-xs font-medium text-slate-700 mb-1">
                  Tax Rate (%)
                </label>
                <input
                  id="edit-tax-rate"
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  value={quote.taxRatePercent}
                  onChange={(e) => {
                    const nextRate = Math.min(
                      100,
                      Math.max(0, Number(e.target.value) || 0)
                    );
                    updateField((p) => ({
                      ...p,
                      taxRatePercent: nextRate,
                      taxLabel: `Tax (${nextRate}%)`,
                    }));
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="edit-currency" className="block text-xs font-medium text-slate-700 mb-1">
                  Currency
                </label>
                <input
                  id="edit-currency"
                  type="text"
                  value={quote.currency}
                  onChange={(e) =>
                    updateField((p) => ({
                      ...p,
                      currency: e.target.value.toUpperCase(),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="edit-timeline" className="block text-xs font-medium text-slate-700 mb-1">
                Timeline
              </label>
              <input
                id="edit-timeline"
                type="text"
                value={quote.timeline || ""}
                onChange={(e) =>
                  updateField((p) => ({ ...p, timeline: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="edit-payment" className="block text-xs font-medium text-slate-700 mb-1">
                Payment Terms
              </label>
              <input
                id="edit-payment"
                type="text"
                value={quote.paymentTerms}
                onChange={(e) =>
                  updateField((p) => ({ ...p, paymentTerms: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {/* Notes List */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-700">
                  Notes &amp; Assumptions
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateField((p) => ({
                      ...p,
                      notes: [...p.notes, "New note or assumption."],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  <Plus className="h-3 w-3" />
                  Add Note
                </button>
              </div>
              {quote.notes.map((note, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    aria-label={`Note ${idx + 1}`}
                    value={note}
                    onChange={(e) =>
                      updateField((p) => ({
                        ...p,
                        notes: p.notes.map((n, i) =>
                          i === idx ? e.target.value : n
                        ),
                      }))
                    }
                    className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={`Remove note ${idx + 1}`}
                    onClick={() =>
                      updateField((p) => ({
                        ...p,
                        notes: p.notes.filter((_, i) => i !== idx),
                      }))
                    }
                    className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer with Live Grand Total */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
          <div>
            <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Live {quote.labels.grandTotal}
            </span>
            <span className="font-mono text-base font-bold text-slate-900">
              {formatMoney(quote.grandTotal, quote.currency, quote.language)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            <Check className="h-3.5 w-3.5" />
            Done Editing
          </button>
        </div>
      </div>
    </div>
  );
}
