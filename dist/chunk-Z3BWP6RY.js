"use client";
import { AgentRowLine, AgentDisclosure, AgentStatus, stateMark, agentIndent } from './chunk-IE2T7V3W.js';
import { useYunUI } from './chunk-EEWQJM6B.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState, useId, useRef, useEffect } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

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
  return /* @__PURE__ */ jsxs("section", { className: "@container/think w-full min-w-0", "data-yunui": "thinking-block", children: [
    /* @__PURE__ */ jsx(
      AgentRowLine,
      {
        title: isStreaming ? copy.title : doneLabel ?? copy.title,
        live: isStreaming,
        titleProps: isStreaming ? { role: "status" } : void 0,
        titleClassName: !isStreaming && justFinished ? "yunui-swap-in" : void 0,
        open: isOpen,
        onClick: requestOpen,
        disabled: !canToggle,
        "aria-expanded": isOpen,
        "aria-controls": contentId,
        "aria-label": doneLabel && !isStreaming ? `${copy.title}: ${doneLabel}` : void 0
      }
    ),
    /* @__PURE__ */ jsx(AgentDisclosure, { id: contentId, open: isOpen, children: steps.length ? /* @__PURE__ */ jsx("ol", { "aria-label": copy.title, className: "m-0 ml-[1.375rem] flex min-w-0 list-none flex-col p-0", children: steps.map((step) => {
      const chooses = Boolean(onStepSelect) && selectedStepId !== void 0;
      const shown = step.detail != null && (!chooses || selectedStepId === step.id);
      return /* @__PURE__ */ jsxs("li", { "data-yunui": "thinking-block-step", className: "min-w-0", children: [
        /* @__PURE__ */ jsx(
          AgentRowLine,
          {
            as: onStepSelect ? "button" : "div",
            mark: stateMark(step.status),
            title: step.label,
            live: step.status === "running",
            titleClassName: cn("font-normal", step.mono && "font-mono text-xs"),
            status: /* @__PURE__ */ jsx(AgentStatus, { marked: true, state: step.status, label: statusLabel(step.status) }),
            meta: step.meta,
            metaClassName: "col-start-2 max-w-full whitespace-normal break-words @min-[360px]/think:col-start-3 @min-[360px]/think:max-w-[10rem] @min-[360px]/think:text-right",
            metaProps: { "data-yunui": "thinking-block-step-meta" },
            open: chooses && step.detail != null ? shown : void 0,
            className: "grid grid-cols-[0.875rem_minmax(0,1fr)] gap-x-2 gap-y-0.5 @min-[360px]/think:grid-cols-[0.875rem_minmax(0,1fr)_auto] data-[chosen-bare]:bg-selected",
            "aria-pressed": onStepSelect ? selectedStepId === step.id : void 0,
            "data-chosen-bare": chooses && selectedStepId === step.id && step.detail == null ? "" : void 0,
            onClick: onStepSelect ? () => onStepSelect(step.id) : void 0
          }
        ),
        shown ? /* @__PURE__ */ jsx("div", { "data-yunui": "thinking-block-step-detail", className: cn("pb-1 pr-2 text-xs leading-relaxed text-muted-foreground", agentIndent(true)), children: step.detail }) : null
      ] }, step.id);
    }) }) : content ? /* @__PURE__ */ jsx("div", { className: cn("py-1 pr-2 text-ui leading-relaxed text-muted-foreground", agentIndent(true)), children: renderContent ? renderContent(content) : /* @__PURE__ */ jsxs("div", { className: "whitespace-pre-wrap", children: [
      content,
      isStreaming ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, "data-yunui": "thinking-caret", className: "streaming-cursor ml-0.5 inline-block h-3 w-[3px] translate-y-0.5 rounded-sm bg-foreground motion-reduce:animate-none" }) : null
    ] }) }) : isStreaming ? /* @__PURE__ */ jsx("p", { className: cn("m-0 py-1 text-xs text-muted-foreground", agentIndent(true)), children: copy.inProgress }) : null })
  ] });
}
var thinking_block_default = ThinkingBlock;

export { ThinkingBlock, thinking_block_default };
//# sourceMappingURL=chunk-Z3BWP6RY.js.map
//# sourceMappingURL=chunk-Z3BWP6RY.js.map