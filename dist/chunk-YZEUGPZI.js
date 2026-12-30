"use client";
import { ScrollPre } from './chunk-5WRBREKF.js';
import { agentIndent, onAnswerKey, AgentRowLine, AgentStatus, stateMark, AgentDisclosure, AgentDecision, agentMonoClass } from './chunk-MXR2UKMW.js';
import { RevealedText } from './chunk-7IMUBBTO.js';
import { Button } from './chunk-S4D5EDBC.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { TextAction } from './chunk-OKETOVS5.js';
import { useCopy } from './chunk-SGXM6LPG.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import { createContext, useId, useState, useContext, useRef, useEffect, Children, isValidElement, useCallback, Fragment as Fragment$1 } from 'react';
import { RotateCw, Check, Copy } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var DEFAULT_LABELS = {
  running: "Running",
  success: "Done",
  warning: "Done with warnings",
  error: "Failed",
  approval: "Waiting for approval",
  denied: "Denied",
  input: "Input",
  output: "Output",
  allow: "Allow",
  deny: "Deny",
  retry: "Retry",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Copy failed",
  showMore: "Show more",
  showLess: "Show less"
};
var ROW_STATE = { running: "running", success: "done", warning: "warning", error: "failed", approval: "waiting", denied: "cancelled" };
var Waits = /* @__PURE__ */ createContext(null);
function CopyButton({ text, label, copiedLabel, failedLabel }) {
  const { state, copy } = useCopy(1600, { revertFailed: true });
  const shown = state === "copied" ? copiedLabel : state === "failed" ? failedLabel : label;
  return (
    // Fixed-width slot: the label swaps in place so the row never changes width.
    /* @__PURE__ */ jsxs(TextAction, { onClick: () => copy(text), className: "min-w-[4.5rem]", children: [
      /* @__PURE__ */ jsxs("span", { className: "yunui-swap-in inline-flex items-center gap-1", children: [
        state === "copied" ? /* @__PURE__ */ jsx(Check, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Copy, { "aria-hidden": true }),
        shown
      ] }, state),
      /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: state === "idle" ? "" : shown })
    ] })
  );
}
function Block({ title, text, maxLines, labels }) {
  const [expanded, setExpanded] = useState(false);
  const lines = text.split("\n");
  const long = lines.length > maxLines;
  const shown = long && !expanded ? lines.slice(0, maxLines).join("\n") : text;
  return /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsx("span", { className: "text-2xs font-medium text-muted-foreground", children: title }),
      /* @__PURE__ */ jsx(CopyButton, { text, label: labels.copy, copiedLabel: labels.copied, failedLabel: labels.copyFailed })
    ] }),
    /* @__PURE__ */ jsx(ScrollPre, { className: cn(agentMonoClass, "mt-1"), children: /* @__PURE__ */ jsx(RevealedText, { children: shown }) }),
    long ? /* @__PURE__ */ jsx(TextAction, { "aria-expanded": expanded, onClick: () => setExpanded((v) => !v), className: "mt-1", children: expanded ? labels.showLess : labels.showMore }) : null
  ] });
}
function ToolCall({
  title,
  status,
  mark,
  summary,
  duration,
  reason,
  input,
  output,
  outputContent,
  maxLines = 8,
  open,
  defaultOpen = false,
  onOpenChange,
  onApprove,
  onDeny,
  onRetry,
  labels,
  index = 0,
  className
}) {
  const copy = mergeLabels(DEFAULT_LABELS, labels);
  const baseId = useId();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const controlled = open !== void 0;
  const waits = status === "approval";
  const isOpen = waits || (controlled ? open : internalOpen);
  const ask = useContext(Waits);
  useIsomorphicLayoutEffect(() => waits ? ask?.() : void 0, [waits, ask]);
  const hasDetails = Boolean(input || output || outputContent != null);
  const toggle = () => {
    if (!hasDetails) return;
    if (!controlled) setInternalOpen(!isOpen);
    onOpenChange?.(!isOpen);
  };
  const statusText = { running: copy.running, success: copy.success, warning: copy.warning, error: copy.error, approval: copy.approval, denied: copy.denied }[status];
  const meta = [summary, duration].filter(Boolean).join(" \xB7 ");
  const [announce, setAnnounce] = useState("");
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setAnnounce(`${title}: ${statusText}`);
  }, [status]);
  const detailsId = `${baseId}-details`;
  const state = ROW_STATE[status];
  const waitsBare = !mark && status === "approval";
  const indent = agentIndent(Boolean(mark) || waitsBare);
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "tool-call", "data-status": status, onKeyDown: status === "approval" ? onAnswerKey : void 0, style: { ["--i"]: index }, className: cn("min-w-0", className), children: [
    /* @__PURE__ */ jsx(
      AgentRowLine,
      {
        mark: mark ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex [&_img]:size-3.5 [&_svg]:size-3.5", children: mark }) : waitsBare ? stateMark("waiting") : void 0,
        title,
        live: status === "running",
        marked: status === "approval",
        titleClassName: status === "denied" ? "text-muted-foreground" : status === "approval" ? "whitespace-normal! break-words leading-5" : void 0,
        status: /* @__PURE__ */ jsx(AgentStatus, { marked: waitsBare, state, label: statusText }),
        meta,
        as: waits ? "div" : "button",
        open: hasDetails && !waits ? isOpen : void 0,
        onClick: toggle,
        disabled: !hasDetails,
        "aria-expanded": hasDetails ? isOpen : void 0,
        "aria-controls": hasDetails ? detailsId : void 0
      }
    ),
    reason || status === "error" && onRetry ? /* @__PURE__ */ jsxs("div", { className: cn("flex flex-wrap items-center gap-x-2 gap-y-1 pb-1 pr-2", indent), children: [
      reason ? /* @__PURE__ */ jsx("p", { className: "m-0 min-w-0 break-words text-xs text-muted-foreground", children: reason }) : null,
      status === "error" && onRetry ? /* @__PURE__ */ jsxs(Button, { type: "button", size: "sm", variant: "outline", onClick: onRetry, children: [
        /* @__PURE__ */ jsx(RotateCw, { "aria-hidden": true, className: "size-3.5" }),
        copy.retry
      ] }) : null
    ] }) : null,
    hasDetails ? /* @__PURE__ */ jsx(AgentDisclosure, { id: detailsId, open: isOpen, children: /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col gap-2 pb-2 pr-2 pt-1", indent), children: [
      input ? /* @__PURE__ */ jsx(Block, { title: copy.input, text: input, maxLines: waits ? Infinity : maxLines, labels: copy }) : null,
      outputContent ?? (output ? /* @__PURE__ */ jsx(Block, { title: copy.output, text: output, maxLines: waits ? Infinity : maxLines, labels: copy }) : null)
    ] }) }) : null,
    status === "approval" ? /* @__PURE__ */ jsx("div", { className: cn("pb-1.5 pr-2 pt-0.5", indent), children: /* @__PURE__ */ jsx(AgentDecision, { allowLabel: copy.allow, denyLabel: copy.deny, onAllow: onApprove, onDeny }) }) : null,
    /* @__PURE__ */ jsx("span", { role: "status", "aria-live": "polite", className: "sr-only", children: announce })
  ] });
}
var DEFAULT_GROUP_LABELS = {
  used: (n) => n === 1 ? "Used 1 tool" : `Used ${n} tools`,
  using: (n) => n === 1 ? "Using 1 tool" : `Using ${n} tools`,
  waiting: "Waiting for you",
  failed: (n) => `${n} failed`,
  warned: (n) => n === 1 ? "1 warning" : `${n} warnings`
};
function ToolCallGroup({ children, marks, duration, round, usage, open, defaultOpen, onOpenChange, autoCollapse = true, labels, className }) {
  const copy = { ...DEFAULT_GROUP_LABELS, ...labels };
  const calls = Children.toArray(children).filter((c) => isValidElement(c));
  const statuses = calls.map((c) => c.props.status);
  const running = statuses.filter((s) => s === "running").length;
  const [asked, setAsked] = useState(0);
  const ask = useCallback(() => {
    setAsked((n) => n + 1);
    return () => setAsked((n) => n - 1);
  }, []);
  const approval = Math.max(statuses.filter((s) => s === "approval").length, asked);
  const failed = statuses.filter((s) => s === "error").length;
  const warned = statuses.filter((s) => s === "warning").length;
  const busy = running > 0 || approval > 0;
  const baseId = useId();
  const controlled = open !== void 0;
  const [internalOpen, setInternalOpen] = useState(defaultOpen ?? busy);
  const touched = useRef(false);
  const isOpen = approval > 0 || (controlled ? open : internalOpen);
  const set = useCallback(
    (next) => {
      if (!controlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [controlled, onOpenChange]
  );
  useEffect(() => {
    if (approval > 0 && !isOpen) set(true);
  }, [approval]);
  const wasBusy = useRef(busy);
  useEffect(() => {
    let timer;
    if (wasBusy.current && !busy && autoCollapse && !touched.current && isOpen) timer = setTimeout(() => set(false), 450);
    wasBusy.current = busy;
    return () => clearTimeout(timer);
  }, [busy]);
  const headline = approval > 0 ? copy.waiting : running > 0 ? copy.using(calls.length) : copy.used(calls.length);
  const listId = `${baseId}-list`;
  const hasRound = round != null && round !== "" && round !== false;
  const total = busy ? void 0 : duration;
  const meta = usage == null || usage === false ? total : total == null || total === "" ? usage : /* @__PURE__ */ jsxs(Fragment, { children: [
    usage,
    " \xB7 ",
    total
  ] });
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "tool-call-group", "data-busy": busy || void 0, className: cn("min-w-0", !hasRound && "rounded-2xl border border-border bg-card p-1", className), children: [
    /* @__PURE__ */ jsx(
      AgentRowLine,
      {
        mark: marks ? /* @__PURE__ */ jsx("span", { className: "flex -space-x-1.5 [&_svg]:size-3.5", "aria-hidden": true, children: marks }) : void 0,
        title: hasRound ? round : headline,
        note: hasRound ? headline : void 0,
        live: busy && approval === 0,
        marked: approval > 0,
        titleClassName: busy ? void 0 : "yunui-swap-in",
        status: failed > 0 || warned > 0 ? /* @__PURE__ */ jsxs(Fragment, { children: [
          failed > 0 ? /* @__PURE__ */ jsx(AgentStatus, { state: "failed", label: copy.failed(failed) }) : null,
          warned > 0 ? /* @__PURE__ */ jsx(AgentStatus, { state: "warning", label: copy.warned(warned) }) : null
        ] }) : null,
        meta,
        open: approval > 0 ? void 0 : isOpen,
        disabled: approval > 0,
        "aria-expanded": isOpen,
        "aria-controls": listId,
        onClick: () => {
          touched.current = true;
          set(!isOpen);
        }
      }
    ),
    /* @__PURE__ */ jsx(AgentDisclosure, { id: listId, open: isOpen, keep: calls.some((call) => call.type !== ToolCall), children: /* @__PURE__ */ jsx("div", { className: "mt-1 pl-[1.375rem]", children: /* @__PURE__ */ jsx(Waits.Provider, { value: ask, children: calls.map((call, i) => /* @__PURE__ */ jsx("div", { className: isOpen ? "yunui-stagger-in" : void 0, style: { ["--i"]: i }, children: /* @__PURE__ */ jsx(Fragment$1, { children: call }) }, call.key ?? i)) }) }) })
  ] });
}

export { ToolCall, ToolCallGroup };
//# sourceMappingURL=chunk-YZEUGPZI.js.map
//# sourceMappingURL=chunk-YZEUGPZI.js.map