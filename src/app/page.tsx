"use client";

import React, { useRef, useState, useSyncExternalStore } from "react";
import { toBlob, toPng } from "html-to-image";
import {
  FileSpreadsheet,
  KeyRound,
  Pencil,
  Download,
  Printer,
  Loader2,
  Check,
  Clock,
  Copy,
  FileText,
  SlidersHorizontal,
  Eye,
} from "lucide-react";
import { QuoteData, TemplateMode, formatMoney } from "@/types/quote";
import { INITIAL_SAMPLE_QUOTE } from "@/lib/presets";
import {
  BusinessProfile,
  SavedQuoteEntry,
  deleteQuoteFromHistory,
  loadBusinessProfile,
  loadQuoteHistory,
  saveBusinessProfile,
  saveQuoteToHistory,
} from "@/lib/storage";
import { EditorPanel, EditorFormValues } from "@/components/EditorPanel";
import { QuoteCanvas } from "@/components/QuoteCanvas";
import { InlineEditDrawer } from "@/components/InlineEditDrawer";
import { ApiKeyModal } from "@/components/ApiKeyModal";
import { HistoryDrawer } from "@/components/HistoryDrawer";

const SESSION_KEY_STORAGE = "quotecraft_gemini_api_key";
const KEY_CHANGE_EVENT = "quotecraft-api-key-change";
const HISTORY_CHANGE_EVENT = "quotecraft-history-change";
const PROFILE_CHANGE_EVENT = "quotecraft-profile-change";

const EMPTY_HISTORY: SavedQuoteEntry[] = [];

function subscribeEvent(eventName: string) {
  return (callback: () => void) => {
    window.addEventListener("storage", callback);
    window.addEventListener(eventName, callback);
    return () => {
      window.removeEventListener("storage", callback);
      window.removeEventListener(eventName, callback);
    };
  };
}

function getApiKeySnapshot(): string {
  try {
    return sessionStorage.getItem(SESSION_KEY_STORAGE) || "";
  } catch {
    return "";
  }
}

let cachedHistoryRaw: string | null = null;
let cachedHistoryParsed: SavedQuoteEntry[] = EMPTY_HISTORY;
function getHistorySnapshot(): SavedQuoteEntry[] {
  try {
    const raw = localStorage.getItem("quotecraft_quote_history_v1");
    if (raw === cachedHistoryRaw) return cachedHistoryParsed;
    cachedHistoryRaw = raw;
    cachedHistoryParsed = loadQuoteHistory();
    return cachedHistoryParsed;
  } catch {
    return EMPTY_HISTORY;
  }
}

let cachedProfileRaw: string | null = null;
let cachedProfileParsed: BusinessProfile | null = null;
function getProfileSnapshot(): BusinessProfile | null {
  try {
    const raw = localStorage.getItem("quotecraft_business_profile_v1");
    if (raw === cachedProfileRaw) return cachedProfileParsed;
    cachedProfileRaw = raw;
    cachedProfileParsed = loadBusinessProfile();
    return cachedProfileParsed;
  } catch {
    return null;
  }
}

function buildPlainTextSummary(quote: QuoteData): string {
  const money = (v: number) => formatMoney(v, quote.currency, quote.language);
  const lines = [
    `${quote.labels.quoteHeading} ${quote.quoteNumber} — ${quote.projectTitle}`,
    `${quote.labels.preparedFor}: ${quote.client.name}${quote.client.company ? ` (${quote.client.company})` : ""}`,
    `${quote.labels.preparedBy}: ${quote.sender.name}`,
    "",
    quote.executiveSummary,
    "",
    ...quote.items.map(
      (item) =>
        `• ${item.name} (${item.quantity} ${item.unit} × ${money(item.unitPrice)}) = ${money(item.lineTotal)}`
    ),
    "",
    `${quote.labels.subtotal}: ${money(quote.subtotal)}`,
    ...(quote.taxRatePercent > 0
      ? [`${quote.taxLabel}: ${money(quote.taxAmount)}`]
      : []),
    `${quote.labels.grandTotal}: ${money(quote.grandTotal)}`,
    "",
    ...(quote.timeline ? [`${quote.labels.timeline}: ${quote.timeline}`] : []),
    `${quote.labels.paymentTerms}: ${quote.paymentTerms}`,
    `${quote.labels.validUntil}: ${quote.validUntil}`,
  ];
  return lines.join("\n");
}

export default function HomePage() {
  const [quote, setQuote] = useState<QuoteData>(INITIAL_SAMPLE_QUOTE);
  const [templateMode, setTemplateMode] = useState<TemplateMode>("ai");
  const [accentColor, setAccentColor] = useState<string>(
    INITIAL_SAMPLE_QUOTE.suggestedAccentHex
  );
  const [isAiPickActive, setIsAiPickActive] = useState<boolean>(true);
  const [hasGenerated, setHasGenerated] = useState<boolean>(false);
  const [mobileTab, setMobileTab] = useState<"editor" | "preview">("editor");

  const savedProfile = useSyncExternalStore(
    subscribeEvent(PROFILE_CHANGE_EVENT),
    getProfileSnapshot,
    () => null
  );

  const historyEntries = useSyncExternalStore(
    subscribeEvent(HISTORY_CHANGE_EVENT),
    getHistorySnapshot,
    () => EMPTY_HISTORY
  );

  const customApiKey = useSyncExternalStore(
    subscribeEvent(KEY_CHANGE_EVENT),
    getApiKeySnapshot,
    () => ""
  );

  const [formValues, setFormValues] = useState<EditorFormValues>({
    prompt: "",
    senderName: "",
    clientName: "",
    currency: "",
    taxRatePercent: "",
  });

  const effectiveFormValues: EditorFormValues = {
    prompt: formValues.prompt,
    senderName: formValues.senderName || savedProfile?.senderName || "",
    clientName: formValues.clientName,
    currency: formValues.currency || savedProfile?.currency || "",
    taxRatePercent:
      formValues.taxRatePercent || savedProfile?.taxRatePercent || "",
  };

  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<
    "png" | "image-copied" | "text-copied" | null
  >(null);
  const [error, setError] = useState<string | null>(null);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const exportRef = useRef<HTMLDivElement>(null);

  const flashFeedback = (type: "png" | "image-copied" | "text-copied") => {
    setExportFeedback(type);
    setTimeout(() => setExportFeedback(null), 2200);
  };

  const handleChangeFormValues = (next: EditorFormValues) => {
    setFormValues(next);
    if (savedProfile?.rememberDetails) {
      saveBusinessProfile({
        senderName: next.senderName,
        currency: next.currency,
        taxRatePercent: next.taxRatePercent,
        rememberDetails: true,
      });
      window.dispatchEvent(new Event(PROFILE_CHANGE_EVENT));
    }
  };

  const handleToggleRememberDetails = (remember: boolean) => {
    if (remember) {
      saveBusinessProfile({
        senderName: effectiveFormValues.senderName,
        currency: effectiveFormValues.currency,
        taxRatePercent: effectiveFormValues.taxRatePercent,
        rememberDetails: true,
      });
    } else {
      saveBusinessProfile(null);
    }
    window.dispatchEvent(new Event(PROFILE_CHANGE_EVENT));
  };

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

  const runGeneration = async (refinementInstruction?: string) => {
    const promptToUse =
      effectiveFormValues.prompt.trim() ||
      (refinementInstruction ? quote.projectTitle : "");

    if (promptToUse.length < 10) {
      setError(
        "Please describe your project or service in at least 10 characters."
      );
      return;
    }

    setError(null);
    setIsGenerating(true);

    try {
      const payload: Record<string, unknown> = {
        prompt: promptToUse,
      };
      if (effectiveFormValues.senderName.trim()) {
        payload.senderName = effectiveFormValues.senderName.trim();
      }
      if (effectiveFormValues.clientName.trim()) {
        payload.clientName = effectiveFormValues.clientName.trim();
      }
      if (effectiveFormValues.currency.trim()) {
        payload.currency = effectiveFormValues.currency.trim();
      }
      if (effectiveFormValues.taxRatePercent.trim() !== "") {
        const parsedTax = Number(effectiveFormValues.taxRatePercent);
        if (!Number.isNaN(parsedTax)) {
          payload.taxRatePercent = parsedTax;
        }
      }
      if (refinementInstruction) {
        payload.refinementInstruction = refinementInstruction;
        payload.existingQuote = quote;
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
        if (
          data.code === "MISSING_API_KEY" ||
          data.code === "INVALID_API_KEY"
        ) {
          setIsKeyModalOpen(true);
        }
        throw new Error(data.error || "Failed to generate quote.");
      }

      const generatedQuote: QuoteData = data.quote;
      const nextAccent =
        isAiPickActive && generatedQuote.suggestedAccentHex
          ? generatedQuote.suggestedAccentHex
          : accentColor;

      setQuote(generatedQuote);
      setTemplateMode("ai");
      setAccentColor(nextAccent);
      setHasGenerated(true);
      setMobileTab("preview");

      saveQuoteToHistory({
        prompt: promptToUse,
        quote: generatedQuote,
        templateMode: "ai",
        accentColor: nextAccent,
      });
      window.dispatchEvent(new Event(HISTORY_CHANGE_EVENT));
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong generating the quote."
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
      if (typeof document !== "undefined" && "fonts" in document) {
        await document.fonts.ready;
      }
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

      flashFeedback("png");
    } catch (err) {
      console.error("PNG export failed:", err);
      setError("Could not export PNG. Try Print / PDF instead.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyImage = async () => {
    const node = exportRef.current;
    if (!node) return;

    setIsExporting(true);
    try {
      if (typeof document !== "undefined" && "fonts" in document) {
        await document.fonts.ready;
      }
      const blob = await toBlob(node, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: templateMode === "dark" ? "#0F172A" : "#FFFFFF",
      });
      if (!blob) throw new Error("Failed to render image blob.");

      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof ClipboardItem !== "undefined"
      ) {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        flashFeedback("image-copied");
      } else {
        throw new Error("Clipboard image copy is not supported in this browser.");
      }
    } catch (err) {
      console.error("Copy image failed:", err);
      setError("Clipboard image copy unavailable—use Export PNG instead.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyTextSummary = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainTextSummary(quote));
      flashFeedback("text-copied");
    } catch {
      setError("Could not copy summary to clipboard.");
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleLoadHistoryEntry = (entry: SavedQuoteEntry) => {
    setQuote(entry.quote);
    setTemplateMode(entry.templateMode);
    setAccentColor(entry.accentColor);
    setFormValues((prev) => ({ ...prev, prompt: entry.prompt }));
    setHasGenerated(true);
    setMobileTab("preview");
  };

  const handleDuplicateHistoryEntry = (entry: SavedQuoteEntry) => {
    const today = new Date().toISOString().slice(0, 10);
    const suffix = String(Math.floor(1000 + Math.random() * 9000));
    const duplicated: QuoteData = {
      ...entry.quote,
      quoteNumber: `Q-${new Date().getFullYear()}-${suffix}`,
      issueDate: today,
    };
    setQuote(duplicated);
    setTemplateMode(entry.templateMode);
    setAccentColor(entry.accentColor);
    setFormValues((prev) => ({ ...prev, prompt: entry.prompt }));
    setHasGenerated(true);
    setIsEditOpen(true);
  };

  const handleDeleteHistoryEntry = (id: string) => {
    deleteQuoteFromHistory(id);
    window.dispatchEvent(new Event(HISTORY_CHANGE_EVENT));
  };

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-slate-50">
      {/* Top Bar */}
      <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between gap-2 no-print">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-lg bg-slate-900 flex items-center justify-center text-white shadow-xs shrink-0">
            <FileSpreadsheet className="h-4 w-4 text-indigo-300" />
          </div>
          <div className="truncate">
            <span className="font-semibold text-sm tracking-tight text-slate-900">
              QuoteCraft{" "}
              <span className="font-serif italic text-indigo-600 font-normal text-base">
                AI
              </span>
            </span>
            <span className="hidden md:inline-block ml-2.5 text-[11px] font-mono text-slate-400 border-l border-slate-200 pl-2.5">
              Proposal &amp; Quote Studio
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setIsHistoryOpen(true)}
            title="Recent quotes"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Clock className="h-3.5 w-3.5 text-slate-500" />
            <span className="hidden md:inline">History</span>
            {historyEntries.length > 0 && (
              <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded-full">
                {historyEntries.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsKeyModalOpen(true)}
            title="Custom Gemini API Key"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <KeyRound className="h-3.5 w-3.5 text-slate-500" />
            <span className="hidden xl:inline">API Key</span>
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 sm:px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Pencil className="h-3.5 w-3.5 text-slate-500" />
            <span className="hidden sm:inline">Edit</span>
          </button>

          <button
            type="button"
            onClick={handleCopyTextSummary}
            title="Copy plain-text email summary"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            {exportFeedback === "text-copied" ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <FileText className="h-3.5 w-3.5 text-slate-500" />
            )}
            <span className="hidden xl:inline">
              {exportFeedback === "text-copied" ? "Copied Text" : "Copy Text"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCopyImage}
            disabled={isExporting}
            title="Copy quote image to clipboard"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            {exportFeedback === "image-copied" ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-slate-500" />
            )}
            <span className="hidden xl:inline">
              {exportFeedback === "image-copied" ? "Copied Image" : "Copy PNG"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleExportPng}
            disabled={isExporting}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 sm:px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            {isExporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : exportFeedback === "png" ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Download className="h-3.5 w-3.5 text-slate-500" />
            )}
            <span className="hidden sm:inline">
              {exportFeedback === "png" ? "Saved" : "PNG"}
            </span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>PDF</span>
          </button>
        </div>
      </header>

      {/* Mobile / Tablet Tab Switcher */}
      <div className="lg:hidden sticky top-0 z-10 bg-white border-b border-slate-200 px-4 py-2 flex gap-2 no-print">
        <button
          type="button"
          onClick={() => setMobileTab("editor")}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
            mobileTab === "editor"
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Editor
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("preview")}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
            mobileTab === "preview"
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          Preview
        </button>
      </div>

      {/* Main Split-Screen Workspace */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-0">
        <div
          className={`${
            mobileTab === "editor" ? "block" : "hidden"
          } lg:block lg:h-full`}
        >
          <EditorPanel
            values={effectiveFormValues}
            onChangeValues={handleChangeFormValues}
            rememberDetails={Boolean(savedProfile?.rememberDetails)}
            onToggleRememberDetails={handleToggleRememberDetails}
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
            onGenerate={() => runGeneration()}
            onRefine={(instruction) => runGeneration(instruction)}
            hasGenerated={hasGenerated}
            isGenerating={isGenerating}
            error={error}
          />
        </div>

        <section
          aria-label="Live quote preview"
          className={`${
            mobileTab === "preview" ? "block" : "hidden"
          } lg:block flex-1 min-h-[600px] lg:min-h-0 overflow-hidden`}
        >
          <QuoteCanvas
            data={quote}
            templateMode={templateMode}
            accentColor={accentColor}
            exportRef={exportRef}
            isGenerating={isGenerating}
          />
        </section>
      </main>

      <InlineEditDrawer
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        quote={quote}
        onChangeQuote={setQuote}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        entries={historyEntries}
        onLoadEntry={handleLoadHistoryEntry}
        onDuplicateEntry={handleDuplicateHistoryEntry}
        onDeleteEntry={handleDeleteHistoryEntry}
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
