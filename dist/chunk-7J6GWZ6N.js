"use client";
import { trackClass, ChartLegend, Swatch, TONE_VAR } from './chunk-PLUI3HHB.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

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
          className: cn("flex w-full overflow-hidden rounded-full", trackClass),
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
    legend && /* @__PURE__ */ jsx(
      ChartLegend,
      {
        items: [
          ...segments.map((s, i) => ({
            key: `s${i}`,
            label: s.label,
            mark: /* @__PURE__ */ jsx(Swatch, { shape: "square", color: segColor(s) }),
            value: formatValue ? formatValue(s.value) : s.value
          })),
          ...(marks ?? []).flatMap(
            (m, i) => m.label != null && Number.isFinite(m.value) ? [{ key: `m${i}`, label: m.label, mark: /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "h-2.5 w-0.5 shrink-0 rounded-full", style: { backgroundColor: markColor(m) } }), value: formatValue ? formatValue(m.value) : m.value }] : []
          )
        ]
      }
    )
  ] });
}

export { SegmentedBar };
//# sourceMappingURL=chunk-7J6GWZ6N.js.map
//# sourceMappingURL=chunk-7J6GWZ6N.js.map