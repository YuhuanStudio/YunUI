"use client";

import * as React from "react";
import { Check, ListChecks, Minus, Square } from "lucide-react";
import { cn } from "../lib/cn";
import { NavStateIndicator } from "../patterns/nav-state-indicator";
import { Button } from "../primitives/button";
import { Chevron, disclosureClass } from "../primitives/parts";
import { stateMark, type AgentRowState } from "./agent-row";

export type AgentPlanStatus = "pending" | "active" | "done" | "skipped" | "failed";

export interface AgentPlanItem {
  id: string;
  label: React.ReactNode;
  status: AgentPlanStatus;
  /** A short second line: why it was skipped, what failed, what it found. */
  note?: React.ReactNode;
  /** What the step came to, at the end of its row ("128 files"). */
  result?: React.ReactNode;
  /** A long label and note wrap instead of being cut off. */
  wrap?: boolean;
}

/** How the run as a whole stands. */
export type AgentPlanRunStatus = "running" | "waiting" | "stopped" | "done" | "failed";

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
  /** The status word in the header. Defaults "Running", "Waiting for you", "Stopped", "Finished", "Failed". */
  status?: Partial<Record<AgentPlanRunStatus, string>>;
  /** @deprecated Not drawn: the count in the header says it. */
  step?: (current: number, total: number) => string;
  /** Default "Stopped after 2 of 5". */
  stoppedAfter?: (done: number, total: number) => string;
  /** The one line of a finished plan. Default "Finished in 0:10", or "Finished" without a time. */
  finished?: (time: string | undefined) => string;
  /** After it. Default "5 steps", or "3 of 5 steps" when some did not run. */
  steps?: (done: number, total: number) => string;
  /** Default "Stop". */
  stop?: string;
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
  /** Time spent so far, as the host counts it; shown as m:ss. */
  elapsedMs?: number;
  /** A status word in the header; `done` also says the plan is complete. */
  status?: AgentPlanRunStatus;
  /** Puts Stop at the end of the header while the plan runs or waits. */
  onStop?: () => void;
  /** A complete plan (`status="done"`, or a timed one with every step done or skipped) folds to one line. @defaultValue true */
  collapseWhenDone?: boolean;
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

const RUN_WORDS: Record<AgentPlanRunStatus, string> = { running: "Running", waiting: "Waiting for you", stopped: "Stopped", done: "Finished", failed: "Failed" };
/** Running says nothing in the head: the count, the time and the breathing line beside the step already do. */
const RUN_STATES: Partial<Record<AgentPlanRunStatus, AgentRowState>> = { waiting: "waiting", failed: "failed", stopped: "cancelled", done: "done" };

function clock(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const seconds = String(total % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
}

/**
 * The to-do list an agent keeps while it works: one line an item with an optional note, and how many are done.
 * Presentational: the host owns the items, their status and the time. It folds; a click wins.
 * The run's time, results, foot and one-line finish adapt Beautiful UI's `TaskRowsPlan.tsx` (commit d89776f, MIT).
 */
export function AgentPlan({ items, open, defaultOpen = true, onOpenChange, labels, className, elapsedMs, status, onStop, collapseWhenDone = true }: AgentPlanProps) {
  const done = items.filter((item) => item.status === "done").length;
  const complete = status === "done" || (status === undefined && elapsedMs !== undefined && items.every((item) => item.status === "done" || item.status === "skipped"));
  const oneLine = complete && collapseWhenDone;
  // A choice holds until the plan finishes (or starts again).
  const [choice, setChoice] = React.useState<{ oneLine: boolean; open: boolean } | null>(null);
  const isOpen = open ?? (choice?.oneLine === oneLine ? choice.open : oneLine ? false : defaultOpen);
  const listId = React.useId();
  if (items.length === 0) return null;
  const toggle = () => {
    if (open === undefined) setChoice({ oneLine, open: !isOpen });
    onOpenChange?.(!isOpen);
  };
  const time = elapsedMs === undefined ? undefined : clock(elapsedMs);
  const stopped = status === "stopped";
  const canStop = onStop && !complete && (status === undefined || status === "running" || status === "waiting");
  const runState = status && RUN_STATES[status];
  const runWords = status ? labels?.status?.[status] ?? RUN_WORDS[status] : undefined;
  return (
    <div data-yunui="agent-plan" className={cn("min-w-0", className)}>
      <div className="flex min-w-0 items-center justify-between gap-2">
      <button type="button" aria-expanded={isOpen} aria-controls={listId} disabled={open !== undefined && !onOpenChange} onClick={toggle} className={cn(disclosureClass, "w-fit min-w-0 max-w-full pl-3")}>
        {oneLine ? (
          <>
            <Check aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="min-w-0 truncate text-soft tabular-nums">
              {labels?.finished?.(time) ?? (time ? `Finished in ${time}` : "Finished")}
              {" · "}
              {labels?.steps?.(done, items.length) ?? (done === items.length ? `${done} ${done === 1 ? "step" : "steps"}` : `${done} of ${items.length} steps`)}
            </span>
          </>
        ) : (
          <>
            <ListChecks aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="min-w-0 truncate font-medium">{labels?.title ?? "Plan"}</span>{" "}
            {stopped ? null : <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{labels?.count?.(done, items.length) ?? `${done} of ${items.length}`}</span>}
            {status ? (
              runState
                ? <span data-run-status={status} className="flex min-w-0 items-center gap-1 text-xs text-soft">{stateMark(runState)}<span className="truncate">{stopped ? labels?.stoppedAfter?.(done, items.length) ?? `Stopped after ${done} of ${items.length}` : runWords}</span></span>
                : <span data-run-status={status} className="sr-only">{runWords}</span>
            ) : null}
            {time ? <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{time}</span> : null}
          </>
        )}
        <Chevron open={isOpen} />
      </button>
      {canStop ? (
        <Button type="button" size="sm" variant="ghost" onClick={onStop} className="shrink-0">
          <Square aria-hidden className="size-3 fill-current" />
          {labels?.stop ?? "Stop"}
        </Button>
      ) : null}
      </div>
      <ul id={listId} hidden={!isOpen}>
        {items.map((item) => (
          <li key={item.id} data-status={item.status} aria-current={item.status === "active" ? "step" : undefined} className={cn("relative flex gap-2 pl-3 pr-2", item.note != null ? "min-h-11 py-1" : "min-h-8 py-1.5")}>
            {item.status === "active" && <NavStateIndicator active running style={{ left: 0 }} />}
            <span className="flex h-5 w-3.5 shrink-0 items-center justify-center">
              {item.status === "skipped" ? <Minus aria-hidden className="size-3.5 text-muted-foreground" /> : stateMark(STATE[item.status])}
            </span>
            <span className="sr-only">{labels?.[item.status] ?? WORDS[item.status]}</span>
            <span className="min-w-0 flex-1">
              <span title={typeof item.label === "string" ? item.label : undefined} className={cn("block text-ui leading-5", item.wrap ? "break-words" : "truncate", INK[item.status])}>{item.label}</span>
              {item.note != null && <span title={typeof item.note === "string" ? item.note : undefined} className={cn("block text-xs leading-4 text-muted-foreground", item.wrap ? "break-words" : "truncate")}>{item.note}</span>}
            </span>
            {item.result != null && <span title={typeof item.result === "string" ? item.result : undefined} className="max-w-[40%] shrink-0 truncate text-right text-xs leading-5 tabular-nums text-muted-foreground">{item.result}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
