"use client";

import React, { useRef } from "react";
import { Plus, Trash2, Upload, X, Check } from "lucide-react";
import { BrandProfile, RateCardItem, formatMoney } from "@/types/quote";
import { STARTER_RATE_CARD_PACKS } from "@/lib/presets";

interface RateCardViewProps {
  brand: BrandProfile;
  onChangeBrand: (next: BrandProfile) => void;
  rateCard: RateCardItem[];
  onChangeRateCard: (next: RateCardItem[]) => void;
}

export function RateCardView({
  brand,
  onChangeBrand,
  rateCard,
  onChangeRateCard,
}: RateCardViewProps) {
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      onChangeBrand({ ...brand, logoDataUrl: String(reader.result || "") });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const updateItem = (idx: number, patch: Partial<RateCardItem>) => {
    onChangeRateCard(
      rateCard.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const addItem = () => {
    onChangeRateCard([
      ...rateCard,
      {
        id: `rc-${Date.now()}`,
        name: "New Service or Material",
        description: "Describe deliverable scope",
        category: "General",
        unit: "hrs",
        unitPrice: 120,
        unitCost: 55,
        defaultOptional: false,
      },
    ]);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-[#141413]">
          Rate Card &amp; Brand Kit
        </h1>
        <p className="text-sm text-[#6B6860] mt-1">
          Save your real prices and internal costs once. Smart Deal Intake matches client briefs directly against this catalog.
        </p>
      </div>

      {/* Brand Kit */}
      <section className="rounded-lg border border-[#E2DFD7] bg-white p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#141413]">
            Studio Brand &amp; Payment Defaults
          </h2>
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700">
            <Check className="h-3.5 w-3.5" /> Auto-saved locally
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          {/* Logo Upload */}
          <div className="sm:col-span-12 flex items-center gap-4 pb-2 border-b border-[#F1EFEA]">
            <input
              ref={logoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={handleLogoUpload}
              className="hidden"
            />
            {brand.logoDataUrl ? (
              <div className="relative h-12 px-3 rounded border border-[#E2DFD7] bg-[#FAF9F6] flex items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={brand.logoDataUrl}
                  alt="Studio logo"
                  className="h-8 w-auto max-w-[140px] object-contain"
                />
                <button
                  type="button"
                  onClick={() =>
                    onChangeBrand({ ...brand, logoDataUrl: undefined })
                  }
                  aria-label="Remove logo"
                  className="ml-2 text-[#8A857C] hover:text-rose-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-md border border-dashed border-[#C8C3B8] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#3F3D38] hover:border-[#141413]"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload Studio Logo (PNG / SVG)
              </button>
            )}
            <span className="text-xs text-[#8A857C]">
              Appears cleanly at the top of quotes, client links, and invoices.
            </span>
          </div>

          <div className="sm:col-span-4">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Business / Studio Name
            </label>
            <input
              type="text"
              value={brand.name}
              onChange={(e) =>
                onChangeBrand({ ...brand, name: e.target.value })
              }
              className="w-full rounded-md border border-[#D6D2C9] px-3 py-1.5 text-sm focus:border-[#141413] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Tagline / Role
            </label>
            <input
              type="text"
              value={brand.roleOrTagline}
              onChange={(e) =>
                onChangeBrand({ ...brand, roleOrTagline: e.target.value })
              }
              className="w-full rounded-md border border-[#D6D2C9] px-3 py-1.5 text-sm focus:border-[#141413] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Email
            </label>
            <input
              type="email"
              value={brand.email}
              onChange={(e) =>
                onChangeBrand({ ...brand, email: e.target.value })
              }
              className="w-full rounded-md border border-[#D6D2C9] px-3 py-1.5 text-sm focus:border-[#141413] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Phone
            </label>
            <input
              type="text"
              value={brand.phone}
              onChange={(e) =>
                onChangeBrand({ ...brand, phone: e.target.value })
              }
              className="w-full rounded-md border border-[#D6D2C9] px-3 py-1.5 text-xs focus:border-[#141413] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-5">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Address
            </label>
            <input
              type="text"
              value={brand.address}
              onChange={(e) =>
                onChangeBrand({ ...brand, address: e.target.value })
              }
              className="w-full rounded-md border border-[#D6D2C9] px-3 py-1.5 text-xs focus:border-[#141413] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Currency
            </label>
            <select
              value={brand.defaultCurrency}
              onChange={(e) =>
                onChangeBrand({ ...brand, defaultCurrency: e.target.value })
              }
              className="w-full rounded-md border border-[#D6D2C9] bg-white px-2.5 py-1.5 text-xs font-mono"
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="HUF">HUF</option>
              <option value="CHF">CHF</option>
              <option value="CAD">CAD</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Default Tax %
            </label>
            <input
              type="number"
              min={0}
              max={100}
              step="0.1"
              value={brand.defaultTaxRate}
              onChange={(e) =>
                onChangeBrand({
                  ...brand,
                  defaultTaxRate: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full rounded-md border border-[#D6D2C9] px-2.5 py-1.5 text-xs font-mono"
            />
          </div>

          <div className="sm:col-span-7">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Invoice Bank / Wire Payment Instructions
            </label>
            <input
              type="text"
              value={brand.paymentInstructions}
              onChange={(e) =>
                onChangeBrand({ ...brand, paymentInstructions: e.target.value })
              }
              className="w-full rounded-md border border-[#D6D2C9] px-3 py-1.5 text-xs focus:border-[#141413] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-5">
            <label className="block text-[11px] font-medium text-[#57544D] mb-1">
              Optional Online Payment Link (Stripe / Wise / PayPal)
            </label>
            <input
              type="url"
              value={brand.paymentLinkUrl}
              onChange={(e) =>
                onChangeBrand({ ...brand, paymentLinkUrl: e.target.value })
              }
              placeholder="https://buy.stripe.com/..."
              className="w-full rounded-md border border-[#D6D2C9] px-3 py-1.5 text-xs focus:border-[#141413] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Rate Card Catalog */}
      <section className="rounded-lg border border-[#E2DFD7] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#141413]">
              Services &amp; Materials Rate Card ({rateCard.length})
            </h2>
            <p className="text-xs text-[#6B6860]">
              Internal costs stay private and power your live profit margin calculator.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-[#8A857C] mr-1">Starter packs:</span>
            {Object.keys(STARTER_RATE_CARD_PACKS).map((packName) => (
              <button
                key={packName}
                type="button"
                onClick={() =>
                  onChangeRateCard(STARTER_RATE_CARD_PACKS[packName])
                }
                className="rounded border border-[#E2DFD7] bg-[#F9F8F5] px-2.5 py-1 text-[11px] font-medium text-[#3F3D38] hover:border-[#141413]"
              >
                {packName}
              </button>
            ))}
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1 rounded-md bg-[#141413] px-3 py-1.5 text-xs font-medium text-[#F6F5F1] hover:bg-[#2A2926]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Service
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {rateCard.map((item, idx) => {
            const margin =
              item.unitPrice > 0
                ? ((item.unitPrice - item.unitCost) / item.unitPrice) * 100
                : 0;
            return (
              <div
                key={item.id}
                className="rounded-md border border-[#E5E2DA] bg-[#FAF9F6] p-3 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
              >
                <div className="sm:col-span-5 space-y-1">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) =>
                      updateItem(idx, { name: e.target.value })
                    }
                    className="w-full rounded border border-[#D6D2C9] bg-white px-2.5 py-1 text-xs font-semibold text-[#141413]"
                  />
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) =>
                      updateItem(idx, { description: e.target.value })
                    }
                    placeholder="Description..."
                    className="w-full rounded border border-[#D6D2C9] bg-white px-2.5 py-1 text-xs text-[#57544D]"
                  />
                </div>

                <div className="sm:col-span-1">
                  <label className="block text-[10px] text-[#6B6860] mb-0.5">
                    Unit
                  </label>
                  <input
                    type="text"
                    value={item.unit}
                    onChange={(e) => updateItem(idx, { unit: e.target.value })}
                    className="w-full rounded border border-[#D6D2C9] bg-white px-2 py-1 text-xs"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] text-[#6B6860] mb-0.5">
                    Client Price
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
                    className="w-full rounded border border-[#D6D2C9] bg-white px-2 py-1 text-xs font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] text-[#C2410C] mb-0.5">
                    Internal Cost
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
                    className="w-full rounded border border-[#E2DFD7] bg-[#FDF9F6] px-2 py-1 text-xs font-mono"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs font-semibold text-emerald-800">
                      {margin.toFixed(0)}% margin
                    </div>
                    <div className="font-mono text-[10.5px] text-[#6B6860]">
                      +{formatMoney(item.unitPrice - item.unitCost, brand.defaultCurrency)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeRateCard(rateCard.filter((_, i) => i !== idx))
                    }
                    aria-label={`Delete ${item.name}`}
                    className="rounded p-1.5 text-[#8A857C] hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
