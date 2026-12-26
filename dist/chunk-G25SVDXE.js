"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { useMemo } from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

var probability = (logprob) => Number.isFinite(logprob) ? Math.min(1, Math.max(0, Math.exp(logprob))) : 0;
function confidenceBand(logprob) {
  const p = probability(logprob);
  return p >= 0.9 ? "high" : p >= 0.5 ? "medium" : p >= 0.2 ? "low" : "veryLow";
}
function summarizeConfidence(tokens, lowestCount = 3) {
  if (tokens.length === 0) return { count: 0, meanProbability: null, below50: 0, lowest: [] };
  let sum = 0;
  let below = 0;
  for (const t of tokens) {
    const p = probability(t.logprob);
    sum += p;
    if (p < 0.5) below += 1;
  }
  const lowest = tokens.map((t, i) => [i, t.logprob]).sort((a, b) => a[1] - b[1]).slice(0, lowestCount).map(([i]) => i);
  return { count: tokens.length, meanProbability: sum / tokens.length, below50: below, lowest };
}
var BAND_STYLE = {
  high: void 0,
  medium: "underline decoration-(--border-strong) decoration-dotted underline-offset-4",
  low: "bg-[color-mix(in_srgb,var(--warning)_20%,transparent)]",
  veryLow: "bg-[color-mix(in_srgb,var(--error)_26%,transparent)]"
};
var SWATCH = {
  high: "border border-border",
  medium: "border-b-2 border-dotted border-edge",
  // design-ok: a sample of the underline itself
  low: /* @__PURE__ */ cn("border border-border", BAND_STYLE.low),
  veryLow: /* @__PURE__ */ cn("border border-border", BAND_STYLE.veryLow)
};
function TokenConfidence({ tokens, labels, maxTokens = 4e3, className }) {
  const { describe } = labels;
  const paragraph = useMemo(
    () => tokens.slice(0, maxTokens).map((t, i) => {
      const band = confidenceBand(t.logprob);
      return /* @__PURE__ */ jsx("span", { "data-band": band, title: describe(t, probability(t.logprob)), className: cn("rounded-sm", BAND_STYLE[band]), children: t.token }, i);
    }),
    [tokens, maxTokens, describe]
  );
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "token-confidence", className: cn("rounded-2xl border border-border bg-card p-4", className), children: [
    /* @__PURE__ */ jsxs("header", { className: "mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1", children: [
      /* @__PURE__ */ jsx("h3", { className: "m-0 text-sm font-semibold", children: labels.title }),
      /* @__PURE__ */ jsx("p", { className: "m-0 text-2xs tabular-nums text-muted-foreground", children: labels.summary })
    ] }),
    /* @__PURE__ */ jsx("p", { className: "m-0 whitespace-pre-wrap break-words text-ui leading-7", "data-testid": "token-confidence-text", children: paragraph }),
    /* @__PURE__ */ jsx("ul", { className: "m-0 mt-3 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-2xs text-muted-foreground", children: ["high", "medium", "low", "veryLow"].map((band) => /* @__PURE__ */ jsxs("li", { className: "inline-flex items-center gap-1.5", children: [
      /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("inline-block size-3 rounded-sm", SWATCH[band]) }),
      labels.legend[band]
    ] }, band)) }),
    labels.note != null && /* @__PURE__ */ jsx("p", { className: "m-0 mt-1 text-2xs text-muted-foreground", children: labels.note })
  ] });
}

export { TokenConfidence, confidenceBand, probability, summarizeConfidence };
//# sourceMappingURL=chunk-G25SVDXE.js.map
//# sourceMappingURL=chunk-G25SVDXE.js.map