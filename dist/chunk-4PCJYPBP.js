"use client";
import { stateMark } from './chunk-Y4NR7HFG.js';
import { NavStateIndicator } from './chunk-ZZRQXLET.js';
import { Button } from './chunk-TG3WIFOL.js';
import { Chevron, disclosureClass } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { Check, ListChecks, Square, Minus } from 'lucide-react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

var WORDS = { pending: "Pending", active: "In progress", done: "Done", skipped: "Skipped", failed: "Failed" };
var STATE = { pending: "pending", active: "running", done: "done", failed: "failed" };
var INK = {
  pending: "text-soft",
  active: "text-foreground font-medium",
  done: "text-muted-foreground",
  skipped: "text-muted-foreground line-through",
  failed: "text-foreground"
};
var RUN_WORDS = { running: "Running", waiting: "Waiting for you", stopped: "Stopped", done: "Finished", failed: "Failed" };
var RUN_STATES = { waiting: "waiting", failed: "failed", stopped: "cancelled", done: "done" };
function clock(ms) {
  const total = Math.max(0, Math.floor(ms / 1e3));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const seconds = String(total % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
}
function AgentPlan({ items, open, defaultOpen = true, onOpenChange, labels, className, elapsedMs, status, onStop, collapseWhenDone = true }) {
  const done = items.filter((item) => item.status === "done").length;
  const complete = status === "done" || status === void 0 && elapsedMs !== void 0 && items.every((item) => item.status === "done" || item.status === "skipped");
  const oneLine = complete && collapseWhenDone;
  const [choice, setChoice] = React.useState(null);
  const isOpen = open ?? (choice?.oneLine === oneLine ? choice.open : oneLine ? false : defaultOpen);
  const listId = React.useId();
  if (items.length === 0) return null;
  const toggle = () => {
    if (open === void 0) setChoice({ oneLine, open: !isOpen });
    onOpenChange?.(!isOpen);
  };
  const time = elapsedMs === void 0 ? void 0 : clock(elapsedMs);
  const stopped = status === "stopped";
  const canStop = onStop && !complete && (status === void 0 || status === "running" || status === "waiting");
  const runState = status && RUN_STATES[status];
  const runWords = status ? labels?.status?.[status] ?? RUN_WORDS[status] : void 0;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-plan", className: cn("min-w-0", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsxs("button", { type: "button", "aria-expanded": isOpen, "aria-controls": listId, disabled: open !== void 0 && !onOpenChange, onClick: toggle, className: cn(disclosureClass, "w-fit min-w-0 max-w-full pl-3"), children: [
        oneLine ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: "size-3.5 shrink-0 text-muted-foreground" }),
          /* @__PURE__ */ jsxs("span", { className: "min-w-0 truncate text-soft tabular-nums", children: [
            labels?.finished?.(time) ?? (time ? `Finished in ${time}` : "Finished"),
            " \xB7 ",
            labels?.steps?.(done, items.length) ?? (done === items.length ? `${done} ${done === 1 ? "step" : "steps"}` : `${done} of ${items.length} steps`)
          ] })
        ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(ListChecks, { "aria-hidden": true, className: "size-3.5 shrink-0 text-muted-foreground" }),
          /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate font-medium", children: labels?.title ?? "Plan" }),
          " ",
          stopped ? null : /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: labels?.count?.(done, items.length) ?? `${done} of ${items.length}` }),
          status ? runState ? /* @__PURE__ */ jsxs("span", { "data-run-status": status, className: "flex min-w-0 items-center gap-1 text-xs text-soft", children: [
            stateMark(runState),
            /* @__PURE__ */ jsx("span", { className: "truncate", children: stopped ? labels?.stoppedAfter?.(done, items.length) ?? `Stopped after ${done} of ${items.length}` : runWords })
          ] }) : /* @__PURE__ */ jsx("span", { "data-run-status": status, className: "sr-only", children: runWords }) : null,
          time ? /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: time }) : null
        ] }),
        /* @__PURE__ */ jsx(Chevron, { open: isOpen })
      ] }),
      canStop ? /* @__PURE__ */ jsxs(Button, { type: "button", size: "sm", variant: "ghost", onClick: onStop, className: "shrink-0", children: [
        /* @__PURE__ */ jsx(Square, { "aria-hidden": true, className: "size-3 fill-current" }),
        labels?.stop ?? "Stop"
      ] }) : null
    ] }),
    /* @__PURE__ */ jsx("ul", { id: listId, hidden: !isOpen, children: items.map((item) => /* @__PURE__ */ jsxs("li", { "data-status": item.status, "aria-current": item.status === "active" ? "step" : void 0, className: cn("relative flex gap-2 pl-3 pr-2", item.note != null ? "min-h-11 py-1" : "min-h-8 py-1.5"), children: [
      item.status === "active" && /* @__PURE__ */ jsx(NavStateIndicator, { active: true, running: true, style: { left: 0 } }),
      /* @__PURE__ */ jsx("span", { className: "flex h-5 w-3.5 shrink-0 items-center justify-center", children: item.status === "skipped" ? /* @__PURE__ */ jsx(Minus, { "aria-hidden": true, className: "size-3.5 text-muted-foreground" }) : stateMark(STATE[item.status]) }),
      /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels?.[item.status] ?? WORDS[item.status] }),
      /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsx("span", { title: typeof item.label === "string" ? item.label : void 0, className: cn("block text-ui leading-5", item.wrap ? "break-words" : "truncate", INK[item.status]), children: item.label }),
        item.note != null && /* @__PURE__ */ jsx("span", { title: typeof item.note === "string" ? item.note : void 0, className: cn("block text-xs leading-4 text-muted-foreground", item.wrap ? "break-words" : "truncate"), children: item.note })
      ] }),
      item.result != null && /* @__PURE__ */ jsx("span", { title: typeof item.result === "string" ? item.result : void 0, className: "max-w-[40%] shrink-0 truncate text-right text-xs leading-5 tabular-nums text-muted-foreground", children: item.result })
    ] }, item.id)) })
  ] });
}

export { AgentPlan };
//# sourceMappingURL=chunk-4PCJYPBP.js.map
//# sourceMappingURL=chunk-4PCJYPBP.js.map