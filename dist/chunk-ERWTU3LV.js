"use client";
import { AgentRunStatus } from './chunk-EQDHTARP.js';
import { statusText } from './chunk-X2ZWLIST.js';
import { stateMark } from './chunk-QYQSQD3R.js';
import { NavStateIndicator } from './chunk-ZZRQXLET.js';
import { Progress } from './chunk-YXOIFBCB.js';
import { Button } from './chunk-IERJ7TNA.js';
import { IconAction, Chevron } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { Pause, CircleHelp, Clock3, Play } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var PHASE = { running: "acting", stopping: "acting", done: "completed", failed: "failed", cancelled: "cancelled" };
var HELD = { queued: Clock3, waiting: CircleHelp, paused: Pause };
var HELD_WORDS = { queued: "Queued", waiting: "Needs you", paused: "Paused" };
var isHeld = (status) => status in HELD;
function subStatusWords(status, labels) {
  if (isHeld(status)) return labels[status] ?? HELD_WORDS[status];
  if (status === "stopping") return labels.stopping ?? "Stopping\u2026";
  return statusText(status, labels);
}
function rowMark(status) {
  if (status === "queued" || status === "paused") {
    const Icon = HELD[status];
    return /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, className: "size-3.5 text-muted-foreground" });
  }
  return stateMark(status === "stopping" ? "running" : status);
}
function SubJobRow({ job, depth, labels }) {
  const inner = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: "flex w-3.5 shrink-0 justify-center", children: rowMark(job.status) }),
    /* @__PURE__ */ jsx("span", { className: "sr-only", children: subStatusWords(job.status, labels) }),
    /* @__PURE__ */ jsx("span", { title: typeof job.title === "string" ? job.title : void 0, className: cn("min-w-0 flex-1 truncate", job.status === "running" || job.status === "waiting" ? "text-foreground" : "text-muted-foreground"), children: job.title }),
    job.statusText != null && /* @__PURE__ */ jsx("span", { title: job.statusText, className: "max-w-[50%] shrink-0 truncate text-xs tabular-nums text-muted-foreground", children: job.statusText })
  ] });
  const row = "flex min-h-8 w-full min-w-0 items-center gap-2 py-1 pr-3 text-left";
  const style = { paddingLeft: 20 + depth * 20 };
  return /* @__PURE__ */ jsxs("li", { "data-status": job.status, className: "relative", children: [
    (job.status === "running" || job.status === "stopping") && /* @__PURE__ */ jsx(NavStateIndicator, { active: true, running: true, style: { left: 8 + depth * 20 } }),
    job.onOpen ? /* @__PURE__ */ jsx("button", { type: "button", onClick: job.onOpen, className: cn(row, "rounded-xl transition-colors duration-(--dur-fast) hover:bg-hover focus-ring-inset"), style, children: inner }) : /* @__PURE__ */ jsx("div", { className: row, style, children: inner })
  ] });
}
function SubJobs({ jobs, depth, labels }) {
  return jobs.map((job) => /* @__PURE__ */ jsxs(React.Fragment, { children: [
    /* @__PURE__ */ jsx(SubJobRow, { job, depth, labels }),
    job.children && job.children.length > 0 && /* @__PURE__ */ jsx(SubJobs, { jobs: job.children, depth: depth + 1, labels })
  ] }, job.id));
}
function AgentJobCard({ title, icon, status, done = 0, total = 0, statusText: statusText2, onCancel, onPause, onResume, steps = [], children: jobs = [], result, compact, labels, className }) {
  const running = status === "running";
  const stopping = status === "stopping";
  const over = status === "done" || status === "failed" || status === "cancelled";
  const [userOpen, setUserOpen] = React.useState(null);
  const open = userOpen ?? !over;
  const stepsId = React.useId();
  const L = labels ?? {};
  const hasBody = steps.length > 0 || jobs.length > 0;
  const counts = { steps: steps.length, reasoning: 0, tools: 0, tasks: steps.length, approvals: 0 };
  const stepsName = steps.length === 0 ? L.subJobs?.(jobs.length) ?? `${jobs.length} ${jobs.length === 1 ? "sub-task" : "sub-tasks"}` : L.summary?.(counts) ?? (running ? `Step ${Math.min(done + 1, Math.max(total, 1))} of ${Math.max(total, 1)}` : `${steps.length} ${steps.length === 1 ? "step" : "steps"}`);
  const pct = Math.max(4, Math.round((done + 0.5) / Math.max(1, total) * 100));
  const Held = isHeld(status) ? HELD[status] : null;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-yunui": "agent-job-card",
      "data-status": status,
      role: typeof title === "string" ? "group" : void 0,
      "aria-label": typeof title === "string" ? title : void 0,
      className: cn("min-w-0 text-ui", !compact && "overflow-hidden rounded-2xl border border-border bg-card text-foreground", className),
      children: [
        /* @__PURE__ */ jsxs("div", { className: cn("flex min-h-11 items-center gap-1", !compact && "pl-(--row-x) pr-(--row-x)"), children: [
          /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-wrap items-center gap-x-3 py-1", children: [
            !compact && /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 max-w-full items-center gap-2 font-medium", children: [
              icon != null && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex shrink-0 text-muted-foreground [&_svg]:size-3.5", children: icon }),
              /* @__PURE__ */ jsx("span", { title: typeof title === "string" ? title : void 0, className: "truncate", children: title })
            ] }),
            isHeld(status) && Held ? /* @__PURE__ */ jsxs("span", { role: "status", className: "flex min-w-0 items-center gap-2 text-xs text-muted-foreground", children: [
              /* @__PURE__ */ jsx(Held, { "aria-hidden": true, className: cn("size-3.5 shrink-0", status === "waiting" && "text-warning") }),
              /* @__PURE__ */ jsx("span", { title: statusText2, className: cn("truncate", status === "waiting" && "font-medium text-foreground"), children: statusText2 ?? L[status] ?? HELD_WORDS[status] })
            ] }) : !isHeld(status) && (statusText2 != null || stopping) ? /* @__PURE__ */ jsx(AgentRunStatus, { label: statusText2 ?? L.stopping ?? "Stopping\u2026", phase: PHASE[status], active: running || stopping, className: "min-h-0 min-w-0 py-0 text-xs" }) : null
          ] }),
          running && onPause && /* @__PURE__ */ jsx(IconAction, { size: "md", label: L.pause ?? "Pause", onClick: onPause, children: /* @__PURE__ */ jsx(Pause, { "aria-hidden": true }) }),
          status === "paused" && onResume && /* @__PURE__ */ jsx(IconAction, { size: "md", label: L.resume ?? "Resume", onClick: onResume, children: /* @__PURE__ */ jsx(Play, { "aria-hidden": true }) }),
          !over && onCancel && /* @__PURE__ */ jsx(Button, { size: "sm", variant: "ghost", disabled: stopping, onClick: onCancel, children: L.cancel ?? "Stop" }),
          hasBody && /* @__PURE__ */ jsx(IconAction, { size: "md", label: stepsName, "aria-expanded": open, "aria-controls": stepsId, onClick: () => setUserOpen(!open), children: /* @__PURE__ */ jsx(Chevron, { open }) })
        ] }),
        !over && status !== "queued" && total > 0 && /* @__PURE__ */ jsx(Progress, { value: pct, className: "h-0.5 rounded-none bg-selected", "aria-label": L.progress ?? "Progress" }),
        hasBody && /* @__PURE__ */ jsx(
          "div",
          {
            id: stepsId,
            "aria-hidden": !open,
            inert: !open,
            className: cn("grid transition-[grid-template-rows,opacity] duration-(--dur-base) ease-(--ease-standard) motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"),
            children: /* @__PURE__ */ jsx("div", { className: cn("min-h-0 overflow-hidden", compact && open && "max-h-48 overflow-y-auto"), children: /* @__PURE__ */ jsxs("ul", { className: cn(!compact && "py-1"), children: [
              steps.map((step) => /* @__PURE__ */ jsxs("li", { "data-status": step.status, className: "relative flex min-h-8 min-w-0 items-start gap-2 py-1.5 pl-(--row-x) pr-(--row-x) leading-5", children: [
                step.status === "running" && /* @__PURE__ */ jsx(NavStateIndicator, { active: true, running: true }),
                /* @__PURE__ */ jsx("span", { className: "flex h-5 w-3.5 shrink-0 items-center justify-center", children: rowMark(step.status) }),
                /* @__PURE__ */ jsx("span", { className: "sr-only", children: statusText(step.status, L) }),
                /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
                  /* @__PURE__ */ jsx("span", { className: cn("block truncate", step.status === "running" ? "text-foreground" : "text-muted-foreground"), children: step.label }),
                  step.details?.map((detail) => /* @__PURE__ */ jsxs("span", { className: "flex justify-between gap-3 text-xs text-muted-foreground", children: [
                    /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", children: detail.label }),
                    detail.meta != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 tabular-nums", children: detail.meta })
                  ] }, detail.id))
                ] }),
                step.amount != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: step.amount })
              ] }, step.id)),
              /* @__PURE__ */ jsx(SubJobs, { jobs, depth: 0, labels: L })
            ] }) })
          }
        ),
        result != null && /* @__PURE__ */ jsx("div", { className: cn(!compact && "border-t border-hairline p-2"), children: result })
      ]
    }
  );
}

export { AgentJobCard };
//# sourceMappingURL=chunk-ERWTU3LV.js.map
//# sourceMappingURL=chunk-ERWTU3LV.js.map