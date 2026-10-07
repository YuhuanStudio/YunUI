"use client";

import { cn } from "../lib/cn";
import { Badge } from "../primitives";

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
  /** Localized unit labels — components carry no copy of their own. Defaults
   *  are English: tokens / tok/s / ms / TTFT / cached / prompt. */
  labels?: {
    tokens?: string;
    speed?: string;
    latency?: string;
    ttft?: string;
    cached?: string;
    prompt?: string;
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

/**
 * A row of metric chips for an assistant turn — token count, throughput and
 * latency. Each metric is a YunUI `Badge`, so a generation stat reads as a peer
 * of every other chip in the system. Presentational and data-driven; pass unit
 * labels for i18n (defaults are English). Renders nothing when there's no data.
 */
export function GenerationStats({
  tokens,
  tokensPerSecond,
  latencyMs,
  ttftMs,
  cachedTokens,
  promptTokens,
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
    !has(ttftMs) && !has(cachedTokens) && !has(promptTokens)
  ) return null;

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
}
