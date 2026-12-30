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
function formatBytes(bytes, locale = "en-US", { base = 1e3, digits } = {}) {
  const units = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"];
  let at = 0;
  let value = Math.max(0, bytes || 0);
  while (value >= base - 0.5 && at < units.length - 1) {
    value /= base;
    at += 1;
  }
  const text = new Intl.NumberFormat(locale, { style: "unit", unit: units[at], unitDisplay: at ? "short" : "long", minimumFractionDigits: digits, maximumFractionDigits: digits ?? (value < 10 && at ? 1 : 0) }).format(value);
  return base === 1024 ? text.replace("kB", "KB") : text;
}
function formatDuration(ms, locale = "en-US", { digits } = {}) {
  const total = Math.max(0, Math.round(ms || 0));
  const minute = 6e4 - 500 / 10 ** (digits ?? 1);
  const fixed = total < minute ? digits : void 0;
  const say = (value, unit) => new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "narrow", minimumFractionDigits: fixed, maximumFractionDigits: fixed ?? (unit === "second" ? 1 : 0) }).format(value);
  const alone = (text) => text.replace(/(\d)(?=[a-z])/i, "$1 ");
  if (total < 1e3) return alone(say(total, "millisecond"));
  if (total < minute) return alone(say(total / 1e3, "second"));
  const hours = total >= 3599500;
  const small = Math.round(total / (hours ? 6e4 : 1e3));
  const parts = [say(Math.floor(small / 60), hours ? "hour" : "minute")];
  if (small % 60) parts.push(say(small % 60, hours ? "minute" : "second"));
  return parts.join(/\s|[a-z]$/i.test(parts[0]) ? " " : "");
}

export { formatBytes, formatCallCount, formatCostUsd, formatDuration, formatPercent, formatTokenCount, formatTokensShort };
//# sourceMappingURL=chunk-NZXBMZJ3.js.map
//# sourceMappingURL=chunk-NZXBMZJ3.js.map