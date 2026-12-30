"use client";
import { CopyButton } from './chunk-TS22IFHV.js';
import { TextAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useState, useRef, useEffect } from 'react';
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
function useClamped(open, value) {
  const ref = useRef(null);
  const [clamped, setClamped] = useState(false);
  const changed = typeof value === "object" ? null : value;
  useEffect(() => {
    const node = ref.current;
    if (!node || open) return;
    const measure = () => setClamped(node.scrollHeight - node.clientHeight > 1);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [open, changed]);
  return [ref, clamped];
}
function DetailRow({ label, value, tone = "neutral", mono = true, maxLines = 3, title, labels, copyValue, className }) {
  const fullText = title ?? (typeof value === "string" || typeof value === "number" ? String(value) : void 0);
  const [open, setOpen] = useState(false);
  const [ref, clamped] = useClamped(open, value);
  return (
    // Wrapping is what moves a long value under its caption: beside it, it is pushed to the right.
    /* @__PURE__ */ jsxs("div", { "data-yunui": "detail-row", "data-tone": tone, className: cn("flex flex-wrap items-baseline gap-x-3 gap-y-0.5", className), children: [
      /* @__PURE__ */ jsx("dt", { title: typeof label === "string" ? label : void 0, className: "max-w-[60%] shrink-0 truncate text-ui leading-snug text-muted-foreground", children: label }),
      /* @__PURE__ */ jsx(
        "dd",
        {
          ref,
          title: fullText,
          className: cn("yunui-fine-print m-0 ml-auto min-w-0 max-w-full [overflow-wrap:anywhere] text-2xs leading-snug text-foreground", mono && "font-mono font-medium tabular-nums", (clamped || open) && "order-2 basis-full"),
          style: { ...open ? { display: "block" } : clampStyle(maxLines), color: TONE_COLOR[tone] },
          children: value
        }
      ),
      copyValue !== void 0 && /* @__PURE__ */ jsx("dd", { className: cn("m-0 -my-[3px] -ml-2 flex self-start", (clamped || open) && "order-1 ml-auto"), children: /* @__PURE__ */ jsx(CopyButton, { iconOnly: true, value: copyValue, labels }) }),
      (clamped || open) && /* @__PURE__ */ jsx("dd", { className: cn("order-1 -my-1 m-0 self-baseline", copyValue === void 0 && "ml-auto"), children: /* @__PURE__ */ jsx(TextAction, { "aria-expanded": open, onClick: () => setOpen(!open), className: "-mr-2 text-foreground", children: open ? labels?.showLess ?? "Show less" : labels?.showAll ?? "Show all" }) })
    ] })
  );
}
function DetailList({ children, ariaLabel, className }) {
  return /* @__PURE__ */ jsx("dl", { "data-yunui": "detail-list", "aria-label": ariaLabel, className: cn("m-0 flex flex-col gap-2", className), children });
}
function Figure({ label, value, unit, hint, className }) {
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "figure", className: cn("flex min-w-0 flex-col gap-0.5", className), children: [
    /* @__PURE__ */ jsx("span", { className: "text-ui leading-snug text-muted-foreground", children: label }),
    /* @__PURE__ */ jsxs("span", { className: "flex items-baseline gap-1", children: [
      /* @__PURE__ */ jsx("span", { className: "font-mono text-sm font-medium leading-tight tabular-nums text-foreground", children: value }),
      unit != null ? /* @__PURE__ */ jsx("span", { className: "yunui-fine-print text-2xs text-muted-foreground", children: unit }) : null
    ] }),
    hint !== void 0 && /* @__PURE__ */ jsx("span", { "data-yunui": "figure-hint", className: "yunui-fine-print min-h-[1lh] text-2xs leading-snug text-muted-foreground", children: hint })
  ] });
}

export { DetailList, DetailRow, Figure };
//# sourceMappingURL=chunk-V37YT575.js.map
//# sourceMappingURL=chunk-V37YT575.js.map