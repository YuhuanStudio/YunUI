"use client";

import * as React from "react";
import { ListChecks, Minus } from "lucide-react";
import { cn } from "../lib/cn";
import { NavStateIndicator } from "../patterns/nav-state-indicator";
import { Chevron, disclosureClass } from "../primitives/parts";
import { stateMark, type AgentRowState } from "./agent-row";

export type AgentPlanStatus = "pending" | "active" | "done" | "skipped" | "failed";

export interface AgentPlanItem {
  id: string;
  label: React.ReactNode;
  status: AgentPlanStatus;
  /** A short second line: why it was skipped, what failed, what it found. */
  note?: React.ReactNode;
}

export interface AgentPlanLabels {
  /** Default "Plan". */
  title?: string;
  /** Default "3 of 7". */
  count?: (done: number, total: number) => string;
  /** Spoken before each item. */
  pending?: string;
  active?: string;
  done?: string;
  skipped?: string;
  failed?: string;
}

export interface AgentPlanProps {
  items: readonly AgentPlanItem[];
  /** Controlled fold; pair with `onOpenChange`. */
  open?: boolean;
  /** @defaultValue true */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: AgentPlanLabels;
  className?: string;
}

const WORDS: Record<AgentPlanStatus, string> = { pending: "Pending", active: "In progress", done: "Done", skipped: "Skipped", failed: "Failed" };

/** The same marks as every other row of an agent's work; only "skipped" is the plan's own. */
const STATE: Record<Exclude<AgentPlanStatus, "skipped">, AgentRowState> = { pending: "pending", active: "running", done: "done", failed: "failed" };

const INK: Record<AgentPlanStatus, string> = {
  pending: "text-soft",
  active: "text-foreground font-medium",
  done: "text-muted-foreground",
  skipped: "text-muted-foreground line-through",
  failed: "text-foreground",
};

/**
 * The to-do list an agent keeps while it works: one line an item with an optional note, and how many are done.
 * Presentational: the host owns the items and their status. It folds; a click wins.
 */
export function AgentPlan({ items, open, defaultOpen = true, onOpenChange, labels, className }: AgentPlanProps) {
  const [inner, setInner] = React.useState(defaultOpen);
  const isOpen = open ?? inner;
  const listId = React.useId();
  if (items.length === 0) return null;
  const done = items.filter((item) => item.status === "done").length;
  const toggle = () => {
    if (open === undefined) setInner(!isOpen);
    onOpenChange?.(!isOpen);
  };
  return (
    <div data-yunui="agent-plan" className={cn("min-w-0", className)}>
      <button type="button" aria-expanded={isOpen} aria-controls={listId} disabled={open !== undefined && !onOpenChange} onClick={toggle} className={cn(disclosureClass, "w-fit max-w-full pl-3")}>
        <ListChecks aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="min-w-0 truncate font-medium">{labels?.title ?? "Plan"}</span>{" "}
        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{labels?.count?.(done, items.length) ?? `${done} of ${items.length}`}</span>
        <Chevron open={isOpen} />
      </button>
      <ul id={listId} hidden={!isOpen}>
        {items.map((item) => (
          <li key={item.id} data-status={item.status} aria-current={item.status === "active" ? "step" : undefined} className={cn("relative flex gap-2 pl-3 pr-2", item.note != null ? "min-h-11 py-1" : "min-h-8 py-1.5")}>
            {item.status === "active" && <NavStateIndicator active running style={{ left: 0 }} />}
            <span className="flex h-5 w-3.5 shrink-0 items-center justify-center">
              {item.status === "skipped" ? <Minus aria-hidden className="size-3.5 text-muted-foreground" /> : stateMark(STATE[item.status])}
            </span>
            <span className="sr-only">{labels?.[item.status] ?? WORDS[item.status]}</span>
            <span className="min-w-0 flex-1">
              <span title={typeof item.label === "string" ? item.label : undefined} className={cn("block truncate text-ui leading-5", INK[item.status])}>{item.label}</span>
              {item.note != null && <span title={typeof item.note === "string" ? item.note : undefined} className="block truncate text-xs leading-4 text-muted-foreground">{item.note}</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
