"use client";
import { AgentRunStatus } from './chunk-QC3KSVHL.js';
import { statusIcon, statusText } from './chunk-UQRFGHWC.js';
import { Progress } from './chunk-ZZ72YM52.js';
import { IconButton } from './chunk-EW2R36U6.js';
import { Button } from './chunk-EYNCFHRI.js';
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var PHASE = { running: "acting", done: "completed", failed: "failed", cancelled: "cancelled" };
function AgentJobCard({ title, icon, status, done = 0, total = 0, statusText: statusText2, onCancel, steps = [], result, compact, labels, className }) {
  const running = status === "running";
  const [userOpen, setUserOpen] = React.useState(null);
  const open = userOpen ?? running;
  const stepsId = React.useId();
  const L = labels ?? {};
  const counts = { steps: steps.length, reasoning: 0, tools: 0, tasks: steps.length, approvals: 0 };
  const stepsName = L.summary?.(counts) ?? (running ? `Step ${Math.min(done + 1, Math.max(total, 1))} of ${Math.max(total, 1)}` : `${steps.length} ${steps.length === 1 ? "step" : "steps"}`);
  const pct = Math.max(4, Math.round((done + 0.5) / Math.max(1, total) * 100));
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-yunui": "agent-job-card",
      "data-status": status,
      "aria-label": typeof title === "string" ? title : void 0,
      className: cn("min-w-0 text-[13px]", !compact && "overflow-hidden rounded-xl border border-border bg-card text-card-foreground", className),
      children: [
        /* @__PURE__ */ jsxs("div", { className: cn("flex min-h-10 items-center gap-1", !compact && "pl-3 pr-1.5"), children: [
          /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 py-1", children: [
            !compact && /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 max-w-full items-center gap-2 font-medium", children: [
              icon != null && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex shrink-0 text-muted-foreground [&_svg]:size-4", children: icon }),
              /* @__PURE__ */ jsx("span", { className: "truncate", children: title })
            ] }),
            statusText2 != null && /* @__PURE__ */ jsx(AgentRunStatus, { label: statusText2, phase: PHASE[status], active: running, className: "min-h-0 min-w-0 py-0 text-xs" })
          ] }),
          running && onCancel && /* @__PURE__ */ jsx(Button, { size: "sm", variant: "ghost", onClick: onCancel, children: L.cancel ?? "Stop" }),
          steps.length > 0 && /* @__PURE__ */ jsx(
            IconButton,
            {
              size: "sm",
              tooltip: false,
              className: "size-7",
              label: stepsName,
              "aria-expanded": open,
              "aria-controls": stepsId,
              icon: /* @__PURE__ */ jsx(ChevronDown, { className: cn("size-3.5 transition-transform duration-(--dur-fast)", open && "rotate-180") }),
              onClick: () => setUserOpen(!open)
            }
          )
        ] }),
        running && total > 0 && /* @__PURE__ */ jsx(Progress, { value: pct, className: "h-0.5 rounded-none bg-foreground/10", "aria-label": L.progress ?? "Progress" }),
        steps.length > 0 && /* @__PURE__ */ jsx(
          "div",
          {
            id: stepsId,
            "aria-hidden": !open,
            inert: !open,
            className: cn("grid transition-[grid-template-rows,opacity] duration-(--dur-slow) ease-(--ease-standard) motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"),
            children: /* @__PURE__ */ jsx("ul", { className: cn("min-h-0 overflow-hidden", compact && open && "max-h-48 overflow-y-auto"), children: steps.map((step, i) => /* @__PURE__ */ jsxs("li", { className: cn("flex min-w-0 items-start gap-2 py-1 leading-5", !compact && "px-3", i === 0 && "pt-2", i === steps.length - 1 && "pb-2.5"), children: [
              /* @__PURE__ */ jsx("span", { className: "flex h-5 items-center", children: statusIcon(step.status) }),
              /* @__PURE__ */ jsx("span", { className: "sr-only", children: statusText(step.status, L) }),
              /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
                /* @__PURE__ */ jsx("span", { className: cn("block truncate", step.status === "running" ? "text-foreground" : "text-muted-foreground"), children: step.label }),
                step.details?.map((detail) => /* @__PURE__ */ jsxs("span", { className: "flex justify-between gap-3 text-xs text-muted-foreground", children: [
                  /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", children: detail.label }),
                  detail.meta != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 tabular-nums", children: detail.meta })
                ] }, detail.id))
              ] }),
              step.amount != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: step.amount })
            ] }, step.id)) })
          }
        ),
        result != null && /* @__PURE__ */ jsx("div", { className: cn(!compact && "border-t border-border p-1.5"), children: result })
      ]
    }
  );
}

export { AgentJobCard };
//# sourceMappingURL=chunk-YW4PFGQ2.js.map
//# sourceMappingURL=chunk-YW4PFGQ2.js.map