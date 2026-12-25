"use client";
import { useSyncExternalStore } from 'react';

// src/primitives/calendar-locale.ts
var pageLocale = () => document.documentElement.lang || navigator.language || "en";
function subscribe(onChange) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  return () => observer.disconnect();
}
function useCalendarLocale(locale) {
  const page = useSyncExternalStore(subscribe, pageLocale, () => "en");
  const tag = locale || page;
  try {
    Intl.DateTimeFormat.supportedLocalesOf(tag);
    return tag;
  } catch {
    return "en";
  }
}
function monthHeading(locale, year, month) {
  return new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", timeZone: "UTC" }).format(Date.UTC(year, month - 1, 1));
}
function weekdayInitials(locale) {
  const format = new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" });
  return Array.from({ length: 7 }, (_, day) => format.format(Date.UTC(1970, 0, 4 + day)));
}
function weekStart(locale) {
  try {
    const info = new Intl.Locale(locale);
    const first = (info.getWeekInfo?.() ?? info.weekInfo)?.firstDay;
    if (first) return first % 7;
  } catch {
  }
  return 1;
}

export { monthHeading, useCalendarLocale, weekStart, weekdayInitials };
//# sourceMappingURL=chunk-JDSCQ3PX.js.map
//# sourceMappingURL=chunk-JDSCQ3PX.js.map