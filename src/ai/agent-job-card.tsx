"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../lib/cn";
import { Button, IconButton, Progress } from "../primitives";
import { AgentRunStatus, type AgentRunState } from "./agent-run-status";
import { statusIcon, statusText as stepStatusText, type AgentTimelineLabels, type AgentTimelineTaskBlock } from "./agent-timeline";

export type AgentJobStatus = "running" | "done" | "failed" | "cancelled";

export interface AgentJobCardLabels extends AgentTimelineLabels {
  /** The stop button. Default "Stop". */
  cancel?: string;
  /** Accessible name of the progress bar. Default "Progress". */
  progress?: string;
}

export interface AgentJobCardProps {
  title: React.ReactNode;
  /** An optional glyph before the title. The status line already carries the spinner or check. */
  icon?: React.ReactNode;
  status: AgentJobStatus;
  /** Steps finished and steps in all: drives the progress bar while running. */
  done?: number;
  total?: number;
  /** The one status line ("Reading 2 of 5 · you can do something else"), shown with `AgentRunStatus`. */
  statusText?: string;
  /** Stop the job. The button shows only while running. */
  onCancel?: () => void;
  /** The job's steps, as timeline task blocks. Open while running, collapsed once finished. */
  steps?: readonly AgentTimelineTaskBlock[];
  /** What the job produced (a note, a quiz…): sits below the steps, inside the card. */
  result?: React.ReactNode;
  /** Plain placement inside something that already is a row or card: no border, no title (the title stays as the accessible name). */
  compact?: boolean;
  labels?: AgentJobCardLabels;
  className?: string;
}

const PHASE: Record<AgentJobStatus, AgentRunState> = { running: "acting", done: "completed", failed: "failed", cancelled: "cancelled" };

/**
 * A long job an assistant runs in the background. One line says what it is and where it has got to, a hairline shows how
 * far, and the steps sit under it: open while it runs, folded once it is over. Presentational: the host runs the job,
 * reports `done` / `total` / `steps`, and handles the stop.
 */
export function AgentJobCard({ title, icon, status, done = 0, total = 0, statusText, onCancel, steps = [], result, compact, labels, className }: AgentJobCardProps) {
  const running = status === "running";
  // Open while it runs, folded once it is over; a click wins either way.
  const [userOpen, setUserOpen] = React.useState<boolean | null>(null);
  const open = userOpen ?? running;
  const stepsId = React.useId();
  const L = labels ?? {};
  const counts = { steps: steps.length, reasoning: 0, tools: 0, tasks: steps.length, approvals: 0 };
  const stepsName = L.summary?.(counts) ?? (running ? `Step ${Math.min(done + 1, Math.max(total, 1))} of ${Math.max(total, 1)}` : `${steps.length} ${steps.length === 1 ? "step" : "steps"}`);
  const pct = Math.max(4, Math.round(((done + 0.5) / Math.max(1, total)) * 100));

  return (
    <div
      data-yunui="agent-job-card"
      data-status={status}
      aria-label={typeof title === "string" ? title : undefined}
      className={cn("min-w-0 text-[13px]", !compact && "overflow-hidden rounded-xl border border-border bg-card text-card-foreground", className)}
    >
      <div className={cn("flex min-h-10 items-center gap-1", !compact && "pl-3 pr-1.5")}>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 py-1">
          {!compact && (
            <span className="flex min-w-0 max-w-full items-center gap-2 font-medium">
              {icon != null && <span aria-hidden className="flex shrink-0 text-muted-foreground [&_svg]:size-4">{icon}</span>}
              <span className="truncate">{title}</span>
            </span>
          )}
          {statusText != null && <AgentRunStatus label={statusText} phase={PHASE[status]} active={running} className="min-h-0 min-w-0 py-0 text-xs" />}
        </div>
        {running && onCancel && <Button size="sm" variant="ghost" onClick={onCancel}>{L.cancel ?? "Stop"}</Button>}
        {steps.length > 0 && (
          <IconButton
            size="sm"
            tooltip={false}
            className="size-7"
            label={stepsName}
            aria-expanded={open}
            aria-controls={stepsId}
            icon={<ChevronDown className={cn("size-3.5 transition-transform duration-(--dur-fast)", open && "rotate-180")} />}
            onClick={() => setUserOpen(!open)}
          />
        )}
      </div>
      {running && total > 0 && <Progress value={pct} className="h-0.5 rounded-none bg-foreground/10" aria-label={L.progress ?? "Progress"} />}
      {steps.length > 0 && (
        <div
          id={stepsId}
          aria-hidden={!open}
          inert={!open}
          className={cn("grid transition-[grid-template-rows,opacity] duration-(--dur-slow) ease-(--ease-standard) motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
        >
          <ul className={cn("min-h-0 overflow-hidden", compact && open && "max-h-48 overflow-y-auto")}>
            {steps.map((step, i) => (
              <li key={step.id} className={cn("flex min-w-0 items-start gap-2 py-1 leading-5", !compact && "px-3", i === 0 && "pt-2", i === steps.length - 1 && "pb-2.5")}>
                <span className="flex h-5 items-center">{statusIcon(step.status)}</span>
                <span className="sr-only">{stepStatusText(step.status, L)}</span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate", step.status === "running" ? "text-foreground" : "text-muted-foreground")}>{step.label}</span>
                  {step.details?.map((detail) => <span key={detail.id} className="flex justify-between gap-3 text-xs text-muted-foreground"><span className="min-w-0 truncate">{detail.label}</span>{detail.meta != null && <span className="shrink-0 tabular-nums">{detail.meta}</span>}</span>)}
                </span>
                {step.amount != null && <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{step.amount}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {result != null && <div className={cn(!compact && "border-t border-border p-1.5")}>{result}</div>}
    </div>
  );
}
