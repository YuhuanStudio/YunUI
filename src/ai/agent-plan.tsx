"use client";

import * as React from "react";
import { Check, ListChecks, Minus, Square } from "lucide-react";
import { cn } from "../lib/cn";
import { isComposingKey } from "../lib/composing";
import { onDemand } from "../lib/on-demand";
import type { ReorderLabels } from "../lib/use-reorder";
import { NavStateIndicator } from "../patterns/nav-state-indicator";
import { Button } from "../primitives/button";
import { Chevron, disclosureClass } from "../primitives/parts";
import type { PlanRowSlots } from "./agent-plan-editor";
import { AgentDecision, AgentDisclosure, onAnswerKey, stateMark, type AgentRowState } from "./agent-row";

export type AgentPlanStatus = "pending" | "active" | "waiting" | "done" | "skipped" | "failed";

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
  /** What the step asks before it goes on; shown with Approve and Skip while its `status` is "waiting". */
  ask?: React.ReactNode;
}

/** How the run as a whole stands. */
export type AgentPlanRunStatus = "proposed" | "running" | "waiting" | "stopped" | "done" | "failed";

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
  waiting?: string;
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
  /** Default "Run plan". */
  run?: string;
  /** Default "Run again". */
  runAgain?: string;
  /** Default "Edit". */
  edit?: string;
  /** Ends editing. Default "Done". */
  finishEditing?: string;
  /** Default "Add step". */
  addStep?: string;
  /** In an empty step. Default "Describe the step". */
  placeholder?: string;
  /** Name of a step's field. Default "Step 2". */
  field?: (position: number) => string;
  /** Default "Move step 2". */
  move?: (position: number) => string;
  /** Default "Remove step 2". */
  remove?: (position: number) => string;
  /** Default "Approve". */
  approve?: string;
  /** Default "Skip". */
  skip?: string;
  /** What is spoken while a step is dragged. */
  reorder?: ReorderLabels;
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
  /** Puts Run plan under the steps while `status` is "proposed". */
  onRun?: () => void;
  /** Puts Run again there once the plan is stopped, finished or failed. */
  onRunAgain?: () => void;
  /**
   * Puts Edit under the steps of a proposed plan (at the end of the header of a stopped one): steps not yet run can be renamed, added, removed and
   * dragged into another order. A step whose `label` is not a string can be moved and removed only.
   */
  onItemsChange?: (items: AgentPlanItem[]) => void;
  /** Controlled editing; pair with `onEditingChange`. */
  editing?: boolean;
  onEditingChange?: (editing: boolean) => void;
  /** The yes of a waiting step. */
  onApprove?: (id: string) => void;
  onSkip?: (id: string) => void;
  /** The steps scroll past this height; the header stays where it is. A number is pixels. */
  maxHeight?: number | string;
  /** A complete plan (`status="done"`, or a timed one with every step done or skipped) folds to one line. @defaultValue true */
  collapseWhenDone?: boolean;
}

// Editing is rare, and a chat that only shows a plan never fetches it.
const editor = onDemand(() => import("./agent-plan-editor").then((m) => m.AgentPlanEditor));
function Editor({ read, ...props }: React.ComponentProps<NonNullable<Awaited<ReturnType<typeof editor>>>> & { read: React.ReactNode }) {
  const Loaded = React.use(editor());
  return Loaded ? <Loaded {...props} /> : <>{read}</>;
}

const WORDS: Record<AgentPlanStatus, string> = { pending: "Pending", active: "In progress", waiting: "Waiting for you", done: "Done", skipped: "Skipped", failed: "Failed" };

/** The same marks as every other row of an agent's work; only "skipped" is the plan's own. */
const STATE: Record<Exclude<AgentPlanStatus, "skipped">, AgentRowState> = { pending: "pending", active: "running", waiting: "waiting", done: "done", failed: "failed" };

const INK: Record<AgentPlanStatus, string> = {
  pending: "text-soft",
  active: "text-foreground font-medium",
  waiting: "text-foreground font-medium",
  done: "text-muted-foreground",
  skipped: "text-muted-foreground line-through",
  failed: "text-foreground",
};

const RUN_WORDS: Record<AgentPlanRunStatus, string> = { proposed: "Proposed", running: "Running", waiting: "Waiting for you", stopped: "Stopped", done: "Finished", failed: "Failed" };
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
 * With `onRun` and `onItemsChange` it is first a proposal that can be edited; a waiting step asks in its own row.
 * The proposal, the editing, the ask, the run's time, results and one-line finish adapt Beautiful UI's `TaskRowsPlan.tsx` (commit d89776f, MIT).
 */
export function AgentPlan({ items, open, defaultOpen = true, onOpenChange, labels, className, elapsedMs, status, onStop, collapseWhenDone = true, onRun, onRunAgain, onItemsChange, editing, onEditingChange, onApprove, onSkip, maxHeight }: AgentPlanProps) {
  const done = items.filter((item) => item.status === "done").length;
  const complete = status === "done" || (status === undefined && elapsedMs !== undefined && items.every((item) => item.status === "done" || item.status === "skipped"));
  const oneLine = complete && collapseWhenDone;
  // A choice holds until the plan finishes (or starts again).
  const [choice, setChoice] = React.useState<{ oneLine: boolean; open: boolean } | null>(null);
  const isOpen = open ?? (choice?.oneLine === oneLine ? choice.open : oneLine ? false : defaultOpen);
  const listId = React.useId();
  const proposed = status === "proposed";
  const editable = Boolean(onItemsChange) && (proposed || status === "stopped");
  const [ownEditing, setOwnEditing] = React.useState(false);
  if (!editable && ownEditing) setOwnEditing(false);
  const isEditing = editable && (editing ?? ownEditing);
  const toggleRef = React.useRef<HTMLButtonElement>(null);
  const editRef = React.useRef<HTMLButtonElement>(null);
  // In a list of its own height, the step being worked on is kept in sight; the page is not scrolled.
  const list = React.useRef<HTMLUListElement>(null);
  const currentId = items.find((item) => item.status === "active" || item.status === "waiting")?.id;
  React.useLayoutEffect(() => {
    const box = list.current;
    const row = box?.querySelector<HTMLElement>("[aria-current=step]");
    if (maxHeight === undefined || !box || !row) return;
    const above = row.getBoundingClientRect().top - box.getBoundingClientRect().top;
    const below = above + row.offsetHeight - box.clientHeight;
    if (above < 0) box.scrollTop += above;
    else if (below > 0) box.scrollTop += Math.min(below, above);
  }, [currentId, maxHeight]);
  if (items.length === 0) return null;
  const setOpen = (next: boolean) => {
    if (open === undefined) setChoice({ oneLine, open: next });
    onOpenChange?.(next);
  };
  const toggle = () => setOpen(!isOpen);
  const shown = isOpen || isEditing;
  const setEditing = (next: boolean) => {
    setOwnEditing(next);
    onEditingChange?.(next);
  };
  const startEditing = () => {
    if (!isOpen) setOpen(true);
    setEditing(true);
  };
  // Steps left without words go with the editing that made them.
  const finishEditing = () => {
    const kept = items.filter((item) => item.label !== "");
    if (kept.length && kept.length < items.length) onItemsChange?.(kept);
    setEditing(false);
  };
  // The control pressed is gone once the host answers; the plan's own line keeps the focus.
  const act = (run: () => void) => () => {
    toggleRef.current?.focus({ preventScroll: true });
    run();
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!isEditing || event.key !== "Escape" || event.defaultPrevented || isComposingKey(event)) return;
    event.preventDefault();
    event.stopPropagation();
    editRef.current?.focus();
    finishEditing();
  };
  const time = elapsedMs === undefined ? undefined : clock(elapsedMs);
  const stopped = status === "stopped";
  const canStop = onStop && !complete && (status === undefined || status === "running" || status === "waiting");
  const canRunAgain = onRunAgain && (complete || stopped || status === "failed");
  const waiting = items.find((item) => item.status === "waiting");
  const runState = status && RUN_STATES[status];
  const runWords = status ? labels?.status?.[status] ?? RUN_WORDS[status] : undefined;
  const listOf = (rows: React.ReactNode) => (
    <ul
      ref={list}
      id={listId}
      hidden={!shown}
      // a region that scrolls has to be reachable without a pointer
      tabIndex={maxHeight === undefined ? undefined : 0}
      aria-label={maxHeight === undefined ? undefined : labels?.title ?? "Plan"}
      className={maxHeight === undefined ? undefined : "overflow-y-auto overscroll-contain [scrollbar-width:thin] focus-ring-inset"}
      style={{ maxHeight }}
    >
      {rows}
    </ul>
  );
  const row = (item: AgentPlanItem, index: number, edit: PlanRowSlots = {}) => {
    const asks = item.status === "waiting" && (onApprove || onSkip);
    return (
      <li
        key={item.id}
        {...edit.item}
        data-status={item.status}
        aria-current={item.status === "active" || item.status === "waiting" ? "step" : undefined}
        tabIndex={item.status === "waiting" || item.ask != null ? -1 : undefined}
        onKeyDown={asks ? onAnswerKey : undefined}
        className={cn("relative rounded-xl pl-3 pr-2 focus-ring-inset data-[reorder=active]:bg-popover data-[reorder=active]:shadow-raised", item.note != null ? "py-1" : undefined)}
      >
        <div className={cn("relative -ml-3 flex gap-2 pl-3", item.note != null ? "min-h-9" : "min-h-8 py-1.5")}>
          {/* Beside the step's own line, not the middle of what it opens. */}
          {(item.status === "active" || item.status === "waiting") && <NavStateIndicator active running={item.status === "active"} style={{ left: 0 }} />}
          <span className="flex h-5 w-3.5 shrink-0 items-center justify-center">
            {edit.mark ?? (item.status === "waiting" ? null : item.status === "skipped" ? (
              <Minus aria-hidden className="size-3.5 text-muted-foreground" />
            ) : proposed && item.status === "pending" ? (
              <span aria-hidden className="text-xs tabular-nums text-muted-foreground">{index + 1}</span>
            ) : (
              stateMark(STATE[item.status])
            ))}
          </span>
          <span className="sr-only">{labels?.[item.status] ?? WORDS[item.status]}</span>
          <span className="min-w-0 flex-1">
            {edit.label ?? <span title={typeof item.label === "string" ? item.label : undefined} className={cn("block text-ui leading-5", item.wrap ? "break-words" : "truncate", INK[item.status])}>{item.label}</span>}
            {item.note != null && <span title={typeof item.note === "string" ? item.note : undefined} className={cn("block text-xs leading-4 text-muted-foreground", item.wrap ? "break-words" : "truncate")}>{item.note}</span>}
          </span>
          {edit.end ?? (item.result != null && <span className="shrink-0 whitespace-nowrap text-right text-xs leading-5 tabular-nums text-muted-foreground">{item.result}</span>)}
        </div>
        {item.ask != null || asks ? (
          // It eases open and shut under its step, so the list never jumps.
          <AgentDisclosure open={item.status === "waiting"}>
            <div className="flex flex-col gap-2 pb-2 pl-[1.375rem]">
              {item.ask != null ? <div className="break-words text-ui text-muted-foreground">{item.ask}</div> : null}
              {asks ? (
                <AgentDecision
                  allowLabel={labels?.approve ?? "Approve"}
                  denyLabel={labels?.skip ?? "Skip"}
                  onAllow={onApprove && act(() => onApprove(item.id))}
                  onDeny={onSkip && act(() => onSkip(item.id))}
                  denyShown={Boolean(onSkip)}
                />
              ) : null}
            </div>
          </AgentDisclosure>
        ) : null}
      </li>
    );
  };
  const readList = listOf(items.map((item, index) => row(item, index)));
  return (
    <div data-yunui="agent-plan" className={cn("min-w-0", className)} onKeyDown={onKeyDown}>
      <div className="flex min-w-0 items-center justify-between gap-2">
      <button ref={toggleRef} type="button" aria-expanded={shown} aria-controls={listId} disabled={isEditing || (open !== undefined && !onOpenChange)} onClick={toggle} className={cn(disclosureClass, "w-fit min-w-0 max-w-full pl-3 disabled:pointer-events-none")}>
        {oneLine ? (
          <span className="flex min-w-0 items-start gap-2 leading-5">
            <span className="flex h-5 shrink-0 items-center"><Check aria-hidden className="size-3.5 text-muted-foreground" /></span>
            <span className="flex min-w-0 flex-wrap items-center gap-x-2">
            <span className="shrink-0 whitespace-nowrap text-soft tabular-nums">{labels?.finished?.(time) ?? (time ? `Finished in ${time}` : "Finished")}{" ·"}</span>{" "}
            <span className="flex shrink-0 items-center gap-2 whitespace-nowrap">
              <span className="tabular-nums text-muted-foreground">{labels?.steps?.(done, items.length) ?? (done === items.length ? `${done} ${done === 1 ? "step" : "steps"}` : `${done} of ${items.length} steps`)}</span>
              <Chevron open={shown} />
            </span>
            </span>
          </span>
        ) : (
          <span className="flex min-w-0 items-start gap-2 leading-5">
            {/* The name is never squeezed: what has no room beside it goes under it whole. Only a long name is cut.
                The glyph stays level with the first line, so a second one starts under the name. */}
            <span className="flex h-5 shrink-0 items-center"><ListChecks aria-hidden className="size-3.5 text-muted-foreground" /></span>
            <span className="flex min-w-0 flex-wrap items-center gap-x-2">
            <span className="max-w-32 shrink-0 truncate font-medium">{labels?.title ?? "Plan"}</span>{" "}
            <span className="flex shrink-0 items-center gap-2 whitespace-nowrap">
              {stopped ? null : <span className="text-xs tabular-nums text-muted-foreground">{proposed ? labels?.steps?.(items.length, items.length) ?? `${items.length} ${items.length === 1 ? "step" : "steps"}` : labels?.count?.(done, items.length) ?? `${done} of ${items.length}`}</span>}
              {time ? <span className="text-xs tabular-nums text-muted-foreground">{time}</span> : null}
              <Chevron open={shown} />
            </span>
            {status ? (
              // While the waiting step is in sight it says so itself, with its mark and its answers. A status
              // with no room beside the name goes under it whole.
              runState && !(status === "waiting" && shown && waiting)
                ? <span data-run-status={status} className="flex shrink-0 items-center gap-1 whitespace-nowrap text-xs text-soft">{stateMark(runState)}{stopped ? labels?.stoppedAfter?.(done, items.length) ?? `Stopped after ${done} of ${items.length}` : runWords}</span>
                : <span data-run-status={status} className="sr-only">{runWords}</span>
            ) : null}
            </span>
          </span>
        )}
      </button>
      {/* One place for what can be done with the plan as a whole, so nothing below moves when it changes. */}
      <span className="ml-auto flex shrink-0 items-center gap-1">
        {editable && !proposed ? (
          <Button ref={editRef} type="button" size="sm" variant="ghost" onPointerEnter={() => void editor()} onFocus={() => void editor()} onClick={isEditing ? finishEditing : startEditing}>
            {isEditing ? labels?.finishEditing ?? "Done" : labels?.edit ?? "Edit"}
          </Button>
        ) : null}
        {canStop ? (
          <Button type="button" size="sm" variant="ghost" onClick={act(onStop)}>
            <Square aria-hidden className="size-3 fill-current" />
            {labels?.stop ?? "Stop"}
          </Button>
        ) : null}
        {canRunAgain ? <Button type="button" size="sm" variant={stopped || status === "failed" ? "secondary" : "ghost"} onClick={act(onRunAgain)}>{labels?.runAgain ?? "Run again"}</Button> : null}
      </span>
      </div>
      {isEditing ? (
        <React.Suspense fallback={readList}>
          <Editor read={readList} items={items} onItemsChange={onItemsChange!} labels={labels} list={listOf} row={row} />
        </React.Suspense>
      ) : readList}
      {/* A proposal is answered after it is read: Run and Edit stand under its steps. */}
      {proposed && (onRun || editable) ? (
        <div data-plan-foot hidden={!shown} className={cn("flex flex-wrap items-center gap-1 pl-3 pt-2", !shown && "hidden")}>
          {onRun ? <Button type="button" size="sm" variant="primary" onClick={act(() => { if (isEditing) finishEditing(); onRun(); })}>{labels?.run ?? "Run plan"}</Button> : null}
          {editable ? (
            <Button ref={editRef} type="button" size="sm" variant="ghost" onPointerEnter={() => void editor()} onFocus={() => void editor()} onClick={isEditing ? finishEditing : startEditing}>
              {isEditing ? labels?.finishEditing ?? "Done" : labels?.edit ?? "Edit"}
            </Button>
          ) : null}
        </div>
      ) : null}
      {waiting ? <span role="status" className="sr-only">{(labels?.waiting ?? WORDS.waiting) + (typeof waiting.label === "string" ? `: ${waiting.label}` : "")}</span> : null}
    </div>
  );
}
