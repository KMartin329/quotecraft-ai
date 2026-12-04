"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { QuoteData, TemplateMode } from "@/types/quote";
import { hydrateCustomDesign } from "@/lib/hydrate-design";
import {
  MinimalTemplate,
  CorporateTemplate,
  ModernTemplate,
  DarkTemplate,
} from "./QuoteTemplates";

interface QuoteCanvasProps {
  data: QuoteData;
  templateMode: TemplateMode;
  accentColor: string;
  exportRef: React.RefObject<HTMLDivElement | null>;
  isGenerating?: boolean;
}

const DOC_WIDTH = 794;

const LOADING_STAGES = [
  "Analyzing project scope & deliverables...",
  "Calculating line totals, subtotal & tax...",
  "Crafting bespoke layout & topic SVGs...",
];

export function QuoteCanvas({
  data,
  templateMode,
  accentColor,
  exportRef,
  isGenerating = false,
}: QuoteCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const docMeasureRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.75);
  const [docHeight, setDocHeight] = useState(1123);
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    if (!isGenerating) return;
    const interval = setInterval(() => {
      setStageIndex((prev) => (prev + 1) % LOADING_STAGES.length);
    }, 1800);
    return () => {
      clearInterval(interval);
      setStageIndex(0);
    };
  }, [isGenerating]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateScale = () => {
      const availableWidth = container.clientWidth - 48;
      if (availableWidth <= 0) return;
      const nextScale = Math.min(1, Math.max(0.35, availableWidth / DOC_WIDTH));
      setScale(nextScale);
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = docMeasureRef.current;
    if (!el) return;

    const updateHeight = () => {
      setDocHeight(el.scrollHeight || 1123);
    };

    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [data, templateMode, accentColor]);

  const hydratedCustomDesign = useMemo(() => hydrateCustomDesign(data), [data]);

  const renderDocument = () => {
    if (templateMode === "ai" && hydratedCustomDesign) {
      return (
        <>
          <style dangerouslySetInnerHTML={{ __html: hydratedCustomDesign.css }} />
          <div
            className="w-[794px] bg-white"
            dangerouslySetInnerHTML={{ __html: hydratedCustomDesign.html }}
          />
        </>
      );
    }

    const props = { data, accentColor };
    switch (templateMode) {
      case "minimal":
        return <MinimalTemplate {...props} />;
      case "corporate":
        return <CorporateTemplate {...props} />;
      case "dark":
        return <DarkTemplate {...props} />;
      case "modern":
      default:
        return <ModernTemplate {...props} />;
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-y-auto overflow-x-hidden px-6 py-8 flex flex-col items-center canvas-grid-bg"
    >
      {/* Staged AI Generation Overlay */}
      {isGenerating && (
        <div
          role="status"
          aria-live="polite"
          className="fixed lg:absolute inset-0 z-20 bg-slate-900/20 backdrop-blur-[3px] flex items-center justify-center p-6 no-print"
        >
          <div className="bg-white/95 backdrop-blur-md border border-slate-200 shadow-2xl rounded-2xl px-6 py-5 max-w-sm w-full text-center space-y-3">
            <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mx-auto">
              <Sparkles className="h-5 w-5 text-indigo-600 animate-pulse" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Crafting Your Quote
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {LOADING_STAGES[stageIndex]}
              </p>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-600 rounded-full w-2/3 animate-pulse" />
            </div>
          </div>
        </div>
      )}

      {/* Scaled Preview Wrapper */}
      <div
        className="relative transition-[height] duration-150 ease-out"
        style={{
          width: `${DOC_WIDTH * scale}px`,
          height: `${docHeight * scale}px`,
        }}
      >
        <div
          ref={docMeasureRef}
          className="origin-top-left shadow-[0_20px_50px_rgba(15,23,42,0.12)] rounded-sm overflow-hidden ring-1 ring-slate-900/5"
          style={{
            width: `${DOC_WIDTH}px`,
            transform: `scale(${scale})`,
          }}
        >
          {renderDocument()}
        </div>
      </div>

      {/* Unscaled offscreen / print target for crisp 2x PNG export & A4 PDF printing */}
      <div
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 pointer-events-none print-only-container"
      >
        <div ref={exportRef} className="w-[794px]">
          {renderDocument()}
        </div>
      </div>
    </div>
  );
}
