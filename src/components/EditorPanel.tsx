"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Loader2,
  RefreshCw,
  ArrowRight,
  LayoutTemplate,
} from "lucide-react";
import { DEMO_PRESETS, DemoPreset } from "@/lib/presets";
import { TEMPLATE_OPTIONS } from "./QuoteTemplates";
import { TemplateMode } from "@/types/quote";

export interface EditorFormValues {
  prompt: string;
  senderName: string;
  clientName: string;
  currency: string;
  taxRatePercent: string;
}

interface EditorPanelProps {
  values: EditorFormValues;
  onChangeValues: (next: EditorFormValues) => void;
  rememberDetails: boolean;
  onToggleRememberDetails: (remember: boolean) => void;
  templateMode: TemplateMode;
  onChangeTemplateMode: (mode: TemplateMode) => void;
  customThemeName?: string;
  accentColor: string;
  suggestedAccentHex: string;
  isAiPickActive: boolean;
  onSelectAccentColor: (hex: string, isAiPick: boolean) => void;
  onGenerate: () => void;
  onRefine: (instruction: string) => void;
  hasGenerated: boolean;
  isGenerating: boolean;
  error: string | null;
}

const ACCENT_SWATCHES = [
  { name: "Ink", hex: "#141413" },
  { name: "Terracotta", hex: "#C2410C" },
  { name: "Forest", hex: "#166534" },
  { name: "Cobalt", hex: "#1D4ED8" },
  { name: "Ochre", hex: "#B45309" },
  { name: "Burgundy", hex: "#9F1239" },
];

export function EditorPanel({
  values,
  onChangeValues,
  rememberDetails,
  onToggleRememberDetails,
  templateMode,
  onChangeTemplateMode,
  customThemeName,
  accentColor,
  suggestedAccentHex,
  isAiPickActive,
  onSelectAccentColor,
  onGenerate,
  onRefine,
  hasGenerated,
  isGenerating,
  error,
}: EditorPanelProps) {
  const [showOptional, setShowOptional] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [refineText, setRefineText] = useState("");

  const handlePresetClick = (preset: DemoPreset) => {
    onChangeValues({
      ...values,
      prompt: preset.prompt,
    });
    onChangeTemplateMode("ai");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate();
  };

  return (
    <aside className="w-full lg:w-[400px] xl:w-[420px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#E2DFD7] flex flex-col lg:h-full overflow-y-auto no-print">
      <form
        onSubmit={handleSubmit}
        className="p-5 sm:p-6 space-y-5 flex-1 flex flex-col"
      >
        {/* Examples */}
        <div>
          <span className="block text-[10.5px] font-mono uppercase tracking-[0.14em] text-[#8A857C] mb-2">
            Examples
          </span>
          <div className="flex flex-wrap gap-1.5">
            {DEMO_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePresetClick(preset)}
                className="rounded-md border border-[#E2DFD7] bg-[#F9F8F5] px-2.5 py-1.5 text-xs font-medium text-[#3F3D38] hover:border-[#141413] hover:bg-white hover:text-[#141413] transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Project Brief */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="project-notes-input"
              className="text-xs font-semibold text-[#141413]"
            >
              Project brief
            </label>
            <span className="text-[11px] font-mono text-[#8A857C]">
              {values.prompt.length}/6000
            </span>
          </div>
          <textarea
            id="project-notes-input"
            name="prompt"
            rows={7}
            required
            minLength={10}
            maxLength={6000}
            value={values.prompt}
            onChange={(e) =>
              onChangeValues({ ...values, prompt: e.target.value })
            }
            onKeyDown={(e) => {
              if (
                (e.metaKey || e.ctrlKey) &&
                e.key === "Enter" &&
                !e.nativeEvent.isComposing &&
                !isGenerating
              ) {
                e.preventDefault();
                onGenerate();
              }
            }}
            placeholder="Paste notes, scope, deliverables, rates, client name, currency, or tax rate in any language..."
            className="w-full rounded-lg border border-[#D6D2C9] bg-[#FCFBF9] px-3.5 py-3 text-sm text-[#141413] placeholder:text-[#9A958B] leading-relaxed focus:bg-white focus:border-[#141413] focus:outline-none focus:ring-1 focus:ring-[#141413] resize-y"
          />
          <p className="mt-1.5 text-[11px] text-[#8A857C]">
            Press{" "}
            <kbd className="font-mono px-1 py-0.5 rounded bg-[#F6F5F1] border border-[#E2DFD7] text-[#57544D]">
              ⌘↵
            </kbd>{" "}
            or{" "}
            <kbd className="font-mono px-1 py-0.5 rounded bg-[#F6F5F1] border border-[#E2DFD7] text-[#57544D]">
              Ctrl+Enter
            </kbd>{" "}
            to build
          </p>
        </div>

        {/* Optional Overrides */}
        <div className="border border-[#E2DFD7] rounded-lg overflow-hidden">
          <button
            type="button"
            aria-expanded={showOptional}
            aria-controls="optional-details-panel"
            onClick={() => setShowOptional((prev) => !prev)}
            className="w-full px-3.5 py-2.5 bg-[#F9F8F5] flex items-center justify-between text-xs font-medium text-[#3F3D38] hover:bg-[#F2F0EA] transition-colors"
          >
            <span>Sender, Client, Currency &amp; Tax</span>
            {showOptional ? (
              <ChevronUp className="h-4 w-4 text-[#8A857C]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#8A857C]" />
            )}
          </button>

          {showOptional && (
            <div
              id="optional-details-panel"
              className="p-3.5 border-t border-[#E2DFD7] grid grid-cols-2 gap-3 bg-white"
            >
              <div>
                <label
                  htmlFor="override-sender"
                  className="block text-[11px] font-medium text-[#57544D] mb-1"
                >
                  Sender
                </label>
                <input
                  id="override-sender"
                  type="text"
                  value={values.senderName}
                  onChange={(e) =>
                    onChangeValues({ ...values, senderName: e.target.value })
                  }
                  placeholder="e.g. Studio Nord"
                  className="w-full rounded-md border border-[#D6D2C9] px-2.5 py-1.5 text-xs focus:border-[#141413] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="override-client"
                  className="block text-[11px] font-medium text-[#57544D] mb-1"
                >
                  Client
                </label>
                <input
                  id="override-client"
                  type="text"
                  value={values.clientName}
                  onChange={(e) =>
                    onChangeValues({ ...values, clientName: e.target.value })
                  }
                  placeholder="e.g. Clara Vance"
                  className="w-full rounded-md border border-[#D6D2C9] px-2.5 py-1.5 text-xs focus:border-[#141413] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="override-currency"
                  className="block text-[11px] font-medium text-[#57544D] mb-1"
                >
                  Currency
                </label>
                <select
                  id="override-currency"
                  value={values.currency}
                  onChange={(e) =>
                    onChangeValues({ ...values, currency: e.target.value })
                  }
                  className="w-full rounded-md border border-[#D6D2C9] bg-white px-2.5 py-1.5 text-xs focus:border-[#141413] focus:outline-none"
                >
                  <option value="">Auto-detect</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="HUF">HUF (Ft)</option>
                  <option value="CHF">CHF</option>
                  <option value="CAD">CAD ($)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="override-tax"
                  className="block text-[11px] font-medium text-[#57544D] mb-1"
                >
                  Tax Rate (%)
                </label>
                <input
                  id="override-tax"
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  value={values.taxRatePercent}
                  onChange={(e) =>
                    onChangeValues({ ...values, taxRatePercent: e.target.value })
                  }
                  placeholder="Auto"
                  className="w-full rounded-md border border-[#D6D2C9] px-2.5 py-1.5 text-xs font-mono focus:border-[#141413] focus:outline-none"
                />
              </div>

              <div className="col-span-2 pt-2 border-t border-[#F1EFEA] flex items-center gap-2">
                <input
                  id="remember-business-details"
                  type="checkbox"
                  checked={rememberDetails}
                  onChange={(e) => onToggleRememberDetails(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-[#D6D2C9] accent-[#141413]"
                />
                <label
                  htmlFor="remember-business-details"
                  className="text-[11px] text-[#57544D] select-none cursor-pointer"
                >
                  Remember sender, currency &amp; tax in this browser
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Layout Style */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#141413]">
              Document layout
            </span>
            <button
              type="button"
              onClick={() => setShowPresets((prev) => !prev)}
              className="text-[11px] font-medium text-[#6B6860] hover:text-[#141413] underline underline-offset-2"
            >
              {showPresets ? "Hide presets" : "Standard presets"}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onChangeTemplateMode("ai")}
            aria-pressed={templateMode === "ai"}
            className={`w-full flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
              templateMode === "ai"
                ? "border-[#141413] bg-[#F9F8F5]"
                : "border-[#E2DFD7] bg-white hover:border-[#BDB8AE]"
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#141413]">
                <LayoutTemplate className="h-3.5 w-3.5 text-[#C2410C] shrink-0" />
                <span>Custom project layout</span>
              </div>
              <p className="text-[11px] text-[#6B6860] mt-0.5 truncate">
                {customThemeName
                  ? `Theme: ${customThemeName}`
                  : "Tailored typography, structure & topic icons"}
              </p>
            </div>
            <span
              className={`shrink-0 h-2 w-2 rounded-full ${
                templateMode === "ai" ? "bg-[#C2410C]" : "bg-[#D6D2C9]"
              }`}
            />
          </button>

          {showPresets && (
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-2 gap-2">
                {TEMPLATE_OPTIONS.map((tpl) => {
                  const selected = templateMode === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => onChangeTemplateMode(tpl.id)}
                      aria-pressed={selected}
                      className={`flex items-center gap-2.5 rounded-lg border p-2.5 text-left transition-colors ${
                        selected
                          ? "border-[#141413] bg-[#F9F8F5]"
                          : "border-[#E2DFD7] bg-white hover:border-[#BDB8AE]"
                      }`}
                    >
                      <span
                        className="h-7 w-5 rounded-xs border border-[#D6D2C9] shrink-0 flex flex-col justify-between p-0.5"
                        style={{ backgroundColor: tpl.previewBg }}
                      >
                        <span
                          className="h-1 w-full rounded-xs"
                          style={{ backgroundColor: accentColor }}
                        />
                        <span
                          className="h-0.5 w-3/4 rounded-xs opacity-40"
                          style={{ backgroundColor: tpl.previewText }}
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#141413] truncate">
                          {tpl.name}
                        </div>
                        <div className="text-[10.5px] text-[#6B6860] truncate">
                          {tpl.tagline}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-medium text-[#57544D]">
                    Preset accent
                  </span>
                  <span className="font-mono text-[11px] text-[#8A857C]">
                    {accentColor.toUpperCase()}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onSelectAccentColor(suggestedAccentHex, true)}
                    aria-pressed={isAiPickActive}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium border transition-colors ${
                      isAiPickActive
                        ? "border-[#141413] bg-[#F9F8F5] text-[#141413]"
                        : "border-[#E2DFD7] bg-white text-[#57544D] hover:border-[#BDB8AE]"
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/15"
                      style={{ backgroundColor: suggestedAccentHex }}
                    />
                    Auto
                  </button>

                  {ACCENT_SWATCHES.map((swatch) => {
                    const active = !isAiPickActive && accentColor === swatch.hex;
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        title={swatch.name}
                        aria-label={`${swatch.name} accent color`}
                        aria-pressed={active}
                        onClick={() => onSelectAccentColor(swatch.hex, false)}
                        className={`h-6 w-6 rounded-full border transition-transform ${
                          active
                            ? "scale-110 ring-2 ring-offset-2 ring-[#141413] border-white"
                            : "border-black/15 hover:scale-105"
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Revise Bar */}
        {hasGenerated && (
          <div className="rounded-lg border border-[#E2DFD7] bg-[#F9F8F5] p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#3F3D38]">
              <RefreshCw className="h-3 w-3 text-[#78746B]" />
              <span>Revise document</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                {
                  label: "New layout",
                  prompt:
                    "Keep all numbers and copy identical, but craft a fresh, completely different visual layout and SVG style.",
                },
                {
                  label: "More formal",
                  prompt:
                    "Make the tone more formal and executive while keeping all pricing intact.",
                },
                {
                  label: "Dark edition",
                  prompt:
                    "Redesign the quote in a dark charcoal editorial theme with high-contrast typography and crisp accent SVGs.",
                },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => onRefine(chip.prompt)}
                  className="rounded-md border border-[#E2DFD7] bg-white px-2 py-1 text-[11px] font-medium text-[#3F3D38] hover:border-[#141413] hover:text-[#141413] disabled:opacity-50 transition-colors"
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={refineText}
                onChange={(e) => setRefineText(e.target.value)}
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    !e.nativeEvent.isComposing &&
                    refineText.trim()
                  ) {
                    e.preventDefault();
                    onRefine(refineText.trim());
                    setRefineText("");
                  }
                }}
                placeholder="e.g. Add a 10% early-bird discount..."
                className="flex-1 rounded-md border border-[#D6D2C9] bg-white px-2.5 py-1.5 text-xs focus:border-[#141413] focus:outline-none"
              />
              <button
                type="button"
                disabled={isGenerating || !refineText.trim()}
                onClick={() => {
                  if (!refineText.trim()) return;
                  onRefine(refineText.trim());
                  setRefineText("");
                }}
                className="rounded-md bg-[#141413] px-3 py-1.5 text-xs font-medium text-[#F6F5F1] hover:bg-[#2A2926] disabled:opacity-40 transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-rose-900"
          >
            <AlertCircle className="h-4 w-4 text-rose-700 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {/* Primary CTA */}
        <div className="pt-2 mt-auto">
          <button
            type="submit"
            disabled={isGenerating}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#141413] px-5 py-3 text-sm font-medium text-[#F6F5F1] hover:bg-[#2A2926] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Building quote...
              </>
            ) : (
              <>
                <span>Create quote</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </aside>
  );
}
