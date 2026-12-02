/**
 * Lightweight, strict HTML & CSS sanitizer for AI-generated quote documents.
 * Strips executable scripts, event handlers, external resource imports, and dangerous URIs
 * while preserving safe semantic HTML, inline <svg> elements, and layout CSS.
 */

export function sanitizeQuoteHtml(rawHtml: string): string {
  if (!rawHtml) return "";

  return (
    rawHtml
      // Remove dangerous tags and their contents
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
      .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, "")
      .replace(/<embed\b[^>]*>/gi, "")
      .replace(/<link\b[^>]*>/gi, "")
      .replace(/<meta\b[^>]*>/gi, "")
      // Remove inline event handlers (onclick, onload, onerror, etc.)
      .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      // Neutralize javascript: and data:text/html URIs
      .replace(/(href|src|xlink:href)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"')
      .replace(/(href|src|xlink:href)\s*=\s*(["'])\s*data:text\/html[^"']*\2/gi, '$1="#"')
  );
}

export function sanitizeQuoteCss(rawCss: string): string {
  if (!rawCss) return "";

  return (
    rawCss
      // Prevent external CSS imports or @charset injection
      .replace(/@import\b[^;]*;?/gi, "")
      // Remove expression() and url(javascript:...)
      .replace(/expression\s*\([^)]*\)/gi, "")
      .replace(/url\s*\(\s*["']?\s*javascript:[^)]*\)/gi, "")
      // Strip </style> breakouts
      .replace(/<\/style>/gi, "")
  );
}
