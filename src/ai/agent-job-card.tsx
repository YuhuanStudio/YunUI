"use client";

import * as React from "react";
import { CircleHelp, Clock3, Pause, Play } from "lucide-react";
import { cn } from "../lib/cn";
import { NavStateIndicator } from "../patterns/nav-state-indicator";
import { Button } from "../primitives/button";
import { Chevron, IconAction } from "../primitives/parts";
import { Progress } from "../primitives/progress";
import { stateMark } from "./agent-row";
import { AgentRunStatus, type AgentRunState } from "./agent-run-status";
import { statusText as stepStatusText, type AgentTimelineLabels, type AgentTimelineTaskBlock } from "./agent-timeline";

/** `waiting` means the job needs the person; `queued` has not started; `paused` was stopped for now; `stopping` was told to stop and has not yet. */
export type AgentJobStatus = "queued" | "running" | "waiting" | "paused" | "stopping" | "done" | "failed" | "cancelled";

export interface AgentJobCardLabels extends AgentTimelineLabels {
  /** The stop button. Default "Stop". */
  cancel?: string;
  /** Accessible name of the progress bar. Default "Progress". */
  progress?: string;
  /** Default "Pause". */
  pause?: string;
  /** Default "Resume". */
  resume?: string;
  /** The status line of a queued job without `statusText`. Default "Queued". */
  queued?: string;
  /** Default "Needs you". */
  waiting?: string;
  /** Default "Paused". */
  paused?: string;
  /** The status line of a stopping job without `statusText`. Default "Stopping…". */
  stopping?: string;
  /** Name of the fold button when there are sub-jobs and no steps. Default "3 sub-tasks". */
  subJobs?: (count: number) => string;
}

/** A job inside a job (a sub-agent): one row, with its own sub-jobs indented under it. */
export interface AgentSubJob {
  id: string;
  title: React.ReactNode;
  status: AgentJobStatus;
  /** What it is doing, at the end of its row. */
  statusText?: string;
  /** Makes the row pressable: show this sub-agent's own transcript. */
  onOpen?: () => void;
  children?: readonly AgentSubJob[];
}

export interface AgentJobCardProps {
  title: React.ReactNode;
  /** An optional glyph before the title. The status line already carries the spinner or check. */
  icon?: React.ReactNode;
  status: AgentJobStatus;
  /** Steps finished and steps in all: drives the progress bar. */
  done?: number;
  total?: number;
  /** The one status line ("Reading 2 of 5 · you can do something else"). */
  statusText?: string;
  /** Stop the job. The button shows while it is not over. */
  onCancel?: () => void;
  /** Shows a pause button while running. */
  onPause?: () => void;
  /** Shows a resume button while paused. */
  onResume?: () => void;
  /** The job's steps, as timeline task blocks. Open until the job is over, then collapsed. */
  steps?: readonly AgentTimelineTaskBlock[];
  /** Sub-agents' jobs, shown as rows with the steps. */
  children?: readonly AgentSubJob[];
  /** What the job produced (a report, a change, a data set…): sits below the steps, inside the card. */
  result?: React.ReactNode;
  /** Plain placement inside something that already is a row or card: no border, no title (the title stays as the accessible name). */
  compact?: boolean;
  labels?: AgentJobCardLabels;
  className?: string;
}

const PHASE: Record<"running" | "stopping" | "done" | "failed" | "cancelled", AgentRunState> = { running: "acting", stopping: "acting", done: "completed", failed: "failed", cancelled: "cancelled" };
const HELD = { queued: Clock3, waiting: CircleHelp, paused: Pause } as const;
const HELD_WORDS = { queued: "Queued", waiting: "Needs you", paused: "Paused" };

const isHeld = (status: AgentJobStatus): status is keyof typeof HELD => status in HELD;

function subStatusWords(status: AgentJobStatus, labels: AgentJobCardLabels) {
  if (isHeld(status)) return labels[status] ?? HELD_WORDS[status];
  if (status === "stopping") return labels.stopping ?? "Stopping…";
  return stepStatusText(status, labels);
}

/** The mark of a step or a sub-job: the one every row of an agent's work has, and a pause or clock for a held one. */
function rowMark(status: AgentJobStatus | "pending") {
  if (status === "queued" || status === "paused") {
    const Icon = HELD[status];
    return <Icon aria-hidden className="size-3.5 text-muted-foreground" />;
  }
  return stateMark(status === "stopping" ? "running" : status);
}

function SubJobRow({ job, depth, labels }: { job: AgentSubJob; depth: number; labels: AgentJobCardLabels }) {
  const inner = (
    <>
        <span className="flex w-3.5 shrink-0 justify-center">{rowMark(job.status)}</span>
        <span className="sr-only">{subStatusWords(job.status, labels)}</span>
        <span title={typeof job.title === "string" ? job.title : undefined} className={cn("min-w-0 flex-1 truncate", job.status === "running" || job.status === "waiting" ? "text-foreground" : "text-muted-foreground")}>{job.title}</span>
        {job.statusText != null && <span title={job.statusText} className="max-w-[50%] shrink-0 truncate text-xs tabular-nums text-muted-foreground">{job.statusText}</span>}
    </>
  );
  const row = "flex min-h-8 w-full min-w-0 items-center gap-2 py-1 pr-3 text-left";
  const style = { paddingLeft: 20 + depth * 20 };
  return (
    <li data-status={job.status} className="relative">
      {(job.status === "running" || job.status === "stopping") && <NavStateIndicator active running style={{ left: 8 + depth * 20 }} />}
      {job.onOpen ? (
        <button type="button" onClick={job.onOpen} className={cn(row, "rounded-xl transition-colors duration-(--dur-fast) hover:bg-hover focus-ring-inset")} style={style}>{inner}</button>
      ) : (
        <div className={row} style={style}>{inner}</div>
      )}
    </li>
  );
}

function SubJobs({ jobs, depth, labels }: { jobs: readonly AgentSubJob[]; depth: number; labels: AgentJobCardLabels }) {
  return jobs.map((job) => (
    <React.Fragment key={job.id}>
      <SubJobRow job={job} depth={depth} labels={labels} />
      {job.children && job.children.length > 0 && <SubJobs jobs={job.children} depth={depth + 1} labels={labels} />}
    </React.Fragment>
  ));
}

/**
 * A long job an assistant runs in the background. One line says what it is and where it has got to, a hairline shows how
 * far, and the steps and sub-agents sit under it: open until it is over, then folded. Presentational: the host runs the
 * job, reports `status` / `done` / `total` / `steps`, and handles stop, pause and resume.
 */
export function AgentJobCard({ title, icon, status, done = 0, total = 0, statusText, onCancel, onPause, onResume, steps = [], children: jobs = [], result, compact, labels, className }: AgentJobCardProps) {
  const running = status === "running";
  const stopping = status === "stopping";
  const over = status === "done" || status === "failed" || status === "cancelled";
  // Open until it is over, folded then; a click wins either way.
  const [userOpen, setUserOpen] = React.useState<boolean | null>(null);
  const open = userOpen ?? !over;
  const stepsId = React.useId();
  const L = labels ?? {};
  const hasBody = steps.length > 0 || jobs.length > 0;
  const counts = { steps: steps.length, reasoning: 0, tools: 0, tasks: steps.length, approvals: 0 };
  const stepsName = steps.length === 0
    ? L.subJobs?.(jobs.length) ?? `${jobs.length} ${jobs.length === 1 ? "sub-task" : "sub-tasks"}`
    : L.summary?.(counts) ?? (running ? `Step ${Math.min(done + 1, Math.max(total, 1))} of ${Math.max(total, 1)}` : `${steps.length} ${steps.length === 1 ? "step" : "steps"}`);
  const pct = Math.max(4, Math.round(((done + 0.5) / Math.max(1, total)) * 100));
  const Held = isHeld(status) ? HELD[status] : null;

  return (
    <div
      data-yunui="agent-job-card"
      data-status={status}
      role={typeof title === "string" ? "group" : undefined}
      aria-label={typeof title === "string" ? title : undefined}
      className={cn("min-w-0 text-ui", !compact && "overflow-hidden rounded-2xl border border-border bg-card text-foreground", className)}
    >
      <div className={cn("flex min-h-11 items-center gap-1", !compact && "pl-(--row-x) pr-(--row-x)")}>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 py-1">
          {!compact && (
            <span className="flex min-w-0 max-w-full items-center gap-2 font-medium">
              {icon != null && <span aria-hidden className="flex shrink-0 text-muted-foreground [&_svg]:size-3.5">{icon}</span>}
              <span title={typeof title === "string" ? title : undefined} className="truncate">{title}</span>
            </span>
          )}
          {isHeld(status) && Held ? (
            <span role="status" className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
              <Held aria-hidden className={cn("size-3.5 shrink-0", status === "waiting" && "text-warning")} />
              <span title={statusText} className={cn("truncate", status === "waiting" && "font-medium text-foreground")}>{statusText ?? L[status] ?? HELD_WORDS[status]}</span>
            </span>
          ) : !isHeld(status) && (statusText != null || stopping) ? (
            <AgentRunStatus label={statusText ?? L.stopping ?? "Stopping…"} phase={PHASE[status]} active={running || stopping} className="min-h-0 min-w-0 py-0 text-xs" />
          ) : null}
        </div>
        {running && onPause && <IconAction size="md" label={L.pause ?? "Pause"} onClick={onPause}><Pause aria-hidden /></IconAction>}
        {status === "paused" && onResume && <IconAction size="md" label={L.resume ?? "Resume"} onClick={onResume}><Play aria-hidden /></IconAction>}
        {!over && onCancel && <Button size="sm" variant="ghost" disabled={stopping} onClick={onCancel}>{L.cancel ?? "Stop"}</Button>}
        {hasBody && (
          <IconAction size="md" label={stepsName} aria-expanded={open} aria-controls={stepsId} onClick={() => setUserOpen(!open)}>
            <Chevron open={open} />
          </IconAction>
        )}
      </div>
      {!over && status !== "queued" && total > 0 && <Progress value={pct} className="h-0.5 rounded-none bg-selected" aria-label={L.progress ?? "Progress"} />}
      {hasBody && (
        <div
          id={stepsId}
          aria-hidden={!open}
          inert={!open}
          className={cn("grid transition-[grid-template-rows,opacity] duration-(--dur-base) ease-(--ease-standard) motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
        >
          <div className={cn("min-h-0 overflow-hidden", compact && open && "max-h-48 overflow-y-auto")}>
            <ul className={cn(!compact && "py-1")}>
              {steps.map((step) => (
                <li key={step.id} data-status={step.status} className="relative flex min-h-8 min-w-0 items-start gap-2 py-1.5 pl-(--row-x) pr-(--row-x) leading-5">
                  {step.status === "running" && <NavStateIndicator active running />}
                  <span className="flex h-5 w-3.5 shrink-0 items-center justify-center">{rowMark(step.status)}</span>
                  <span className="sr-only">{stepStatusText(step.status, L)}</span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate", step.status === "running" ? "text-foreground" : "text-muted-foreground")}>{step.label}</span>
                    {step.details?.map((detail) => <span key={detail.id} className="flex justify-between gap-3 text-xs text-muted-foreground"><span className="min-w-0 truncate">{detail.label}</span>{detail.meta != null && <span className="shrink-0 tabular-nums">{detail.meta}</span>}</span>)}
                  </span>
                  {step.amount != null && <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{step.amount}</span>}
                </li>
              ))}
              <SubJobs jobs={jobs} depth={0} labels={L} />
            </ul>
          </div>
        </div>
      )}
      {result != null && <div className={cn(!compact && "border-t border-hairline p-2")}>{result}</div>}
    </div>
  );
}
