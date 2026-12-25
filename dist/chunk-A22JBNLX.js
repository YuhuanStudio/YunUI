"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

var TONE_COLOR = {
  neutral: void 0,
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
    /* @__PURE__ */ jsx("dt", { title: typeof label === "string" ? label : void 0, className: "max-w-[60%] shrink-0 truncate text-ui leading-snug text-muted-foreground", children: label }),
    /* @__PURE__ */ jsx(
      "dd",
      {
        title: fullText,
        className: cn(
          "yunui-fine-print m-0 min-w-0 flex-1 [overflow-wrap:anywhere] text-right text-2xs leading-snug text-foreground",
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
    /* @__PURE__ */ jsx("span", { className: "text-ui leading-snug text-muted-foreground", children: label }),
    /* @__PURE__ */ jsxs("span", { className: "flex items-baseline gap-1", children: [
      /* @__PURE__ */ jsx("span", { className: "font-mono text-sm font-medium leading-tight tabular-nums text-foreground", children: value }),
      unit != null ? /* @__PURE__ */ jsx("span", { className: "yunui-fine-print text-2xs text-muted-foreground", children: unit }) : null
    ] })
  ] });
}

export { DetailList, DetailRow, Figure };
//# sourceMappingURL=chunk-A22JBNLX.js.map
//# sourceMappingURL=chunk-A22JBNLX.js.map