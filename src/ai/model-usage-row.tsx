"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { formatCostUsd, formatTokenCount } from "../chat/generation-stats";

export interface ModelUsageRowLabels {
  /** "12 calls". Default English with a singular. */
  calls?: (n: number) => string;
  /** "3.40K tokens". Default `${formatTokenCount(n)} tokens`. */
  tokens?: (n: number) => string;
}

export interface ModelUsageRowProps {
  /** The model's mark (an avatar in a rounded tile). */
  icon?: React.ReactNode;
  name: React.ReactNode;
  /** A muted line after the name: what it was used for. */
  detail?: React.ReactNode;
  calls?: number;
  tokens?: number;
  /** Cost in USD; `null` means the price is unknown and shows "—". Omit to leave the cost out. */
  usd?: number | null;
  /** 0–100: this row's share of the whole, drawn as a thin bar under the line. */
  share?: number;
  /** Replace the number formatting (default: `formatTokenCount`, `formatCostUsd(usd, 2)`). */
  formatTokens?: (n: number) => string;
  formatCost?: (usd: number | null) => string;
  labels?: ModelUsageRowLabels;
  className?: string;
}

/**
 * One model's line in a usage list: its mark and name, what it did, and calls ·
 * tokens · cost, formatted the way `GenerationStats` formats them. Presentational;
 * the host sums its own data.
 */
export function ModelUsageRow({ icon, name, detail, calls, tokens, usd, share, formatTokens, formatCost, labels, className }: ModelUsageRowProps) {
  const parts = [
    calls != null ? (labels?.calls ? labels.calls(calls) : `${calls.toLocaleString()} ${calls === 1 ? "call" : "calls"}`) : null,
    tokens != null ? (labels?.tokens ? labels.tokens(tokens) : `${(formatTokens ?? formatTokenCount)(tokens)} tokens`) : null,
    usd !== undefined ? (formatCost ?? ((v: number | null) => formatCostUsd(v, 2)))(usd) : null,
  ].filter((x): x is string => x != null);
  return (
    <div data-yunui="model-usage-row" className={cn("min-w-0 py-1", className)}>
      {/* A picker row's anatomy: mark, name with the numbers at its end, a second line under the name. */}
      <div className="flex min-h-8 items-center gap-2">
        {icon != null && <span className="flex min-w-5 shrink-0 items-center justify-center">{icon}</span>}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="min-w-24 flex-1 truncate text-ui font-medium" title={typeof name === "string" ? name : undefined}>{name}</span>
            {parts.length > 0 && <span className="ml-auto text-right text-2xs tabular-nums text-muted-foreground">{parts.join(" · ")}</span>}
          </div>
          {detail != null && <div className="truncate text-2xs text-muted-foreground" title={typeof detail === "string" ? detail : undefined}>{detail}</div>}
          {share != null && (
            <div className="mt-1 h-1 overflow-hidden rounded-full bg-muted">
              <div role="presentation" className="h-full rounded-full bg-soft" style={{ width: `${Math.max(0, Math.min(100, share))}%` }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
