"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { jsxs, jsx } from 'react/jsx-runtime';

var TONE_COLOR = {
  neutral: "var(--text-primary)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)"
};
var clampStyle = (lines) => ({
  display: "-webkit-box",
  WebkitBoxOrient: "vertical",
  WebkitLineClamp: Math.max(1, Math.floor(lines)),
  overflow: "hidden"
});
function DetailRow({ label, value, tone = "neutral", mono = true, maxLines = 3, title, className }) {
  const fullText = title ?? (typeof value === "string" || typeof value === "number" ? String(value) : void 0);
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "detail-row", "data-tone": tone, className: cn("flex items-baseline gap-3", className), children: [
    /* @__PURE__ */ jsx("dt", { className: "shrink-0 whitespace-nowrap text-[0.8125rem] leading-snug text-(--text-tertiary)", children: label }),
    /* @__PURE__ */ jsx(
      "dd",
      {
        title: fullText,
        className: cn(
          "yunui-fine-print m-0 min-w-0 flex-1 break-words text-right text-[11px] leading-snug",
          mono && "font-mono font-medium tabular-nums"
        ),
        style: { ...clampStyle(maxLines), color: TONE_COLOR[tone] },
        children: value
      }
    )
  ] });
}
function DetailList({ children, ariaLabel, className }) {
  return /* @__PURE__ */ jsx("dl", { "data-yunui": "detail-list", "aria-label": ariaLabel, className: cn("m-0 flex flex-col gap-2", className), children });
}
function Figure({ label, value, unit, className }) {
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "figure", className: cn("flex min-w-0 flex-col gap-0.5", className), children: [
    /* @__PURE__ */ jsx("span", { className: "text-[0.8125rem] leading-snug text-(--text-tertiary)", children: label }),
    /* @__PURE__ */ jsxs("span", { className: "flex items-baseline gap-1", children: [
      /* @__PURE__ */ jsx("span", { className: "font-mono text-sm font-medium leading-tight tabular-nums text-(--text-primary)", children: value }),
      unit != null ? /* @__PURE__ */ jsx("span", { className: "yunui-fine-print text-[11px] text-(--text-tertiary)", children: unit }) : null
    ] })
  ] });
}

export { DetailList, DetailRow, Figure };
//# sourceMappingURL=chunk-AXYLDC46.js.map
//# sourceMappingURL=chunk-AXYLDC46.js.map