import React from "react";
import { QuoteTemplateProps, formatMoney } from "@/types/quote";

export function DarkTemplate({ data, accentColor }: QuoteTemplateProps) {
  const money = (v: number) => formatMoney(v, data.currency, data.language);

  return (
    <article
      className="w-[794px] min-h-[1123px] bg-[#0F172A] text-[#F8FAFC] p-12 flex flex-col justify-between font-sans"
      style={{ boxSizing: "border-box" }}
    >
      <div>
        {/* Top Accent Line + Studio Header */}
        <header className="pb-8 border-b border-slate-800 flex items-start justify-between gap-6">
          <div className="max-w-[450px]">
            <div className="flex items-center gap-2.5 mb-3">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: accentColor }}
              />
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-slate-400">
                {data.labels.quoteHeading}
              </span>
            </div>
            <h1 className="text-[28px] font-bold tracking-tight text-white leading-tight">
              {data.projectTitle}
            </h1>
          </div>

          <div className="text-right shrink-0 bg-slate-800/70 border border-slate-700/80 rounded-xl px-4 py-3">
            <div
              className="font-mono text-sm font-bold tracking-wide"
              style={{ color: accentColor }}
            >
              {data.quoteNumber}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 space-y-0.5">
              <div>
                {data.labels.issueDate}:{" "}
                <span className="font-mono text-slate-200">{data.issueDate}</span>
              </div>
              <div>
                {data.labels.validUntil}:{" "}
                <span className="font-mono text-slate-200">{data.validUntil}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Parties */}
        <section className="grid grid-cols-2 gap-6 py-7 border-b border-slate-800">
          <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-4">
            <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 mb-1.5">
              {data.labels.preparedBy}
            </p>
            <p className="text-sm font-semibold text-white">{data.sender.name}</p>
            {data.sender.roleOrTagline && (
              <p className="text-xs text-slate-400 mt-0.5">{data.sender.roleOrTagline}</p>
            )}
            <div className="text-xs text-slate-400 mt-2 space-y-0.5">
              {data.sender.email && <p>{data.sender.email}</p>}
              {data.sender.phone && <p>{data.sender.phone}</p>}
              {data.sender.address && <p>{data.sender.address}</p>}
            </div>
          </div>

          <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-4">
            <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 mb-1.5">
              {data.labels.preparedFor}
            </p>
            <p className="text-sm font-semibold text-white">{data.client.name}</p>
            {data.client.company && (
              <p className="text-xs text-slate-300 mt-0.5">{data.client.company}</p>
            )}
            {data.client.email && (
              <p className="text-xs text-slate-400 mt-2">{data.client.email}</p>
            )}
          </div>
        </section>

        {/* Executive Summary */}
        <section className="py-6">
          <p className="text-[13.5px] leading-relaxed text-slate-300">
            {data.executiveSummary}
          </p>
        </section>

        {/* Table */}
        <section className="mt-2">
          <div className="rounded-xl border border-slate-800 overflow-hidden bg-slate-900/60">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-slate-800/80 border-b border-slate-700/80">
                  <th className="py-3 px-4 text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 font-semibold">
                    {data.labels.description}
                  </th>
                  <th className="py-3 px-4 text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 font-semibold text-right w-24">
                    {data.labels.qty}
                  </th>
                  <th className="py-3 px-4 text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 font-semibold text-right w-28">
                    {data.labels.unitPrice}
                  </th>
                  <th className="py-3 px-4 text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 font-semibold text-right w-32">
                    {data.labels.total}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {data.items.map((item) => (
                  <tr key={item.id} className="align-top">
                    <td className="py-4 px-4">
                      <div className="text-[13.5px] font-semibold text-slate-100">
                        {item.name}
                      </div>
                      <div className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {item.description}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right font-mono text-xs text-slate-300 whitespace-nowrap">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="py-4 px-4 text-right font-mono text-xs text-slate-300 whitespace-nowrap">
                      {money(item.unitPrice)}
                    </td>
                    <td className="py-4 px-4 text-right font-mono text-[13.5px] font-semibold text-white whitespace-nowrap">
                      {money(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="mt-6 flex justify-end">
            <div className="w-80 bg-slate-800/60 border border-slate-700/80 rounded-xl p-5">
              <div className="space-y-2 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>{data.labels.subtotal}</span>
                  <span className="font-mono text-slate-200">{money(data.subtotal)}</span>
                </div>
                {data.taxRatePercent > 0 && (
                  <div className="flex justify-between">
                    <span>{data.taxLabel}</span>
                    <span className="font-mono text-slate-200">{money(data.taxAmount)}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-700 flex justify-between items-baseline">
                <span className="text-xs font-mono uppercase tracking-[0.14em] text-slate-300 font-semibold">
                  {data.labels.grandTotal}
                </span>
                <span
                  className="font-mono text-2xl font-bold tracking-tight"
                  style={{ color: accentColor }}
                >
                  {money(data.grandTotal)}
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="mt-10 pt-6 border-t border-slate-800 grid grid-cols-12 gap-6 text-xs">
        <div className="col-span-5 space-y-3">
          {data.timeline && (
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-500">
                {data.labels.timeline}
              </p>
              <p className="text-slate-200 mt-1 font-medium">{data.timeline}</p>
            </div>
          )}
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-500">
              {data.labels.paymentTerms}
            </p>
            <p className="text-slate-200 mt-1 font-medium">{data.paymentTerms}</p>
          </div>
        </div>

        <div className="col-span-7">
          <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-500 mb-2">
            {data.labels.termsAndNotes}
          </p>
          <ul className="space-y-1.5 text-slate-400">
            {data.notes.map((note, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span style={{ color: accentColor }}>›</span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </article>
  );
}
