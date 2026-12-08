"use client";

import React, { useState } from "react";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  BookOpen,
  AlertTriangle,
} from "lucide-react";
import {
  PaymentMilestone,
  QuoteData,
  QuoteItem,
  RateCardItem,
  formatMoney,
  recalculateQuoteMath,
} from "@/types/quote";

interface PricingSheetProps {
  data: QuoteData;
  rateCard: RateCardItem[];
  onChange: (next: QuoteData) => void;
}

const ACCENT_SWATCHES = [
  { name: "Terracotta", hex: "#C2410C" },
  { name: "Ochre", hex: "#B45309" },
  { name: "Forest", hex: "#166534" },
  { name: "Ink", hex: "#141413" },
  { name: "Cobalt", hex: "#1D4ED8" },
  { name: "Burgundy", hex: "#9F1239" },
];

const LAYOUT_STYLES: Array<{
  id: QuoteData["themePack"]["layoutStyle"];
  label: string;
}> = [
  { id: "editorial", label: "Editorial" },
  { id: "blueprint", label: "Blueprint" },
  { id: "studio", label: "Studio" },
  { id: "obsidian", label: "Obsidian Dark" },
];

export function PricingSheet({ data, rateCard, onChange }: PricingSheetProps) {
  const [showMargins, setShowMargins] = useState(true);
  const [selectedCatalogId, setSelectedCatalogId] = useState("");

  const money = (v: number) => formatMoney(v, data.currency, data.language);

  const update = (fn: (prev: QuoteData) => QuoteData) => {
    onChange(recalculateQuoteMath(fn(data)));
  };

  const updateItem = (idx: number, patch: Partial<QuoteItem>) => {
    update((prev) => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === idx ? { ...item, ...patch } : item
      ),
    }));
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= data.items.length) return;
    update((prev) => {
      const next = [...prev.items];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return { ...prev, items: next };
    });
  };

  const removeItem = (idx: number) => {
    if (data.items.length <= 1) return;
    update((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const addBlankItem = () => {
    update((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `item-${Date.now()}`,
          name: "New Deliverable",
          description: "",
          quantity: 1,
          unit: "project",
          unitPrice: 500,
          unitCost: 220,
          lineTotal: 500,
          lineCost: 220,
          isOptional: false,
          isSelected: true,
        },
      ],
    }));
  };

  const insertFromRateCard = (id: string) => {
    const found = rateCard.find((r) => r.id === id);
    if (!found) return;
    update((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `item-${Date.now()}`,
          name: found.name,
          description: found.description,
          quantity: 1,
          unit: found.unit,
          unitPrice: found.unitPrice,
          unitCost: found.unitCost,
          lineTotal: found.unitPrice,
          lineCost: found.unitCost,
          isOptional: found.defaultOptional,
          isSelected: !found.defaultOptional,
          matchedRateCardId: found.id,
        },
      ],
    }));
    setSelectedCatalogId("");
  };

  const updateMilestone = (idx: number, patch: Partial<PaymentMilestone>) => {
    update((prev) => ({
      ...prev,
      milestones: prev.milestones.map((ms, i) =>
        i === idx ? { ...ms, ...patch } : ms
      ),
    }));
  };

  const milestonePctSum = data.milestones.reduce((s, m) => s + m.percent, 0);

  const marginTone =
    data.profitMarginPercent >= 35
      ? "text-emerald-800 bg-emerald-50 border-emerald-200"
      : data.profitMarginPercent >= 20
        ? "text-amber-800 bg-amber-50 border-amber-200"
        : "text-rose-800 bg-rose-50 border-rose-200";

  return (
    <div className="space-y-4">
      {/* Private Margin Health Bar */}
      <section className="rounded-lg border border-[#E2DFD7] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#141413]">
              Commercial Economics
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#8A857C]">
              Private · Never shown on client link
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowMargins((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded border border-[#E2DFD7] bg-[#F9F8F5] px-2.5 py-1 text-[11px] font-medium text-[#3F3D38] hover:bg-[#F1EFEA]"
          >
            {showMargins ? (
              <>
                <EyeOff className="h-3 w-3" /> Hide Cost Column
              </>
            ) : (
              <>
                <Eye className="h-3 w-3" /> Show Cost &amp; Margin
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-md bg-[#FAF9F6] border border-[#EAE7DF] p-3">
            <span className="block text-[10px] font-mono uppercase text-[#8A857C]">
              Active Total
            </span>
            <span className="font-mono text-base font-bold text-[#141413]">
              {money(data.grandTotal)}
            </span>
            {data.optionalAvailableTotal > 0 && (
              <span className="block text-[10.5px] font-mono text-[#6B6860] mt-0.5">
                +{money(data.optionalAvailableTotal)} optional
              </span>
            )}
          </div>

          <div className="rounded-md bg-[#FAF9F6] border border-[#EAE7DF] p-3">
            <span className="block text-[10px] font-mono uppercase text-[#8A857C]">
              Internal Cost
            </span>
            <span className="font-mono text-base font-bold text-[#3F3D38]">
              {money(data.totalInternalCost)}
            </span>
          </div>

          <div className="rounded-md bg-[#FAF9F6] border border-[#EAE7DF] p-3">
            <span className="block text-[10px] font-mono uppercase text-[#8A857C]">
              Gross Profit
            </span>
            <span className="font-mono text-base font-bold text-emerald-800">
              {money(data.grossProfit)}
            </span>
          </div>

          <div className={`rounded-md border p-3 ${marginTone}`}>
            <span className="block text-[10px] font-mono uppercase opacity-80">
              Profit Margin
            </span>
            <span className="font-mono text-base font-bold">
              {data.profitMarginPercent.toFixed(1)}%
            </span>
            <span className="block text-[10.5px] opacity-80 mt-0.5">
              {data.profitMarginPercent >= 35
                ? "Healthy margin"
                : data.profitMarginPercent >= 20
                  ? "Moderate margin"
                  : "Low margin risk"}
            </span>
          </div>
        </div>
      </section>

      {/* Project & Client Metadata */}
      <section className="rounded-lg border border-[#E2DFD7] bg-white p-4 space-y-3">
        <span className="block text-xs font-semibold text-[#141413]">
          Deal &amp; Client Details
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Project Title
            </label>
            <input
              type="text"
              value={data.projectTitle}
              onChange={(e) =>
                update((p) => ({ ...p, projectTitle: e.target.value }))
              }
              className="w-full rounded-md border border-[#D6D2C9] px-2.5 py-1.5 text-sm font-medium focus:border-[#141413] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Quote #
            </label>
            <input
              type="text"
              value={data.quoteNumber}
              onChange={(e) =>
                update((p) => ({ ...p, quoteNumber: e.target.value }))
              }
              className="w-full rounded-md border border-[#D6D2C9] px-2.5 py-1.5 text-xs font-mono focus:border-[#141413] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Currency
            </label>
            <select
              value={data.currency}
              onChange={(e) =>
                update((p) => ({ ...p, currency: e.target.value }))
              }
              className="w-full rounded-md border border-[#D6D2C9] bg-white px-2.5 py-1.5 text-xs font-mono focus:border-[#141413] focus:outline-none"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="HUF">HUF (Ft)</option>
              <option value="CHF">CHF</option>
              <option value="CAD">CAD ($)</option>
            </select>
          </div>

          <div className="sm:col-span-4">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Client Name
            </label>
            <input
              type="text"
              value={data.client.name}
              onChange={(e) =>
                update((p) => ({
                  ...p,
                  client: { ...p.client, name: e.target.value },
                }))
              }
              className="w-full rounded-md border border-[#D6D2C9] px-2.5 py-1.5 text-xs focus:border-[#141413] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Client Company
            </label>
            <input
              type="text"
              value={data.client.company || ""}
              onChange={(e) =>
                update((p) => ({
                  ...p,
                  client: { ...p.client, company: e.target.value },
                }))
              }
              className="w-full rounded-md border border-[#D6D2C9] px-2.5 py-1.5 text-xs focus:border-[#141413] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Client Email
            </label>
            <input
              type="email"
              value={data.client.email || ""}
              onChange={(e) =>
                update((p) => ({
                  ...p,
                  client: { ...p.client, email: e.target.value },
                }))
              }
              className="w-full rounded-md border border-[#D6D2C9] px-2.5 py-1.5 text-xs focus:border-[#141413] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-12">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Executive Summary
            </label>
            <textarea
              rows={2}
              value={data.executiveSummary}
              onChange={(e) =>
                update((p) => ({ ...p, executiveSummary: e.target.value }))
              }
              className="w-full rounded-md border border-[#D6D2C9] px-2.5 py-1.5 text-xs leading-relaxed focus:border-[#141413] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Interactive Line Items & Optional Add-Ons */}
      <section className="rounded-lg border border-[#E2DFD7] bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold text-[#141413]">
              Line Items &amp; Optional Add-Ons ({data.items.length})
            </span>
            <p className="text-[11px] text-[#8A857C]">
              Mark any item Optional so your client can toggle it live on the shared link
            </p>
          </div>

          <div className="flex items-center gap-2">
            {rateCard.length > 0 && (
              <div className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-[#78746B]" />
                <select
                  aria-label="Insert from Rate Card"
                  value={selectedCatalogId}
                  onChange={(e) => insertFromRateCard(e.target.value)}
                  className="rounded-md border border-[#D6D2C9] bg-[#F9F8F5] px-2 py-1 text-xs text-[#3F3D38] focus:border-[#141413] focus:outline-none"
                >
                  <option value="">+ From Rate Card...</option>
                  {rateCard.map((rc) => (
                    <option key={rc.id} value={rc.id}>
                      {rc.name} ({money(rc.unitPrice)}/{rc.unit})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={addBlankItem}
              className="inline-flex items-center gap-1 rounded-md bg-[#141413] px-2.5 py-1.5 text-xs font-medium text-[#F6F5F1] hover:bg-[#2A2926] transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Row
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {data.items.map((item, idx) => {
            const rowMargin =
              item.unitPrice > 0
                ? ((item.unitPrice - item.unitCost) / item.unitPrice) * 100
                : 0;

            return (
              <div
                key={item.id}
                className={`rounded-md border p-3 space-y-2.5 ${
                  item.isOptional
                    ? "border-amber-200 bg-amber-50/30"
                    : "border-[#E5E2DA] bg-[#FAF9F6]"
                }`}
              >
                <div className="flex items-start gap-2">
                  <div className="flex flex-col gap-0.5 pt-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, -1)}
                      aria-label="Move item up"
                      className="text-[#8A857C] hover:text-[#141413] disabled:opacity-25"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === data.items.length - 1}
                      onClick={() => moveItem(idx, 1)}
                      aria-label="Move item down"
                      className="text-[#8A857C] hover:text-[#141413] disabled:opacity-25"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) =>
                          updateItem(idx, { name: e.target.value })
                        }
                        className="flex-1 min-w-[180px] rounded border border-[#D6D2C9] bg-white px-2.5 py-1 text-xs font-semibold text-[#141413] focus:border-[#141413] focus:outline-none"
                      />
                      {item.matchedRateCardId && (
                        <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#EAE7DF] text-[#57544D]">
                          Rate Card
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) =>
                        updateItem(idx, { description: e.target.value })
                      }
                      placeholder="Short deliverable description..."
                      className="w-full rounded border border-[#D6D2C9] bg-white px-2.5 py-1 text-xs text-[#57544D] focus:border-[#141413] focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={data.items.length <= 1}
                    onClick={() => removeItem(idx)}
                    aria-label="Remove item"
                    className="rounded p-1.5 text-[#8A857C] hover:bg-rose-50 hover:text-rose-700 disabled:opacity-25"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-12 gap-2 items-end pl-5">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] text-[#6B6860] mb-0.5">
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
                      className="w-full rounded border border-[#D6D2C9] bg-white px-2 py-1 text-xs font-mono focus:border-[#141413] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] text-[#6B6860] mb-0.5">
                      Unit
                    </label>
                    <input
                      type="text"
                      value={item.unit}
                      onChange={(e) =>
                        updateItem(idx, { unit: e.target.value })
                      }
                      className="w-full rounded border border-[#D6D2C9] bg-white px-2 py-1 text-xs focus:border-[#141413] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] text-[#6B6860] mb-0.5">
                      Client Rate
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
                      className="w-full rounded border border-[#D6D2C9] bg-white px-2 py-1 text-xs font-mono focus:border-[#141413] focus:outline-none"
                    />
                  </div>

                  {showMargins && (
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] text-[#C2410C] mb-0.5">
                        Your Cost
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={item.unitCost}
                        onChange={(e) =>
                          updateItem(idx, {
                            unitCost: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded border border-[#E2DFD7] bg-[#FDF9F6] px-2 py-1 text-xs font-mono focus:border-[#C2410C] focus:outline-none"
                      />
                    </div>
                  )}

                  <div
                    className={`${
                      showMargins ? "sm:col-span-4" : "sm:col-span-6"
                    } flex flex-wrap items-center justify-between gap-2 pb-1`}
                  >
                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-1 text-[11px] text-[#3F3D38] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={item.isOptional}
                          onChange={(e) =>
                            updateItem(idx, {
                              isOptional: e.target.checked,
                              isSelected: e.target.checked
                                ? item.isSelected
                                : true,
                            })
                          }
                          className="h-3.5 w-3.5 accent-[#C2410C]"
                        />
                        Optional
                      </label>

                      {item.isOptional && (
                        <label className="inline-flex items-center gap-1 text-[11px] text-[#6B6860] cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={item.isSelected}
                            onChange={(e) =>
                              updateItem(idx, { isSelected: e.target.checked })
                            }
                            className="h-3.5 w-3.5 accent-[#141413]"
                          />
                          Selected
                        </label>
                      )}
                    </div>

                    <div className="text-right">
                      <span className="font-mono text-xs font-semibold text-[#141413]">
                        {money(item.lineTotal)}
                      </span>
                      {showMargins && (
                        <span
                          className={`ml-1.5 font-mono text-[10px] ${
                            rowMargin >= 35
                              ? "text-emerald-700"
                              : rowMargin >= 20
                                ? "text-amber-700"
                                : "text-rose-700"
                          }`}
                        >
                          ({rowMargin.toFixed(0)}%)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Discount & Tax Controls */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#F1EFEA]">
          <div>
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Discount (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              step="0.5"
              value={data.discountPercent}
              onChange={(e) =>
                update((p) => ({
                  ...p,
                  discountPercent: Math.min(
                    100,
                    Math.max(0, Number(e.target.value) || 0)
                  ),
                }))
              }
              className="w-full rounded-md border border-[#D6D2C9] px-2.5 py-1.5 text-xs font-mono focus:border-[#141413] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Tax Rate (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              step="0.1"
              value={data.taxRatePercent}
              onChange={(e) => {
                const rate = Math.min(
                  100,
                  Math.max(0, Number(e.target.value) || 0)
                );
                update((p) => ({
                  ...p,
                  taxRatePercent: rate,
                  taxLabel: `Tax (${rate}%)`,
                }));
              }}
              className="w-full rounded-md border border-[#D6D2C9] px-2.5 py-1.5 text-xs font-mono focus:border-[#141413] focus:outline-none"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Timeline
            </label>
            <input
              type="text"
              value={data.timeline || ""}
              onChange={(e) =>
                update((p) => ({ ...p, timeline: e.target.value }))
              }
              placeholder="e.g. 4–5 weeks from deposit"
              className="w-full rounded-md border border-[#D6D2C9] px-2.5 py-1.5 text-xs focus:border-[#141413] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Payment Milestones & Document Style */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-lg border border-[#E2DFD7] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#141413]">
              Payment Milestones
            </span>
            <button
              type="button"
              onClick={() =>
                update((p) => ({
                  ...p,
                  milestones: [
                    ...p.milestones,
                    {
                      id: `ms-${Date.now()}`,
                      label: "Final Milestone",
                      percent: Math.max(0, 100 - milestonePctSum),
                      dueTrigger: "Upon completion",
                      amount: 0,
                    },
                  ],
                }))
              }
              className="inline-flex items-center gap-1 rounded border border-[#E2DFD7] px-2 py-1 text-[11px] font-medium text-[#3F3D38] hover:bg-[#F6F5F1]"
            >
              <Plus className="h-3 w-3" /> Add Stage
            </button>
          </div>

          {Math.abs(milestonePctSum - 100) > 0.01 &&
            data.milestones.length > 0 && (
              <div className="flex items-center gap-1.5 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Milestones currently sum to {milestonePctSum}% (should total 100%).
                </span>
              </div>
            )}

          <div className="space-y-2">
            {data.milestones.map((ms, idx) => (
              <div
                key={ms.id}
                className="grid grid-cols-12 gap-2 items-center bg-[#FAF9F6] border border-[#EAE7DF] rounded-md p-2"
              >
                <input
                  type="text"
                  value={ms.label}
                  onChange={(e) =>
                    updateMilestone(idx, { label: e.target.value })
                  }
                  className="col-span-5 rounded border border-[#D6D2C9] bg-white px-2 py-1 text-xs font-medium"
                />
                <div className="col-span-3 flex items-center gap-1">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={ms.percent}
                    onChange={(e) =>
                      updateMilestone(idx, {
                        percent: Math.min(
                          100,
                          Math.max(0, Number(e.target.value) || 0)
                        ),
                      })
                    }
                    className="w-full rounded border border-[#D6D2C9] bg-white px-2 py-1 text-xs font-mono"
                  />
                  <span className="text-xs text-[#6B6860]">%</span>
                </div>
                <span className="col-span-3 text-right font-mono text-xs font-semibold text-[#141413]">
                  {money(ms.amount)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    update((p) => ({
                      ...p,
                      milestones: p.milestones.filter((_, i) => i !== idx),
                    }))
                  }
                  aria-label="Remove milestone"
                  className="col-span-1 flex justify-end text-[#8A857C] hover:text-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-[#E2DFD7] bg-white p-4 space-y-3">
          <span className="block text-xs font-semibold text-[#141413]">
            Document Theme &amp; Terms
          </span>

          <div className="flex flex-wrap gap-1.5">
            {LAYOUT_STYLES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() =>
                  update((p) => ({
                    ...p,
                    themePack: { ...p.themePack, layoutStyle: st.id },
                  }))
                }
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  data.themePack.layoutStyle === st.id
                    ? "border-[#141413] bg-[#141413] text-[#F6F5F1]"
                    : "border-[#E2DFD7] bg-[#F9F8F5] text-[#3F3D38] hover:border-[#141413]"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[#6B6860]">Accent:</span>
            {ACCENT_SWATCHES.map((s) => (
              <button
                key={s.hex}
                type="button"
                title={s.name}
                aria-label={s.name}
                onClick={() =>
                  update((p) => ({
                    ...p,
                    themePack: { ...p.themePack, accentHex: s.hex },
                  }))
                }
                className={`h-5 w-5 rounded-full border transition-transform ${
                  data.themePack.accentHex.toLowerCase() === s.hex.toLowerCase()
                    ? "scale-115 ring-2 ring-offset-1 ring-[#141413] border-white"
                    : "border-black/15"
                }`}
                style={{ backgroundColor: s.hex }}
              />
            ))}
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Terms &amp; Assumptions (one per line)
            </label>
            <textarea
              rows={3}
              value={data.notes.join("\n")}
              onChange={(e) =>
                update((p) => ({
                  ...p,
                  notes: e.target.value
                    .split("\n")
                    .map((line) => line.trim())
                    .filter(Boolean),
                }))
              }
              className="w-full rounded-md border border-[#D6D2C9] px-2.5 py-1.5 text-xs leading-relaxed focus:border-[#141413] focus:outline-none"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
