"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import { useId, useState, useRef, useEffect, Children, isValidElement, useCallback, Fragment } from 'react';
import { RotateCcw, ChevronDown, Ban, ShieldQuestion, CircleAlert, Check, Loader2, Copy } from 'lucide-react';
import { cn } from '../lib/cn.js';
import { mergeLabels } from '../lib/merge-labels.js';
import { TextShimmer } from '../primitives/text-shimmer.js';

const DEFAULT_LABELS = {
  running: "Running",
  success: "Done",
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
function StatusIcon({ status }) {
  const common = "h-4 w-4 shrink-0";
  switch (status) {
    case "running":
      return /* @__PURE__ */ jsx("span", { className: "yunui-icon-swap", children: /* @__PURE__ */ jsx(Loader2, { "aria-hidden": true, className: cn(common, "text-muted-foreground motion-safe:animate-spin") }) }, "running");
    case "success":
      return /* @__PURE__ */ jsx("span", { className: "yunui-icon-swap yunui-check-draw", children: /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: cn(common, "text-(--success)") }) }, "success");
    case "error":
      return /* @__PURE__ */ jsx("span", { className: "yunui-icon-swap", children: /* @__PURE__ */ jsx(CircleAlert, { "aria-hidden": true, className: cn(common, "text-(--error)") }) }, "error");
    case "approval":
      return /* @__PURE__ */ jsx("span", { className: "yunui-icon-swap", children: /* @__PURE__ */ jsx(ShieldQuestion, { "aria-hidden": true, className: cn(common, "text-primary") }) }, "approval");
    default:
      return /* @__PURE__ */ jsx("span", { className: "yunui-icon-swap", children: /* @__PURE__ */ jsx(Ban, { "aria-hidden": true, className: cn(common, "text-muted-foreground") }) }, "denied");
  }
}
function CopyButton({ text, label, copiedLabel, failedLabel }) {
  const [state, setState] = useState("idle");
  const timer = useRef(void 0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1600);
  };
  const shown = state === "copied" ? copiedLabel : state === "failed" ? failedLabel : label;
  return (
    // Fixed-width slot: the label swaps in place so the row never changes width.
    /* @__PURE__ */ jsxs("button", { type: "button", onClick, className: "inline-flex h-6 min-w-[4.5rem] items-center justify-center gap-1 rounded-md px-1.5 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", children: [
      /* @__PURE__ */ jsxs("span", { className: "yunui-swap-in inline-flex items-center gap-1", children: [
        state === "copied" ? /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: "h-3 w-3 text-(--success)" }) : /* @__PURE__ */ jsx(Copy, { "aria-hidden": true, className: "h-3 w-3" }),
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
      /* @__PURE__ */ jsx("span", { className: "text-[11px] font-medium text-muted-foreground", children: title }),
      /* @__PURE__ */ jsx(CopyButton, { text, label: labels.copy, copiedLabel: labels.copied, failedLabel: labels.copyFailed })
    ] }),
    /* @__PURE__ */ jsx("pre", { tabIndex: 0, className: "mt-1 max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-muted/50 px-2.5 py-2 font-mono text-[11.5px] leading-relaxed text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", children: shown }),
    long ? /* @__PURE__ */ jsx("button", { type: "button", "aria-expanded": expanded, onClick: () => setExpanded((v) => !v), className: "mt-1 text-[11px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline", children: expanded ? labels.showLess : labels.showMore }) : null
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
  const isOpen = controlled ? open : internalOpen;
  const hasDetails = Boolean(input || output);
  const toggle = () => {
    if (!hasDetails) return;
    if (!controlled) setInternalOpen(!isOpen);
    onOpenChange?.(!isOpen);
  };
  const statusText = { running: copy.running, success: copy.success, error: copy.error, approval: copy.approval, denied: copy.denied }[status];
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
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "tool-call", "data-status": status, style: { ["--i"]: index }, className: cn("min-w-0 rounded-xl", status === "approval" && "ring-1 ring-primary/50", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "flex min-h-9 items-center gap-2 px-2 py-1", children: [
      /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: toggle,
          "aria-expanded": hasDetails ? isOpen : void 0,
          "aria-controls": hasDetails ? detailsId : void 0,
          disabled: !hasDetails,
          className: "flex min-w-0 flex-1 items-center gap-2 rounded-md text-left text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
          children: [
            mark ? /* @__PURE__ */ jsx("span", { className: "flex h-4 w-4 shrink-0 items-center justify-center text-muted-foreground", "aria-hidden": true, children: mark }) : null,
            status === "running" ? /* @__PURE__ */ jsx(TextShimmer, { text: title, className: "min-w-0 truncate text-foreground" }) : /* @__PURE__ */ jsx("span", { className: cn("min-w-0 truncate", status === "success" ? "text-foreground" : status === "denied" ? "text-muted-foreground line-through decoration-muted-foreground/40" : "text-foreground"), children: title }),
            meta ? /* @__PURE__ */ jsx("span", { className: "ml-auto shrink-0 pl-2 text-[11.5px] tabular-nums text-muted-foreground", children: meta }) : null
          ]
        }
      ),
      status === "approval" ? /* @__PURE__ */ jsxs("span", { className: "flex shrink-0 items-center gap-1", children: [
        /* @__PURE__ */ jsx("button", { type: "button", disabled: !onDeny, onClick: onDeny, className: "h-7 rounded-lg px-2.5 text-[12px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", children: copy.deny }),
        /* @__PURE__ */ jsx("button", { type: "button", disabled: !onApprove, onClick: onApprove, className: "h-7 rounded-lg bg-foreground px-2.5 text-[12px] text-background transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", children: copy.allow })
      ] }) : null,
      status === "error" && onRetry ? /* @__PURE__ */ jsxs("button", { type: "button", onClick: onRetry, className: "inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-border px-2.5 text-[12px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", children: [
        /* @__PURE__ */ jsx(RotateCcw, { "aria-hidden": true, className: "h-3 w-3" }),
        copy.retry
      ] }) : null,
      /* @__PURE__ */ jsx(StatusIcon, { status }),
      hasDetails ? /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": true, className: cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-(--dur-spring) ease-(--ease-spring)", isOpen && "rotate-180") }) : null
    ] }),
    reason ? /* @__PURE__ */ jsx("p", { className: "px-2 pb-1.5 pl-8 text-[12px] leading-snug text-muted-foreground", children: reason }) : null,
    hasDetails ? /* @__PURE__ */ jsx("div", { id: detailsId, "data-open": isOpen, inert: !isOpen, "aria-hidden": !isOpen, className: "yunui-disclosure", children: /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-2.5 px-2 pb-2.5 pt-1", children: [
      input ? /* @__PURE__ */ jsx(Block, { title: copy.input, text: input, maxLines, labels: copy }) : null,
      output ? /* @__PURE__ */ jsx(Block, { title: copy.output, text: output, maxLines, labels: copy }) : null
    ] }) }) }) : null,
    /* @__PURE__ */ jsx("span", { role: "status", "aria-live": "polite", className: "sr-only", children: announce })
  ] });
}
const DEFAULT_GROUP_LABELS = {
  used: (n) => n === 1 ? "Used 1 tool" : `Used ${n} tools`,
  using: (n) => n === 1 ? "Using 1 tool" : `Using ${n} tools`,
  waiting: "Waiting for you",
  failed: (n) => `${n} failed`
};
function ToolCallGroup({ children, marks, duration, open, defaultOpen, onOpenChange, autoCollapse = true, labels, className }) {
  const copy = { ...DEFAULT_GROUP_LABELS, ...labels };
  const calls = Children.toArray(children).filter((c) => isValidElement(c));
  const statuses = calls.map((c) => c.props.status);
  const running = statuses.filter((s) => s === "running").length;
  const approval = statuses.filter((s) => s === "approval").length;
  const failed = statuses.filter((s) => s === "error").length;
  const busy = running > 0 || approval > 0;
  const baseId = useId();
  const controlled = open !== void 0;
  const [internalOpen, setInternalOpen] = useState(defaultOpen ?? busy);
  const touched = useRef(false);
  const isOpen = controlled ? open : internalOpen;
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
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "tool-call-group", "data-busy": busy || void 0, className: cn("min-w-0 rounded-2xl border border-border bg-card/40", className), children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        "aria-expanded": isOpen,
        "aria-controls": listId,
        onClick: () => {
          touched.current = true;
          set(!isOpen);
        },
        className: "flex min-h-10 w-full items-center gap-2.5 rounded-2xl px-3 text-left text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        children: [
          marks ? /* @__PURE__ */ jsx("span", { className: "flex -space-x-1.5 text-muted-foreground", "aria-hidden": true, children: marks }) : null,
          busy ? /* @__PURE__ */ jsx(TextShimmer, { text: headline, className: "min-w-0 truncate text-foreground" }) : /* @__PURE__ */ jsx("span", { className: "yunui-swap-in min-w-0 truncate text-foreground", children: headline }, "done"),
          /* @__PURE__ */ jsxs("span", { className: "ml-auto flex shrink-0 items-center gap-2 text-[11.5px] tabular-nums text-muted-foreground", children: [
            failed > 0 ? /* @__PURE__ */ jsx("span", { className: "text-(--error)", children: copy.failed(failed) }) : null,
            duration && !busy ? /* @__PURE__ */ jsx("span", { children: duration }) : null
          ] }),
          /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": true, className: cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-(--dur-spring) ease-(--ease-spring)", isOpen && "rotate-180") })
        ]
      }
    ),
    /* @__PURE__ */ jsx("div", { id: listId, "data-open": isOpen, inert: !isOpen, "aria-hidden": !isOpen, className: "yunui-disclosure", children: /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("div", { className: "border-t border-border/70 py-1", children: calls.map((call, i) => /* @__PURE__ */ jsx("div", { className: isOpen ? "yunui-stagger-in" : void 0, style: { ["--i"]: i }, children: /* @__PURE__ */ jsx(Fragment, { children: call }) }, call.key ?? i)) }) }) })
  ] });
}

export { ToolCall, ToolCallGroup };
//# sourceMappingURL=tool-call.js.map
//# sourceMappingURL=tool-call.js.map