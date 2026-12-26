"use client";
// src/lib/time.ts
var pad = (n) => String(n).padStart(2, "0");
var minutesOf = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
var timeOf = (minutes) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
var snap = (minutes, step) => Math.max(0, Math.min(Math.floor(1439 / step) * step, Math.round(minutes / step) * step));
function uses12h(locale) {
  const cycle = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hourCycle;
  return cycle === "h12" || cycle === "h11";
}
function formatTime(time, locale, twelve) {
  return new Intl.DateTimeFormat(locale, { hour: twelve ? "numeric" : "2-digit", minute: "2-digit", hourCycle: twelve ? "h12" : "h23", timeZone: "UTC" }).format(minutesOf(time) * 6e4);
}
function dayPeriods(locale) {
  const format = new Intl.DateTimeFormat(locale, { hour: "numeric", hourCycle: "h12", timeZone: "UTC" });
  const word = (hour) => format.formatToParts(hour * 36e5).find((part) => part.type === "dayPeriod")?.value.toLowerCase() ?? "";
  const morning = [word(1), word(9), "a.m.", "am", "a"];
  const evening = [word(13), word(21), "p.m.", "pm", "p"];
  return [morning.filter(Boolean), evening.filter(Boolean)];
}
function parseTime(text, locale) {
  let rest = text.normalize("NFKC").toLowerCase().trim();
  let half;
  const [morning, evening] = dayPeriods(locale);
  for (const [name, words] of [["pm", evening], ["am", morning]]) {
    const found = [...words].sort((a, b) => b.length - a.length).find((word) => rest.startsWith(word) || rest.endsWith(word));
    if (!found || half) continue;
    half = name;
    rest = (rest.startsWith(found) ? rest.slice(found.length) : rest.slice(0, -found.length)).trim();
  }
  const match = /^(\d{1,2})\s*[:.h]\s*(\d{2})$/.exec(rest) ?? /^(\d{1,2}?)(\d{2})$/.exec(rest) ?? /^(\d{1,2})$/.exec(rest);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2] ?? 0);
  if (half) {
    if (hour < 1 || hour > 12) return null;
    hour = hour % 12 + (half === "pm" ? 12 : 0);
  }
  return hour < 24 && minute < 60 ? hour * 60 + minute : null;
}

export { formatTime, minutesOf, parseTime, snap, timeOf, uses12h };
//# sourceMappingURL=chunk-TKXKJNYH.js.map
//# sourceMappingURL=chunk-TKXKJNYH.js.map