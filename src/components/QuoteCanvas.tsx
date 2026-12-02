"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { QuoteData, TemplateMode, formatMoney } from "@/types/quote";
import { sanitizeQuoteCss, sanitizeQuoteHtml } from "@/lib/sanitize-html";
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
}

const DOC_WIDTH = 794;

export function QuoteCanvas({
  data,
  templateMode,
  accentColor,
  exportRef,
}: QuoteCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const docMeasureRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.75);
  const [docHeight, setDocHeight] = useState(1123);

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

  const hydratedCustomDesign = useMemo(() => {
    if (!data.customDesign) return null;
    const subtotalStr = formatMoney(data.subtotal, data.currency, data.language);
    const taxStr = formatMoney(data.taxAmount, data.currency, data.language);
    const grandStr = formatMoney(data.grandTotal, data.currency, data.language);

    const safeHtml = sanitizeQuoteHtml(data.customDesign.html)
      .replace(/\{\{SUBTOTAL\}\}/g, subtotalStr)
      .replace(/\{\{TAX_AMOUNT\}\}/g, taxStr)
      .replace(/\{\{GRAND_TOTAL\}\}/g, grandStr);

    const safeCss = sanitizeQuoteCss(data.customDesign.css);
    return { html: safeHtml, css: safeCss };
  }, [data]);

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
      className="w-full h-full overflow-y-auto overflow-x-hidden px-6 py-8 flex flex-col items-center canvas-grid-bg"
    >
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
