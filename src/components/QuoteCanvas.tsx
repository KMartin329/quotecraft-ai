"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { ClientSignature, QuoteData } from "@/types/quote";
import { InteractiveQuoteDocument } from "./InteractiveQuoteDocument";

interface QuoteCanvasProps {
  data: QuoteData;
  mode?: "quote" | "invoice";
  interactive?: boolean;
  onToggleOptional?: (itemId: string) => void;
  signature?: ClientSignature;
  invoiceNumber?: string;
  invoiceIssuedAt?: string;
  exportRef: React.RefObject<HTMLDivElement | null>;
  isGenerating?: boolean;
}

const DOC_WIDTH = 794;

const LOADING_STAGES = [
  "Reading brief & matching your Rate Card...",
  "Auditing scope risks & missing deliverables...",
  "Calculating margins, tax & payment milestones...",
];

export function QuoteCanvas({
  data,
  mode = "quote",
  interactive = true,
  onToggleOptional,
  signature,
  invoiceNumber,
  invoiceIssuedAt,
  exportRef,
  isGenerating = false,
}: QuoteCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const docMeasureRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.85);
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
  }, [data, mode, signature]);

  const docNode = (
    <InteractiveQuoteDocument
      data={data}
      mode={mode}
      interactive={interactive}
      onToggleOptional={onToggleOptional}
      signature={signature}
      invoiceNumber={invoiceNumber}
      invoiceIssuedAt={invoiceIssuedAt}
    />
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-y-auto overflow-x-hidden px-6 py-8 flex flex-col items-center canvas-grid-bg"
    >
      {isGenerating && (
        <div
          role="status"
          aria-live="polite"
          className="fixed lg:absolute inset-0 z-20 bg-[#EAE7DF]/75 backdrop-blur-[2px] flex items-center justify-center p-6 no-print"
        >
          <div className="bg-white border border-[#E2DFD7] shadow-xl rounded-lg px-6 py-5 max-w-xs w-full text-center space-y-3">
            <Loader2 className="h-5 w-5 text-[#141413] animate-spin mx-auto" />
            <div>
              <p className="text-sm font-semibold text-[#141413]">
                Building quote &amp; scope audit
              </p>
              <p className="text-xs text-[#6B6860] mt-1">
                {LOADING_STAGES[stageIndex]}
              </p>
            </div>
          </div>
        </div>
      )}

      <div
        className="relative transition-[height] duration-150 ease-out"
        style={{
          width: `${DOC_WIDTH * scale}px`,
          height: `${docHeight * scale}px`,
        }}
      >
        <div
          ref={docMeasureRef}
          className="origin-top-left shadow-[0_20px_50px_rgba(20,20,19,0.12)] rounded-sm overflow-hidden ring-1 ring-black/5"
          style={{
            width: `${DOC_WIDTH}px`,
            transform: `scale(${scale})`,
          }}
        >
          {docNode}
        </div>
      </div>

      {/* Unscaled offscreen / print target */}
      <div
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 pointer-events-none print-only-container"
      >
        <div ref={exportRef} className="w-[794px]">
          {docNode}
        </div>
      </div>
    </div>
  );
}
