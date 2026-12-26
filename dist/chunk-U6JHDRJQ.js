"use client";
import { watchTime } from './chunk-E5PTLOZQ.js';
import { formatRelativeTime } from './chunk-CUHJ75UZ.js';
import { useIsomorphicLayoutEffect } from './chunk-BOTAN3QO.js';
import { useRef } from 'react';
import { jsx } from 'react/jsx-runtime';

function RelativeTime({ date, locale, format = "long", title, ...props }) {
  const ref = useRef(null);
  const value = new Date(date);
  const known = !Number.isNaN(value.getTime());
  const paint = useRef(() => {
  });
  paint.current = () => {
    const el = ref.current;
    if (!el?.firstChild) return;
    const lang = locale || document.documentElement.lang || navigator.language || "en-US";
    const words = formatRelativeTime(value, { locale: lang, style: format });
    if (el.firstChild.nodeValue !== words) el.firstChild.nodeValue = words;
    if (title === void 0) {
      const full = value.toLocaleString(lang, { dateStyle: "full", timeStyle: "short" });
      if (el.title !== full) el.title = full;
    }
  };
  useIsomorphicLayoutEffect(() => {
    if (known && ref.current) return watchTime(ref.current, () => paint.current());
  }, [known]);
  useIsomorphicLayoutEffect(() => {
    if (known) paint.current();
  });
  if (!known) return null;
  return /* @__PURE__ */ jsx("time", { ref, dateTime: value.toISOString(), title, ...props, children: value.toLocaleDateString(locale ?? "en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }) });
}

export { RelativeTime };
//# sourceMappingURL=chunk-U6JHDRJQ.js.map
//# sourceMappingURL=chunk-U6JHDRJQ.js.map