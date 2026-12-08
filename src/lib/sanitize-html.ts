/**
 * Strict sanitizer for AI-generated inline SVGs and optional HTML fragments.
 * Strips executable scripts, event handlers, foreignObject, external imports, and dangerous URIs.
 */

export function sanitizeQuoteHtml(rawHtml: string): string {
  if (!rawHtml) return "";

  return rawHtml
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, "")
    .replace(/<foreignObject\b[^<]*(?:(?!<\/foreignObject>)<[^<]*)*<\/foreignObject>/gi, "")
    .replace(/<embed\b[^>]*>/gi, "")
    .replace(/<link\b[^>]*>/gi, "")
    .replace(/<meta\b[^>]*>/gi, "")
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src|xlink:href)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"')
    .replace(/(href|src|xlink:href)\s*=\s*(["'])\s*data:text\/html[^"']*\2/gi, '$1="#"');
}

export function sanitizeSvg(rawSvg: string): string {
  if (!rawSvg) return "";
  const cleaned = sanitizeQuoteHtml(rawSvg).trim();
  const match = cleaned.match(/<svg[\s\S]*?<\/svg>/i);
  return match ? match[0] : "";
}

export function sanitizeQuoteCss(rawCss: string): string {
  if (!rawCss) return "";

  return rawCss
    .replace(/@import\b[^;]*;?/gi, "")
    .replace(/expression\s*\([^)]*\)/gi, "")
    .replace(/url\s*\(\s*["']?\s*javascript:[^)]*\)/gi, "")
    .replace(/<\/style>/gi, "");
}
