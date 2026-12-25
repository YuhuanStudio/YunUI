"use client";

import { type ReactNode } from "react";
import { cn } from "../lib/cn";
import { AnimatedNumber } from "./animated-number";
import { Sparkline, type SparklineTone } from "./sparkline";

// =====================================================
// METRIC HERO
// One big headline number — a live tok/s, a queue depth, a hit rate — with its
// unit, a live / held state and an optional trailing sparkline. Composed from
// AnimatedNumber + Sparkline; the host owns the data and the state.
// =====================================================

export type MetricHeroState = "live" | "held" | "idle";

export interface MetricHeroProps {
  /** The headline value. `null`/`undefined` renders an em dash. */
  value?: number | null;
  /** Unit shown beside the number, e.g. "tok/s". */
  unit?: ReactNode;
  /** Caption above the number, e.g. "Decode speed". Also the accessible name. */
  label: string;
  /**
   * `live` — the value is updating now (green pulse dot, pulse stops under
   * reduced motion); `held` — the last value kept after the source stopped;
   * `idle` — no state indicator (default).
   */
  state?: MetricHeroState;
  /** Decimal places (trailing zeros stripped, as AnimatedNumber). */
  decimals?: number;
  /** Rolling window drawn as a Sparkline to the right. Fewer than 2 points hides it. */
  history?: number[];
  /** Sparkline axis bounds; default to the data range. */
  min?: number;
  max?: number;
  /**
   * Spring the number toward each new value. Off by default: a value that
   * changes many times a second should show the true reading, not trail it.
   * Reduced-motion users never get the spring either way.
   */
  animate?: boolean;
  /** State chip text. English defaults: "Live" / "Held". */
  labels?: { live?: string; held?: string };
  className?: string;
}

const STATE_TONE: Record<MetricHeroState, SparklineTone> = {
  live: "accent",
  held: "neutral",
  idle: "accent",
};

/**
 * A big tabular number with unit, live/held state and optional sparkline. The
 * number is announced once as "label: value unit" (state included) via a hidden
 * summary; the animated digits themselves are hidden from assistive tech so a
 * fast-updating value never floods a screen reader.
 */
export function MetricHero({
  value,
  unit,
  label,
  state = "idle",
  decimals = 0,
  history,
  min,
  max,
  animate = false,
  labels,
  className,
}: MetricHeroProps) {
  const hasValue = value != null && Number.isFinite(value);
  const stateText = state === "live" ? (labels?.live ?? "Live") : state === "held" ? (labels?.held ?? "Held") : null;
  const spoken = `${label}: ${hasValue ? Number(value.toFixed(decimals)) : "—"}${
    typeof unit === "string" ? ` ${unit}` : ""
  }${stateText ? `, ${stateText}` : ""}`;

  return (
    <div
      role="group"
      aria-label={label}
      data-state={state}
      className={cn("flex items-end justify-between gap-4", className)}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <span>{label}</span>
          {stateText && (
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className={cn("h-1.5 w-1.5 rounded-full", state === "live" && "motion-safe:animate-pulse")}
                style={{
                  backgroundColor: state === "live" ? "var(--success)" : "var(--color-muted-foreground)",
                }}
              />
              {stateText}
            </span>
          )}
        </div>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span aria-hidden className={cn("text-4xl font-semibold leading-none tabular-nums", hasValue ? "text-foreground" : "text-muted-foreground")}>
            {hasValue ? <AnimatedNumber value={value} decimals={decimals} immediate={animate ? undefined : true} /> : "—"}
          </span>
          {unit != null && (
            <span aria-hidden className="text-sm font-medium text-muted-foreground">
              {unit}
            </span>
          )}
        </div>
        <span className="sr-only">{spoken}</span>
      </div>
      {history && history.length >= 2 && (
        <Sparkline
          data={history}
          min={min}
          max={max}
          tone={STATE_TONE[state]}
          width={120}
          height={36}
          area
          className="shrink-0"
        />
      )}
    </div>
  );
}
