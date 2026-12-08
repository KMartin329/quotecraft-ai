"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { toPng } from "html-to-image";
import {
  FileSpreadsheet,
  KeyRound,
  Download,
  Printer,
  Loader2,
  Check,
  ExternalLink,
  Link2,
  Receipt,
  LayoutDashboard,
  SlidersHorizontal,
  BookOpen,
  Eye,
  Wrench,
} from "lucide-react";
import {
  BrandProfile,
  IntakeAttachment,
  QuoteData,
  QuoteRecord,
  RateCardItem,
  ScopeRisk,
  recalculateQuoteMath,
  sanitizeQuoteForClient,
} from "@/types/quote";
import { encodeClientQuoteSnapshot } from "@/lib/share-codec";
import {
  getOrCreateStudioId,
  loadBrandProfile,
  loadLocalQuotes,
  loadRateCard,
  saveBrandProfile,
  saveLocalQuotes,
  saveRateCard,
} from "@/lib/storage";
import { DEFAULT_BRAND_PROFILE, STARTER_RATE_CARD_PACKS, createInitialSeedQuotes } from "@/lib/presets";
import { PipelineView } from "@/components/PipelineView";
import { RateCardView } from "@/components/RateCardView";
import { IntakeBar } from "@/components/Workbench/IntakeBar";
import { ScopeAuditPanel } from "@/components/Workbench/ScopeAuditPanel";
import { PricingSheet } from "@/components/Workbench/PricingSheet";
import { QuoteCanvas } from "@/components/QuoteCanvas";
import { ApiKeyModal } from "@/components/ApiKeyModal";

const SESSION_KEY_STORAGE = "quotecraft_gemini_api_key";
const KEY_CHANGE_EVENT = "quotecraft-api-key-change";

function subscribeKey(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(KEY_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(KEY_CHANGE_EVENT, callback);
  };
}

function getKeySnapshot(): string {
  try {
    return sessionStorage.getItem(SESSION_KEY_STORAGE) || "";
  } catch {
    return "";
  }
}

type StudioTab = "pipeline" | "workbench" | "ratecard";
type WorkbenchViewMode = "build" | "preview" | "invoice";

export default function QuoteCraftApp() {
  const [activeTab, setActiveTab] = useState<StudioTab>("workbench");
  const [workbenchMode, setWorkbenchMode] = useState<WorkbenchViewMode>("build");

  const [studioId, setStudioId] = useState<string>("default");
  const [supabaseEnabled, setSupabaseEnabled] = useState<boolean>(false);
  const [brand, setBrand] = useState<BrandProfile>(DEFAULT_BRAND_PROFILE);
  const [rateCard, setRateCard] = useState<RateCardItem[]>(
    STARTER_RATE_CARD_PACKS["Digital & Web Studio"]
  );
  const [quotes, setQuotes] = useState<QuoteRecord[]>(() =>
    createInitialSeedQuotes()
  );
  const [activeQuoteId, setActiveQuoteId] = useState<string>("seed-lumina");

  // Intake state
  const [intakePrompt, setIntakePrompt] = useState<string>("");
  const [intakeAttachment, setIntakeAttachment] =
    useState<IntakeAttachment | null>(null);
  const [useRateCard, setUseRateCard] = useState<boolean>(true);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [intakeError, setIntakeError] = useState<string | null>(null);

  // Export & sharing state
  const [isExporting, setIsExporting] = useState(false);
  const [feedback, setFeedback] = useState<"link" | "png" | "saved" | null>(
    null
  );
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);

  const exportRef = useRef<HTMLDivElement>(null);

  const customApiKey = useSyncExternalStore(
    subscribeKey,
    getKeySnapshot,
    () => ""
  );

  // Hydrate persisted client workspace & sync with server store on mount
  useEffect(() => {
    const sid = getOrCreateStudioId();
    const localBrand = loadBrandProfile();
    const localCard = loadRateCard();
    const localQuotes = loadLocalQuotes();

    const timer = setTimeout(() => {
      setStudioId(sid);
      setBrand(localBrand);
      setRateCard(localCard);
      setQuotes(localQuotes);
      if (localQuotes[0]) {
        setActiveQuoteId(localQuotes[0].id);
        setIntakePrompt(localQuotes[0].sourceBrief || "");
      }
    }, 0);

    // Sync any server-side status updates (e.g., client views, comments, e-signatures)
    fetch(`/api/quotes?studioId=${encodeURIComponent(sid)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!payload) return;
        setSupabaseEnabled(Boolean(payload.supabaseEnabled));
        if (Array.isArray(payload.quotes) && payload.quotes.length > 0) {
          setQuotes((prev) => {
            const byId = new Map<string, QuoteRecord>();
            for (const q of prev) byId.set(q.id, q);
            for (const sq of payload.quotes as QuoteRecord[]) {
              byId.set(sq.id, sq);
            }
            const merged = Array.from(byId.values()).sort((a, b) =>
              b.updatedAt.localeCompare(a.updatedAt)
            );
            saveLocalQuotes(merged);
            return merged;
          });
        }
      })
      .catch(() => {
        // Offline / local fallback
      });

    return () => clearTimeout(timer);
  }, []);

  const activeQuote =
    quotes.find((q) => q.id === activeQuoteId) || quotes[0];

  const flash = (kind: "link" | "png" | "saved") => {
    setFeedback(kind);
    setTimeout(() => setFeedback(null), 2200);
  };

  const persistQuote = async (updated: QuoteRecord) => {
    const nextList = quotes.some((q) => q.id === updated.id)
      ? quotes.map((q) => (q.id === updated.id ? updated : q))
      : [updated, ...quotes];

    setQuotes(nextList);
    saveLocalQuotes(nextList);

    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        const json = await res.json();
        setSupabaseEnabled(Boolean(json.supabaseEnabled));
      }
    } catch {
      // Local cache already saved
    }
  };

  const updateActiveQuoteData = (nextData: QuoteData) => {
    if (!activeQuote) return;
    const updated: QuoteRecord = {
      ...activeQuote,
      data: recalculateQuoteMath(nextData),
      updatedAt: new Date().toISOString(),
    };
    void persistQuote(updated);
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
      // Ignore storage errors
    }
  };

  const handleChangeBrand = (next: BrandProfile) => {
    setBrand(next);
    saveBrandProfile(next);
  };

  const handleChangeRateCard = (next: RateCardItem[]) => {
    setRateCard(next);
    saveRateCard(next);
  };

  const handleRunIntake = async () => {
    if (!intakeAttachment && intakePrompt.trim().length < 10) {
      setIntakeError(
        "Paste at least 10 characters of project notes or attach a client PDF/image."
      );
      return;
    }

    setIntakeError(null);
    setIsAnalyzing(true);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (customApiKey) {
        headers["x-gemini-api-key"] = customApiKey;
      }

      const res = await fetch("/api/intake", {
        method: "POST",
        headers,
        body: JSON.stringify({
          prompt: intakePrompt.trim(),
          attachment: intakeAttachment || undefined,
          rateCard: useRateCard ? rateCard : [],
          brandProfile: brand,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        if (
          json.code === "MISSING_API_KEY" ||
          json.code === "INVALID_API_KEY"
        ) {
          setIsKeyModalOpen(true);
        }
        throw new Error(json.error || "Failed to analyze deal brief.");
      }

      const generatedData: QuoteData = json.quote;
      const now = new Date().toISOString();
      const slug = generatedData.projectTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 28);
      const token = `${slug || "quote"}-${Math.random().toString(36).slice(2, 6)}`;

      const newRecord: QuoteRecord = {
        id: `q-${Date.now()}`,
        studioId,
        publicToken: token,
        status: "draft",
        viewCount: 0,
        comments: [],
        sourceBrief: intakePrompt.trim(),
        data: generatedData,
        createdAt: now,
        updatedAt: now,
      };

      await persistQuote(newRecord);
      setActiveQuoteId(newRecord.id);
      setIntakeAttachment(null);
      setWorkbenchMode("build");
    } catch (err) {
      setIntakeError(
        err instanceof Error ? err.message : "Failed to analyze brief."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const buildShareUrl = async (record: QuoteRecord): Promise<string> => {
    const promoted: QuoteRecord =
      record.status === "draft"
        ? { ...record, status: "sent", updatedAt: new Date().toISOString() }
        : record;
    await persistQuote(promoted);

    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const base = `${origin}/q/${encodeURIComponent(promoted.publicToken)}`;

    if (supabaseEnabled) {
      return base;
    }
    const snapshot = encodeClientQuoteSnapshot(sanitizeQuoteForClient(promoted));
    return `${base}?d=${snapshot}`;
  };

  const handleCopyClientLink = async (record: QuoteRecord) => {
    const url = await buildShareUrl(record);
    try {
      await navigator.clipboard.writeText(url);
      flash("link");
    } catch {
      window.prompt("Copy client quote link:", url);
    }
  };

  const handleOpenClientLink = async (record: QuoteRecord) => {
    const url = await buildShareUrl(record);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleConvertToInvoice = async (record: QuoteRecord) => {
    const invoiceNumber =
      record.invoiceNumber ||
      record.data.quoteNumber.replace(/^Q-/i, "INV-");
    const updated: QuoteRecord = {
      ...record,
      status: "invoiced",
      invoiceNumber,
      invoiceIssuedAt:
        record.invoiceIssuedAt || new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString(),
    };
    await persistQuote(updated);
    setActiveQuoteId(updated.id);
    setActiveTab("workbench");
    setWorkbenchMode("invoice");
  };

  const handleApplyRisk = (risk: ScopeRisk) => {
    if (!activeQuote) return;
    const nextItems = [...activeQuote.data.items];
    const nextNotes = [...activeQuote.data.notes];

    if (risk.suggestedItem) {
      nextItems.push({
        id: `item-risk-${Date.now()}`,
        name: risk.suggestedItem.name,
        description: risk.suggestedItem.description,
        quantity: risk.suggestedItem.quantity,
        unit: risk.suggestedItem.unit,
        unitPrice: risk.suggestedItem.unitPrice,
        unitCost: risk.suggestedItem.unitCost,
        lineTotal:
          risk.suggestedItem.quantity * risk.suggestedItem.unitPrice,
        lineCost:
          risk.suggestedItem.quantity * risk.suggestedItem.unitCost,
        isOptional: risk.suggestedItem.isOptional,
        isSelected: !risk.suggestedItem.isOptional,
      });
    }
    if (risk.suggestedNote) {
      nextNotes.push(risk.suggestedNote);
    }

    const nextRisks = activeQuote.data.scopeRisks.map((r) =>
      r.id === risk.id ? { ...r, dismissed: true } : r
    );

    updateActiveQuoteData({
      ...activeQuote.data,
      items: nextItems,
      notes: nextNotes,
      scopeRisks: nextRisks,
    });
  };

  const handleDismissRisk = (riskId: string) => {
    if (!activeQuote) return;
    updateActiveQuoteData({
      ...activeQuote.data,
      scopeRisks: activeQuote.data.scopeRisks.map((r) =>
        r.id === riskId ? { ...r, dismissed: true } : r
      ),
    });
  };

  const handleResolveComment = (commentId: string) => {
    if (!activeQuote) return;
    const updated: QuoteRecord = {
      ...activeQuote,
      comments: activeQuote.comments.map((c) =>
        c.id === commentId ? { ...c, resolved: true } : c
      ),
      updatedAt: new Date().toISOString(),
    };
    void persistQuote(updated);
  };

  const handleToggleOptionalPreview = (itemId: string) => {
    if (!activeQuote) return;
    updateActiveQuoteData({
      ...activeQuote.data,
      items: activeQuote.data.items.map((item) =>
        item.id === itemId && item.isOptional
          ? { ...item, isSelected: !item.isSelected }
          : item
      ),
    });
  };

  const handleCreateNewBlank = () => {
    const now = new Date().toISOString();
    const suffix = String(Math.floor(1000 + Math.random() * 9000));
    const blankData = recalculateQuoteMath({
      ...createInitialSeedQuotes()[0].data,
      quoteNumber: `Q-${new Date().getFullYear()}-${suffix}`,
      issueDate: now.slice(0, 10),
      projectTitle: "Untitled Project Proposal",
      executiveSummary:
        "Paste a client email, PDF brief, or voice notes above to auto-populate deliverables, Rate Card pricing, and scope risk checks.",
      sender: {
        name: brand.name,
        roleOrTagline: brand.roleOrTagline,
        email: brand.email,
        phone: brand.phone,
        address: brand.address,
        logoDataUrl: brand.logoDataUrl,
        paymentInstructions: brand.paymentInstructions,
        paymentLinkUrl: brand.paymentLinkUrl,
      },
      client: { name: "New Client", company: "", email: "" },
      currency: brand.defaultCurrency,
      taxRatePercent: brand.defaultTaxRate,
      items: [
        {
          id: `item-${Date.now()}`,
          name: "Core Scope Deliverable",
          description: "Describe deliverables and outcomes.",
          quantity: 1,
          unit: "project",
          unitPrice: 1500,
          unitCost: 650,
          lineTotal: 1500,
          lineCost: 650,
          isOptional: false,
          isSelected: true,
        },
      ],
      scopeRisks: [],
    });

    const record: QuoteRecord = {
      id: `q-${Date.now()}`,
      studioId,
      publicToken: `quote-${suffix}`,
      status: "draft",
      viewCount: 0,
      comments: [],
      data: blankData,
      createdAt: now,
      updatedAt: now,
    };

    void persistQuote(record);
    setActiveQuoteId(record.id);
    setIntakePrompt("");
    setActiveTab("workbench");
    setWorkbenchMode("build");
  };

  const handleDuplicateQuote = (source: QuoteRecord) => {
    const now = new Date().toISOString();
    const suffix = String(Math.floor(1000 + Math.random() * 9000));
    const copy: QuoteRecord = {
      ...source,
      id: `q-${Date.now()}`,
      publicToken: `quote-${suffix}`,
      status: "draft",
      viewCount: 0,
      lastViewedAt: undefined,
      signature: undefined,
      comments: [],
      invoiceNumber: undefined,
      invoiceIssuedAt: undefined,
      data: {
        ...source.data,
        quoteNumber: `Q-${new Date().getFullYear()}-${suffix}`,
        issueDate: now.slice(0, 10),
      },
      createdAt: now,
      updatedAt: now,
    };
    void persistQuote(copy);
    setActiveQuoteId(copy.id);
    setActiveTab("workbench");
    setWorkbenchMode("build");
  };

  const handleDeleteQuote = async (id: string) => {
    const remaining = quotes.filter((q) => q.id !== id);
    if (remaining.length === 0) return;
    setQuotes(remaining);
    saveLocalQuotes(remaining);
    if (activeQuoteId === id) {
      setActiveQuoteId(remaining[0].id);
    }
    try {
      await fetch(`/api/quotes/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    } catch {
      // Ignore
    }
  };

  const handleExportPng = async () => {
    const node = exportRef.current;
    if (!node || !activeQuote) return;

    setIsExporting(true);
    try {
      if (typeof document !== "undefined" && "fonts" in document) {
        await document.fonts.ready;
      }
      const dataUrl = await toPng(node, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor:
          activeQuote.data.themePack.layoutStyle === "obsidian"
            ? "#111315"
            : "#FFFFFF",
      });
      const link = document.createElement("a");
      const slug = (activeQuote.invoiceNumber || activeQuote.data.quoteNumber)
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, "-");
      link.download = `quotecraft-${slug}.png`;
      link.href = dataUrl;
      link.click();
      flash("png");
    } catch {
      setIntakeError("Could not export PNG. Use Print / PDF instead.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F1] text-[#141413]">
      {/* Global Studio Navigation Bar */}
      <header className="sticky top-0 z-30 h-[54px] bg-white border-b border-[#E2DFD7] px-4 sm:px-6 flex items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-5 min-w-0">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="h-7 w-7 rounded-md bg-[#141413] flex items-center justify-center text-[#F6F5F1]">
              <FileSpreadsheet className="h-3.5 w-3.5" />
            </div>
            <span className="font-serif text-[22px] leading-none tracking-tight text-[#141413]">
              QuoteCraft
            </span>
          </div>

          <nav
            aria-label="Primary studio navigation"
            className="flex items-center gap-1"
          >
            {[
              {
                id: "pipeline" as const,
                label: "Pipeline",
                icon: LayoutDashboard,
                count: quotes.length,
              },
              {
                id: "workbench" as const,
                label: "Workbench",
                icon: SlidersHorizontal,
              },
              {
                id: "ratecard" as const,
                label: "Rate Card & Brand",
                icon: BookOpen,
                count: rateCard.length,
              },
            ].map((nav) => {
              const Icon = nav.icon;
              const active = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setActiveTab(nav.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#141413] text-[#F6F5F1]"
                      : "text-[#57544D] hover:bg-[#F6F5F1] hover:text-[#141413]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{nav.label}</span>
                  {typeof nav.count === "number" && (
                    <span
                      className={`font-mono text-[10px] px-1.5 rounded ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-[#F1EFEA] text-[#6B6860]"
                      }`}
                    >
                      {nav.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsKeyModalOpen(true)}
            title="Gemini API Key"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E2DFD7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#3F3D38] hover:bg-[#F6F5F1]"
          >
            <KeyRound className="h-3.5 w-3.5 text-[#78746B]" />
            <span className="hidden md:inline">API Key</span>
            {customApiKey && (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            )}
          </button>
        </div>
      </header>

      {/* Active Studio View */}
      <div className="flex-1">
        {activeTab === "pipeline" && (
          <PipelineView
            quotes={quotes}
            onOpenQuote={(q) => {
              setActiveQuoteId(q.id);
              setIntakePrompt(q.sourceBrief || "");
              setActiveTab("workbench");
              setWorkbenchMode(q.status === "invoiced" ? "invoice" : "build");
            }}
            onCreateNew={handleCreateNewBlank}
            onCopyClientLink={handleCopyClientLink}
            onConvertToInvoice={handleConvertToInvoice}
            onDuplicateQuote={handleDuplicateQuote}
            onDeleteQuote={handleDeleteQuote}
          />
        )}

        {activeTab === "ratecard" && (
          <RateCardView
            brand={brand}
            onChangeBrand={handleChangeBrand}
            rateCard={rateCard}
            onChangeRateCard={handleChangeRateCard}
          />
        )}

        {activeTab === "workbench" && activeQuote && (
          <div className="flex flex-col min-h-[calc(100vh-54px)]">
            {/* Workbench Sub-Bar */}
            <div className="bg-[#FAF9F6] border-b border-[#E2DFD7] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 no-print">
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-md border border-[#E2DFD7] bg-white p-0.5">
                  {[
                    { id: "build" as const, label: "Build & Price", icon: Wrench },
                    { id: "preview" as const, label: "Client Preview", icon: Eye },
                    { id: "invoice" as const, label: "Invoice", icon: Receipt },
                  ].map((m) => {
                    const Icon = m.icon;
                    const active = workbenchMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          if (
                            m.id === "invoice" &&
                            activeQuote.status !== "invoiced"
                          ) {
                            void handleConvertToInvoice(activeQuote);
                          } else {
                            setWorkbenchMode(m.id);
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                          active
                            ? "bg-[#141413] text-[#F6F5F1]"
                            : "text-[#57544D] hover:text-[#141413]"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                <span className="hidden md:inline-block font-mono text-[11px] text-[#8A857C]">
                  {activeQuote.data.quoteNumber} · {activeQuote.status.replace("_", " ")}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleCopyClientLink(activeQuote)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E2DFD7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#F6F5F1]"
                >
                  {feedback === "link" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5 text-[#C2410C]" />
                      <span>Copy Client Link</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenClientLink(activeQuote)}
                  title="Open live interactive client portal in new tab"
                  className="inline-flex items-center gap-1 rounded-md border border-[#E2DFD7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#3F3D38] hover:bg-[#F6F5F1]"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#78746B]" />
                  <span className="hidden sm:inline">Test Client Link</span>
                </button>

                {workbenchMode !== "build" && (
                  <>
                    <button
                      type="button"
                      onClick={handleExportPng}
                      disabled={isExporting}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#E2DFD7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#3F3D38] hover:bg-[#F6F5F1] disabled:opacity-50"
                    >
                      {isExporting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : feedback === "png" ? (
                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                      ) : (
                        <Download className="h-3.5 w-3.5 text-[#78746B]" />
                      )}
                      <span>PNG</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-3 py-1.5 text-xs font-medium text-[#F6F5F1] hover:bg-[#2A2926]"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Print / PDF</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Workbench Content */}
            {workbenchMode === "build" ? (
              <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
                <IntakeBar
                  prompt={intakePrompt}
                  onChangePrompt={setIntakePrompt}
                  attachment={intakeAttachment}
                  onChangeAttachment={setIntakeAttachment}
                  rateCardCount={rateCard.length}
                  useRateCard={useRateCard}
                  onToggleUseRateCard={setUseRateCard}
                  onSubmit={handleRunIntake}
                  isLoading={isAnalyzing}
                  error={intakeError}
                />

                <ScopeAuditPanel
                  risks={activeQuote.data.scopeRisks}
                  comments={activeQuote.comments}
                  currency={activeQuote.data.currency}
                  language={activeQuote.data.language}
                  onApplyRisk={handleApplyRisk}
                  onDismissRisk={handleDismissRisk}
                  onResolveComment={handleResolveComment}
                />

                <PricingSheet
                  data={activeQuote.data}
                  rateCard={rateCard}
                  onChange={updateActiveQuoteData}
                />
              </div>
            ) : (
              <div className="flex-1 min-h-[720px]">
                <QuoteCanvas
                  data={activeQuote.data}
                  mode={workbenchMode === "invoice" ? "invoice" : "quote"}
                  interactive={workbenchMode === "preview"}
                  onToggleOptional={handleToggleOptionalPreview}
                  signature={activeQuote.signature}
                  invoiceNumber={activeQuote.invoiceNumber}
                  invoiceIssuedAt={activeQuote.invoiceIssuedAt}
                  exportRef={exportRef}
                  isGenerating={isAnalyzing}
                />
              </div>
            )}
          </div>
        )}
      </div>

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
