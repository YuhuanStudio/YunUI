"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { Progress } from "../primitives/progress";
import { formatCallCount, formatCostUsd, formatTokensShort } from "../lib/format";

export interface ModelUsageRowLabels {
  /** "12 calls". Default English with a singular. */
  calls?: (n: number) => string;
  /** "3.4K tokens". Default `${formatTokensShort(n)} tokens`. */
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
  /** Replace the number formatting (default: `formatTokensShort`, `formatCostUsd(usd, 2)`). */
  formatTokens?: (n: number) => string;
  formatCost?: (usd: number | null) => string;
  labels?: ModelUsageRowLabels;
  className?: string;
}

/**
 * One model's line in a usage list: its mark and name, what it did, and calls ·
 * tokens · cost, in the short form every usage surface shows. Presentational;
 * the host sums its own data.
 */
export function ModelUsageRow({ icon, name, detail, calls, tokens, usd, share, formatTokens, formatCost, labels, className }: ModelUsageRowProps) {
  const parts = [
    calls != null ? (labels?.calls ?? formatCallCount)(calls) : null,
    tokens != null ? (labels?.tokens ? labels.tokens(tokens) : `${(formatTokens ?? formatTokensShort)(tokens)} tokens`) : null,
    usd !== undefined ? (formatCost ?? ((v: number | null) => formatCostUsd(v, 2)))(usd) : null,
  ].filter((x): x is string => x != null);
  return (
    <div data-yunui="model-usage-row" className={cn("min-w-0 py-1", className)}>
      {/* A picker row's anatomy: mark, name with the numbers at its end, a second line under the name. Where
          they do not fit on one line, the numbers go under the note, never between it and the name. */}
      <div className="flex min-h-8 items-center gap-2">
        {icon != null && <span className="flex min-w-5 shrink-0 items-center justify-center">{icon}</span>}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <div className="min-w-0 flex-[1_1_6rem]">
              <div className="truncate text-ui font-medium" title={typeof name === "string" ? name : undefined}>{name}</div>
              {detail != null && <div className="truncate text-2xs text-muted-foreground" title={typeof detail === "string" ? detail : undefined}>{detail}</div>}
            </div>
            {parts.length > 0 && <span className="text-2xs tabular-nums text-muted-foreground">{parts.join(" · ")}</span>}
          </div>
          {share != null && (
            // drawn only: the numbers beside the name say it
            <Progress aria-hidden value={Math.max(0, Math.min(100, share || 0))} className="mt-1" indicatorClassName="bg-soft" />
          )}
        </div>
      </div>
    </div>
  );
}
