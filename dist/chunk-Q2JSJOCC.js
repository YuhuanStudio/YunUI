"use client";
// src/lib/format-date.ts
var DEFAULT_LOCALE = "en-US";
function toDate(input) {
  return input instanceof Date ? input : new Date(input);
}
var zoneOf = (input) => typeof input === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input) ? { timeZone: "UTC" } : null;
function formatDate(input, locale = DEFAULT_LOCALE) {
  return toDate(input).toLocaleDateString(locale, {
    ...zoneOf(input),
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}
function formatDateTime(input, locale = DEFAULT_LOCALE) {
  return toDate(input).toLocaleString(locale, {
    ...zoneOf(input),
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}
function formatShortDate(input, locale = DEFAULT_LOCALE) {
  return toDate(input).toLocaleDateString(locale, {
    ...zoneOf(input),
    month: "short",
    day: "numeric"
  });
}
function formatLongDate(input, locale = DEFAULT_LOCALE) {
  return toDate(input).toLocaleDateString(locale, {
    ...zoneOf(input),
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}
function formatRelativeTime(input, { locale = DEFAULT_LOCALE, now = Date.now(), style = "long" } = {}) {
  const seconds = (toDate(input).getTime() - now) / 1e3;
  if (Number.isNaN(seconds)) return "";
  const size = Math.abs(seconds);
  const key = `${locale}|${style}`;
  let words = relative.get(key);
  if (!words) relative.set(key, words = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style }));
  if (size < 45) return words.format(0, "second");
  const [unit, length] = STEPS.find(([, length2, below]) => size < below * length2) ?? STEPS[STEPS.length - 1];
  return words.format(Math.sign(seconds) * Math.max(1, Math.round(size / length)), unit);
}
var relative = /* @__PURE__ */ new Map();
var DAY = 86400;
var STEPS = [
  ["minute", 60, 45],
  ["hour", 3600, 22],
  ["day", DAY, 6],
  ["week", 7 * DAY, 4],
  ["month", 30.44 * DAY, 11],
  ["year", 365.25 * DAY, Infinity]
];

export { formatDate, formatDateTime, formatLongDate, formatRelativeTime, formatShortDate };
//# sourceMappingURL=chunk-Q2JSJOCC.js.map
//# sourceMappingURL=chunk-Q2JSJOCC.js.map