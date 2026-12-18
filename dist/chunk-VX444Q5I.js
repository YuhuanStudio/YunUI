"use client";
import { TooltipProvider, Tooltip, TooltipTrigger, IconButton, TooltipContent, Badge } from './chunk-DFLGHZP4.js';
import { cn } from './chunk-VSS7ASN2.js';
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
var has = (n) => n != null && Number.isFinite(n);
function GenerationStats({
  tokens,
  inputTokens,
  outputTokens,
  tokensPerSecond,
  latencyMs,
  ttftMs,
  firstTokenMs,
  cachedTokens,
  promptTokens,
  model,
  costUsd,
  compact,
  labels,
  formatLatency,
  formatCost,
  className
}) {
  const out = has(outputTokens) ? outputTokens : has(tokens) ? tokens : void 0;
  const speed = tokensPerSecond === null ? void 0 : tokensPerSecond ?? (out && latencyMs && latencyMs > 0 ? out / latencyMs * 1e3 : void 0);
  const ms = (v) => formatLatency ? formatLatency(v) : `${Math.round(v)} ${labels?.latency ?? "ms"}`;
  const usd = (v) => formatCost ? formatCost(v) : `$${v.toFixed(4)}`;
  if (out == null && !has(inputTokens) && speed == null && !has(latencyMs) && !has(ttftMs) && !has(firstTokenMs) && !has(cachedTokens) && !has(promptTokens) && !model && !has(costUsd)) return null;
  const cacheText = has(cachedTokens) ? `${compactNumber(cachedTokens)}${has(promptTokens) ? ` / ${compactNumber(promptTokens)}` : ""}` : null;
  if (compact) {
    const rows = [];
    if (model) rows.push([labels?.model ?? "Model", model]);
    if (has(inputTokens)) rows.push([labels?.inputTokens ?? "Input", `${compactNumber(inputTokens)} ${labels?.tokens ?? "tokens"}`]);
    if (has(promptTokens) && !has(cachedTokens)) rows.push([labels?.prompt ?? "Prompt", `${compactNumber(promptTokens)} ${labels?.tokens ?? "tokens"}`]);
    if (cacheText) rows.push([labels?.cached ?? "Cached", cacheText]);
    if (out != null) rows.push([labels?.outputTokens ?? "Output", `${compactNumber(out)} ${labels?.tokens ?? "tokens"}`]);
    if (speed != null && Number.isFinite(speed)) rows.push([labels?.speed ?? "tok/s", speed.toFixed(1)]);
    if (has(latencyMs)) rows.push([labels?.latency ?? "Latency", ms(latencyMs)]);
    if (has(ttftMs)) rows.push([labels?.ttft ?? "TTFT", ms(ttftMs)]);
    if (has(firstTokenMs)) rows.push([labels?.firstToken ?? "First token", ms(firstTokenMs)]);
    if (has(costUsd)) rows.push([labels?.cost ?? "Cost", usd(costUsd)]);
    return /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 180, children: /* @__PURE__ */ jsxs(Tooltip, { children: [
      /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: /* @__PURE__ */ jsx(
        IconButton,
        {
          "data-yunui": "generation-stats",
          "data-compact": true,
          size: "sm",
          tooltip: false,
          label: labels?.details ?? "Generation details",
          icon: /* @__PURE__ */ jsx(Info, { "aria-hidden": true, className: "size-[15px]" }),
          className: cn("size-7", className)
        }
      ) }),
      /* @__PURE__ */ jsx(TooltipContent, { side: "top", align: "start", sideOffset: 8, className: "w-max max-w-[min(280px,calc(100vw-24px))] rounded-xl border border-border bg-popover px-3 py-2 text-popover-foreground shadow-lg shadow-black/5", children: /* @__PURE__ */ jsx("dl", { className: "grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[11.5px] leading-4", children: rows.map(([k, v]) => /* @__PURE__ */ jsxs("div", { className: "contents", children: [
        /* @__PURE__ */ jsx("dt", { className: "text-(--text-tertiary)", children: k }),
        /* @__PURE__ */ jsx("dd", { className: "min-w-0 break-words text-right font-medium tabular-nums", children: v })
      ] }, k)) }) })
    ] }) });
  }
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "generation-stats", className: cn("flex flex-wrap items-center gap-1.5", className), children: [
    model ? /* @__PURE__ */ jsx(Badge, { children: model }) : null,
    has(inputTokens) && /* @__PURE__ */ jsxs(Badge, { children: [
      compactNumber(inputTokens),
      " ",
      labels?.inputTokens ?? "in"
    ] }),
    has(promptTokens) && !has(cachedTokens) && /* @__PURE__ */ jsxs(Badge, { children: [
      compactNumber(promptTokens),
      " ",
      labels?.prompt ?? "prompt"
    ] }),
    cacheText && /* @__PURE__ */ jsxs(Badge, { children: [
      cacheText,
      " ",
      labels?.cached ?? "cached"
    ] }),
    out != null && /* @__PURE__ */ jsxs(Badge, { children: [
      compactNumber(out),
      " ",
      labels?.tokens ?? "tokens"
    ] }),
    speed != null && Number.isFinite(speed) && /* @__PURE__ */ jsxs(Badge, { children: [
      speed.toFixed(1),
      " ",
      labels?.speed ?? "tok/s"
    ] }),
    has(ttftMs) && /* @__PURE__ */ jsxs(Badge, { children: [
      labels?.ttft ?? "TTFT",
      " ",
      ms(ttftMs)
    ] }),
    has(latencyMs) && /* @__PURE__ */ jsx(Badge, { children: ms(latencyMs) }),
    has(firstTokenMs) && /* @__PURE__ */ jsxs(Badge, { children: [
      labels?.firstToken ?? "First token",
      " ",
      ms(firstTokenMs)
    ] }),
    has(costUsd) && /* @__PURE__ */ jsx(Badge, { children: usd(costUsd) })
  ] });
}

export { GenerationStats, formatCostUsd, formatTokenCount };
//# sourceMappingURL=chunk-VX444Q5I.js.map
//# sourceMappingURL=chunk-VX444Q5I.js.map