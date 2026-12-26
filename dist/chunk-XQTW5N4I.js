"use client";
// src/lib/format.ts
function formatTokensShort(n) {
  return n >= 999500 ? `${Number((n / 1e6).toPrecision(3))}M` : n >= 1e3 ? `${Number((n / 1e3).toPrecision(3))}K` : `${n}`;
}
function formatTokenCount(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(2)}K`;
  return `${n}`;
}
function formatCostUsd(usd, digits = 4) {
  return usd == null ? "\u2014" : `$${usd.toFixed(digits)}`;
}
function formatPercent(percent, digits) {
  return digits > 0 && percent > 0 && percent < 0.05 ? "<0.1%" : `${percent.toFixed(digits)}%`;
}
function formatCallCount(n) {
  return `${n.toLocaleString()} ${n === 1 ? "call" : "calls"}`;
}
function formatBytes(bytes, locale = "en-US") {
  const units = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"];
  let at = 0;
  let value = Math.max(0, bytes || 0);
  while (value >= 999.5 && at < units.length - 1) {
    value /= 1e3;
    at += 1;
  }
  return new Intl.NumberFormat(locale, { style: "unit", unit: units[at], unitDisplay: at ? "short" : "long", maximumFractionDigits: value < 10 && at ? 1 : 0 }).format(value);
}

export { formatBytes, formatCallCount, formatCostUsd, formatPercent, formatTokenCount, formatTokensShort };
//# sourceMappingURL=chunk-XQTW5N4I.js.map
//# sourceMappingURL=chunk-XQTW5N4I.js.map