"use client";

import React, { useRef, useState, useSyncExternalStore } from "react";
import { toPng } from "html-to-image";
import {
  FileSpreadsheet,
  KeyRound,
  Pencil,
  Download,
  Printer,
  Loader2,
  Check,
} from "lucide-react";
import { QuoteData, TemplateMode } from "@/types/quote";
import { INITIAL_SAMPLE_QUOTE } from "@/lib/presets";
import { EditorPanel, EditorFormValues } from "@/components/EditorPanel";
import { QuoteCanvas } from "@/components/QuoteCanvas";
import { InlineEditDrawer } from "@/components/InlineEditDrawer";
import { ApiKeyModal } from "@/components/ApiKeyModal";

const SESSION_KEY_STORAGE = "quotecraft_gemini_api_key";
const KEY_CHANGE_EVENT = "quotecraft-api-key-change";

function subscribeToApiKey(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(KEY_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(KEY_CHANGE_EVENT, callback);
  };
}

function getApiKeySnapshot(): string {
  try {
    return sessionStorage.getItem(SESSION_KEY_STORAGE) || "";
  } catch {
    return "";
  }
}

function getApiKeyServerSnapshot(): string {
  return "";
}

export default function HomePage() {
  const [quote, setQuote] = useState<QuoteData>(INITIAL_SAMPLE_QUOTE);
  const [templateMode, setTemplateMode] = useState<TemplateMode>("ai");
  const [accentColor, setAccentColor] = useState<string>(
    INITIAL_SAMPLE_QUOTE.suggestedAccentHex
  );
  const [isAiPickActive, setIsAiPickActive] = useState<boolean>(true);

  const [formValues, setFormValues] = useState<EditorFormValues>({
    prompt: "",
    senderName: "",
    clientName: "",
    currency: "",
    taxRatePercent: "",
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const customApiKey = useSyncExternalStore(
    subscribeToApiKey,
    getApiKeySnapshot,
    getApiKeyServerSnapshot
  );

  const exportRef = useRef<HTMLDivElement>(null);

  const handleSaveApiKey = (key: string) => {
    try {
      if (key) {
        sessionStorage.setItem(SESSION_KEY_STORAGE, key);
      } else {
        sessionStorage.removeItem(SESSION_KEY_STORAGE);
      }
      window.dispatchEvent(new Event(KEY_CHANGE_EVENT));
    } catch {
      // Ignore sessionStorage access errors
    }
  };

  const handleGenerate = async () => {
    if (formValues.prompt.trim().length < 10) {
      setError("Please describe your project or service in at least 10 characters.");
      return;
    }

    setError(null);
    setIsGenerating(true);

    try {
      const payload: Record<string, unknown> = {
        prompt: formValues.prompt.trim(),
      };
      if (formValues.senderName.trim()) {
        payload.senderName = formValues.senderName.trim();
      }
      if (formValues.clientName.trim()) {
        payload.clientName = formValues.clientName.trim();
      }
      if (formValues.currency.trim()) {
        payload.currency = formValues.currency.trim();
      }
      if (formValues.taxRatePercent.trim() !== "") {
        const parsedTax = Number(formValues.taxRatePercent);
        if (!Number.isNaN(parsedTax)) {
          payload.taxRatePercent = parsedTax;
        }
      }

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (customApiKey) {
        headers["x-gemini-api-key"] = customApiKey;
      }

      const res = await fetch("/api/generate", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.code === "MISSING_API_KEY" || data.code === "INVALID_API_KEY") {
          setIsKeyModalOpen(true);
        }
        throw new Error(data.error || "Failed to generate quote.");
      }

      const generatedQuote: QuoteData = data.quote;
      setQuote(generatedQuote);
      setTemplateMode("ai");
      if (isAiPickActive && generatedQuote.suggestedAccentHex) {
        setAccentColor(generatedQuote.suggestedAccentHex);
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Something went wrong generating the quote."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportPng = async () => {
    const node = exportRef.current;
    if (!node) return;

    setIsExporting(true);
    try {
      const dataUrl = await toPng(node, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: templateMode === "dark" ? "#0F172A" : "#FFFFFF",
      });
      const link = document.createElement("a");
      const slug = quote.quoteNumber
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, "-");
      link.download = `quotecraft-${slug || "quote"}.png`;
      link.href = dataUrl;
      link.click();

      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 2000);
    } catch (err) {
      console.error("PNG export failed:", err);
      setError("Could not export PNG. Try Print / PDF instead.");
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-slate-50">
      {/* Top Bar */}
      <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-slate-900 flex items-center justify-center text-white shadow-xs">
            <FileSpreadsheet className="h-4 w-4 text-indigo-300" />
          </div>
          <div>
            <span className="font-semibold text-sm tracking-tight text-slate-900">
              QuoteCraft{" "}
              <span className="font-serif italic text-indigo-600 font-normal text-base">
                AI
              </span>
            </span>
            <span className="hidden sm:inline-block ml-2.5 text-[11px] font-mono text-slate-400 border-l border-slate-200 pl-2.5">
              Proposal & Quote Studio
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsKeyModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <KeyRound className="h-3.5 w-3.5 text-slate-500" />
            <span className="hidden sm:inline">API Key</span>
            {customApiKey && (
              <span
                className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                title="Custom API key active"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsEditOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Pencil className="h-3.5 w-3.5 text-slate-500" />
            <span>Edit Quote</span>
          </button>

          <button
            type="button"
            onClick={handleExportPng}
            disabled={isExporting}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            {isExporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : exportSuccess ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Download className="h-3.5 w-3.5 text-slate-500" />
            )}
            <span className="hidden sm:inline">
              {exportSuccess ? "Saved PNG" : "Export PNG"}
            </span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / PDF</span>
          </button>
        </div>
      </header>

      {/* Main Split-Screen Workspace */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-0">
        <EditorPanel
          values={formValues}
          onChangeValues={setFormValues}
          templateMode={templateMode}
          onChangeTemplateMode={setTemplateMode}
          customThemeName={quote.customDesign?.themeName}
          accentColor={accentColor}
          suggestedAccentHex={quote.suggestedAccentHex}
          isAiPickActive={isAiPickActive}
          onSelectAccentColor={(hex, isAi) => {
            setAccentColor(hex);
            setIsAiPickActive(isAi);
          }}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          error={error}
        />

        <section
          aria-label="Live quote preview"
          className="flex-1 min-h-[600px] lg:min-h-0 overflow-hidden"
        >
          <QuoteCanvas
            data={quote}
            templateMode={templateMode}
            accentColor={accentColor}
            exportRef={exportRef}
          />
        </section>
      </main>

      <InlineEditDrawer
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        quote={quote}
        onChangeQuote={setQuote}
      />

      <ApiKeyModal
        key={`${customApiKey}-${isKeyModalOpen ? "open" : "closed"}`}
        isOpen={isKeyModalOpen}
        onClose={() => setIsKeyModalOpen(false)}
        currentKey={customApiKey}
        onSaveKey={handleSaveApiKey}
      />
    </div>
  );
}
