"use client";

import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Info } from "lucide-react";
import { cn } from "../lib/cn";
import { Badge, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../primitives";
import { IconAction } from "../primitives/parts";

export interface GenerationStatsDetail {
  label: ReactNode;
  value: ReactNode;
}

export interface GenerationStatsLabels {
  tokens?: string;
  speed?: string;
  latency?: string;
  /** Name of the latency row in the compact tooltip (`latency` is the unit). @defaultValue "Latency" */
  latencyName?: string;
  /** Time-to-first-token chip, e.g. "TTFT". */
  ttft?: string;
  /** Prefix-cache chip, e.g. "cached". */
  cached?: string;
  /** Prompt-size chip, e.g. "prompt". */
  prompt?: string;
  /** Prefix of the model name in the compact tooltip. Omit the model line's prefix by passing "". */
  model?: string;
  /** First-token time, e.g. "First token". */
  firstToken?: string;
  /** Cost, e.g. "Cost". */
  cost?: string;
  inputTokens?: string;
  outputTokens?: string;
  /** Accessible name of the compact trigger. */
  details?: string;
  /** Inline variant: before the prompt size, e.g. "In". */
  in?: string;
  /** Inline variant: before the output size, e.g. "Out". */
  out?: string;
  /** Inline variant: before the reasoning time, e.g. "Thought". */
  think?: string;
  /** Inline variant: the unit of seconds, e.g. "s". */
  seconds?: string;
}

export interface GenerationStatsProps {
  /** Output token count (e.g. `completion_tokens` from an OpenAI-style usage). */
  tokens?: number;
  /** Input (prompt) token count. Shown only when given. */
  inputTokens?: number;
  /** Output token count; same as `tokens`, and wins over it when both are given. */
  outputTokens?: number;
  /** Throughput in tokens/second. If omitted but `tokens` + `latencyMs`
   *  are given, it's derived as `tokens / (latencyMs / 1000)`; `null` hides it
   *  (when latency includes tool time, a derived rate would mislead). */
  tokensPerSecond?: number | null;
  /** Total generation latency in milliseconds. */
  latencyMs?: number;
  /** Time to first token, in milliseconds. Shown as its own chip when set. */
  ttftMs?: number;
  /** Time to the first token, in milliseconds. Same measurement as `ttftMs`, shown with the
   *  "First token" label (`labels.firstToken`) instead of "TTFT". */
  firstTokenMs?: number;
  /** Prompt tokens served from the prefix cache. */
  cachedTokens?: number;
  /** Total prompt (input) tokens. With `cachedTokens` the cache chip reads
   *  "cached / prompt"; alone it renders a prompt-size chip. */
  promptTokens?: number;
  /** Model name or label. */
  model?: string;
  /** Cost in US dollars. */
  costUsd?: number;
  /**
   * `false` (default) is a row of badges. `true` is one quiet info button whose
   * tooltip lists every metric, for placing inside an answer's action row.
   */
  compact?: boolean;
  /** Reasoning time in milliseconds (inline variant; shown once the reply settled, from 100 ms). */
  thinkMs?: number;
  /** The token count is an estimate (no usage from the server): drawn with a leading "~". */
  estimated?: boolean;
  /**
   * `chips` (default): one Badge per metric. `inline`: muted text split by "·" on the message's
   * header line ("in 28 · out 82 · 154.5 tok/s · TTFT 103 ms · 0.6 s"), the way chat apps show it.
   */
  variant?: "chips" | "inline";
  /**
   * The reply is still streaming. Changing numbers are drawn at a readable pace (a new value at most
   * about every 240 ms, never values the host did not report), with tabular digits in a box that only
   * grows while live, so the line does not jitter. Under reduced motion every value is drawn at once.
   */
  live?: boolean;
  /** Shown first while `live` and no `ttftMs` yet ("waiting for the first token"). */
  waitingLabel?: ReactNode;
  /** Full detail for a tooltip on the (focusable) row: exact numbers, cache hit, decoding mode… */
  details?: readonly GenerationStatsDetail[];
  /** One more line at the end of the tooltip (e.g. speculative decoding as the engine reported it). */
  detailsNote?: ReactNode;
  /** Accessible name of the row when `details` makes it focusable. */
  detailsLabel?: string;
  /** Locale number formatting; defaults to `toLocaleString` with the given fraction digits. */
  formatNumber?: (value: number, digits: number) => string;
  /** Localized unit labels — components carry no copy of their own. Defaults
   *  are English: tokens / tok/s / ms / TTFT / cached / prompt / in / out / think / s. */
  labels?: GenerationStatsLabels;
  /** Format the latency (and first-token) chip yourself (e.g. `8.8 s`). Replaces `${ms} ${labels.latency}`. */
  formatLatency?: (latencyMs: number) => string;
  /** Format the cost yourself. Default `$0.0042`. */
  formatCost?: (usd: number) => string;
  className?: string;
}

/** 2570 → "2.57K", 1_200_000 → "1.20M". The one token-count format of every YunUI stat. */
export function formatTokenCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(2)}K`;
  return `${n}`;
}
const compactNumber = formatTokenCount;

/** 0.0123 → "$0.0123", 0 → "$0.0000"; `null`/`undefined` (no price known) → "—". */
export function formatCostUsd(usd: number | null | undefined, digits = 4): string {
  return usd == null ? "—" : `$${usd.toFixed(digits)}`;
}

const has = (n: number | null | undefined): n is number =>
  n != null && Number.isFinite(n);

const defaultFormat = (v: number, digits: number) =>
  v.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });

function reducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Minimum time between two drawn values of one live reading (about 4 Hz: readable, not frozen). */
export const LIVE_READING_INTERVAL_MS = 240;

/**
 * One live reading: draws the newest reported value at most every LIVE_READING_INTERVAL_MS (the last
 * value of a burst is drawn when the interval ends, so the final number is always shown), in a box
 * whose min-width (in `ch`, tabular digits) only grows while it is mounted live, so a digit count that
 * flickers does not resize the line per sample. Writes go to the DOM directly, no React render.
 */
function LiveReading({ text }: { text: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const last = useRef(0);
  const pending = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const widest = useRef(0);
  const draw = (s: string) => {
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
    [],
  );
  return (
    <span
      ref={el}
      data-live-reading=""
      className="inline-block text-right tabular-nums"
    />
  );
}

/**
 * Metric chips for an assistant turn — token counts, throughput, latency, and
 * optionally cache, model, first-token time and cost. Each metric is a YunUI
 * `Badge`, so a generation stat reads as a peer of every other chip in the
 * system; with `compact` it collapses into one info button with a tooltip.
 * Millisecond values are rounded for display (`144.89999…` prints `145 ms`).
 * Presentational and data-driven; pass labels for i18n (defaults are English).
 * Renders nothing when there's no data.
 *
 * `variant="inline"` draws the same facts as muted text on a message header; with `live` the changing
 * numbers update at a readable pace without moving the line, and `details` adds a tooltip.
 */
export function GenerationStats({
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
  className,
}: GenerationStatsProps) {
  // a tooltip does not open on touch: a tap on the compact button opens it too
  const [open, setOpen] = useState(false);
  const out = has(outputTokens) ? outputTokens : has(tokens) ? tokens : undefined;
  const speed = tokensPerSecond === null ? undefined : (tokensPerSecond ?? (out && latencyMs && latencyMs > 0 ? (out / latencyMs) * 1000 : undefined));
  const ms = (v: number) => (formatLatency ? formatLatency(v) : `${Math.round(v)} ${labels?.latency ?? "ms"}`);
  const usd = (v: number) => (formatCost ? formatCost(v) : `$${v.toFixed(4)}`);

  if (
    out == null && !has(inputTokens) && speed == null && !has(latencyMs) &&
    !has(ttftMs) && !has(firstTokenMs) && !has(cachedTokens) && !has(promptTokens) &&
    !model && !has(costUsd) && !live
  ) return null;

  const cacheText = has(cachedTokens)
    ? `${compactNumber(cachedTokens)}${has(promptTokens) ? ` / ${compactNumber(promptTokens)}` : ""}`
    : null;

  if (compact) {
    const rows: [string, string][] = [];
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
    return (
      <TooltipProvider delayDuration={180}>
        <Tooltip open={open} onOpenChange={setOpen}>
          <TooltipTrigger asChild>
            <IconAction
              data-yunui="generation-stats"
              data-compact
              label={labels?.details ?? "Generation details"}
              title={undefined}
              onPointerDown={(event) => event.preventDefault()}
              onClick={(event) => { event.preventDefault(); setOpen(true); }}
              className={className}
            >
              <Info aria-hidden />
            </IconAction>
          </TooltipTrigger>
          <TooltipContent side="top" align="start" sideOffset={8} className="w-max max-w-[min(280px,calc(100vw-24px))] rounded-2xl border border-border bg-popover px-3 py-2 text-foreground shadow-raised">
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs leading-4">
              {rows.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="min-w-0 break-words text-right font-medium tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  if (variant === "inline") {
    const s = labels?.seconds ?? "s";
    const sec = (v: number, digits = 1) => formatLatency ? formatLatency(v) : `${formatNumber(v / 1000, digits)} ${s}`;
    const reading = (text: string) => (live ? <LiveReading text={text} /> : text);
    const input = has(promptTokens) ? promptTokens : inputTokens;
    const firstMs = has(ttftMs) ? ttftMs : firstTokenMs;
    const parts: ReactNode[] = [];
    if (model) parts.push(model);
    if (has(thinkMs) && thinkMs >= 100 && !live)
      parts.push(`${labels?.think ?? "Thought"} ${sec(thinkMs)}`);
    if (has(input))
      parts.push(`${labels?.in ?? "In"} ${formatNumber(input, 0)}`);
    if (has(out) && out > 0)
      parts.push(
        <>
          {labels?.out ?? "Out"} {estimated ? "~" : ""}
          {reading(formatNumber(out, 0))}
        </>,
      );
    if (speed != null && Number.isFinite(speed))
      parts.push(
        <>
          {reading(formatNumber(speed, 1))} {labels?.speed ?? "tok/s"}
        </>,
      );
    if (has(firstMs))
      parts.push(
        `${has(ttftMs) ? (labels?.ttft ?? "TTFT") : (labels?.firstToken ?? "First token")} ${firstMs < 1000 && !formatLatency ? `${formatNumber(firstMs, 0)} ${labels?.latency ?? "ms"}` : sec(firstMs, 2)}`,
      );
    if (has(latencyMs)) parts.push(reading(sec(latencyMs)));
    if (has(costUsd)) parts.push(usd(costUsd));

    const row = (
      <span
        data-generation-stats=""
        tabIndex={details?.length ? 0 : undefined}
        role={details?.length ? "group" : undefined}
        aria-label={details?.length ? detailsLabel : undefined}
        className={cn(
          "inline-flex min-w-0 flex-wrap items-center gap-x-1.5 rounded-sm text-xs font-normal tabular-nums text-muted-foreground focus-ring",
          className,
        )}
      >
        {live && !has(firstMs) && waitingLabel != null && (
          <>
            <span>{waitingLabel}</span>
            {parts.length > 0 && <span aria-hidden="true">·</span>}
          </>
        )}
        {parts.map((part, i) => (
          <Fragment key={i}>
            {i > 0 && <span aria-hidden="true">·</span>}
            <span className="whitespace-nowrap">{part}</span>
          </Fragment>
        ))}
      </span>
    );
    if (!details?.length) return row;
    return (
      <TooltipProvider delayDuration={200}>
        <Tooltip>
          <TooltipTrigger asChild>{row}</TooltipTrigger>
          <TooltipContent side="bottom" align="start" className="max-w-[min(280px,calc(100vw-24px))] space-y-1 rounded-2xl border border-border bg-popover px-3 py-2 text-xs tabular-nums text-foreground">
            {details.map((d, i) => (
              <div key={i} className="flex justify-between gap-6">
                <span className="text-muted-foreground">{d.label}</span>
                <span>{d.value}</span>
              </div>
            ))}
            {detailsNote != null && <div className="text-muted-foreground">{detailsNote}</div>}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <div data-yunui="generation-stats" className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {model ? <Badge>{model}</Badge> : null}
      {has(inputTokens) && (
        <Badge>
          {compactNumber(inputTokens)} {labels?.inputTokens ?? "in"}
        </Badge>
      )}
      {has(promptTokens) && !has(cachedTokens) && (
        <Badge>
          {compactNumber(promptTokens)} {labels?.prompt ?? "prompt"}
        </Badge>
      )}
      {cacheText && (
        <Badge>
          {cacheText} {labels?.cached ?? "cached"}
        </Badge>
      )}
      {out != null && (
        <Badge>
          {estimated ? "~" : ""}
          {compactNumber(out)} {labels?.tokens ?? "tokens"}
        </Badge>
      )}
      {speed != null && Number.isFinite(speed) && (
        <Badge>
          {speed.toFixed(1)} {labels?.speed ?? "tok/s"}
        </Badge>
      )}
      {has(ttftMs) && (
        <Badge>
          {labels?.ttft ?? "TTFT"} {ms(ttftMs)}
        </Badge>
      )}
      {has(latencyMs) && <Badge>{ms(latencyMs)}</Badge>}
      {has(firstTokenMs) && (
        <Badge>
          {labels?.firstToken ?? "First token"} {ms(firstTokenMs)}
        </Badge>
      )}
      {has(costUsd) && <Badge>{usd(costUsd)}</Badge>}
    </div>
  );
}
