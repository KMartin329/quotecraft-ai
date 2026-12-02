import React from "react";
import { QuoteTemplateProps, formatMoney } from "@/types/quote";

export function ModernTemplate({ data, accentColor }: QuoteTemplateProps) {
  const money = (v: number) => formatMoney(v, data.currency, data.language);
  const softTint = `${accentColor}12`;
  const borderTint = `${accentColor}30`;

  return (
    <article
      className="w-[794px] min-h-[1123px] bg-white text-slate-900 p-10 flex flex-col justify-between font-sans"
      style={{ boxSizing: "border-box" }}
    >
      <div>
        {/* Subtle Tinted Studio Header Card */}
        <header
          className="rounded-2xl p-8 mb-8 border"
          style={{
            backgroundColor: softTint,
            borderColor: borderTint,
          }}
        >
          <div className="flex items-center justify-between gap-4 mb-5">
            <span
              className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-wider text-white"
              style={{ backgroundColor: accentColor }}
            >
              {data.labels.quoteHeading} · {data.quoteNumber}
            </span>

            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span className="bg-white/80 backdrop-blur-xs px-2.5 py-1 rounded-full border border-slate-200/80 font-mono text-[11px]">
                {data.labels.issueDate}: {data.issueDate}
              </span>
              <span className="bg-white/80 backdrop-blur-xs px-2.5 py-1 rounded-full border border-slate-200/80 font-mono text-[11px]">
                {data.labels.validUntil}: {data.validUntil}
              </span>
            </div>
          </div>

          <h1 className="text-[28px] font-bold tracking-tight text-slate-950 leading-tight mb-3">
            {data.projectTitle}
          </h1>
          <p className="text-[13.5px] leading-relaxed text-slate-600 max-w-[620px]">
            {data.executiveSummary}
          </p>
        </header>

        {/* Sender & Client Pill Cards */}
        <section className="grid grid-cols-2 gap-4 mb-8">
          <div className="rounded-xl border border-slate-200/90 p-5 bg-slate-50/50">
            <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 mb-1.5">
              {data.labels.preparedBy}
            </p>
            <p className="text-sm font-semibold text-slate-900">{data.sender.name}</p>
            {data.sender.roleOrTagline && (
              <p className="text-xs font-medium mt-0.5" style={{ color: accentColor }}>
                {data.sender.roleOrTagline}
              </p>
            )}
            <div className="text-xs text-slate-500 mt-2 space-y-0.5">
              {data.sender.email && <p>{data.sender.email}</p>}
              {data.sender.phone && <p>{data.sender.phone}</p>}
              {data.sender.address && <p>{data.sender.address}</p>}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/90 p-5 bg-slate-50/50">
            <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 mb-1.5">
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

        {/* Deliverables Table */}
        <section className="mb-8">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b-2 border-slate-200">
                <th className="pb-3 text-[10.5px] font-mono uppercase tracking-[0.14em] text-slate-400 font-semibold">
                  {data.labels.description}
                </th>
                <th className="pb-3 text-[10.5px] font-mono uppercase tracking-[0.14em] text-slate-400 font-semibold text-right w-24">
                  {data.labels.qty}
                </th>
                <th className="pb-3 text-[10.5px] font-mono uppercase tracking-[0.14em] text-slate-400 font-semibold text-right w-28">
                  {data.labels.unitPrice}
                </th>
                <th className="pb-3 text-[10.5px] font-mono uppercase tracking-[0.14em] text-slate-400 font-semibold text-right w-32">
                  {data.labels.total}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.items.map((item) => (
                <tr key={item.id} className="align-top">
                  <td className="py-4 pr-6">
                    <div className="text-[13.5px] font-semibold text-slate-900">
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
                  <td className="py-4 text-right font-mono text-[13.5px] font-semibold text-slate-900 whitespace-nowrap">
                    {money(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Clean Summary Card */}
        <section className="flex justify-end">
          <div
            className="w-80 rounded-2xl p-5 border"
            style={{
              backgroundColor: softTint,
              borderColor: borderTint,
            }}
          >
            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>{data.labels.subtotal}</span>
                <span className="font-mono font-medium text-slate-900">
                  {money(data.subtotal)}
                </span>
              </div>
              {data.taxRatePercent > 0 && (
                <div className="flex justify-between">
                  <span>{data.taxLabel}</span>
                  <span className="font-mono font-medium text-slate-900">
                    {money(data.taxAmount)}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3.5 border-t border-slate-900/10 flex justify-between items-baseline">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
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
        </section>
      </div>

      {/* Footer */}
      <footer className="mt-10 pt-6 border-t border-slate-200 grid grid-cols-12 gap-6 text-xs">
        <div className="col-span-5 space-y-2.5">
          {data.timeline && (
            <div className="inline-flex flex-col bg-slate-100 rounded-lg px-3 py-2 w-full">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                {data.labels.timeline}
              </span>
              <span className="font-semibold text-slate-800 mt-0.5">{data.timeline}</span>
            </div>
          )}
          <div className="inline-flex flex-col bg-slate-100 rounded-lg px-3 py-2 w-full">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              {data.labels.paymentTerms}
            </span>
            <span className="font-semibold text-slate-800 mt-0.5">{data.paymentTerms}</span>
          </div>
        </div>

        <div className="col-span-7 pl-2">
          <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-2">
            {data.labels.termsAndNotes}
          </p>
          <ul className="space-y-1.5 text-slate-600">
            {data.notes.map((note, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span
                  className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: accentColor }}
                />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </article>
  );
}
