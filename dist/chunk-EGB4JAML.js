"use client";
import { formatDuration, formatCostUsd, formatTokenCount } from './chunk-I4F3FZZG.js';
import { HoverTip } from './chunk-SG4VBEJY.js';
import { IconAction } from './chunk-NHSJQR4H.js';
import { IDBadge } from './chunk-NRMACQ7N.js';
import { cn } from './chunk-QPQLRDFA.js';
import { prefersReducedMotion } from './chunk-LDSQY7D7.js';
import { useState, Fragment as Fragment$1, useRef, useLayoutEffect } from 'react';
import { Info } from 'lucide-react';
import { jsx, Fragment, jsxs } from 'react/jsx-runtime';

var compactNumber = formatTokenCount;
var has = (n) => n != null && Number.isFinite(n);
var defaultFormat = (v, digits) => v.toLocaleString(void 0, { minimumFractionDigits: digits, maximumFractionDigits: digits });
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
    if (wait <= 0 || prefersReducedMotion()) {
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
  const long = (v) => v >= 59950 && !labels?.seconds && formatNumber === defaultFormat;
  const ms = (v, digits = 1) => formatLatency ? formatLatency(v) : long(v) ? formatDuration(v) : Math.round(v) >= 1e3 ? `${formatNumber(v / 1e3, digits)} ${labels?.seconds ?? "s"}` : `${Math.round(v)} ${labels?.latency ?? "ms"}`;
  const usd = (v) => formatCost ? formatCost(v) : formatCostUsd(v);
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
    if (has(ttftMs)) rows.push([labels?.ttft ?? "TTFT", ms(ttftMs, 2)]);
    if (has(firstTokenMs)) rows.push([labels?.firstToken ?? "First token", ms(firstTokenMs, 2)]);
    if (has(costUsd)) rows.push([labels?.cost ?? "Cost", usd(costUsd)]);
    return /* @__PURE__ */ jsx(
      HoverTip,
      {
        delay: 180,
        describes: true,
        open,
        onOpenChange: setOpen,
        side: "top",
        align: "start",
        sideOffset: 8,
        className: "w-max max-w-[min(280px,calc(100vw-24px))] rounded-2xl border border-border bg-popover px-3 py-2 text-foreground shadow-raised",
        content: /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx("dl", { className: "grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs leading-4", children: rows.map(([k, v]) => /* @__PURE__ */ jsxs("div", { className: "contents", children: [
          /* @__PURE__ */ jsx("dt", { className: "text-muted-foreground", children: k }),
          /* @__PURE__ */ jsx("dd", { className: "min-w-0 break-words text-right font-medium tabular-nums", children: v })
        ] }, k)) }) }),
        children: /* @__PURE__ */ jsx(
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
        )
      }
    );
  }
  if (variant === "inline") {
    const s = labels?.seconds ?? "s";
    const sec = (v, digits = 1) => formatLatency ? formatLatency(v) : long(v) ? formatDuration(v) : `${formatNumber(v / 1e3, digits)} ${s}`;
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
        `${has(ttftMs) ? labels?.ttft ?? "TTFT" : labels?.firstToken ?? "First token"} ${ms(firstMs, 2)}`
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
    return /* @__PURE__ */ jsx(
      HoverTip,
      {
        delay: 200,
        describes: true,
        side: "bottom",
        align: "start",
        className: "max-w-[min(280px,calc(100vw-24px))] space-y-1 rounded-2xl border border-border bg-popover px-3 py-2 text-xs tabular-nums text-foreground",
        content: /* @__PURE__ */ jsxs(Fragment, { children: [
          details.map((d, i) => /* @__PURE__ */ jsxs("div", { className: "flex justify-between gap-6", children: [
            /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: d.label }),
            /* @__PURE__ */ jsx("span", { children: d.value })
          ] }, i)),
          detailsNote != null && /* @__PURE__ */ jsx("div", { className: "text-muted-foreground", children: detailsNote })
        ] }),
        children: row
      }
    );
  }
  return (
    // the model is an id one copies, the readings are quiet words beside it: no row of pills
    /* @__PURE__ */ jsxs("div", { "data-yunui": "generation-stats", className: cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums text-muted-foreground", className), children: [
      model ? /* @__PURE__ */ jsx(IDBadge, { text: model }) : null,
      has(inputTokens) && /* @__PURE__ */ jsxs("span", { className: "whitespace-nowrap", children: [
        compactNumber(inputTokens),
        " ",
        labels?.inputTokens ?? "in"
      ] }),
      has(promptTokens) && !has(cachedTokens) && /* @__PURE__ */ jsxs("span", { className: "whitespace-nowrap", children: [
        compactNumber(promptTokens),
        " ",
        labels?.prompt ?? "prompt"
      ] }),
      cacheText && /* @__PURE__ */ jsxs("span", { className: "whitespace-nowrap", children: [
        cacheText,
        " ",
        labels?.cached ?? "cached"
      ] }),
      out != null && /* @__PURE__ */ jsxs("span", { className: "whitespace-nowrap", children: [
        estimated ? "~" : "",
        compactNumber(out),
        " ",
        labels?.tokens ?? "tokens"
      ] }),
      speed != null && Number.isFinite(speed) && /* @__PURE__ */ jsxs("span", { className: "whitespace-nowrap", children: [
        speed.toFixed(1),
        " ",
        labels?.speed ?? "tok/s"
      ] }),
      has(ttftMs) && /* @__PURE__ */ jsxs("span", { className: "whitespace-nowrap", children: [
        labels?.ttft ?? "TTFT",
        " ",
        ms(ttftMs, 2)
      ] }),
      has(latencyMs) && /* @__PURE__ */ jsx("span", { className: "whitespace-nowrap", children: ms(latencyMs) }),
      has(firstTokenMs) && /* @__PURE__ */ jsxs("span", { className: "whitespace-nowrap", children: [
        labels?.firstToken ?? "First token",
        " ",
        ms(firstTokenMs, 2)
      ] }),
      has(costUsd) && /* @__PURE__ */ jsx("span", { className: "whitespace-nowrap", children: usd(costUsd) })
    ] })
  );
}

export { GenerationStats, LIVE_READING_INTERVAL_MS };
//# sourceMappingURL=chunk-EGB4JAML.js.map
//# sourceMappingURL=chunk-EGB4JAML.js.map