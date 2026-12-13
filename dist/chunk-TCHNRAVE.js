"use client";
import { TooltipProvider, Tooltip, TooltipTrigger, cn, TooltipContent, Badge } from './chunk-RPWPSCLD.js';
import { Info } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

function formatTokenCount(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(2)}K`;
  return `${n}`;
}
var compactNumber = formatTokenCount;
function formatCostUsd(usd, digits = 4) {
  return usd == null ? "\u2014" : `$${usd.toFixed(digits)}`;
}
function GenerationStats({
  tokens,
  inputTokens,
  outputTokens,
  tokensPerSecond,
  latencyMs,
  firstTokenMs,
  model,
  costUsd,
  compact,
  labels,
  formatLatency,
  formatCost,
  className
}) {
  const out = outputTokens ?? tokens;
  const speed = tokensPerSecond === null ? void 0 : tokensPerSecond ?? (out && latencyMs && latencyMs > 0 ? out / latencyMs * 1e3 : void 0);
  const ms = (v) => formatLatency ? formatLatency(v) : `${v} ${labels?.latency ?? "ms"}`;
  const usd = (v) => formatCost ? formatCost(v) : `$${v.toFixed(4)}`;
  if (out == null && inputTokens == null && speed == null && latencyMs == null && firstTokenMs == null && !model && costUsd == null) return null;
  if (compact) {
    const rows = [];
    if (model) rows.push([labels?.model ?? "Model", model]);
    if (inputTokens != null) rows.push([labels?.inputTokens ?? "Input", `${compactNumber(inputTokens)} ${labels?.tokens ?? "tokens"}`]);
    if (out != null) rows.push([labels?.outputTokens ?? "Output", `${compactNumber(out)} ${labels?.tokens ?? "tokens"}`]);
    if (speed != null) rows.push([labels?.speed ?? "tok/s", speed.toFixed(1)]);
    if (latencyMs != null) rows.push([labels?.latency ?? "Latency", ms(latencyMs)]);
    if (firstTokenMs != null) rows.push([labels?.firstToken ?? "First token", ms(firstTokenMs)]);
    if (costUsd != null) rows.push([labels?.cost ?? "Cost", usd(costUsd)]);
    return /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 180, children: /* @__PURE__ */ jsxs(Tooltip, { children: [
      /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          "data-yunui": "generation-stats",
          "data-compact": true,
          "aria-label": labels?.details ?? "Generation details",
          className: cn("inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50", className),
          children: /* @__PURE__ */ jsx(Info, { "aria-hidden": true, className: "size-[15px]" })
        }
      ) }),
      /* @__PURE__ */ jsx(TooltipContent, { side: "top", align: "start", sideOffset: 8, className: "w-max max-w-[min(280px,calc(100vw-24px))] rounded-xl border border-border bg-popover px-3 py-2 text-popover-foreground shadow-lg shadow-black/5", children: /* @__PURE__ */ jsx("dl", { className: "grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[11.5px] leading-4", children: rows.map(([k, v]) => /* @__PURE__ */ jsxs("div", { className: "contents", children: [
        /* @__PURE__ */ jsx("dt", { className: "text-muted-foreground", children: k }),
        /* @__PURE__ */ jsx("dd", { className: "min-w-0 break-words text-right font-medium tabular-nums", children: v })
      ] }, k)) }) })
    ] }) });
  }
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "generation-stats", className: cn("flex flex-wrap items-center gap-1.5", className), children: [
    model ? /* @__PURE__ */ jsx(Badge, { children: model }) : null,
    inputTokens != null && /* @__PURE__ */ jsxs(Badge, { children: [
      compactNumber(inputTokens),
      " ",
      labels?.inputTokens ?? "in"
    ] }),
    out != null && /* @__PURE__ */ jsxs(Badge, { children: [
      compactNumber(out),
      " ",
      labels?.tokens ?? "tokens"
    ] }),
    speed != null && /* @__PURE__ */ jsxs(Badge, { children: [
      speed.toFixed(1),
      " ",
      labels?.speed ?? "tok/s"
    ] }),
    latencyMs != null && /* @__PURE__ */ jsx(Badge, { children: ms(latencyMs) }),
    firstTokenMs != null && /* @__PURE__ */ jsxs(Badge, { children: [
      labels?.firstToken ?? "First token",
      " ",
      ms(firstTokenMs)
    ] }),
    costUsd != null && /* @__PURE__ */ jsx(Badge, { children: usd(costUsd) })
  ] });
}

// src/lib/merge-labels.ts
function mergeLabels(fallbacks, overrides) {
  const result = { ...fallbacks };
  for (const key of Object.keys(fallbacks)) {
    if (!overrides || !Object.prototype.hasOwnProperty.call(overrides, key)) continue;
    const value = overrides[key];
    if (value !== void 0) result[key] = value;
  }
  return result;
}

export { GenerationStats, formatCostUsd, formatTokenCount, mergeLabels };
//# sourceMappingURL=chunk-TCHNRAVE.js.map
//# sourceMappingURL=chunk-TCHNRAVE.js.map