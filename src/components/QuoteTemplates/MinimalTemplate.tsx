import React from "react";
import { QuoteTemplateProps, formatMoney } from "@/types/quote";

export function MinimalTemplate({ data, accentColor }: QuoteTemplateProps) {
  const money = (v: number) => formatMoney(v, data.currency, data.language);

  return (
    <article
      className="w-[794px] min-h-[1123px] bg-white text-slate-900 px-14 py-14 flex flex-col justify-between font-sans"
      style={{ boxSizing: "border-box" }}
    >
      <div>
        {/* Top Swiss Hairline + Header */}
        <div
          className="h-1 w-14 mb-8"
          style={{ backgroundColor: accentColor }}
        />

        <header className="flex items-start justify-between gap-8 pb-10 border-b border-slate-200">
          <div className="max-w-[440px]">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-slate-400 mb-2">
              {data.labels.quoteHeading}
            </p>
            <h1 className="text-[28px] font-semibold tracking-tight text-slate-950 leading-[1.18]">
              {data.projectTitle}
            </h1>
          </div>

          <div className="text-right shrink-0 space-y-1.5">
            <div className="font-mono text-sm font-semibold text-slate-900">
              {data.quoteNumber}
            </div>
            <div className="text-xs text-slate-500 space-y-0.5">
              <div>
                <span className="text-slate-400">{data.labels.issueDate}: </span>
                <span className="font-mono text-slate-700">{data.issueDate}</span>
              </div>
              <div>
                <span className="text-slate-400">{data.labels.validUntil}: </span>
                <span className="font-mono text-slate-700">{data.validUntil}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Parties Grid */}
        <section className="grid grid-cols-2 gap-10 py-8 border-b border-slate-200">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-slate-400 mb-2">
              {data.labels.preparedBy}
            </p>
            <p className="text-sm font-semibold text-slate-900">{data.sender.name}</p>
            {data.sender.roleOrTagline && (
              <p className="text-xs text-slate-500 mt-0.5">{data.sender.roleOrTagline}</p>
            )}
            <div className="text-xs text-slate-500 mt-2 space-y-0.5">
              {data.sender.email && <p>{data.sender.email}</p>}
              {data.sender.phone && <p>{data.sender.phone}</p>}
              {data.sender.address && <p>{data.sender.address}</p>}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-slate-400 mb-2">
              {data.labels.preparedFor}
            </p>
            <p className="text-sm font-semibold text-slate-900">{data.client.name}</p>
            {data.client.company && (
              <p className="text-xs text-slate-600 mt-0.5">{data.client.company}</p>
            )}
            {data.client.email && (
              <p className="text-xs text-slate-500 mt-2">{data.client.email}</p>
            )}
          </div>
        </section>

        {/* Executive Summary */}
        <section className="py-7 border-b border-slate-200">
          <p className="text-[13.5px] leading-relaxed text-slate-600">
            {data.executiveSummary}
          </p>
        </section>

        {/* Line Items Table */}
        <section className="pt-8">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-900">
                <th className="pb-3 text-[10px] font-mono uppercase tracking-[0.16em] text-slate-500 font-medium">
                  {data.labels.description}
                </th>
                <th className="pb-3 text-[10px] font-mono uppercase tracking-[0.16em] text-slate-500 font-medium text-right w-24">
                  {data.labels.qty}
                </th>
                <th className="pb-3 text-[10px] font-mono uppercase tracking-[0.16em] text-slate-500 font-medium text-right w-28">
                  {data.labels.unitPrice}
                </th>
                <th className="pb-3 text-[10px] font-mono uppercase tracking-[0.16em] text-slate-500 font-medium text-right w-32">
                  {data.labels.total}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.items.map((item) => (
                <tr key={item.id} className="align-top">
                  <td className="py-4 pr-6">
                    <div className="text-[13.5px] font-medium text-slate-900">
                      {item.name}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {item.description}
                    </div>
                  </td>
                  <td className="py-4 text-right font-mono text-xs text-slate-600 whitespace-nowrap">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="py-4 text-right font-mono text-xs text-slate-600 whitespace-nowrap">
                    {money(item.unitPrice)}
                  </td>
                  <td className="py-4 text-right font-mono text-[13px] font-medium text-slate-900 whitespace-nowrap">
                    {money(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="mt-6 pt-5 border-t border-slate-200 flex justify-end">
            <div className="w-72 space-y-2">
              <div className="flex justify-between text-xs text-slate-500">
                <span>{data.labels.subtotal}</span>
                <span className="font-mono text-slate-700">{money(data.subtotal)}</span>
              </div>
              {data.taxRatePercent > 0 && (
                <div className="flex justify-between text-xs text-slate-500">
                  <span>{data.taxLabel}</span>
                  <span className="font-mono text-slate-700">{money(data.taxAmount)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-3 border-t border-slate-900">
                <span className="text-xs font-mono uppercase tracking-[0.14em] text-slate-900 font-semibold">
                  {data.labels.grandTotal}
                </span>
                <span
                  className="font-mono text-xl font-semibold tracking-tight"
                  style={{ color: accentColor }}
                >
                  {money(data.grandTotal)}
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Footer: Terms & Notes */}
      <footer className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-12 gap-8 text-xs">
        <div className="col-span-5 space-y-3">
          {data.timeline && (
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400">
                {data.labels.timeline}
              </p>
              <p className="text-slate-700 mt-1 font-medium">{data.timeline}</p>
            </div>
          )}
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400">
              {data.labels.paymentTerms}
            </p>
            <p className="text-slate-700 mt-1 font-medium">{data.paymentTerms}</p>
          </div>
        </div>

        <div className="col-span-7">
          <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 mb-2">
            {data.labels.termsAndNotes}
          </p>
          <ul className="space-y-1.5 text-slate-500 leading-relaxed">
            {data.notes.map((note, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="text-slate-300 select-none">—</span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </article>
  );
}
