"use client";
// src/lib/format.ts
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

export { formatCallCount, formatCostUsd, formatPercent, formatTokenCount };
//# sourceMappingURL=chunk-K5PRM5JO.js.map
//# sourceMappingURL=chunk-K5PRM5JO.js.map