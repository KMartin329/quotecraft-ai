"use client";

import React, { useState } from "react";
import {
  Sparkles,
  ChevronDown,
  ChevronUp,
  Wand2,
  AlertCircle,
  Loader2,
  RefreshCw,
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
  { name: "Cobalt", hex: "#2563EB" },
  { name: "Teal", hex: "#0F766E" },
  { name: "Violet", hex: "#7C3AED" },
  { name: "Amber", hex: "#B45309" },
  { name: "Rose", hex: "#BE123C" },
  { name: "Slate", hex: "#1E293B" },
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
    <aside className="w-full lg:w-[420px] xl:w-[440px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col lg:h-full overflow-y-auto no-print">
      <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-6 flex-1 flex flex-col">
        {/* Demo Presets */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Try a Demo Prompt
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DEMO_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePresetClick(preset)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700 transition-colors"
              >
                <Wand2 className="h-3 w-3 text-indigo-500" />
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Raw Project Notes */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="project-notes-input"
              className="text-xs font-semibold text-slate-800"
            >
              Describe your project or service
            </label>
            <span className="text-[11px] font-mono text-slate-400">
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
            placeholder="Paste messy notes, bullet points, hourly rates, deliverables, client name, currency, or tax rate in any language..."
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-y"
          />
          <p className="mt-1 text-[11px] text-slate-400">
            Tip: Press <kbd className="font-mono px-1 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600">⌘↵</kbd> / <kbd className="font-mono px-1 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600">Ctrl+Enter</kbd> to generate
          </p>
        </div>

        {/* Collapsible Optional Details */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <button
            type="button"
            aria-expanded={showOptional}
            aria-controls="optional-details-panel"
            onClick={() => setShowOptional((prev) => !prev)}
            className="w-full px-3.5 py-2.5 bg-slate-50/80 flex items-center justify-between text-xs font-medium text-slate-700 hover:bg-slate-100/70 transition-colors"
          >
            <span>Optional Overrides (Sender, Client, Currency, Tax)</span>
            {showOptional ? (
              <ChevronUp className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            )}
          </button>

          {showOptional && (
            <div
              id="optional-details-panel"
              className="p-3.5 border-t border-slate-200 grid grid-cols-2 gap-3 bg-white"
            >
              <div>
                <label
                  htmlFor="override-sender"
                  className="block text-[11px] font-medium text-slate-600 mb-1"
                >
                  Sender Name
                </label>
                <input
                  id="override-sender"
                  type="text"
                  value={values.senderName}
                  onChange={(e) =>
                    onChangeValues({ ...values, senderName: e.target.value })
                  }
                  placeholder="e.g. Studio Nord"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="override-client"
                  className="block text-[11px] font-medium text-slate-600 mb-1"
                >
                  Client Name
                </label>
                <input
                  id="override-client"
                  type="text"
                  value={values.clientName}
                  onChange={(e) =>
                    onChangeValues({ ...values, clientName: e.target.value })
                  }
                  placeholder="e.g. Clara Vance"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="override-currency"
                  className="block text-[11px] font-medium text-slate-600 mb-1"
                >
                  Currency
                </label>
                <select
                  id="override-currency"
                  value={values.currency}
                  onChange={(e) =>
                    onChangeValues({ ...values, currency: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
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
                  className="block text-[11px] font-medium text-slate-600 mb-1"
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
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="col-span-2 pt-1 border-t border-slate-100 flex items-center gap-2">
                <input
                  id="remember-business-details"
                  type="checkbox"
                  checked={rememberDetails}
                  onChange={(e) => onToggleRememberDetails(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 accent-indigo-600"
                />
                <label
                  htmlFor="remember-business-details"
                  className="text-[11px] text-slate-600 select-none cursor-pointer"
                >
                  Remember my sender name, currency &amp; tax rate in this browser
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Design Mode: Bespoke AI HTML/CSS/SVG + Optional Preset Layouts */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              Visual Design
            </span>
            <button
              type="button"
              onClick={() => setShowPresets((prev) => !prev)}
              className="text-[11px] font-medium text-indigo-600 hover:text-indigo-700"
            >
              {showPresets ? "Hide presets" : "Preset layouts"}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onChangeTemplateMode("ai")}
            aria-pressed={templateMode === "ai"}
            className={`w-full flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all ${
              templateMode === "ai"
                ? "border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-600"
                : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                <span>AI Bespoke HTML, CSS &amp; SVGs</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                {customThemeName
                  ? `Active theme: ${customThemeName}`
                  : "Tailored layout & topic icons crafted per project"}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-indigo-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-indigo-700">
              AUTO
            </span>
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
                      className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                        selected
                          ? "border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <span
                        className="h-7 w-5 rounded border border-slate-300/70 shrink-0 flex flex-col justify-between p-0.5"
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
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {tpl.name}
                        </div>
                        <div className="text-[10.5px] text-slate-500 truncate">
                          {tpl.tagline}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Accent Color Swatches for Preset Templates */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-medium text-slate-600">
                    Preset Accent Color
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {accentColor.toUpperCase()}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onSelectAccentColor(suggestedAccentHex, true)}
                    aria-pressed={isAiPickActive}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-all ${
                      isAiPickActive
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/10"
                      style={{ backgroundColor: suggestedAccentHex }}
                    />
                    AI Pick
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
                            ? "scale-110 ring-2 ring-offset-2 ring-slate-900 border-white"
                            : "border-black/10 hover:scale-105"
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

        {/* Quick Refine Bar (after generation) */}
        {hasGenerated && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
              <RefreshCw className="h-3 w-3 text-indigo-600" />
              <span>Quick Refine with AI</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: "Restyle Design", prompt: "Keep all numbers and copy identical, but craft a fresh, completely different visual layout and SVG style." },
                { label: "More Formal", prompt: "Make the tone more formal and executive while keeping all pricing intact." },
                { label: "Dark Studio Vibe", prompt: "Redesign the quote in a sleek dark obsidian studio theme with high-contrast typography and crisp accent SVGs." },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => onRefine(chip.prompt)}
                  className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-50 transition-colors"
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
                  if (e.key === "Enter" && !e.nativeEvent.isComposing && refineText.trim()) {
                    e.preventDefault();
                    onRefine(refineText.trim());
                    setRefineText("");
                  }
                }}
                placeholder="e.g. Add a 10% early-bird discount..."
                className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                disabled={isGenerating || !refineText.trim()}
                onClick={() => {
                  if (!refineText.trim()) return;
                  onRefine(refineText.trim());
                  setRefineText("");
                }}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-40 transition-colors"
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
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-rose-800"
          >
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {/* Primary Generate CTA */}
        <div className="pt-2 mt-auto">
          <button
            type="submit"
            disabled={isGenerating}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Crafting Quote with Gemini...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-indigo-300" />
                Generate Quote
              </>
            )}
          </button>
        </div>
      </form>
    </aside>
  );
}
