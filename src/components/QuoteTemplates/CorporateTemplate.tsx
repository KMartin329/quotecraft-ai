import React from "react";
import { QuoteTemplateProps, formatMoney } from "@/types/quote";

export function CorporateTemplate({ data, accentColor }: QuoteTemplateProps) {
  const money = (v: number) => formatMoney(v, data.currency, data.language);

  return (
    <article
      className="w-[794px] min-h-[1123px] bg-white text-slate-900 flex flex-col justify-between font-sans"
      style={{ boxSizing: "border-box" }}
    >
      <div>
        {/* Structured Formal Header Bar */}
        <header
          className="px-12 py-9 text-white flex items-center justify-between gap-6"
          style={{ backgroundColor: accentColor }}
        >
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-white/80 mb-1">
              {data.labels.quoteHeading}
            </p>
            <h1 className="text-2xl font-bold tracking-tight leading-snug">
              {data.sender.name}
            </h1>
            {data.sender.roleOrTagline && (
              <p className="text-xs text-white/85 mt-0.5">{data.sender.roleOrTagline}</p>
            )}
          </div>

          <div className="text-right bg-black/15 rounded-md px-4 py-3 border border-white/15 shrink-0">
            <div className="font-mono text-sm font-bold tracking-wide">
              {data.quoteNumber}
            </div>
            <div className="text-[11px] text-white/85 mt-1 space-y-0.5">
              <div>
                {data.labels.issueDate}: <span className="font-mono">{data.issueDate}</span>
              </div>
              <div>
                {data.labels.validUntil}: <span className="font-mono">{data.validUntil}</span>
              </div>
            </div>
          </div>
        </header>

        <div className="px-12 py-9">
          {/* Formal Metadata Grid */}
          <section className="grid grid-cols-2 border border-slate-200 rounded-md overflow-hidden mb-8">
            <div className="p-5 bg-slate-50/70 border-r border-slate-200">
              <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 font-semibold mb-1.5">
                {data.labels.preparedFor}
              </p>
              <p className="text-sm font-bold text-slate-900">{data.client.name}</p>
              {data.client.company && (
                <p className="text-xs font-medium text-slate-600 mt-0.5">
                  {data.client.company}
                </p>
              )}
              {data.client.email && (
                <p className="text-xs text-slate-500 mt-1.5">{data.client.email}</p>
              )}
            </div>

            <div className="p-5 bg-white">
              <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 font-semibold mb-1.5">
                {data.labels.preparedBy}
              </p>
              <p className="text-sm font-bold text-slate-900">{data.sender.name}</p>
              <div className="text-xs text-slate-500 mt-1.5 space-y-0.5">
                {data.sender.email && <p>{data.sender.email}</p>}
                {data.sender.phone && <p>{data.sender.phone}</p>}
                {data.sender.address && <p>{data.sender.address}</p>}
              </div>
            </div>
          </section>

          {/* Project Title & Executive Summary */}
          <section className="mb-8">
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              {data.projectTitle}
            </h2>
            <p className="text-[13px] leading-relaxed text-slate-600 border-l-2 pl-4" style={{ borderColor: accentColor }}>
              {data.executiveSummary}
            </p>
          </section>

          {/* Zebra-Striped Pricing Table */}
          <section>
            <div className="border border-slate-200 rounded-md overflow-hidden">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200">
                    <th className="py-3 px-4 text-[10.5px] font-mono uppercase tracking-[0.14em] text-slate-600 font-semibold">
                      {data.labels.description}
                    </th>
                    <th className="py-3 px-4 text-[10.5px] font-mono uppercase tracking-[0.14em] text-slate-600 font-semibold text-right w-24">
                      {data.labels.qty}
                    </th>
                    <th className="py-3 px-4 text-[10.5px] font-mono uppercase tracking-[0.14em] text-slate-600 font-semibold text-right w-28">
                      {data.labels.unitPrice}
                    </th>
                    <th className="py-3 px-4 text-[10.5px] font-mono uppercase tracking-[0.14em] text-slate-600 font-semibold text-right w-32">
                      {data.labels.total}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {data.items.map((item) => (
                    <tr key={item.id} className="even:bg-slate-50/80 align-top">
                      <td className="py-3.5 px-4">
                        <div className="text-[13px] font-semibold text-slate-900">
                          {item.name}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                          {item.description}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-700 whitespace-nowrap">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-700 whitespace-nowrap">
                        {money(item.unitPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-[13px] font-semibold text-slate-900 whitespace-nowrap">
                        {money(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Summary Box */}
            <div className="mt-6 flex justify-end">
              <div className="w-80 border border-slate-200 rounded-md overflow-hidden">
                <div className="px-4 py-2.5 flex justify-between text-xs text-slate-600 bg-white">
                  <span>{data.labels.subtotal}</span>
                  <span className="font-mono font-medium text-slate-800">
                    {money(data.subtotal)}
                  </span>
                </div>
                {data.taxRatePercent > 0 && (
                  <div className="px-4 py-2.5 flex justify-between text-xs text-slate-600 border-t border-slate-100 bg-white">
                    <span>{data.taxLabel}</span>
                    <span className="font-mono font-medium text-slate-800">
                      {money(data.taxAmount)}
                    </span>
                  </div>
                )}
                <div
                  className="px-4 py-3 flex justify-between items-center text-white"
                  style={{ backgroundColor: accentColor }}
                >
                  <span className="text-xs font-mono uppercase tracking-[0.14em] font-semibold">
                    {data.labels.grandTotal}
                  </span>
                  <span className="font-mono text-lg font-bold">
                    {money(data.grandTotal)}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Formal Footer */}
      <footer className="px-12 pb-10 pt-6 border-t border-slate-200 bg-slate-50/50">
        <div className="grid grid-cols-12 gap-6 text-xs">
          <div className="col-span-5 space-y-2.5">
            {data.timeline && (
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">
                  {data.labels.timeline}
                </span>
                <span className="font-semibold text-slate-800">{data.timeline}</span>
              </div>
            )}
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">
                {data.labels.paymentTerms}
              </span>
              <span className="font-semibold text-slate-800">{data.paymentTerms}</span>
            </div>
          </div>

          <div className="col-span-7">
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1.5">
              {data.labels.termsAndNotes}
            </span>
            <ul className="space-y-1 text-slate-600 list-disc pl-4">
              {data.notes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        </div>
      </footer>
    </article>
  );
}
