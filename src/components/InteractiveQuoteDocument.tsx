"use client";

import React from "react";
import { Check, CheckCircle2, ExternalLink } from "lucide-react";
import {
  ClientQuoteView,
  ClientSignature,
  QuoteData,
  formatMoney,
} from "@/types/quote";
import { sanitizeSvg } from "@/lib/sanitize-html";

interface InteractiveQuoteDocumentProps {
  data: QuoteData | ClientQuoteView["data"];
  mode?: "quote" | "invoice";
  interactive?: boolean;
  onToggleOptional?: (itemId: string) => void;
  signature?: ClientSignature;
  invoiceNumber?: string;
  invoiceIssuedAt?: string;
}

export function InteractiveQuoteDocument({
  data,
  mode = "quote",
  interactive = false,
  onToggleOptional,
  signature,
  invoiceNumber,
  invoiceIssuedAt,
}: InteractiveQuoteDocumentProps) {
  const money = (v: number) => formatMoney(v, data.currency, data.language);
  const theme = data.themePack;
  const isDark = theme.layoutStyle === "obsidian";
  const isBlueprint = theme.layoutStyle === "blueprint";
  const isStudio = theme.layoutStyle === "studio";
  const isLocked = Boolean(signature) || mode === "invoice";

  const requiredItems = data.items.filter((i) => !i.isOptional);
  const optionalItems = data.items.filter((i) => i.isOptional);

  const bgClass = isDark ? "bg-[#111315] text-[#F5F4F0]" : "bg-white text-[#141413]";
  const borderClass = isDark ? "border-[#272A2E]" : "border-[#E5E2DA]";
  const mutedText = isDark ? "text-[#9CA3AF]" : "text-[#6B6860]";
  const subtleBg = isDark ? "bg-[#191C20]" : "bg-[#FAF9F6]";

  const docHeading =
    mode === "invoice" ? data.labels.invoiceHeading : data.labels.quoteHeading;
  const docNumber =
    mode === "invoice" && invoiceNumber ? invoiceNumber : data.quoteNumber;
  const docDate =
    mode === "invoice" && invoiceIssuedAt ? invoiceIssuedAt : data.issueDate;

  return (
    <article
      className={`w-[794px] min-h-[1123px] ${bgClass} flex flex-col justify-between font-sans transition-colors`}
      style={{
        boxSizing: "border-box",
        backgroundImage: isBlueprint
          ? "linear-gradient(to right, rgba(20,20,19,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,20,19,0.03) 1px, transparent 1px)"
          : undefined,
        backgroundSize: isBlueprint ? "24px 24px" : undefined,
      }}
    >
      <div>
        {/* Top Accent Rule */}
        <div
          className="h-1.5 w-full"
          style={{ backgroundColor: theme.accentHex }}
        />

        {/* Header */}
        <header
          className={`px-12 py-9 border-b ${borderClass}`}
          style={{
            backgroundColor: isDark
              ? "#16191D"
              : isStudio
                ? `${theme.accentHex}0D`
                : theme.headerBgHex || "#FAF8F5",
          }}
        >
          <div className="flex items-start justify-between gap-6">
            <div className="max-w-[460px]">
              <div className="flex items-center gap-3 mb-3">
                {data.sender.logoDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.sender.logoDataUrl}
                    alt={data.sender.name}
                    className="h-8 w-auto max-w-[140px] object-contain"
                  />
                ) : null}

                <span
                  className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] px-2.5 py-1 rounded"
                  style={{
                    backgroundColor: isDark
                      ? `${theme.accentHex}28`
                      : `${theme.accentHex}18`,
                    color: isDark ? "#F5F4F0" : theme.accentHex,
                  }}
                >
                  {docHeading}
                </span>

                {/* Topic SVGs */}
                {theme.topicSvgs && theme.topicSvgs.length > 0 && (
                  <div
                    className="flex items-center gap-2"
                    style={{ color: theme.accentHex }}
                  >
                    {theme.topicSvgs.slice(0, 3).map((item) => {
                      const clean = sanitizeSvg(item.svg);
                      if (!clean) return null;
                      return (
                        <span
                          key={item.id}
                          title={item.label}
                          className={`inline-flex items-center justify-center h-7 w-7 rounded border ${borderClass} ${
                            isDark ? "bg-[#111315]" : "bg-white"
                          }`}
                          dangerouslySetInnerHTML={{ __html: clean }}
                        />
                      );
                    })}
                  </div>
                )}
              </div>

              <h1
                className={`${
                  theme.useSerifHeadings
                    ? "font-serif text-[34px] font-normal tracking-tight"
                    : "text-[26px] font-bold tracking-tight"
                } leading-[1.15]`}
              >
                {data.projectTitle}
              </h1>
            </div>

            <div className="text-right shrink-0 space-y-1.5">
              <div className="font-mono text-sm font-semibold">{docNumber}</div>
              <div className={`text-xs space-y-0.5 ${mutedText}`}>
                <div>
                  {data.labels.issueDate}:{" "}
                  <span className="font-mono">{docDate}</span>
                </div>
                {mode === "quote" && (
                  <div>
                    {data.labels.validUntil}:{" "}
                    <span className="font-mono">{data.validUntil}</span>
                  </div>
                )}
              </div>
              {signature && (
                <div className="inline-flex items-center gap-1 rounded bg-emerald-700/15 text-emerald-700 px-2 py-0.5 text-[10.5px] font-mono font-semibold uppercase tracking-wider">
                  <CheckCircle2 className="h-3 w-3" />
                  Approved
                </div>
              )}
            </div>
          </div>

          <p className={`mt-5 text-[13.5px] leading-relaxed max-w-[640px] ${mutedText}`}>
            {data.executiveSummary}
          </p>
        </header>

        {/* Body */}
        <div className="px-12 py-8 space-y-8">
          {/* Sender & Client Cards */}
          <section className="grid grid-cols-2 gap-6">
            <div className={`rounded-lg border ${borderClass} ${subtleBg} p-4`}>
              <p className={`text-[10px] font-mono uppercase tracking-[0.16em] ${mutedText} mb-1.5`}>
                {data.labels.preparedBy}
              </p>
              <p className="text-sm font-semibold">{data.sender.name}</p>
              {data.sender.roleOrTagline && (
                <p className={`text-xs mt-0.5 ${mutedText}`}>
                  {data.sender.roleOrTagline}
                </p>
              )}
              <div className={`text-xs mt-2 space-y-0.5 ${mutedText}`}>
                {data.sender.email && <p>{data.sender.email}</p>}
                {data.sender.phone && <p>{data.sender.phone}</p>}
                {data.sender.address && <p>{data.sender.address}</p>}
              </div>
            </div>

            <div className={`rounded-lg border ${borderClass} ${subtleBg} p-4`}>
              <p className={`text-[10px] font-mono uppercase tracking-[0.16em] ${mutedText} mb-1.5`}>
                {data.labels.preparedFor}
              </p>
              <p className="text-sm font-semibold">{data.client.name}</p>
              {data.client.company && (
                <p className={`text-xs mt-0.5 ${mutedText}`}>
                  {data.client.company}
                </p>
              )}
              {data.client.email && (
                <p className={`text-xs mt-2 ${mutedText}`}>{data.client.email}</p>
              )}
            </div>
          </section>

          {/* Required Deliverables Table */}
          <section>
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className={`border-b-2 ${borderClass}`}>
                  <th className={`pb-2.5 text-[10px] font-mono uppercase tracking-[0.14em] ${mutedText} font-semibold`}>
                    {data.labels.description}
                  </th>
                  <th className={`pb-2.5 text-[10px] font-mono uppercase tracking-[0.14em] ${mutedText} font-semibold text-right w-24`}>
                    {data.labels.qty}
                  </th>
                  <th className={`pb-2.5 text-[10px] font-mono uppercase tracking-[0.14em] ${mutedText} font-semibold text-right w-28`}>
                    {data.labels.unitPrice}
                  </th>
                  <th className={`pb-2.5 text-[10px] font-mono uppercase tracking-[0.14em] ${mutedText} font-semibold text-right w-32`}>
                    {data.labels.total}
                  </th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? "divide-[#23262A]" : "divide-[#F0EEE8]"}`}>
                {requiredItems.map((item) => (
                  <tr key={item.id} className="align-top">
                    <td className="py-3.5 pr-6">
                      <div className="text-[13.5px] font-semibold">
                        {item.name}
                      </div>
                      {item.description && (
                        <div className={`text-xs mt-0.5 leading-relaxed ${mutedText}`}>
                          {item.description}
                        </div>
                      )}
                    </td>
                    <td className={`py-3.5 text-right font-mono text-xs whitespace-nowrap ${mutedText}`}>
                      {item.quantity} {item.unit}
                    </td>
                    <td className={`py-3.5 text-right font-mono text-xs whitespace-nowrap ${mutedText}`}>
                      {money(item.unitPrice)}
                    </td>
                    <td className="py-3.5 text-right font-mono text-[13px] font-semibold whitespace-nowrap">
                      {money(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* Optional Add-Ons (Interactive!) */}
          {optionalItems.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className={`text-[10.5px] font-mono uppercase tracking-[0.16em] font-semibold ${mutedText}`}>
                  {data.labels.optionalAddOns}
                </p>
                {interactive && !isLocked && (
                  <span className="text-[11px] font-mono" style={{ color: theme.accentHex }}>
                    Click items to customize total
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {optionalItems.map((item) => {
                  const selected = item.isSelected;
                  const canClick = interactive && !isLocked && Boolean(onToggleOptional);
                  return (
                    <div
                      key={item.id}
                      onClick={() => canClick && onToggleOptional?.(item.id)}
                      role={canClick ? "checkbox" : undefined}
                      aria-checked={canClick ? selected : undefined}
                      tabIndex={canClick ? 0 : undefined}
                      onKeyDown={(e) => {
                        if (canClick && (e.key === " " || e.key === "Enter")) {
                          e.preventDefault();
                          onToggleOptional?.(item.id);
                        }
                      }}
                      className={`rounded-lg border p-3.5 flex items-start justify-between gap-4 transition-all ${
                        canClick ? "cursor-pointer" : ""
                      } ${
                        selected
                          ? isDark
                            ? "bg-[#1C2026]"
                            : "bg-[#FAF8F4]"
                          : isDark
                            ? "bg-transparent opacity-65"
                            : "bg-white opacity-75"
                      }`}
                      style={{
                        borderColor: selected
                          ? theme.accentHex
                          : isDark
                            ? "#2A2E33"
                            : "#E5E2DA",
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className="mt-0.5 h-4 w-4 rounded flex items-center justify-center shrink-0 border transition-colors"
                          style={{
                            backgroundColor: selected
                              ? theme.accentHex
                              : "transparent",
                            borderColor: selected
                              ? theme.accentHex
                              : isDark
                                ? "#4B5563"
                                : "#C8C3B8",
                          }}
                        >
                          {selected && <Check className="h-3 w-3 text-white" />}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-semibold">
                              {item.name}
                            </span>
                            <span
                              className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded ${
                                selected
                                  ? "bg-emerald-700/15 text-emerald-700"
                                  : isDark
                                    ? "bg-[#23262A] text-[#9CA3AF]"
                                    : "bg-[#F1EFEA] text-[#6B6860]"
                              }`}
                            >
                              {selected ? "Included" : "Optional"}
                            </span>
                          </div>
                          {item.description && (
                            <p className={`text-xs mt-0.5 leading-relaxed ${mutedText}`}>
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-mono text-[13px] font-semibold">
                          {selected ? "" : "+"}
                          {money(item.lineTotal)}
                        </div>
                        <div className={`font-mono text-[10.5px] ${mutedText}`}>
                          {item.quantity} {item.unit} × {money(item.unitPrice)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Milestones + Totals Row */}
          <section className="grid grid-cols-12 gap-6 items-start pt-2">
            {/* Payment Schedule */}
            <div className="col-span-7">
              {data.milestones && data.milestones.length > 0 && (
                <div className={`rounded-lg border ${borderClass} ${subtleBg} p-4`}>
                  <p className={`text-[10px] font-mono uppercase tracking-[0.16em] font-semibold ${mutedText} mb-2.5`}>
                    {data.labels.paymentSchedule}
                  </p>
                  <div className={`divide-y ${isDark ? "divide-[#262A2F]" : "divide-[#ECEAE3]"}`}>
                    {data.milestones.map((ms) => (
                      <div
                        key={ms.id}
                        className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <span className="font-semibold">{ms.label}</span>
                          <span className={`ml-2 text-[11px] ${mutedText}`}>
                            ({ms.percent}% · {ms.dueTrigger})
                          </span>
                        </div>
                        <span className="font-mono font-semibold whitespace-nowrap">
                          {money(ms.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Totals Box */}
            <div className="col-span-5">
              <div
                className={`rounded-lg border ${borderClass} ${subtleBg} p-4 space-y-2 qc-totals`}
              >
                <div className={`flex justify-between text-xs ${mutedText}`}>
                  <span>{data.labels.subtotal}</span>
                  <span className="font-mono font-medium">
                    {money(data.subtotal)}
                  </span>
                </div>
                {data.discountPercent > 0 && (
                  <div className="flex justify-between text-xs text-emerald-700">
                    <span>
                      {data.labels.discount} ({data.discountPercent}%)
                    </span>
                    <span className="font-mono font-medium">
                      -{money(data.discountAmount)}
                    </span>
                  </div>
                )}
                {data.taxRatePercent > 0 && (
                  <div className={`flex justify-between text-xs ${mutedText}`}>
                    <span>{data.taxLabel}</span>
                    <span className="font-mono font-medium">
                      {money(data.taxAmount)}
                    </span>
                  </div>
                )}
                <div
                  className={`pt-3 mt-1 border-t ${borderClass} flex justify-between items-baseline`}
                >
                  <span className="text-[11px] font-mono uppercase tracking-[0.12em] font-semibold">
                    {data.labels.grandTotal}
                  </span>
                  <span
                    className="font-mono text-xl font-bold tracking-tight"
                    style={{ color: theme.accentHex }}
                  >
                    {money(data.grandTotal)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Invoice Payment Instructions */}
          {mode === "invoice" &&
            (data.sender.paymentInstructions || data.sender.paymentLinkUrl) && (
              <section
                className={`rounded-lg border p-4 flex items-center justify-between gap-4 ${subtleBg}`}
                style={{ borderColor: theme.accentHex }}
              >
                <div>
                  <p
                    className="text-[10px] font-mono uppercase tracking-[0.16em] font-semibold mb-1"
                    style={{ color: theme.accentHex }}
                  >
                    Payment Instructions
                  </p>
                  <p className="text-xs leading-relaxed">
                    {data.sender.paymentInstructions}
                  </p>
                </div>
                {data.sender.paymentLinkUrl && (
                  <a
                    href={data.sender.paymentLinkUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold text-white shrink-0 no-print"
                    style={{ backgroundColor: theme.accentHex }}
                  >
                    Pay Online
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </section>
            )}

          {/* Signed Approval Stamp */}
          {signature && (
            <section
              className={`rounded-lg border p-4 flex items-center justify-between gap-6 ${
                isDark
                  ? "bg-emerald-950/30 border-emerald-800/60"
                  : "bg-emerald-50/70 border-emerald-200"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  <span>Electronically Approved &amp; Signed</span>
                </div>
                <p className={`text-xs ${mutedText}`}>
                  Signed by <strong className={isDark ? "text-white" : "text-[#141413]"}>{signature.signerName}</strong>
                  {signature.signerEmail ? ` (${signature.signerEmail})` : ""} on{" "}
                  <span className="font-mono">
                    {new Date(signature.signedAt).toLocaleString()}
                  </span>
                </p>
                <p className={`text-[11px] font-mono ${mutedText}`}>
                  Locked Contract Total: {money(signature.lockedGrandTotal)}
                </p>
              </div>
              {signature.signatureDataUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={signature.signatureDataUrl}
                  alt={`Signature of ${signature.signerName}`}
                  className="h-14 max-w-[200px] object-contain bg-white rounded border border-emerald-200 px-2 py-1"
                />
              )}
            </section>
          )}
        </div>
      </div>

      {/* Footer: Timeline, Payment Terms & Notes */}
      <footer className={`px-12 py-7 border-t ${borderClass} ${subtleBg} grid grid-cols-12 gap-8 text-xs`}>
        <div className="col-span-5 space-y-3">
          {data.timeline && (
            <div>
              <p className={`text-[10px] font-mono uppercase tracking-[0.14em] ${mutedText}`}>
                {data.labels.timeline}
              </p>
              <p className="font-semibold mt-0.5">{data.timeline}</p>
            </div>
          )}
          <div>
            <p className={`text-[10px] font-mono uppercase tracking-[0.14em] ${mutedText}`}>
              {data.labels.paymentTerms}
            </p>
            <p className="font-semibold mt-0.5">{data.paymentTerms}</p>
          </div>
        </div>

        <div className="col-span-7">
          <p className={`text-[10px] font-mono uppercase tracking-[0.14em] ${mutedText} mb-1.5`}>
            {data.labels.termsAndNotes}
          </p>
          <ul className={`space-y-1 leading-relaxed list-disc pl-4 ${mutedText}`}>
            {data.notes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      </footer>
    </article>
  );
}
