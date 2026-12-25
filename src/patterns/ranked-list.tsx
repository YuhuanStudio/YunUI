"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { StateMessage } from "../primitives/state-message";

export interface RankedListItem {
  id: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Chips between the name and the value. */
  badges?: React.ReactNode;
  /** Right-aligned figure ("12 calls · 3K tokens"). */
  value?: React.ReactNode;
}

export interface RankedListProps {
  items: readonly RankedListItem[];
  /** Accessible name of the list. */
  ariaLabel?: string;
  /** Shown when `items` is empty. */
  empty?: React.ReactNode;
  className?: string;
}

/** A numbered, divided ranking ("top users"): rank, title and subtitle, badges, value. */
export function RankedList({ items, ariaLabel, empty, className }: RankedListProps) {
  if (!items.length) return empty != null ? <StateMessage size="line" title={empty} className={className} /> : null;
  return (
    <ol data-yunui="ranked-list" aria-label={ariaLabel} className={cn("m-0 flex list-none flex-col divide-y divide-hairline p-0", className)}>
      {items.map((it, i) => (
        <li key={it.id} className={cn("flex items-center gap-3 py-1.5 text-ui", it.subtitle != null ? "min-h-11" : "min-h-8")}>
          <span aria-hidden className="w-5 shrink-0 text-right text-xs tabular-nums text-muted-foreground">{i + 1}</span>
          <span className="min-w-0 flex-1">
            <span title={typeof it.title === "string" ? it.title : undefined} className="block truncate">{it.title}</span>
            {it.subtitle != null && <span title={typeof it.subtitle === "string" ? it.subtitle : undefined} className="block truncate text-2xs text-muted-foreground">{it.subtitle}</span>}
          </span>
          {it.badges}
          {it.value != null && <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{it.value}</span>}
        </li>
      ))}
    </ol>
  );
}
