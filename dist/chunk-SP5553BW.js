"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { jsxs, jsx } from 'react/jsx-runtime';

var TONE_VAR = {
  accent: "var(--color-accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  info: "var(--info)",
  neutral: "var(--color-muted-foreground)"
};
var markColor = (m) => m.color ?? (m.tone ? TONE_VAR[m.tone] : "var(--color-foreground)");
var segColor = (s) => s.color ?? TONE_VAR[s.tone ?? "accent"];
function SegmentedBar({
  segments,
  total,
  marks,
  height = 8,
  legend = false,
  formatValue,
  label,
  className
}) {
  const sum = segments.reduce((a, s) => a + Math.max(0, s.value), 0);
  const axis = total ?? (sum || 1);
  return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col gap-2", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "relative w-full", children: [
      /* @__PURE__ */ jsx(
        "div",
        {
          className: "flex w-full overflow-hidden rounded-full bg-muted",
          style: { height },
          role: label ? "img" : void 0,
          "aria-label": label,
          children: segments.map((s, i) => {
            const w = Math.max(0, s.value) / axis * 100;
            if (w <= 0) return null;
            return /* @__PURE__ */ jsx(
              "div",
              {
                className: "yunui-bar-fill h-full transition-[width] duration-(--dur-slow) first:rounded-l-full last:rounded-r-full",
                style: { width: `${w}%`, backgroundColor: segColor(s) },
                title: typeof s.label === "string" ? s.label : void 0
              },
              i
            );
          })
        }
      ),
      (marks ?? []).map((m, i) => {
        if (!Number.isFinite(m.value)) return null;
        const pos = Math.min(100, Math.max(0, m.value / axis * 100));
        return /* @__PURE__ */ jsx(
          "span",
          {
            "aria-hidden": true,
            "data-bar-mark": "",
            title: typeof m.label === "string" ? m.label : void 0,
            className: "pointer-events-auto absolute -top-0.5 -bottom-0.5 w-0.5 -translate-x-1/2 rounded-full",
            style: { left: `${pos}%`, backgroundColor: markColor(m) }
          },
          i
        );
      })
    ] }),
    legend && /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-x-4 gap-y-1", children: [
      segments.map((s, i) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 text-xs text-muted-foreground", children: [
        /* @__PURE__ */ jsx(
          "span",
          {
            className: "h-2 w-2 shrink-0 rounded-full",
            style: { backgroundColor: segColor(s) }
          }
        ),
        s.label != null && /* @__PURE__ */ jsx("span", { children: s.label }),
        /* @__PURE__ */ jsx("span", { className: "yunui-legend-value font-medium tabular-nums text-foreground/80", children: formatValue ? formatValue(s.value) : s.value })
      ] }, i)),
      (marks ?? []).map(
        (m, i) => m.label != null && Number.isFinite(m.value) ? /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 text-xs text-muted-foreground", children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              "aria-hidden": true,
              className: "h-2.5 w-0.5 shrink-0 rounded-full",
              style: { backgroundColor: markColor(m) }
            }
          ),
          /* @__PURE__ */ jsx("span", { children: m.label }),
          /* @__PURE__ */ jsx("span", { className: "font-medium tabular-nums text-foreground/80", children: formatValue ? formatValue(m.value) : m.value })
        ] }, `m${i}`) : null
      )
    ] })
  ] });
}

export { SegmentedBar };
//# sourceMappingURL=chunk-SP5553BW.js.map
//# sourceMappingURL=chunk-SP5553BW.js.map