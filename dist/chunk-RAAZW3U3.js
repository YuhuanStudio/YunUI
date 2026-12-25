"use client";
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from './chunk-REREP2I7.js';
import { Badge } from './chunk-6N7VF242.js';
import { IconAction } from './chunk-4JOKVHAR.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState, Fragment as Fragment$1, useRef, useLayoutEffect } from 'react';
import { Info } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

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
var defaultFormat = (v, digits) => v.toLocaleString(void 0, { minimumFractionDigits: digits, maximumFractionDigits: digits });
function reducedMotion() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
var LIVE_READING_INTERVAL_MS = 240;
function LiveReading({ text }) {
  const el = useRef(null);
  const last = useRef(0);
  const pending = useRef(null);
  const timer = useRef(null);
  const widest = useRef(0);
  const draw = (s) => {
    last.current = Date.now();
    if (!el.current) return;
    el.current.textContent = s;
    if (s.length > widest.current) {
      widest.current = s.length;
      el.current.style.minWidth = `${s.length}ch`;
    }
  };
  useLayoutEffect(() => {
    const wait = LIVE_READING_INTERVAL_MS - (Date.now() - last.current);
    if (wait <= 0 || reducedMotion()) {
      if (timer.current != null) clearTimeout(timer.current);
      timer.current = null;
      draw(text);
      return;
    }
    pending.current = text;
    if (timer.current == null)
      timer.current = setTimeout(() => {
        timer.current = null;
        if (pending.current != null) draw(pending.current);
        pending.current = null;
      }, wait);
  }, [text]);
  useLayoutEffect(
    () => () => {
      if (timer.current != null) clearTimeout(timer.current);
    },
    []
  );
  return /* @__PURE__ */ jsx(
    "span",
    {
      ref: el,
      "data-live-reading": "",
      className: "inline-block text-right tabular-nums"
    }
  );
}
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
  thinkMs,
  estimated,
  variant = "chips",
  live = false,
  waitingLabel,
  details,
  detailsNote,
  detailsLabel,
  formatNumber = defaultFormat,
  labels,
  formatLatency,
  formatCost,
  className
}) {
  const [open, setOpen] = useState(false);
  const out = has(outputTokens) ? outputTokens : has(tokens) ? tokens : void 0;
  const speed = tokensPerSecond === null ? void 0 : tokensPerSecond ?? (out && latencyMs && latencyMs > 0 ? out / latencyMs * 1e3 : void 0);
  const ms = (v) => formatLatency ? formatLatency(v) : `${Math.round(v)} ${labels?.latency ?? "ms"}`;
  const usd = (v) => formatCost ? formatCost(v) : `$${v.toFixed(4)}`;
  if (out == null && !has(inputTokens) && speed == null && !has(latencyMs) && !has(ttftMs) && !has(firstTokenMs) && !has(cachedTokens) && !has(promptTokens) && !model && !has(costUsd) && !live) return null;
  const cacheText = has(cachedTokens) ? `${compactNumber(cachedTokens)}${has(promptTokens) ? ` / ${compactNumber(promptTokens)}` : ""}` : null;
  if (compact) {
    const rows = [];
    if (model) rows.push([labels?.model ?? "Model", model]);
    if (has(inputTokens)) rows.push([labels?.inputTokens ?? "Input", `${compactNumber(inputTokens)} ${labels?.tokens ?? "tokens"}`]);
    if (has(promptTokens) && !has(cachedTokens)) rows.push([labels?.prompt ?? "Prompt", `${compactNumber(promptTokens)} ${labels?.tokens ?? "tokens"}`]);
    if (cacheText) rows.push([labels?.cached ?? "Cached", cacheText]);
    if (out != null) rows.push([labels?.outputTokens ?? "Output", `${estimated ? "~" : ""}${compactNumber(out)} ${labels?.tokens ?? "tokens"}`]);
    if (speed != null && Number.isFinite(speed)) rows.push([labels?.speed ?? "tok/s", speed.toFixed(1)]);
    if (has(latencyMs)) rows.push([labels?.latencyName ?? "Latency", ms(latencyMs)]);
    if (has(ttftMs)) rows.push([labels?.ttft ?? "TTFT", ms(ttftMs)]);
    if (has(firstTokenMs)) rows.push([labels?.firstToken ?? "First token", ms(firstTokenMs)]);
    if (has(costUsd)) rows.push([labels?.cost ?? "Cost", usd(costUsd)]);
    return /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 180, children: /* @__PURE__ */ jsxs(Tooltip, { open, onOpenChange: setOpen, children: [
      /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: /* @__PURE__ */ jsx(
        IconAction,
        {
          "data-yunui": "generation-stats",
          "data-compact": true,
          label: labels?.details ?? "Generation details",
          title: void 0,
          onPointerDown: (event) => event.preventDefault(),
          onClick: (event) => {
            event.preventDefault();
            setOpen(true);
          },
          className,
          children: /* @__PURE__ */ jsx(Info, { "aria-hidden": true })
        }
      ) }),
      /* @__PURE__ */ jsx(TooltipContent, { side: "top", align: "start", sideOffset: 8, className: "w-max max-w-[min(280px,calc(100vw-24px))] rounded-2xl border border-border bg-popover px-3 py-2 text-foreground shadow-raised", children: /* @__PURE__ */ jsx("dl", { className: "grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs leading-4", children: rows.map(([k, v]) => /* @__PURE__ */ jsxs("div", { className: "contents", children: [
        /* @__PURE__ */ jsx("dt", { className: "text-muted-foreground", children: k }),
        /* @__PURE__ */ jsx("dd", { className: "min-w-0 break-words text-right font-medium tabular-nums", children: v })
      ] }, k)) }) })
    ] }) });
  }
  if (variant === "inline") {
    const s = labels?.seconds ?? "s";
    const sec = (v, digits = 1) => formatLatency ? formatLatency(v) : `${formatNumber(v / 1e3, digits)} ${s}`;
    const reading = (text) => live ? /* @__PURE__ */ jsx(LiveReading, { text }) : text;
    const input = has(promptTokens) ? promptTokens : inputTokens;
    const firstMs = has(ttftMs) ? ttftMs : firstTokenMs;
    const parts = [];
    if (model) parts.push(model);
    if (has(thinkMs) && thinkMs >= 100 && !live)
      parts.push(`${labels?.think ?? "Thought"} ${sec(thinkMs)}`);
    if (has(input))
      parts.push(`${labels?.in ?? "In"} ${formatNumber(input, 0)}`);
    if (has(out) && out > 0)
      parts.push(
        /* @__PURE__ */ jsxs(Fragment, { children: [
          labels?.out ?? "Out",
          " ",
          estimated ? "~" : "",
          reading(formatNumber(out, 0))
        ] })
      );
    if (speed != null && Number.isFinite(speed))
      parts.push(
        /* @__PURE__ */ jsxs(Fragment, { children: [
          reading(formatNumber(speed, 1)),
          " ",
          labels?.speed ?? "tok/s"
        ] })
      );
    if (has(firstMs))
      parts.push(
        `${has(ttftMs) ? labels?.ttft ?? "TTFT" : labels?.firstToken ?? "First token"} ${firstMs < 1e3 && !formatLatency ? `${formatNumber(firstMs, 0)} ${labels?.latency ?? "ms"}` : sec(firstMs, 2)}`
      );
    if (has(latencyMs)) parts.push(reading(sec(latencyMs)));
    if (has(costUsd)) parts.push(usd(costUsd));
    const row = /* @__PURE__ */ jsxs(
      "span",
      {
        "data-generation-stats": "",
        tabIndex: details?.length ? 0 : void 0,
        role: details?.length ? "group" : void 0,
        "aria-label": details?.length ? detailsLabel : void 0,
        className: cn(
          "inline-flex min-w-0 flex-wrap items-center gap-x-1.5 rounded-sm text-xs font-normal tabular-nums text-muted-foreground focus-ring",
          className
        ),
        children: [
          live && !has(firstMs) && waitingLabel != null && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx("span", { children: waitingLabel }),
            parts.length > 0 && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\xB7" })
          ] }),
          parts.map((part, i) => /* @__PURE__ */ jsxs(Fragment$1, { children: [
            i > 0 && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\xB7" }),
            /* @__PURE__ */ jsx("span", { className: "whitespace-nowrap", children: part })
          ] }, i))
        ]
      }
    );
    if (!details?.length) return row;
    return /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 200, children: /* @__PURE__ */ jsxs(Tooltip, { children: [
      /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: row }),
      /* @__PURE__ */ jsxs(TooltipContent, { side: "bottom", align: "start", className: "max-w-[min(280px,calc(100vw-24px))] space-y-1 rounded-2xl border border-border bg-popover px-3 py-2 text-xs tabular-nums text-foreground", children: [
        details.map((d, i) => /* @__PURE__ */ jsxs("div", { className: "flex justify-between gap-6", children: [
          /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: d.label }),
          /* @__PURE__ */ jsx("span", { children: d.value })
        ] }, i)),
        detailsNote != null && /* @__PURE__ */ jsx("div", { className: "text-muted-foreground", children: detailsNote })
      ] })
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
      estimated ? "~" : "",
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

export { GenerationStats, LIVE_READING_INTERVAL_MS, formatCostUsd, formatTokenCount };
//# sourceMappingURL=chunk-RAAZW3U3.js.map
//# sourceMappingURL=chunk-RAAZW3U3.js.map