"use client";
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';
import { useState, useId, useRef, useEffect } from 'react';
import { Sparkles, ChevronDown, Clock3, X, CircleAlert, Check, Loader2 } from 'lucide-react';
import { cn } from '../lib/cn.js';
import { useYunUI } from '../adapters/context.js';
import { TextShimmer } from '../primitives/text-shimmer.js';

function ThinkingBlock({
  content,
  isStreaming = false,
  doneLabel,
  defaultOpen = false,
  open,
  onOpenChange,
  steps = [],
  selectedStepId,
  onStepSelect,
  labels,
  renderContent
}) {
  const translate = useYunUI().useT("common.thinking");
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const contentId = `${useId()}-thinking-content`;
  const controlled = open !== void 0;
  const isOpen = controlled ? open : internalOpen;
  const canToggle = !controlled || Boolean(onOpenChange);
  const fallback = (key, value) => {
    try {
      const translated = translate(key);
      return translated && translated !== key && !translated.endsWith(`.${key}`) ? translated : value;
    } catch {
      return value;
    }
  };
  const copy = {
    title: labels?.title ?? fallback("label", "Thinking"),
    active: labels?.active ?? fallback("active", "Thinking"),
    inProgress: labels?.inProgress ?? fallback("inProgress", "In progress"),
    completed: labels?.completed ?? fallback("completed", "Completed"),
    failed: labels?.failed ?? fallback("failed", "Failed"),
    cancelled: labels?.cancelled ?? fallback("cancelled", "Cancelled"),
    pending: labels?.pending ?? fallback("pending", "Pending")
  };
  const wasStreaming = useRef(isStreaming);
  const [justFinished, setJustFinished] = useState(false);
  useEffect(() => {
    if (wasStreaming.current && !isStreaming) setJustFinished(true);
    if (isStreaming) setJustFinished(false);
    wasStreaming.current = isStreaming;
  }, [isStreaming]);
  const requestOpen = () => {
    if (!canToggle) return;
    const next = !isOpen;
    if (!controlled) setInternalOpen(next);
    onOpenChange?.(next);
  };
  const statusLabel = (status) => ({
    pending: copy.pending,
    running: copy.active,
    done: copy.completed,
    failed: copy.failed,
    cancelled: copy.cancelled
  })[status];
  const statusIcon = (status) => {
    const common = "h-3.5 w-3.5 shrink-0";
    switch (status) {
      case "running":
        return /* @__PURE__ */ jsx(Loader2, { "aria-hidden": true, className: cn(common, "motion-safe:animate-spin text-primary") });
      case "done":
        return /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: cn(common, "text-(--success)") });
      case "failed":
        return /* @__PURE__ */ jsx(CircleAlert, { "aria-hidden": true, className: cn(common, "text-(--error)") });
      case "cancelled":
        return /* @__PURE__ */ jsx(X, { "aria-hidden": true, className: cn(common, "text-muted-foreground") });
      default:
        return /* @__PURE__ */ jsx(Clock3, { "aria-hidden": true, className: cn(common, "text-muted-foreground/60") });
    }
  };
  return /* @__PURE__ */ jsxs("section", { className: "@container/think my-2 w-full min-w-0", "data-yunui": "thinking-block", children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        onClick: requestOpen,
        disabled: !canToggle,
        "aria-expanded": isOpen,
        "aria-controls": contentId,
        "aria-label": doneLabel && !isStreaming ? `${copy.title}: ${doneLabel}` : void 0,
        className: "group flex min-h-8 w-fit max-w-full items-center gap-2 rounded-md px-1.5 text-left text-[13px] text-muted-foreground transition-colors hover:bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-default",
        children: [
          /* @__PURE__ */ jsx(Sparkles, { "aria-hidden": true, className: cn("h-3.5 w-3.5 shrink-0", isStreaming ? "text-primary" : "text-muted-foreground") }),
          isStreaming ? /* @__PURE__ */ jsx(TextShimmer, { text: copy.title, role: "status", className: "min-w-0 truncate font-medium text-foreground" }) : /* @__PURE__ */ jsx("span", { className: cn("min-w-0 truncate font-medium text-foreground", justFinished && "yunui-swap-in"), children: doneLabel ?? copy.title }, doneLabel ?? copy.title),
          isStreaming ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "h-1.5 w-1.5 shrink-0 rounded-full bg-primary motion-safe:animate-pulse" }) : null,
          /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": true, className: cn("h-3.5 w-3.5 shrink-0 transition-transform motion-reduce:transition-none", isOpen && "rotate-180") })
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        id: contentId,
        "aria-hidden": !isOpen,
        inert: !isOpen,
        "data-open": isOpen,
        className: "yunui-disclosure min-w-0",
        children: /* @__PURE__ */ jsx("div", { className: "min-h-0 overflow-hidden", children: steps.length ? /* @__PURE__ */ jsx("ol", { "aria-label": copy.title, className: "ml-2 mt-1 flex min-w-0 flex-col gap-0.5 border-l border-border/70 py-1 pl-3", children: steps.map((step) => {
          const contentNode = /* @__PURE__ */ jsxs(Fragment, { children: [
            statusIcon(step.status),
            /* @__PURE__ */ jsx("span", { className: cn("min-w-0 text-left text-[12.5px] text-foreground", step.mono && "font-mono text-xs"), children: step.label }),
            step.meta != null ? /* @__PURE__ */ jsx("span", { "data-yunui": "thinking-block-step-meta", className: "col-start-2 min-w-0 break-words text-[11px] tabular-nums text-muted-foreground @min-[360px]/think:col-start-3 @min-[360px]/think:max-w-[10rem] @min-[360px]/think:text-right", children: step.meta }) : null,
            /* @__PURE__ */ jsx("span", { className: "sr-only", children: statusLabel(step.status) })
          ] });
          return /* @__PURE__ */ jsxs("li", { "data-yunui": "thinking-block-step", className: "min-w-0", children: [
            onStepSelect ? /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                "aria-pressed": selectedStepId === step.id,
                onClick: () => onStepSelect(step.id),
                className: cn("grid min-h-8 w-full min-w-0 grid-cols-[0.875rem_minmax(0,1fr)] items-center gap-x-2 gap-y-0.5 rounded-sm px-1.5 text-left transition-colors hover:bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring @min-[360px]/think:grid-cols-[0.875rem_minmax(0,1fr)_auto]", selectedStepId === step.id && "bg-muted/60"),
                children: contentNode
              }
            ) : /* @__PURE__ */ jsx("div", { className: "grid min-h-8 min-w-0 grid-cols-[0.875rem_minmax(0,1fr)] items-center gap-x-2 gap-y-0.5 px-1.5 @min-[360px]/think:grid-cols-[0.875rem_minmax(0,1fr)_auto]", children: contentNode }),
            step.detail != null ? /* @__PURE__ */ jsx("div", { "data-yunui": "thinking-block-step-detail", className: "ml-5 border-l border-border/70 py-1 pl-2.5 text-xs leading-relaxed text-muted-foreground", children: step.detail }) : null
          ] }, step.id);
        }) }) : content ? /* @__PURE__ */ jsxs("div", { className: "ml-2 mt-1 border-l border-border/70 py-1 pl-3 pr-2 text-[13px] leading-relaxed text-muted-foreground", children: [
          renderContent ? renderContent(content) : /* @__PURE__ */ jsx("div", { className: "whitespace-pre-wrap", children: content }),
          isStreaming ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "ml-1 inline-block h-3 w-1 animate-pulse bg-muted-foreground/70 align-middle motion-reduce:animate-none" }) : null
        ] }) : isStreaming ? /* @__PURE__ */ jsx("p", { className: "ml-2 mt-1 border-l border-border/70 py-1 pl-3 text-[12px] text-muted-foreground", children: copy.inProgress }) : null })
      }
    )
  ] });
}
var thinking_block_default = ThinkingBlock;

export { ThinkingBlock, thinking_block_default as default };
//# sourceMappingURL=thinking-block.js.map
//# sourceMappingURL=thinking-block.js.map