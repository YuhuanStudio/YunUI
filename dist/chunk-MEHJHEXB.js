"use client";
import { stateMark, onAnswerKey, AgentDisclosure, AgentDecision } from './chunk-DGOI6HJ3.js';
import { onDemand } from './chunk-ZKCJNDIN.js';
import { NavStateIndicator } from './chunk-ZZRQXLET.js';
import { Button } from './chunk-BCXDJIQM.js';
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { Chevron, disclosureClass } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { Check, ListChecks, Square, Minus } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var editor = /* @__PURE__ */ onDemand(() => import('./parts/ai/agent-plan-editor.js').then((m) => m.AgentPlanEditor));
function Editor({ read, ...props }) {
  const Loaded = React.use(editor());
  return Loaded ? /* @__PURE__ */ jsx(Loaded, { ...props }) : /* @__PURE__ */ jsx(Fragment, { children: read });
}
var WORDS = { pending: "Pending", active: "In progress", waiting: "Waiting for you", done: "Done", skipped: "Skipped", failed: "Failed" };
var STATE = { pending: "pending", active: "running", waiting: "waiting", done: "done", failed: "failed" };
var INK = {
  pending: "text-soft",
  active: "text-foreground font-medium",
  waiting: "text-foreground font-medium",
  done: "text-muted-foreground",
  skipped: "text-muted-foreground line-through",
  failed: "text-foreground"
};
var RUN_WORDS = { proposed: "Proposed", running: "Running", waiting: "Waiting for you", stopped: "Stopped", done: "Finished", failed: "Failed" };
var RUN_STATES = { waiting: "waiting", failed: "failed", stopped: "cancelled", done: "done" };
function clock(ms) {
  const total = Math.max(0, Math.floor(ms / 1e3));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const seconds = String(total % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
}
function AgentPlan({ items, open, defaultOpen = true, onOpenChange, labels, className, elapsedMs, status, onStop, collapseWhenDone = true, onRun, onRunAgain, onItemsChange, editing, onEditingChange, onApprove, onSkip, maxHeight }) {
  const done = items.filter((item) => item.status === "done").length;
  const complete = status === "done" || status === void 0 && elapsedMs !== void 0 && items.every((item) => item.status === "done" || item.status === "skipped");
  const oneLine = complete && collapseWhenDone;
  const [choice, setChoice] = React.useState(null);
  const isOpen = open ?? (choice?.oneLine === oneLine ? choice.open : oneLine ? false : defaultOpen);
  const listId = React.useId();
  const proposed = status === "proposed";
  const editable = Boolean(onItemsChange) && (proposed || status === "stopped");
  const [ownEditing, setOwnEditing] = React.useState(false);
  if (!editable && ownEditing) setOwnEditing(false);
  const isEditing = editable && (editing ?? ownEditing);
  const toggleRef = React.useRef(null);
  const editRef = React.useRef(null);
  const list = React.useRef(null);
  const currentId = items.find((item) => item.status === "active" || item.status === "waiting")?.id;
  React.useLayoutEffect(() => {
    const box = list.current;
    const row2 = box?.querySelector("[aria-current=step]");
    if (maxHeight === void 0 || !box || !row2) return;
    const above = row2.getBoundingClientRect().top - box.getBoundingClientRect().top;
    const below = above + row2.offsetHeight - box.clientHeight;
    if (above < 0) box.scrollTop += above;
    else if (below > 0) box.scrollTop += Math.min(below, above);
  }, [currentId, maxHeight]);
  if (items.length === 0) return null;
  const setOpen = (next) => {
    if (open === void 0) setChoice({ oneLine, open: next });
    onOpenChange?.(next);
  };
  const toggle = () => setOpen(!isOpen);
  const shown = isOpen || isEditing;
  const setEditing = (next) => {
    setOwnEditing(next);
    onEditingChange?.(next);
  };
  const startEditing = () => {
    if (!isOpen) setOpen(true);
    setEditing(true);
  };
  const finishEditing = () => {
    const kept = items.filter((item) => item.label !== "");
    if (kept.length && kept.length < items.length) onItemsChange?.(kept);
    setEditing(false);
  };
  const act = (run) => () => {
    toggleRef.current?.focus({ preventScroll: true });
    run();
  };
  const onKeyDown = (event) => {
    if (!isEditing || event.key !== "Escape" || event.defaultPrevented || isComposingKey(event)) return;
    event.preventDefault();
    event.stopPropagation();
    editRef.current?.focus();
    finishEditing();
  };
  const time = elapsedMs === void 0 ? void 0 : clock(elapsedMs);
  const stopped = status === "stopped";
  const canStop = onStop && !complete && (status === void 0 || status === "running" || status === "waiting");
  const canRunAgain = onRunAgain && (complete || stopped || status === "failed");
  const waiting = items.find((item) => item.status === "waiting");
  const runState = status && RUN_STATES[status];
  const runWords = status ? labels?.status?.[status] ?? RUN_WORDS[status] : void 0;
  const listOf = (rows) => /* @__PURE__ */ jsx(
    "ul",
    {
      ref: list,
      id: listId,
      hidden: !shown,
      tabIndex: maxHeight === void 0 ? void 0 : 0,
      "aria-label": maxHeight === void 0 ? void 0 : labels?.title ?? "Plan",
      className: maxHeight === void 0 ? void 0 : "overflow-y-auto overscroll-contain [scrollbar-width:thin] focus-ring-inset",
      style: { maxHeight },
      children: rows
    }
  );
  const row = (item, index, edit = {}) => {
    const asks = item.status === "waiting" && (onApprove || onSkip);
    return /* @__PURE__ */ jsxs(
      "li",
      {
        ...edit.item,
        "data-status": item.status,
        "aria-current": item.status === "active" || item.status === "waiting" ? "step" : void 0,
        tabIndex: item.status === "waiting" || item.ask != null ? -1 : void 0,
        onKeyDown: asks ? onAnswerKey : void 0,
        className: cn("relative rounded-xl pl-3 pr-2 focus-ring-inset data-[reorder=active]:bg-popover data-[reorder=active]:shadow-raised", item.note != null ? "py-1" : void 0),
        children: [
          /* @__PURE__ */ jsxs("div", { className: cn("relative -ml-3 flex gap-2 pl-3", item.note != null ? "min-h-9" : "min-h-8 py-1.5"), children: [
            (item.status === "active" || item.status === "waiting") && /* @__PURE__ */ jsx(NavStateIndicator, { active: true, running: item.status === "active", style: { left: 0 } }),
            /* @__PURE__ */ jsx("span", { className: "flex h-5 w-3.5 shrink-0 items-center justify-center", children: edit.mark ?? (item.status === "waiting" ? null : item.status === "skipped" ? /* @__PURE__ */ jsx(Minus, { "aria-hidden": true, className: "size-3.5 text-muted-foreground" }) : proposed && item.status === "pending" ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "text-xs tabular-nums text-muted-foreground", children: index + 1 }) : stateMark(STATE[item.status])) }),
            /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels?.[item.status] ?? WORDS[item.status] }),
            /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
              edit.label ?? /* @__PURE__ */ jsx("span", { title: typeof item.label === "string" ? item.label : void 0, className: cn("block text-ui leading-5", item.wrap ? "break-words" : "truncate", INK[item.status]), children: item.label }),
              item.note != null && /* @__PURE__ */ jsx("span", { title: typeof item.note === "string" ? item.note : void 0, className: cn("block text-xs leading-4 text-muted-foreground", item.wrap ? "break-words" : "truncate"), children: item.note })
            ] }),
            edit.end ?? (item.result != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 whitespace-nowrap text-right text-xs leading-5 tabular-nums text-muted-foreground", children: item.result }))
          ] }),
          item.ask != null || asks ? (
            // It eases open and shut under its step, so the list never jumps.
            /* @__PURE__ */ jsx(AgentDisclosure, { open: item.status === "waiting", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-2 pb-2 pl-[1.375rem]", children: [
              item.ask != null ? /* @__PURE__ */ jsx("div", { className: "break-words text-ui text-muted-foreground", children: item.ask }) : null,
              asks ? /* @__PURE__ */ jsx(
                AgentDecision,
                {
                  allowLabel: labels?.approve ?? "Approve",
                  denyLabel: labels?.skip ?? "Skip",
                  onAllow: onApprove && act(() => onApprove(item.id)),
                  onDeny: onSkip && act(() => onSkip(item.id)),
                  denyShown: Boolean(onSkip)
                }
              ) : null
            ] }) })
          ) : null
        ]
      },
      item.id
    );
  };
  const readList = listOf(items.map((item, index) => row(item, index)));
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-plan", className: cn("min-w-0", className), onKeyDown, children: [
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsx("button", { ref: toggleRef, type: "button", "aria-expanded": shown, "aria-controls": listId, disabled: isEditing || open !== void 0 && !onOpenChange, onClick: toggle, className: cn(disclosureClass, "w-fit min-w-0 max-w-full pl-3 disabled:pointer-events-none"), children: oneLine ? /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 items-start gap-2 leading-5", children: [
        /* @__PURE__ */ jsx("span", { className: "flex h-5 shrink-0 items-center", children: /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: "size-3.5 text-muted-foreground" }) }),
        /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-wrap items-center gap-x-2", children: [
          /* @__PURE__ */ jsxs("span", { className: "shrink-0 whitespace-nowrap text-soft tabular-nums", children: [
            labels?.finished?.(time) ?? (time ? `Finished in ${time}` : "Finished"),
            " \xB7"
          ] }),
          " ",
          /* @__PURE__ */ jsxs("span", { className: "flex shrink-0 items-center gap-2 whitespace-nowrap", children: [
            /* @__PURE__ */ jsx("span", { className: "tabular-nums text-muted-foreground", children: labels?.steps?.(done, items.length) ?? (done === items.length ? `${done} ${done === 1 ? "step" : "steps"}` : `${done} of ${items.length} steps`) }),
            /* @__PURE__ */ jsx(Chevron, { open: shown })
          ] })
        ] })
      ] }) : /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 items-start gap-2 leading-5", children: [
        /* @__PURE__ */ jsx("span", { className: "flex h-5 shrink-0 items-center", children: /* @__PURE__ */ jsx(ListChecks, { "aria-hidden": true, className: "size-3.5 text-muted-foreground" }) }),
        /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-wrap items-center gap-x-2", children: [
          /* @__PURE__ */ jsx("span", { className: "max-w-32 shrink-0 truncate font-medium", children: labels?.title ?? "Plan" }),
          " ",
          /* @__PURE__ */ jsxs("span", { className: "flex shrink-0 items-center gap-2 whitespace-nowrap", children: [
            stopped ? null : /* @__PURE__ */ jsx("span", { className: "text-xs tabular-nums text-muted-foreground", children: proposed ? labels?.steps?.(items.length, items.length) ?? `${items.length} ${items.length === 1 ? "step" : "steps"}` : labels?.count?.(done, items.length) ?? `${done} of ${items.length}` }),
            time ? /* @__PURE__ */ jsx("span", { className: "text-xs tabular-nums text-muted-foreground", children: time }) : null,
            /* @__PURE__ */ jsx(Chevron, { open: shown })
          ] }),
          status ? (
            // While the waiting step is in sight it says so itself, with its mark and its answers. A status
            // with no room beside the name goes under it whole.
            runState && !(status === "waiting" && shown && waiting) ? /* @__PURE__ */ jsxs("span", { "data-run-status": status, className: "flex shrink-0 items-center gap-1 whitespace-nowrap text-xs text-soft", children: [
              stateMark(runState),
              stopped ? labels?.stoppedAfter?.(done, items.length) ?? `Stopped after ${done} of ${items.length}` : runWords
            ] }) : /* @__PURE__ */ jsx("span", { "data-run-status": status, className: "sr-only", children: runWords })
          ) : null
        ] })
      ] }) }),
      /* @__PURE__ */ jsxs("span", { className: "ml-auto flex shrink-0 items-center gap-1", children: [
        editable && !proposed ? /* @__PURE__ */ jsx(Button, { ref: editRef, type: "button", size: "sm", variant: "ghost", onPointerEnter: () => void editor(), onFocus: () => void editor(), onClick: isEditing ? finishEditing : startEditing, children: isEditing ? labels?.finishEditing ?? "Done" : labels?.edit ?? "Edit" }) : null,
        canStop ? /* @__PURE__ */ jsxs(Button, { type: "button", size: "sm", variant: "ghost", onClick: act(onStop), children: [
          /* @__PURE__ */ jsx(Square, { "aria-hidden": true, className: "size-3 fill-current" }),
          labels?.stop ?? "Stop"
        ] }) : null,
        canRunAgain ? /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: stopped || status === "failed" ? "secondary" : "ghost", onClick: act(onRunAgain), children: labels?.runAgain ?? "Run again" }) : null
      ] })
    ] }),
    isEditing ? /* @__PURE__ */ jsx(React.Suspense, { fallback: readList, children: /* @__PURE__ */ jsx(Editor, { read: readList, items, onItemsChange, labels, list: listOf, row }) }) : readList,
    proposed && (onRun || editable) ? /* @__PURE__ */ jsxs("div", { "data-plan-foot": true, hidden: !shown, className: cn("flex flex-wrap items-center gap-1 pl-3 pt-2", !shown && "hidden"), children: [
      onRun ? /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "primary", onClick: act(() => {
        if (isEditing) finishEditing();
        onRun();
      }), children: labels?.run ?? "Run plan" }) : null,
      editable ? /* @__PURE__ */ jsx(Button, { ref: editRef, type: "button", size: "sm", variant: "ghost", onPointerEnter: () => void editor(), onFocus: () => void editor(), onClick: isEditing ? finishEditing : startEditing, children: isEditing ? labels?.finishEditing ?? "Done" : labels?.edit ?? "Edit" }) : null
    ] }) : null,
    waiting ? /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: (labels?.waiting ?? WORDS.waiting) + (typeof waiting.label === "string" ? `: ${waiting.label}` : "") }) : null
  ] });
}

export { AgentPlan };
//# sourceMappingURL=chunk-MEHJHEXB.js.map
//# sourceMappingURL=chunk-MEHJHEXB.js.map