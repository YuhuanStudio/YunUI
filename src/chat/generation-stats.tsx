"use client";

import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Badge, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../primitives";

export interface GenerationStatsDetail {
  label: ReactNode;
  value: ReactNode;
}

export interface GenerationStatsProps {
  /** Output token count (e.g. `completion_tokens` from an OpenAI-style usage). */
  tokens?: number;
  /** Throughput in tokens/second. If omitted but `tokens` + `latencyMs` are
   *  given, it's derived as `tokens / (latencyMs / 1000)`. */
  tokensPerSecond?: number;
  /** Total generation latency in milliseconds. */
  latencyMs?: number;
  /** Time to first token, in milliseconds. Shown as its own chip when set. */
  ttftMs?: number;
  /** Prompt tokens served from the prefix cache. */
  cachedTokens?: number;
  /** Total prompt (input) tokens. With `cachedTokens` the cache chip reads
   *  "cached / prompt"; alone it renders a prompt-size chip. */
  promptTokens?: number;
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
  labels?: {
    tokens?: string;
    speed?: string;
    latency?: string;
    ttft?: string;
    cached?: string;
    prompt?: string;
    in?: string;
    out?: string;
    think?: string;
    seconds?: string;
  };
  className?: string;
}

/** 2570 → "2.57K", 1_200_000 → "1.2M". */
function compact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(2)}K`;
  return `${n}`;
}

/** Milliseconds for display: whole numbers, never `144.89999…`. */
function ms(n: number): string {
  return `${Math.round(n)}`;
}

const has = (n: number | undefined): n is number =>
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
 * A row of metric chips for an assistant turn — token count, throughput and
 * latency. Each metric is a YunUI `Badge`, so a generation stat reads as a peer
 * of every other chip in the system. Presentational and data-driven; pass unit
 * labels for i18n (defaults are English). Renders nothing when there's no data.
 *
 * `variant="inline"` draws the same facts as muted text on a message header; with `live` the changing
 * numbers update at a readable pace without moving the line, and `details` adds a tooltip.
 */
export function GenerationStats({
  tokens,
  tokensPerSecond,
  latencyMs,
  ttftMs,
  cachedTokens,
  promptTokens,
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
  className,
}: GenerationStatsProps) {
  const speed =
    tokensPerSecond ??
    (tokens && latencyMs && latencyMs > 0
      ? (tokens / latencyMs) * 1000
      : undefined);

  if (
    !has(tokens) && speed == null && !has(latencyMs) &&
    !has(ttftMs) && !has(cachedTokens) && !has(promptTokens) && !live
  ) return null;

  if (variant === "chips")
    return (
      <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
        {has(promptTokens) && !has(cachedTokens) && (
          <Badge>
            {compact(promptTokens)} {labels?.prompt ?? "prompt"}
          </Badge>
        )}
        {has(cachedTokens) && (
          <Badge>
            {compact(cachedTokens)}
            {has(promptTokens) ? ` / ${compact(promptTokens)}` : ""}{" "}
            {labels?.cached ?? "cached"}
          </Badge>
        )}
        {has(tokens) && (
          <Badge>
            {estimated ? "~" : ""}
            {compact(tokens)} {labels?.tokens ?? "tokens"}
          </Badge>
        )}
        {speed != null && Number.isFinite(speed) && (
          <Badge>
            {speed.toFixed(1)} {labels?.speed ?? "tok/s"}
          </Badge>
        )}
        {has(ttftMs) && (
          <Badge>
            {labels?.ttft ?? "TTFT"} {ms(ttftMs)} {labels?.latency ?? "ms"}
          </Badge>
        )}
        {has(latencyMs) && (
          <Badge>
            {ms(latencyMs)} {labels?.latency ?? "ms"}
          </Badge>
        )}
      </div>
    );

  const s = labels?.seconds ?? "s";
  const sec = (v: number, digits = 1) => `${formatNumber(v / 1000, digits)} ${s}`;
  const reading = (text: string) => (live ? <LiveReading text={text} /> : text);
  const parts: ReactNode[] = [];
  if (has(thinkMs) && thinkMs >= 100 && !live)
    parts.push(`${labels?.think ?? "Thought"} ${sec(thinkMs)}`);
  if (has(promptTokens))
    parts.push(`${labels?.in ?? "In"} ${formatNumber(promptTokens, 0)}`);
  if (has(tokens) && tokens > 0)
    parts.push(
      <>
        {labels?.out ?? "Out"} {estimated ? "~" : ""}
        {reading(formatNumber(tokens, 0))}
      </>,
    );
  if (speed != null && Number.isFinite(speed))
    parts.push(
      <>
        {reading(formatNumber(speed, 1))} {labels?.speed ?? "tok/s"}
      </>,
    );
  if (has(ttftMs))
    parts.push(
      `${labels?.ttft ?? "TTFT"} ${ttftMs < 1000 ? `${formatNumber(ttftMs, 0)} ${labels?.latency ?? "ms"}` : sec(ttftMs, 2)}`,
    );
  if (has(latencyMs)) parts.push(reading(sec(latencyMs)));

  const row = (
    <span
      data-generation-stats=""
      tabIndex={details?.length ? 0 : undefined}
      role={details?.length ? "group" : undefined}
      aria-label={details?.length ? detailsLabel : undefined}
      className={cn(
        "inline-flex min-w-0 flex-wrap items-center gap-x-1.5 rounded-sm text-xs font-normal tabular-nums text-muted-foreground",
        className,
      )}
    >
      {live && !has(ttftMs) && waitingLabel != null && (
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
        <TooltipContent side="bottom" align="start" className="space-y-1 text-xs tabular-nums">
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
