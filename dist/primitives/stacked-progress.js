"use client";
import { jsx } from 'react/jsx-runtime';
import { cn } from '../lib/cn.js';

const TONE = {
  accent: "var(--color-accent, var(--text-primary))",
  info: "var(--info)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  neutral: "var(--color-muted-foreground)"
};
const clamp01 = (n) => Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
function stackedFractions(segments, total) {
  if (!(total > 0)) return segments.map(() => 0);
  let left = 1;
  return segments.map((s) => {
    const f = Math.min(left, clamp01(s.value / total));
    left -= f;
    return f;
  });
}
function StackedProgress({ segments, total, label, valueText, height = 4, className }) {
  const fractions = stackedFractions(segments, total);
  const filled = fractions.reduce((a, b) => a + b, 0);
  const tip = segments.filter((s, i) => s.label && fractions[i] > 0).map((s) => s.label).join(" \xB7 ");
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "progressbar",
      "aria-label": label,
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuenow": Math.round(filled * 100),
      "aria-valuetext": valueText,
      title: tip || valueText,
      "data-yunui": "stacked-progress",
      className: cn("flex w-full overflow-hidden rounded-full bg-(--bg-elevated)", className),
      style: { height },
      children: segments.map(
        (s, i) => fractions[i] > 0 ? /* @__PURE__ */ jsx(
          "span",
          {
            "data-tone": s.tone,
            className: "h-full",
            style: { width: `${fractions[i] * 100}%`, backgroundColor: TONE[s.tone] }
          },
          i
        ) : null
      )
    }
  );
}

export { StackedProgress, stackedFractions };
//# sourceMappingURL=stacked-progress.js.map
//# sourceMappingURL=stacked-progress.js.map