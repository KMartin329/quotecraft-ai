import { QuoteData, formatMoney } from "@/types/quote";
import { sanitizeQuoteCss, sanitizeQuoteHtml } from "@/lib/sanitize-html";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildItemsTableHtml(quote: QuoteData): string {
  const money = (v: number) => escapeHtml(formatMoney(v, quote.currency, quote.language));

  const rows = quote.items
    .map(
      (item) => `
      <tr class="qc-item-row">
        <td class="qc-item-cell-desc">
          <div class="qc-item-name">${escapeHtml(item.name)}</div>
          ${
            item.description
              ? `<div class="qc-item-desc">${escapeHtml(item.description)}</div>`
              : ""
          }
        </td>
        <td class="qc-item-cell-num qc-mono">${escapeHtml(String(item.quantity))} ${escapeHtml(item.unit)}</td>
        <td class="qc-item-cell-num qc-mono">${money(item.unitPrice)}</td>
        <td class="qc-item-cell-num qc-mono qc-item-total">${money(item.lineTotal)}</td>
      </tr>`
    )
    .join("");

  return `<table class="qc-items-table">
    <thead>
      <tr>
        <th class="qc-th-desc">${escapeHtml(quote.labels.description)}</th>
        <th class="qc-th-num" style="width:92px;">${escapeHtml(quote.labels.qty)}</th>
        <th class="qc-th-num" style="width:112px;">${escapeHtml(quote.labels.unitPrice)}</th>
        <th class="qc-th-num" style="width:124px;">${escapeHtml(quote.labels.total)}</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function buildNotesListHtml(quote: QuoteData): string {
  if (!quote.notes || quote.notes.length === 0) return "";
  const items = quote.notes
    .filter((n) => n.trim().length > 0)
    .map((note) => `<li>${escapeHtml(note)}</li>`)
    .join("");
  return `<ul class="qc-notes-list">${items}</ul>`;
}

/**
 * Hydrates an AI-generated bespoke HTML/CSS design with live QuoteData values.
 * Ensures that inline edits (title, parties, line items, notes, totals, tax)
 * update the rendered AI design deterministically with zero desync.
 */
export function hydrateCustomDesign(
  quote: QuoteData
): { html: string; css: string } | null {
  if (!quote.customDesign) return null;

  const subtotalStr = escapeHtml(formatMoney(quote.subtotal, quote.currency, quote.language));
  const taxStr = escapeHtml(formatMoney(quote.taxAmount, quote.currency, quote.language));
  const grandStr = escapeHtml(formatMoney(quote.grandTotal, quote.currency, quote.language));

  const senderContactParts = [
    quote.sender.email,
    quote.sender.phone,
    quote.sender.address,
  ].filter(Boolean);

  const tokens: Record<string, string> = {
    "{{QUOTE_HEADING}}": escapeHtml(quote.labels.quoteHeading),
    "{{QUOTE_NUMBER}}": escapeHtml(quote.quoteNumber),
    "{{ISSUE_DATE}}": escapeHtml(quote.issueDate),
    "{{VALID_UNTIL}}": escapeHtml(quote.validUntil),
    "{{PROJECT_TITLE}}": escapeHtml(quote.projectTitle),
    "{{EXECUTIVE_SUMMARY}}": escapeHtml(quote.executiveSummary),
    "{{SENDER_NAME}}": escapeHtml(quote.sender.name),
    "{{SENDER_TAGLINE}}": escapeHtml(quote.sender.roleOrTagline || ""),
    "{{SENDER_CONTACT}}": escapeHtml(senderContactParts.join(" · ")),
    "{{CLIENT_NAME}}": escapeHtml(quote.client.name),
    "{{CLIENT_COMPANY}}": escapeHtml(quote.client.company || ""),
    "{{CLIENT_EMAIL}}": escapeHtml(quote.client.email || ""),
    "{{ITEMS_TABLE}}": buildItemsTableHtml(quote),
    "{{SUBTOTAL}}": subtotalStr,
    "{{TAX_LABEL}}": escapeHtml(quote.taxLabel),
    "{{TAX_AMOUNT}}": quote.taxRatePercent > 0 ? taxStr : escapeHtml(formatMoney(0, quote.currency, quote.language)),
    "{{GRAND_TOTAL}}": grandStr,
    "{{TIMELINE}}": escapeHtml(quote.timeline || ""),
    "{{PAYMENT_TERMS}}": escapeHtml(quote.paymentTerms),
    "{{NOTES_LIST}}": buildNotesListHtml(quote),
  };

  let safeHtml = sanitizeQuoteHtml(quote.customDesign.html);
  for (const [token, replacement] of Object.entries(tokens)) {
    safeHtml = safeHtml.split(token).join(replacement);
  }

  const baseSafetyCss = `
    .qc-doc .qc-items-table { width: 100%; border-collapse: collapse; }
    .qc-doc .qc-th-num, .qc-doc .qc-item-cell-num { text-align: right; }
    .qc-doc .qc-item-row { break-inside: avoid; page-break-inside: avoid; }
    .qc-doc .qc-mono { font-family: var(--font-jetbrains-mono), monospace; white-space: nowrap; }
    .qc-doc .qc-item-total { font-weight: 600; }
  `;

  const safeCss = `${baseSafetyCss}\n${sanitizeQuoteCss(quote.customDesign.css)}`;

  return { html: safeHtml, css: safeCss };
}
