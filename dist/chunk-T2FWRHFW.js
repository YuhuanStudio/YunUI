"use client";
import { SegmentedBar } from './chunk-HOQZM7OR.js';
import { jsx } from 'react/jsx-runtime';

var clamp01 = (n) => Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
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
  const tip = segments.filter((s, i) => s.label && fractions[i] > 0).map((s) => s.label).join(" \xB7 ");
  return /* @__PURE__ */ jsx(
    SegmentedBar,
    {
      progressbar: true,
      segments: segments.map((s, i) => ({ value: fractions[i], tone: s.tone })),
      total: 1,
      label,
      valueText,
      height,
      className,
      ...{ barProps: { title: tip || valueText, "data-yunui": "stacked-progress" } }
    }
  );
}

export { StackedProgress, stackedFractions };
//# sourceMappingURL=chunk-T2FWRHFW.js.map
//# sourceMappingURL=chunk-T2FWRHFW.js.map