"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsx } from 'react/jsx-runtime';

var TONE_COLOR = {
  accent: "var(--color-accent)",
  info: "var(--info)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  neutral: "var(--color-muted-foreground)"
};
function clamp01(value) {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}
function meterPosition(value, curve = "linear") {
  const v = clamp01(value);
  if (curve === "linear" || v <= 0) return v;
  const db = Math.max(-60, Math.min(0, 20 * Math.log10(v)));
  if (curve === "log") return (db + 60) / 60;
  return db >= -20 ? 0.5 + 0.5 * ((db + 20) / 20) : 0.5 * ((db + 60) / 40);
}
function segmentBand(index, segments, warnAt, dangerAt) {
  const upper = (index + 1) / segments;
  if (dangerAt !== null && upper > dangerAt) return "danger";
  if (warnAt !== null && upper > warnAt) return "warning";
  return "tone";
}
function SegmentMeter({
  value,
  hold = 0,
  segments = 24,
  curve = "linear",
  warnAt = 0.9,
  dangerAt = 0.96,
  tone = "accent",
  label,
  valueText,
  trackColor = "var(--bg-elevated)",
  className
}) {
  const count = Math.max(1, Math.floor(segments));
  const position = meterPosition(value, curve);
  const filled = position * count;
  const holdIndex = Math.floor(meterPosition(hold, curve) * count);
  const percent = Math.round(clamp01(value) * 100);
  const cells = [];
  for (let index = 0; index < count; index += 1) {
    const band = segmentBand(index, count, warnAt, dangerAt);
    const color = band === "danger" ? "var(--error)" : band === "warning" ? "var(--warning)" : TONE_COLOR[tone];
    const lit = index < filled;
    const held = !lit && index === holdIndex && holdIndex > 0;
    cells.push(
      /* @__PURE__ */ jsx(
        "span",
        {
          "data-lit": lit ? "true" : void 0,
          "data-hold": held ? "true" : void 0,
          "data-band": band,
          className: "h-full rounded-[1.5px]",
          style: {
            backgroundColor: lit || held ? color : trackColor,
            opacity: held ? 0.45 : void 0
          }
        },
        index
      )
    );
  }
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "meter",
      "aria-label": label,
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuenow": percent,
      "aria-valuetext": valueText ?? `${percent}%`,
      "data-yunui": "segment-meter",
      className: cn("grid h-1.5 w-full gap-[2px]", className),
      style: { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` },
      children: cells
    }
  );
}

export { SegmentMeter, meterPosition, segmentBand };
//# sourceMappingURL=chunk-TEEZD7AP.js.map
//# sourceMappingURL=chunk-TEEZD7AP.js.map