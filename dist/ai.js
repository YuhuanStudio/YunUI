"use client";
import { capabilityIconColor } from './chunk-DKT75KLO.js';
export { DiscordIcon, Footer, GithubIcon, InstagramIcon, Navbar } from './chunk-DKT75KLO.js';
import { TextShimmer } from './chunk-U46MSBJR.js';
import { copyToClipboard } from './chunk-P6LU2FWV.js';
import { mergeLabels } from './chunk-GRUB2GXF.js';
import { Button, RadioGroup, RadioGroupItem, Checkbox, useAnchoredPosition, useDismissOnOutside, Badge } from './chunk-LGCOEOHH.js';
import { cn } from './chunk-VSS7ASN2.js';
import { useYunUI } from './chunk-GWD5W5F5.js';
import { memo, useState, useId, useRef, useEffect, useCallback, useMemo, Children, isValidElement, Fragment as Fragment$1, useLayoutEffect } from 'react';
import { Check, Pin, MessageSquare, Waves, Code, Eye, Brain, Pencil, Ban, Fingerprint, Layers, SlidersHorizontal, Mic, Video, Music, Box, Radio, Sparkles, ChevronDown, X, ArrowRight, CircleAlert, Clock3, Loader2, RefreshCw, ArrowUp, ChevronRight, Copy, Image, PauseCircle, Bot, Globe, CircleUserRound, LogOut, RotateCcw, FileText, Terminal, Wrench, Search, CircleHelp, Scissors, ThumbsUp, Type, Shield, Shuffle, Volume2, Headphones, Palette, Hash, ShieldQuestion, Filter } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { cva } from 'class-variance-authority';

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
  const statusIcon2 = (status) => {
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
            statusIcon2(step.status),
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
function domIdPart(value) {
  return Array.from(value, (character) => character.codePointAt(0)?.toString(16) ?? "0").join("-") || "empty";
}
var ICONS = {
  terminal: Terminal,
  search: Search,
  globe: Globe,
  image: Image,
  file: FileText,
  tool: Wrench,
  think: Sparkles,
  write: Pencil,
  run: Terminal,
  read: FileText
};
function useDisclosure({ id, open: controlledOpen, defaultOpen = false, onToggleRow }) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const controlled = controlledOpen !== void 0;
  const open = controlled ? controlledOpen : internalOpen;
  const canToggle = !controlled || Boolean(onToggleRow);
  const toggle = () => {
    if (!canToggle) return;
    const next = !open;
    if (!controlled) setInternalOpen(next);
    onToggleRow?.(id, next);
  };
  return { open, canToggle, toggle };
}
function Collapse({ open, children, id }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      id,
      "aria-hidden": !open,
      inert: !open,
      className: cn(
        "grid transition-[grid-template-rows,opacity] duration-(--dur-slow) ease-out motion-reduce:transition-none",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      ),
      children: /* @__PURE__ */ jsx("div", { className: "min-h-0 overflow-hidden", children })
    }
  );
}
function statusIcon(status) {
  if (status === "running") return /* @__PURE__ */ jsx(Loader2, { "aria-hidden": true, className: "h-3.5 w-3.5 shrink-0 motion-safe:animate-spin text-primary" });
  if (status === "done") return /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: "h-3.5 w-3.5 shrink-0 text-(--success)" });
  if (status === "error" || status === "failed") return /* @__PURE__ */ jsx(CircleAlert, { "aria-hidden": true, className: "h-3.5 w-3.5 shrink-0 text-(--error)" });
  if (status === "cancelled") return /* @__PURE__ */ jsx(X, { "aria-hidden": true, className: "h-3.5 w-3.5 shrink-0 text-muted-foreground" });
  return /* @__PURE__ */ jsx(Clock3, { "aria-hidden": true, className: "h-3.5 w-3.5 shrink-0 text-muted-foreground/60" });
}
function statusText(status, labels) {
  if (status === "done") return labels.completed ?? "Completed";
  if (status === "failed") return labels.failed ?? "Failed";
  if (status === "cancelled") return labels.cancelled ?? "Cancelled";
  if (status === "error") return labels.error ?? "Error";
  if (status === "pending") return labels.pending ?? "Pending";
  return labels.running ?? "Running";
}
function toneClass(tone) {
  if (tone === "add") return "text-(--success)";
  if (tone === "del") return "text-(--error)";
  return "text-muted-foreground";
}
function ReasoningRow({ block, labels, onToggleRow, renderContent }) {
  const instanceId = useId();
  const expandable = Boolean(block.content.trim());
  const disclosure = useDisclosure({ id: block.id, open: block.open, defaultOpen: block.defaultOpen, onToggleRow });
  const title = `${instanceId}-reasoning-${domIdPart(block.id)}`;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-timeline-reasoning-disclosure", className: "min-w-0 py-1", children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        disabled: !expandable || !disclosure.canToggle,
        "aria-expanded": expandable ? disclosure.open : void 0,
        "aria-controls": expandable ? title : void 0,
        onClick: disclosure.toggle,
        className: "flex min-h-8 w-full items-center gap-2 rounded-lg px-2 text-left transition-colors hover:bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-default",
        children: [
          /* @__PURE__ */ jsx(Sparkles, { "aria-hidden": true, size: 14, className: cn("shrink-0", block.active ? "text-primary" : "text-muted-foreground") }),
          block.active ? /* @__PURE__ */ jsx(TextShimmer, { text: block.label, active: true, "data-agent-timeline-active": "true", className: "min-w-0 flex-1 truncate text-[13px]" }) : /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate text-[13px] text-foreground", children: block.label }),
          block.active ? /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels.running ?? "Running" }) : null,
          expandable ? /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": true, size: 14, className: cn("shrink-0 text-muted-foreground transition-transform", disclosure.open && "rotate-180") }) : null
        ]
      }
    ),
    expandable ? /* @__PURE__ */ jsx(Collapse, { id: title, open: disclosure.open, children: /* @__PURE__ */ jsx("div", { "data-yunui": "agent-timeline-reasoning-content", className: "ml-8 border-l border-border pl-3 pr-2 py-2 text-sm leading-relaxed text-muted-foreground", children: renderContent ? renderContent(block.content) : /* @__PURE__ */ jsx("div", { className: "whitespace-pre-wrap", children: block.content }) }) }) : null
  ] });
}
function ToolRow({ block, labels, onToggleRow, onToggleDiff }) {
  const instanceId = useId();
  const expandable = Boolean(block.command || block.output || block.outputContent != null || block.details?.length || block.files?.length);
  const disclosure = useDisclosure({ id: block.id, open: block.open, defaultOpen: block.defaultOpen, onToggleRow });
  const [openDiff, setOpenDiff] = useState(null);
  const Icon = ICONS[block.icon ?? "tool"];
  const detailId = `${instanceId}-tool-${domIdPart(block.id)}`;
  return /* @__PURE__ */ jsxs("div", { className: cn("min-w-0", block.indent && "ml-5"), "data-yunui": "agent-tool-row", children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        disabled: !expandable || !disclosure.canToggle,
        "aria-expanded": expandable ? disclosure.open : void 0,
        "aria-controls": expandable ? detailId : void 0,
        onClick: disclosure.toggle,
        className: "group flex min-h-8 w-full min-w-0 items-center gap-2 rounded-lg px-2 text-left transition-colors hover:bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-default",
        children: [
          /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, size: 14, className: "shrink-0 text-muted-foreground" }),
          /* @__PURE__ */ jsx("span", { className: "shrink-0 text-[13px] font-medium text-foreground", children: block.verb }),
          block.summary || block.command ? /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11.5px] text-muted-foreground", children: block.summary ?? block.command }) : /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1" }),
          statusIcon(block.status),
          /* @__PURE__ */ jsx("span", { className: "sr-only", children: statusText(block.status, labels) }),
          expandable ? /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": true, size: 14, className: cn("shrink-0 text-muted-foreground transition-transform", disclosure.open && "rotate-180") }) : null
        ]
      }
    ),
    expandable ? /* @__PURE__ */ jsx(Collapse, { id: detailId, open: disclosure.open, children: /* @__PURE__ */ jsxs("div", { className: "ml-6 mr-2 mt-0.5 border-l border-border/70 py-1.5 pl-3", children: [
      block.command ? /* @__PURE__ */ jsxs("div", { className: "mb-1.5 font-mono text-xs text-foreground/80", children: [
        "$ ",
        block.command
      ] }) : null,
      block.outputContent != null ? /* @__PURE__ */ jsx("div", { role: "region", "aria-label": labels.toolOutput?.(block.verb) ?? `${block.verb} output`, className: "min-w-0", children: block.outputContent }) : block.output ? /* @__PURE__ */ jsx("pre", { role: "region", "aria-label": labels.toolOutput?.(block.verb) ?? `${block.verb} output`, tabIndex: 0, className: "max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-sm bg-muted/30 px-2 py-1.5 font-mono text-xs text-foreground/80", children: block.output }) : null,
      block.details?.length ? /* @__PURE__ */ jsx("div", { className: "mt-2 flex flex-col gap-1", children: block.details.map((detail) => /* @__PURE__ */ jsx("div", { className: cn("flex items-baseline justify-between gap-3 text-xs", toneClass(detail.tone ?? "context"), detail.mono && "font-mono"), children: /* @__PURE__ */ jsx("span", { className: "min-w-0 whitespace-pre-wrap", children: detail.text }) }, detail.id)) }) : null,
      block.files?.length ? /* @__PURE__ */ jsx("div", { className: "mt-2 flex flex-wrap gap-1.5", children: block.files.map((file, fileIndex) => {
        const fileOpen = openDiff === file.id;
        const canShowLines = Boolean(file.lines?.length || onToggleDiff);
        const diffId = `${instanceId}-diff-${fileIndex}-${domIdPart(file.id)}`;
        const chip = /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", children: file.file }),
          /* @__PURE__ */ jsxs("span", { className: "shrink-0 text-(--success) tabular-nums", children: [
            "+",
            file.additions
          ] }),
          file.deletions ? /* @__PURE__ */ jsxs("span", { className: "shrink-0 text-(--error) tabular-nums", children: [
            "\u2212",
            file.deletions
          ] }) : null
        ] });
        return /* @__PURE__ */ jsxs("span", { className: "min-w-0", children: [
          canShowLines ? /* @__PURE__ */ jsx("button", { type: "button", "aria-expanded": fileOpen, "aria-controls": file.lines?.length ? diffId : void 0, "aria-label": labels.showDiff?.(file.file) ?? `Show diff for ${file.file}`, onClick: () => {
            const next = fileOpen ? null : file.id;
            setOpenDiff(next);
            onToggleDiff?.(file.id, next !== null);
          }, className: "inline-flex max-w-full items-center gap-2 rounded-full bg-muted/50 px-2 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", children: chip }) : /* @__PURE__ */ jsx("span", { className: "inline-flex max-w-full items-center gap-2 rounded-full bg-muted/50 px-2 py-1 font-mono text-[11px] text-muted-foreground", children: chip }),
          file.lines?.length ? /* @__PURE__ */ jsx(Collapse, { open: fileOpen, id: diffId, children: /* @__PURE__ */ jsx("pre", { className: "mt-1 max-h-48 overflow-auto rounded-sm bg-muted/30 p-2 font-mono text-[11px]", children: file.lines.map((line) => /* @__PURE__ */ jsxs("span", { className: cn("block whitespace-pre-wrap", toneClass(line.tone)), children: [
            line.text,
            "\n"
          ] }, line.id)) }) }) : null
        ] }, file.id);
      }) }) : null
    ] }) }) : null
  ] });
}
function TaskRow({ block, labels, onToggleRow }) {
  const instanceId = useId();
  const expandable = Boolean(block.details?.length);
  const disclosure = useDisclosure({ id: block.id, open: block.open, defaultOpen: block.defaultOpen, onToggleRow });
  const detailId = `${instanceId}-task-${domIdPart(block.id)}`;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-task-row", className: "min-w-0", children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        disabled: !expandable || !disclosure.canToggle,
        "aria-expanded": expandable ? disclosure.open : void 0,
        "aria-controls": expandable ? detailId : void 0,
        onClick: disclosure.toggle,
        className: "flex min-h-10 w-full min-w-0 items-center gap-2.5 rounded-sm px-2.5 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-default",
        children: [
          statusIcon(block.status),
          block.status === "done" || block.status === "failed" || block.status === "cancelled" ? /* @__PURE__ */ jsx("span", { className: cn("shrink-0 text-[11px] font-medium", block.status === "done" ? "text-(--success)" : block.status === "failed" ? "text-(--error)" : "text-muted-foreground"), children: statusText(block.status, labels) }) : /* @__PURE__ */ jsx("span", { className: "sr-only", children: statusText(block.status, labels) }),
          /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate text-[13px] font-medium text-foreground", children: block.label }),
          block.amount != null ? /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: block.amount }) : null,
          block.step !== void 0 && block.status === "running" ? /* @__PURE__ */ jsx("span", { className: "shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground", children: block.step }) : null,
          expandable ? /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": true, size: 14, className: cn("shrink-0 text-muted-foreground transition-transform", disclosure.open && "rotate-180") }) : null
        ]
      }
    ),
    expandable ? /* @__PURE__ */ jsx(Collapse, { id: detailId, open: disclosure.open, children: /* @__PURE__ */ jsx("div", { className: "ml-5 border-l border-border/70 py-1.5 pl-3 pr-2", children: block.details?.map((detail) => /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 py-1 text-xs", children: [
      /* @__PURE__ */ jsx("span", { className: "min-w-0 text-muted-foreground", children: detail.label }),
      detail.meta != null ? /* @__PURE__ */ jsx("span", { className: "shrink-0 font-mono tabular-nums text-muted-foreground/80", children: detail.meta }) : null
    ] }, detail.id)) }) }) : null
  ] });
}
function ApprovalRow({ block, isLast, onApprove, onReject, labels }) {
  return /* @__PURE__ */ jsxs("div", { className: "min-w-0 py-1.5", "data-yunui": "agent-approval-row", "data-last": isLast || void 0, "aria-busy": block.busy || void 0, children: [
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-2", children: [
      /* @__PURE__ */ jsx(CircleAlert, { "aria-hidden": true, size: 14, className: "shrink-0 text-muted-foreground" }),
      /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-[13px] font-medium text-foreground", children: block.title }),
      /* @__PURE__ */ jsx("span", { className: "shrink-0 font-mono text-[11px] text-muted-foreground", children: block.verb }),
      block.decision ? /* @__PURE__ */ jsx(Badge, { variant: block.decision === "approved" ? "success" : "error", children: block.decidedLabel ?? block.decision }) : null
    ] }),
    block.message != null ? /* @__PURE__ */ jsx("p", { className: "ml-6 mt-1 text-[12.5px] text-muted-foreground", children: block.message }) : null,
    block.argsText ? /* @__PURE__ */ jsx("pre", { tabIndex: 0, role: "region", "aria-label": `${block.title}: ${block.verb}`, className: "ml-6 mt-1 max-h-40 overflow-auto whitespace-pre-wrap bg-muted/30 px-2 py-1.5 font-mono text-[11.5px] text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring", children: block.argsText }) : null,
    !block.decision ? /* @__PURE__ */ jsxs("div", { className: "ml-6 mt-2 flex flex-wrap items-center gap-2", children: [
      /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "primary", disabled: block.disabled || block.busy || !onApprove, onClick: () => {
        if (!block.disabled && !block.busy) onApprove?.(block.id);
      }, children: block.allowLabel }),
      /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "outline", disabled: block.disabled || block.busy || !onReject, onClick: () => {
        if (!block.disabled && !block.busy) onReject?.(block.id);
      }, children: block.denyLabel }),
      block.busy ? /* @__PURE__ */ jsx("span", { role: "status", className: "text-xs text-muted-foreground", children: labels?.waitingForHost ?? "Waiting for host\u2026" }) : null
    ] }) : null
  ] });
}
function AgentTimeline({
  blocks,
  renderContent,
  onApprove,
  onReject,
  labels,
  open,
  defaultOpen = true,
  onOpenChange,
  onToggleRow,
  onToggleDiff,
  className
}) {
  const contentId = `${useId()}-timeline-content`;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const controlled = open !== void 0;
  const isOpen = controlled ? open : internalOpen;
  const canToggle = !controlled || Boolean(onOpenChange);
  const visible = blocks.filter((block) => !(block.kind === "reasoning" && !block.content.trim() && !block.active));
  if (!visible.length) return null;
  const counts = {
    steps: visible.length,
    reasoning: visible.filter((block) => block.kind === "reasoning").length,
    tools: visible.filter((block) => block.kind === "tool").length,
    tasks: visible.filter((block) => block.kind === "task").length,
    approvals: visible.filter((block) => block.kind === "approval").length
  };
  const summary = labels?.summary?.(counts) ?? labels?.stepCount?.(counts.steps) ?? (counts.steps ? `${counts.steps} ${counts.steps === 1 ? "step" : "steps"}` : labels?.process ?? "Process");
  const requestOpen = () => {
    if (!canToggle) return;
    const next = !isOpen;
    if (!controlled) setInternalOpen(next);
    onOpenChange?.(next);
  };
  return /* @__PURE__ */ jsxs("div", { className: cn("flex min-w-0 flex-col", className), "data-yunui": "agent-timeline", children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        disabled: !canToggle,
        "aria-expanded": isOpen,
        "aria-controls": contentId,
        onClick: requestOpen,
        className: "flex min-h-8 w-fit max-w-full items-center gap-2 rounded-sm px-1.5 text-left text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-default",
        children: [
          /* @__PURE__ */ jsx(Sparkles, { "aria-hidden": true, className: "h-3.5 w-3.5 shrink-0 text-muted-foreground" }),
          /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: summary }),
          /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": true, size: 14, className: cn("shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180") })
        ]
      }
    ),
    /* @__PURE__ */ jsx(Collapse, { open: isOpen, id: contentId, children: /* @__PURE__ */ jsx("div", { className: "mt-1 flex min-w-0 flex-col gap-0.5", children: visible.map((block, index) => {
      if (block.kind === "reasoning") return /* @__PURE__ */ jsx(ReasoningRow, { block, labels: labels ?? {}, onToggleRow, renderContent }, block.id);
      if (block.kind === "tool") return /* @__PURE__ */ jsx(ToolRow, { block, labels: labels ?? {}, onToggleRow, onToggleDiff }, block.id);
      if (block.kind === "task") return /* @__PURE__ */ jsx(TaskRow, { block, labels: labels ?? {}, onToggleRow }, block.id);
      return /* @__PURE__ */ jsx(ApprovalRow, { block, isLast: index === visible.length - 1, onApprove, onReject, labels }, block.id);
    }) }) })
  ] });
}
var DEFAULT_LABELS = {
  dismiss: "Dismiss questions",
  back: "Back",
  next: "Next",
  skip: "Skip",
  submit: "Submit answers",
  submitting: "Submitting\u2026",
  otherPlaceholder: "Something else\u2026"
};
function domPart(value) {
  return Array.from(value, (character) => character.codePointAt(0)?.toString(16) ?? "0").join("-") || "empty";
}
function ApprovalQuestion({
  questions,
  activeQuestionId,
  answers,
  onAnswersChange,
  onActiveQuestionChange,
  onSkip,
  onSubmit,
  onDismiss,
  submitting = false,
  disabled = false,
  labels,
  className
}) {
  const generatedId = useId();
  const questionIndex = questions.findIndex((question2) => question2.id === activeQuestionId);
  const question = questions[questionIndex];
  if (!question) return null;
  const copy = {
    dismiss: labels?.dismiss ?? DEFAULT_LABELS.dismiss,
    back: labels?.back ?? DEFAULT_LABELS.back,
    next: labels?.next ?? DEFAULT_LABELS.next,
    skip: labels?.skip ?? DEFAULT_LABELS.skip,
    submit: labels?.submit ?? DEFAULT_LABELS.submit,
    submitting: labels?.submitting ?? DEFAULT_LABELS.submitting,
    otherPlaceholder: labels?.otherPlaceholder ?? DEFAULT_LABELS.otherPlaceholder
  };
  const answer = answers[question.id] ?? { optionIds: [] };
  const hasSelection = answer.optionIds.some(
    (id) => question.options.some((option) => option.id === id && !option.disabled)
  );
  const hasOtherText = Boolean(question.other && answer.optionIds.includes(question.other.id) && answer.otherText?.trim());
  const canContinue = question.required === false || hasSelection || hasOtherText;
  const isLast = questionIndex === questions.length - 1;
  const updateAnswer = (next) => {
    onAnswersChange({ ...answers, [question.id]: next });
  };
  const toggleOption = (optionId) => {
    const option = question.options.find((item) => item.id === optionId);
    const isOtherOption = question.other?.id === optionId;
    if (!option && !isOtherOption || option?.disabled) return;
    const current = answer.optionIds;
    const selected = current.includes(optionId);
    const optionIds = question.type === "single" ? [optionId] : selected ? current.filter((id) => id !== optionId) : [...current, optionId];
    updateAnswer({
      ...answer,
      optionIds,
      ...question.type === "single" && question.other && optionId !== question.other.id ? { otherText: "" } : {}
    });
  };
  const continueQuestion = () => {
    if (!canContinue) return;
    if (isLast) {
      onSubmit?.(answers);
      return;
    }
    if (onActiveQuestionChange) onActiveQuestionChange(questions[questionIndex + 1].id);
  };
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "approval-question", className: cn("w-full max-w-md rounded-xl border border-border/70 bg-card p-3.5 shadow-none", className), "aria-labelledby": `${generatedId}-title`, "aria-busy": submitting || void 0, children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-2.5 flex items-start justify-between gap-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsxs("div", { "aria-live": "polite", "aria-atomic": "true", children: [
          /* @__PURE__ */ jsx("p", { className: "mb-1 text-xs text-muted-foreground", children: labels?.progress?.(questionIndex + 1, questions.length) ?? `Question ${questionIndex + 1} of ${questions.length}` }),
          /* @__PURE__ */ jsx("h3", { id: `${generatedId}-title`, className: "text-sm font-semibold text-foreground", children: question.title })
        ] }),
        question.message != null ? /* @__PURE__ */ jsx("div", { className: "mt-1 text-xs text-muted-foreground", children: question.message }) : null
      ] }),
      onDismiss ? /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", size: "icon", className: "h-6 w-6 shrink-0 text-muted-foreground", disabled: disabled || submitting, onClick: onDismiss, "aria-label": copy.dismiss, children: /* @__PURE__ */ jsx(X, { "aria-hidden": true, className: "h-3.5 w-3.5" }) }) : null
    ] }),
    /* @__PURE__ */ jsxs("fieldset", { className: "min-w-0", "aria-labelledby": `${generatedId}-title`, children: [
      /* @__PURE__ */ jsx("legend", { className: "sr-only", children: question.title }),
      question.type === "single" ? /* @__PURE__ */ jsxs(
        RadioGroup,
        {
          value: answer.optionIds.find((id) => id === question.other?.id || question.options.some((option) => option.id === id)) ?? "",
          onValueChange: toggleOption,
          disabled: disabled || submitting,
          orientation: "vertical",
          className: "gap-0",
          children: [
            question.options.map((option) => {
              const checked = answer.optionIds.includes(option.id);
              const inputId = `${generatedId}-${domPart(question.id)}-${domPart(option.id)}`;
              const labelId = `${inputId}-label`;
              return /* @__PURE__ */ jsx("div", { className: cn("transition-colors", checked && "bg-muted/50", !option.disabled && !disabled && !submitting && "hover:bg-muted/50"), children: /* @__PURE__ */ jsxs("label", { htmlFor: inputId, className: cn("flex min-h-9 cursor-pointer items-start gap-2.5 px-2 py-1.5", (option.disabled || disabled || submitting) && "cursor-not-allowed opacity-50"), children: [
                /* @__PURE__ */ jsx(RadioGroupItem, { id: inputId, value: option.id, disabled: disabled || submitting || option.disabled, "aria-labelledby": labelId, className: "mt-0.5" }),
                /* @__PURE__ */ jsxs("span", { id: labelId, className: "min-w-0 flex-1 text-sm text-foreground", children: [
                  /* @__PURE__ */ jsx("span", { className: "block", children: option.label }),
                  option.detail != null ? /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-xs text-muted-foreground", children: option.detail }) : null
                ] })
              ] }) }, option.id);
            }),
            question.other ? (() => {
              const otherSelected = answer.optionIds.includes(question.other.id);
              const otherId = `${generatedId}-${domPart(question.id)}-${domPart(question.other.id)}`;
              const otherLabelId = `${otherId}-label`;
              return /* @__PURE__ */ jsxs("div", { className: cn("transition-colors", otherSelected && "bg-muted/50", !disabled && !submitting && "hover:bg-muted/50"), children: [
                /* @__PURE__ */ jsxs("label", { htmlFor: otherId, className: cn("flex min-h-9 cursor-pointer items-center gap-2.5 px-2 py-1.5 text-sm text-foreground", (disabled || submitting) && "cursor-not-allowed opacity-50"), children: [
                  /* @__PURE__ */ jsx(RadioGroupItem, { id: otherId, value: question.other.id, disabled: disabled || submitting, "aria-labelledby": otherLabelId }),
                  /* @__PURE__ */ jsx("span", { id: otherLabelId, children: question.other.label })
                ] }),
                otherSelected ? /* @__PURE__ */ jsx(
                  "input",
                  {
                    value: answer.otherText ?? "",
                    disabled: disabled || submitting,
                    onChange: (event) => updateAnswer({ ...answer, otherText: event.target.value }),
                    placeholder: question.other.placeholder ?? copy.otherPlaceholder,
                    "aria-label": question.other.placeholder ?? copy.otherPlaceholder,
                    className: "mb-2 ml-9 w-[calc(100%-2.75rem)] rounded-md border border-border bg-background px-2.5 py-1.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  }
                ) : null
              ] }, question.other.id);
            })() : null
          ]
        }
      ) : /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-0", children: [
        question.options.map((option) => {
          const checked = answer.optionIds.includes(option.id);
          const inputId = `${generatedId}-${domPart(question.id)}-${domPart(option.id)}`;
          const labelId = `${inputId}-label`;
          return /* @__PURE__ */ jsxs("label", { htmlFor: inputId, className: cn("flex min-h-9 cursor-pointer items-start gap-2.5 px-2 py-1.5 transition-colors", checked && "bg-muted/50", !option.disabled && !disabled && !submitting && "hover:bg-muted/50", (option.disabled || disabled || submitting) && "cursor-not-allowed opacity-50"), children: [
            /* @__PURE__ */ jsx(Checkbox, { id: inputId, checked, disabled: disabled || submitting || option.disabled, onCheckedChange: () => toggleOption(option.id), "aria-labelledby": labelId, className: "mt-0.5" }),
            /* @__PURE__ */ jsxs("span", { id: labelId, className: "min-w-0 flex-1 text-sm text-foreground", children: [
              /* @__PURE__ */ jsx("span", { className: "block", children: option.label }),
              option.detail != null ? /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-xs text-muted-foreground", children: option.detail }) : null
            ] })
          ] }, option.id);
        }),
        question.other ? (() => {
          const otherSelected = answer.optionIds.includes(question.other.id);
          const otherId = `${generatedId}-${domPart(question.id)}-${domPart(question.other.id)}`;
          const otherLabelId = `${otherId}-label`;
          return /* @__PURE__ */ jsxs("div", { className: cn("transition-colors", otherSelected && "bg-muted/50"), children: [
            /* @__PURE__ */ jsxs("label", { htmlFor: otherId, className: cn("flex min-h-9 cursor-pointer items-center gap-2.5 px-2 py-1.5 text-sm text-foreground transition-colors", !disabled && !submitting && "hover:bg-muted/50", (disabled || submitting) && "cursor-not-allowed opacity-50"), children: [
              /* @__PURE__ */ jsx(Checkbox, { id: otherId, checked: otherSelected, disabled: disabled || submitting, onCheckedChange: () => toggleOption(question.other.id), "aria-labelledby": otherLabelId }),
              /* @__PURE__ */ jsx("span", { id: otherLabelId, children: question.other.label })
            ] }),
            otherSelected ? /* @__PURE__ */ jsx(
              "input",
              {
                value: answer.otherText ?? "",
                disabled: disabled || submitting,
                onChange: (event) => updateAnswer({ ...answer, otherText: event.target.value }),
                placeholder: question.other.placeholder ?? copy.otherPlaceholder,
                "aria-label": question.other.placeholder ?? copy.otherPlaceholder,
                className: "mb-2 ml-9 w-[calc(100%-2.75rem)] rounded-md border border-border bg-background px-2.5 py-1.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              }
            ) : null
          ] });
        })() : null
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-3 flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", size: "sm", disabled: disabled || submitting || questionIndex === 0 || !onActiveQuestionChange, onClick: () => onActiveQuestionChange?.(questions[questionIndex - 1].id), children: copy.back }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", size: "sm", disabled: disabled || submitting || !onSkip, onClick: () => onSkip?.(question.id), children: copy.skip }),
        /* @__PURE__ */ jsxs(Button, { type: "button", variant: "primary", size: "sm", disabled: disabled || submitting || !canContinue || (isLast ? !onSubmit : !onActiveQuestionChange), onClick: continueQuestion, children: [
          isLast ? submitting ? copy.submitting : copy.submit : copy.next,
          !isLast ? /* @__PURE__ */ jsx(ArrowRight, { "aria-hidden": true, className: "ml-1 h-3.5 w-3.5" }) : null
        ] })
      ] })
    ] })
  ] });
}
function AgentRunStatus({
  label,
  phase = "thinking",
  active = !["waiting", "completed", "failed", "cancelled"].includes(phase),
  elapsed,
  className,
  ...props
}) {
  const lastLabel = useRef(label);
  const [leaving, setLeaving] = useState(null);
  const [rolled, setRolled] = useState(false);
  const leaveId = useRef(0);
  useEffect(() => {
    if (lastLabel.current === label) return;
    setLeaving({ id: ++leaveId.current, text: lastLabel.current });
    setRolled(true);
    lastLabel.current = label;
    const timer = setTimeout(() => setLeaving(null), 200);
    return () => clearTimeout(timer);
  }, [label]);
  const terminal = phase === "completed" || phase === "failed" || phase === "cancelled";
  const Icon = phase === "completed" ? Check : phase === "failed" ? CircleAlert : phase === "cancelled" ? X : phase === "waiting" ? Clock3 : phase === "thinking" && active ? Sparkles : active ? Loader2 : Clock3;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "status",
      "aria-live": "polite",
      "aria-atomic": "true",
      "data-yunui": "agent-run-status",
      "data-phase": phase,
      "data-active": active || void 0,
      className: cn("flex min-h-8 w-fit max-w-full min-w-0 items-center gap-2 py-1 text-[13px] text-muted-foreground", className),
      ...props,
      children: [
        /* @__PURE__ */ jsx(
          Icon,
          {
            "data-run-status-indicator": true,
            "aria-hidden": true,
            className: cn(
              "h-3.5 w-3.5 shrink-0",
              active && !terminal && phase === "thinking" ? "text-primary" : "",
              active && !terminal && phase !== "thinking" ? "motion-safe:animate-spin text-primary" : "",
              phase === "completed" ? "text-(--success)" : "",
              phase === "failed" ? "text-(--error)" : ""
            )
          }
        ),
        /* @__PURE__ */ jsxs("span", { className: "yunui-roll min-w-0 max-w-xl", children: [
          leaving ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "yunui-roll-out truncate font-medium text-foreground", children: leaving.text }, leaving.id) : null,
          /* @__PURE__ */ jsx("span", { className: cn("min-w-0 truncate", rolled && "yunui-roll-in"), children: /* @__PURE__ */ jsx(
            TextShimmer,
            {
              text: label,
              active: active && !terminal,
              "data-run-status-label": true,
              className: "min-w-0 max-w-xl truncate font-medium text-foreground"
            }
          ) }, label)
        ] }),
        elapsed ? /* @__PURE__ */ jsx("span", { "data-run-status-elapsed": true, className: "shrink-0 text-[12px] tabular-nums text-muted-foreground", children: elapsed }) : null
      ]
    }
  );
}
var CATEGORY_TONE = {
  accent: "bg-accent",
  muted: "bg-muted-foreground",
  warning: "bg-warning-solid-medium"
};
function IncludedMark({ included, tone }) {
  return /* @__PURE__ */ jsx(
    "span",
    {
      "aria-hidden": "true",
      className: cn(
        "flex size-[18px] shrink-0 items-center justify-center rounded-[5px] transition-[background-color,color,transform] duration-(--dur-fast)",
        included ? tone === "error" ? "bg-(--error) text-[var(--bg-base)]" : "bg-(--success) text-[var(--bg-base)]" : "bg-muted text-muted-foreground shadow-[0_0_0_1px_var(--border-default)]"
      ),
      style: { transform: included ? "scale(1)" : "scale(0.92)" },
      children: included ? /* @__PURE__ */ jsx(Check, { "aria-hidden": "true", className: "size-3", strokeWidth: 3 }) : null
    }
  );
}
function stateText(state, labels, count) {
  if (state === "busy") return labels.busy ?? "Applying changes\u2026";
  if (state === "applied") return labels.applied?.(count) ?? `${count} ${count === 1 ? "edit" : "edits"} applied`;
  if (state === "error") return labels.error ?? "Could not apply changes";
  if (state === "cancelled") return labels.cancelled ?? "Changes cancelled";
  if (state === "disabled") return labels.disabled ?? "Changes unavailable";
  return null;
}
function DiffTable({
  rows,
  selectedIds,
  onSelectionChange,
  onApply,
  onReject,
  state = "idle",
  statusMessage,
  resultCount,
  labels,
  className
}) {
  const selected = new Set(selectedIds);
  const changeRows = rows.filter((row) => row.change !== "unchanged");
  const selectableRows = changeRows.filter((row) => !row.disabled);
  const validSelected = selectableRows.filter((row) => selected.has(row.id));
  const selectedValues = validSelected.map((row) => row.id);
  const removals = validSelected.filter((row) => row.change === "remove").length;
  const additions = validSelected.filter((row) => row.change === "add").length;
  const changeCount = removals + additions;
  const locked = state !== "idle";
  const requestStatus = stateText(state, labels ?? {}, resultCount ?? changeCount);
  const toggleRow = (row) => {
    if (locked || row.disabled || row.change === "unchanged" || !onSelectionChange) return;
    const next = new Set(selectedValues);
    if (next.has(row.id)) next.delete(row.id);
    else next.add(row.id);
    onSelectionChange(selectableRows.filter((candidate) => next.has(candidate.id)).map((candidate) => candidate.id));
  };
  const renderRow = (row) => {
    const changed = row.change !== "unchanged";
    const included = changed && !row.disabled && selected.has(row.id);
    const removed = row.change === "remove";
    const interactive = changed && !row.disabled && !locked && Boolean(onSelectionChange);
    const tint = included ? removed ? "bg-error-soft" : "bg-success-soft" : "";
    const cellTone = included ? removed ? "text-error" : "text-success" : "";
    const accessibleLabel = row.accessibleLabel ?? row.primary;
    return /* @__PURE__ */ jsxs(
      "tr",
      {
        tabIndex: interactive ? 0 : void 0,
        "aria-label": changed ? labels?.includeRow?.(accessibleLabel) ?? `Include change: ${accessibleLabel}` : void 0,
        "aria-selected": changed ? included : void 0,
        "aria-disabled": changed && !interactive ? true : void 0,
        onClick: interactive ? () => toggleRow(row) : void 0,
        onKeyDown: interactive ? (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleRow(row);
          }
        } : void 0,
        className: cn(
          "border-b border-border transition-[background-color,filter,opacity] duration-(--dur-fast) last:border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
          tint,
          interactive && "cursor-pointer hover:brightness-[0.985]"
        ),
        children: [
          /* @__PURE__ */ jsx("td", { className: cn("px-3 @max-[320px]/diff:px-2 py-2.5 text-[13px] font-medium tabular-nums text-foreground transition-colors duration-(--dur-base)", cellTone), children: row.primary }),
          /* @__PURE__ */ jsx("td", { className: "px-3 @max-[320px]/diff:px-2 py-2.5", children: /* @__PURE__ */ jsxs("span", { className: "inline-flex h-5 min-w-0 max-w-full items-center gap-1.5 rounded-full bg-muted px-2 @max-[320px]/diff:px-1.5 text-[11.5px] font-medium shadow-[0_0_0_1px_var(--border-default)]", children: [
            row.categoryTone ? /* @__PURE__ */ jsx("span", { className: cn("size-1.5 shrink-0 rounded-full", CATEGORY_TONE[row.categoryTone]), "aria-hidden": "true" }) : null,
            /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-[var(--text-secondary)]", children: row.category })
          ] }) }),
          /* @__PURE__ */ jsx(
            "td",
            {
              className: cn("px-3 @max-[320px]/diff:px-2 py-2.5 text-[12.5px] text-[var(--text-secondary)] transition-colors duration-(--dur-base)", cellTone, included && removed && "line-through"),
              style: included && removed ? { textDecorationColor: "color-mix(in srgb, var(--error) 50%, transparent)" } : void 0,
              children: /* @__PURE__ */ jsxs("span", { className: "flex items-center justify-between gap-2", children: [
                /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", children: row.secondary }),
                changed ? /* @__PURE__ */ jsx(IncludedMark, { included, tone: removed ? "error" : "success" }) : null
              ] })
            }
          )
        ]
      },
      row.id
    );
  };
  return /* @__PURE__ */ jsx("div", { className: cn("@container/diff w-full max-w-[380px]", className), "data-yunui": "diff-table", "data-diff-state": state, children: /* @__PURE__ */ jsxs("div", { className: "relative overflow-hidden rounded-xl border border-border bg-card shadow-sm", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 border-b border-border px-3 py-2.5", children: [
      /* @__PURE__ */ jsx("span", { className: "min-w-0 text-[12.5px] font-medium text-foreground", children: labels?.title ?? "Proposed changes" }),
      state === "idle" && changeCount > 0 ? /* @__PURE__ */ jsx("span", { className: "shrink-0 text-[11px] text-[var(--text-secondary)]", children: labels?.hint ?? "Select the changes to apply" }) : null
    ] }),
    /* @__PURE__ */ jsxs("table", { className: "w-full table-fixed border-collapse text-left", children: [
      /* @__PURE__ */ jsxs("colgroup", { children: [
        /* @__PURE__ */ jsx("col", { className: "w-[34%] @max-[320px]/diff:w-[40%]" }),
        /* @__PURE__ */ jsx("col", { className: "w-[30%] @max-[320px]/diff:w-[28%]" }),
        /* @__PURE__ */ jsx("col", { className: "w-[36%] @max-[320px]/diff:w-[32%]" })
      ] }),
      /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { className: "border-b border-border", children: [labels?.primaryColumn ?? "Item", labels?.categoryColumn ?? "Category", labels?.secondaryColumn ?? "Details"].map((heading, index) => /* @__PURE__ */ jsx("th", { scope: "col", className: "px-3 @max-[320px]/diff:px-2 py-2.5 whitespace-nowrap text-[12px] font-medium text-[var(--text-secondary)]", children: heading }, index)) }) }),
      /* @__PURE__ */ jsx("tbody", { children: rows.map(renderRow) })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "flex min-h-11 items-center justify-between gap-3 @max-[320px]/diff:flex-wrap border-t border-border px-2.5 py-2", children: state === "idle" ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("span", { className: "min-w-0 @max-[320px]/diff:w-full text-[11.5px] tabular-nums text-[var(--text-secondary)]", "aria-live": "polite", children: labels?.selectionSummary?.(removals, additions) ?? `${removals} ${removals === 1 ? "removal" : "removals"} \xB7 ${additions} ${additions === 1 ? "addition" : "additions"}` }),
      /* @__PURE__ */ jsxs("span", { className: "flex shrink-0 items-center gap-1.5 @max-[320px]/diff:ml-auto", children: [
        onReject ? /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", size: "sm", className: "h-7 rounded-full px-2.5 text-[12px]", onClick: () => onReject(selectedValues), children: labels?.reject ?? "Reject" }) : null,
        /* @__PURE__ */ jsx(
          Button,
          {
            type: "button",
            variant: "primary",
            size: "sm",
            className: "h-7 rounded-full px-3 text-[12px]",
            disabled: !onApply || changeCount === 0,
            onClick: () => {
              if (onApply && changeCount > 0) onApply(selectedValues);
            },
            children: labels?.apply?.(changeCount) ?? `Apply ${changeCount} ${changeCount === 1 ? "change" : "changes"}`
          }
        )
      ] })
    ] }) : /* @__PURE__ */ jsx("span", { role: "status", "aria-live": "polite", className: "min-w-0 text-[11.5px] text-[var(--text-secondary)]", children: statusMessage ?? requestStatus }) })
  ] }) });
}
var DEFAULT_LABELS2 = {
  keep: "Keep",
  discard: "Discard",
  placeholder: "Describe edits",
  submitInstruction: "Submit custom instruction",
  customAction: "Custom instruction",
  working: "Working",
  error: "The edit request failed. Original text is unchanged.",
  cancelled: "Edit request cancelled. Original text is unchanged.",
  retry: "Try again",
  showMoreActions: "Show more actions",
  showFewerActions: "Show fewer actions",
  result: "Suggested edit"
};
var iconProps = { size: 14, strokeWidth: 1.8, "aria-hidden": true };
var DEFAULT_ACTIONS = [
  { id: "Explain", action: "Explain", icon: /* @__PURE__ */ jsx(CircleHelp, { ...iconProps }) },
  { id: "Improve", action: "Improve", busyLabel: "Improving", icon: /* @__PURE__ */ jsx(Sparkles, { ...iconProps }) },
  { id: "Shorten", action: "Shorten", busyLabel: "Shortening", icon: /* @__PURE__ */ jsx(Scissors, { ...iconProps }) },
  { id: "Tone", action: "Change tone", busyLabel: "Changing tone", icon: /* @__PURE__ */ jsx(ThumbsUp, { ...iconProps }) },
  { id: "Grammar", action: "Fix grammar", icon: /* @__PURE__ */ jsx(Type, { ...iconProps }) }
];
var useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
function SelectionActions({
  lead = "",
  selectedText,
  resultText,
  state = "idle",
  actions = DEFAULT_ACTIONS,
  busyLabel,
  labels,
  disabled = false,
  onAction,
  onAccept,
  onDismiss,
  onRetry,
  className
}) {
  const copy = mergeLabels(DEFAULT_LABELS2, labels);
  const [prompt, setPrompt] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [anchor, setAnchor] = useState({ x: 0, y: 0 });
  const [positioned, setPositioned] = useState(false);
  const [maxBarWidth, setMaxBarWidth] = useState(0);
  const hostRef = useRef(null);
  const selectionRef = useRef(null);
  const barRef = useRef(null);
  const frameRef = useRef(null);
  const previousSelectionRef = useRef(selectedText);
  const place = useCallback(() => {
    if (typeof window === "undefined") return;
    if (frameRef.current) {
      if (frameRef.current.kind === "raf") window.cancelAnimationFrame(frameRef.current.id);
      else window.clearTimeout(frameRef.current.id);
    }
    const measure = () => {
      frameRef.current = null;
      const host = hostRef.current;
      const selected = selectionRef.current;
      if (!host || !selected) return;
      const bounds = selected.getBoundingClientRect();
      const lines = Array.from(selected.getClientRects());
      const lastLine = lines.at(-1);
      const hostBounds = host.getBoundingClientRect();
      if (!lastLine || bounds.width === 0 || bounds.height === 0 || hostBounds.width === 0) {
        setPositioned(false);
        return;
      }
      const availableWidth = Math.max(0, Math.min(hostBounds.width - 16, window.innerWidth - 48));
      setMaxBarWidth((current) => Math.abs(current - availableWidth) < 1 ? current : availableWidth);
      const barWidth = barRef.current?.getBoundingClientRect().width ?? 0;
      const hostPadding = Math.min(8, hostBounds.width / 2);
      const halfBar = Math.min(barWidth / 2, Math.max(0, hostBounds.width / 2 - hostPadding));
      const minX = hostPadding + halfBar;
      const maxX = Math.max(minX, hostBounds.width - hostPadding - halfBar);
      const next = {
        x: Math.round(Math.min(maxX, Math.max(minX, bounds.left - hostBounds.left + bounds.width / 2))),
        y: Math.round(lastLine.bottom - hostBounds.top + 8)
      };
      setAnchor((current) => current.x === next.x && current.y === next.y ? current : next);
      setPositioned(true);
    };
    frameRef.current = typeof window.requestAnimationFrame === "function" ? { id: window.requestAnimationFrame(measure), kind: "raf" } : { id: window.setTimeout(measure, 0), kind: "timeout" };
  }, []);
  useIsomorphicLayoutEffect(() => {
    if (previousSelectionRef.current !== selectedText) {
      previousSelectionRef.current = selectedText;
      setPrompt("");
      setExpanded(false);
    }
    place();
  }, [place, selectedText, resultText, state, lead]);
  useEffect(() => {
    const host = hostRef.current;
    const selected = selectionRef.current;
    if (!host) return;
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => place()) : null;
    if (resizeObserver) {
      resizeObserver.observe(host);
      if (selected) resizeObserver.observe(selected);
      if (barRef.current) resizeObserver.observe(barRef.current);
    }
    window.addEventListener("resize", place);
    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", place);
      if (frameRef.current) {
        if (frameRef.current.kind === "raf") window.cancelAnimationFrame(frameRef.current.id);
        else window.clearTimeout(frameRef.current.id);
        frameRef.current = null;
      }
    };
  }, [place]);
  const busy = state === "busy";
  const hasResult = state === "result" && typeof resultText === "string";
  const locked = busy || disabled;
  const visibleText = hasResult ? resultText : selectedText;
  const activity = busyLabel ?? labels?.working ?? DEFAULT_LABELS2.working;
  const run = (action, instruction) => {
    if (locked || !onAction) return;
    setExpanded(false);
    onAction(action, instruction);
  };
  const submitPrompt = (event) => {
    event.preventDefault();
    const instruction = prompt.trim();
    if (!instruction) return;
    run(labels?.customAction ?? DEFAULT_LABELS2.customAction, instruction);
  };
  return /* @__PURE__ */ jsx("div", { className: cn("@container/selection w-full max-w-[460px]", className), "data-yunui": "selection-actions", "data-selection-state": state, children: /* @__PURE__ */ jsxs("div", { ref: hostRef, "data-yunui": "selection-actions-host", className: "relative pb-12", children: [
    /* @__PURE__ */ jsxs("p", { className: "text-[13px] leading-relaxed text-foreground", children: [
      lead,
      /* @__PURE__ */ jsxs("span", { ref: selectionRef, "data-yunui": "selection-actions-selected", style: hasResult && resultText === "" ? { display: "inline-block", minWidth: 1, minHeight: "1em" } : void 0, className: "box-decoration-clone rounded-[3px] bg-accent-subtle text-foreground", children: [
        hasResult ? /* @__PURE__ */ jsxs("span", { className: "sr-only", children: [
          copy.result,
          ": "
        ] }) : null,
        visibleText
      ] })
    ] }),
    /* @__PURE__ */ jsx(
      "div",
      {
        "data-yunui": "selection-actions-anchor",
        className: "absolute left-0 top-0 z-10",
        style: {
          transform: `translate3d(${anchor.x}px, ${anchor.y}px, 0) translateX(-50%)`,
          transition: "transform 320ms cubic-bezier(0.77,0,0.175,1), opacity 180ms ease-out",
          opacity: positioned ? 1 : 0,
          pointerEvents: positioned ? "auto" : "none",
          willChange: "transform"
        },
        "aria-hidden": !positioned,
        inert: !positioned,
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            ref: barRef,
            className: cn(
              "flex w-fit max-w-[calc(100vw-48px)] items-center justify-center gap-0.5 rounded-full border border-border bg-card p-1 font-sans text-foreground shadow-lg",
              state === "error" || state === "cancelled" || busy ? "min-h-9" : "h-9 overflow-hidden"
            ),
            style: maxBarWidth > 0 ? { maxWidth: maxBarWidth } : void 0,
            children: [
              busy ? /* @__PURE__ */ jsxs("span", { role: "status", className: "inline-flex min-w-0 max-w-full items-center gap-1.5 whitespace-normal break-words px-2.5 py-1 text-[12.5px] text-[var(--text-secondary)]", children: [
                /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "size-3 shrink-0 rounded-full border-[1.5px] border-border border-t-foreground motion-safe:animate-spin" }),
                activity,
                "\u2026"
              ] }) : null,
              hasResult ? /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsxs(Button, { type: "button", variant: "primary", size: "sm", className: "h-7 shrink-0 rounded-full px-2.5 text-[12.5px]", disabled: disabled || !onAccept, onClick: () => {
                  if (resultText !== void 0) onAccept?.(resultText);
                }, children: [
                  /* @__PURE__ */ jsx(Check, { "aria-hidden": "true", size: 14 }),
                  copy.keep
                ] }),
                onDismiss ? /* @__PURE__ */ jsxs(Button, { type: "button", variant: "ghost", size: "sm", className: "h-7 shrink-0 rounded-full px-2.5 text-[12.5px]", disabled, onClick: onDismiss, children: [
                  /* @__PURE__ */ jsx(X, { "aria-hidden": "true", size: 14 }),
                  copy.discard
                ] }) : null,
                /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "mx-0.5 h-4 w-px shrink-0 bg-border" }),
                onRetry ? /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", size: "icon", className: "size-7 shrink-0 rounded-full p-0", disabled, "aria-label": copy.retry, onClick: onRetry, children: /* @__PURE__ */ jsx(RefreshCw, { "aria-hidden": "true", size: 14 }) }) : null
              ] }) : null,
              state === "error" || state === "cancelled" ? /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx("span", { role: "status", className: "min-w-0 max-w-[min(18rem,calc(100vw-8rem))] whitespace-normal break-words px-2 py-1 text-[11px] leading-snug text-[var(--text-secondary)]", children: state === "error" ? labels?.error ?? DEFAULT_LABELS2.error : labels?.cancelled ?? DEFAULT_LABELS2.cancelled }),
                onDismiss ? /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", size: "sm", className: "h-7 shrink-0 rounded-full px-2.5 text-[12.5px]", disabled, onClick: onDismiss, children: copy.discard }) : null,
                onRetry ? /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", size: "icon", className: "size-7 shrink-0 rounded-full p-0", disabled, "aria-label": copy.retry, onClick: onRetry, children: /* @__PURE__ */ jsx(RefreshCw, { "aria-hidden": "true", size: 14 }) }) : null
              ] }) : null,
              state === "idle" ? /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: "flex min-w-0 items-center overflow-hidden transition-[max-width,opacity,transform] duration-(--dur-slow)",
                    "aria-hidden": expanded,
                    inert: expanded,
                    style: { maxWidth: expanded ? 0 : 145, opacity: expanded ? 0 : 1, transform: expanded ? "translateX(-8px)" : "translateX(0)", transitionTimingFunction: "cubic-bezier(0.23,1,0.32,1)" },
                    children: /* @__PURE__ */ jsxs("form", { className: "flex h-7 w-[145px] min-w-0 shrink-0 items-center max-[420px]:w-[94px] @max-[360px]/selection:w-[94px]", onSubmit: submitPrompt, children: [
                      /* @__PURE__ */ jsx(
                        "input",
                        {
                          value: prompt,
                          onChange: (event) => setPrompt(event.target.value),
                          "aria-label": copy.placeholder,
                          placeholder: copy.placeholder,
                          disabled: disabled || !onAction,
                          className: "h-7 w-full min-w-0 bg-transparent py-0 pr-2.5 pl-3 text-[12.5px] text-foreground placeholder:text-muted-foreground focus:outline-none max-[420px]:pr-0 max-[420px]:pl-2 @max-[360px]/selection:pr-0 @max-[360px]/selection:pl-2"
                        }
                      ),
                      /* @__PURE__ */ jsx("button", { type: "submit", "aria-label": copy.submitInstruction, disabled: disabled || !onAction || !prompt.trim(), className: "mr-1 flex size-6 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-muted disabled:opacity-40", children: /* @__PURE__ */ jsx(ArrowUp, { "aria-hidden": "true", size: 13 }) })
                    ] })
                  }
                ),
                /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "mx-1 h-4 w-px shrink-0 bg-border" }),
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    "data-yunui": "selection-actions-scroll",
                    className: "flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none]",
                    children: (expanded ? actions : actions.slice(0, 2)).map((item) => /* @__PURE__ */ jsxs(
                      Button,
                      {
                        type: "button",
                        variant: "ghost",
                        size: "sm",
                        className: "h-7 shrink-0 rounded-full px-2.5 text-[12px]",
                        disabled: disabled || !onAction,
                        onClick: () => run(item.action ?? item.id),
                        children: [
                          item.icon,
                          item.label ?? item.id
                        ]
                      },
                      item.id
                    ))
                  }
                ),
                actions.length > 2 ? /* @__PURE__ */ jsxs(Fragment, { children: [
                  /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "mx-0.5 h-4 w-px shrink-0 bg-border" }),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      "aria-label": expanded ? copy.showFewerActions : copy.showMoreActions,
                      "aria-expanded": expanded,
                      disabled,
                      onClick: () => setExpanded((value) => !value),
                      className: "flex size-7 shrink-0 items-center justify-center rounded-full text-foreground transition-[background-color,transform] hover:bg-muted active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      children: /* @__PURE__ */ jsx(ChevronRight, { "aria-hidden": "true", size: 14, style: { transform: expanded ? "rotate(180deg)" : void 0 } })
                    }
                  )
                ] }) : null
              ] }) : null
            ]
          }
        )
      }
    )
  ] }) });
}
function IDBadge({
  text,
  truncate = true,
  size = "sm"
}) {
  const [copied, setCopied] = useState(false);
  const t = useYunUI().useT("common.badge");
  const sm = size === "sm";
  const handleCopy = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!await copyToClipboard(text)) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      onClick: handleCopy,
      className: `group/badge relative inline-flex items-center rounded-md bg-muted border border-border hover:bg-muted/70 cursor-pointer transition-colors duration-(--dur-base) overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-ring ${truncate ? "max-w-full min-w-0" : ""}`,
      title: t("clickToCopy", { text }),
      "aria-label": t("clickToCopy", { text }),
      children: [
        /* @__PURE__ */ jsx("span", { className: `font-mono block ${sm ? "px-1.5 py-0 text-[11px] leading-5 text-muted-foreground" : "px-2 py-0.5 text-xs"} ${truncate ? "truncate max-w-full min-w-0" : "whitespace-nowrap"}`, children: text }),
        /* @__PURE__ */ jsx("span", { className: `opacity-0 group-hover/badge:opacity-100 absolute right-0 inset-y-0 flex items-center justify-center rounded-r-md bg-muted/90 backdrop-blur-sm transition-opacity duration-(--dur-base) ${sm ? "w-4" : "w-5"}`, children: copied ? /* @__PURE__ */ jsx(Check, { size: sm ? 9 : 10 }) : /* @__PURE__ */ jsx(Copy, { size: sm ? 9 : 10 }) })
      ]
    }
  );
}
var CAPABILITY_ICONS = {
  streaming: { color: capabilityIconColor("streaming"), icon: Waves },
  vision: { color: capabilityIconColor("vision"), icon: Eye },
  thinking: { color: capabilityIconColor("thinking"), icon: Brain },
  function_calling: { color: capabilityIconColor("function_calling"), icon: Code },
  image_edit: { color: capabilityIconColor("image_edit"), icon: Image },
  negative_prompt: { color: capabilityIconColor("negative_prompt"), icon: Ban },
  seed_control: { color: capabilityIconColor("seed_control"), icon: Fingerprint },
  lora: { color: capabilityIconColor("lora"), icon: Layers },
  guidance_scale: { color: capabilityIconColor("guidance_scale"), icon: SlidersHorizontal },
  strength: { color: capabilityIconColor("strength"), icon: SlidersHorizontal },
  batch: { color: capabilityIconColor("batch"), icon: Waves }
};
function ModelCard({
  name,
  icon,
  ids = [],
  description,
  capabilities = [],
  developer,
  context,
  tier,
  price,
  nonofficial,
  suspended,
  labels,
  onClick,
  className = ""
}) {
  const { Image } = useYunUI();
  const cardRef = useRef(null);
  const selectionOnPointerDown = useRef(null);
  const shownCaps = capabilities.filter((c) => CAPABILITY_ICONS[c]).slice(0, 4);
  const handleCardPointerDown = () => {
    selectionOnPointerDown.current = window.getSelection()?.toString() ?? "";
  };
  const handleCardClick = (event) => {
    if (!onClick) return;
    const target = event.target;
    if (target instanceof Element && target.closest("button, a, input, select, textarea, label, summary, [contenteditable='true'], [tabindex]:not([tabindex='-1']), [role='button'], [role='link'], [role='menuitem'], [role='checkbox'], [role='radio'], [role='switch'], [role='combobox'], [role='textbox'], [role='slider'], [role='option'], [role='tab'], [role='treeitem'], [data-model-card-interactive]")) return;
    const selection = window.getSelection();
    const selectedText = selection?.toString() ?? "";
    const previousSelection = selectionOnPointerDown.current;
    selectionOnPointerDown.current = null;
    if (selectedText && previousSelection !== null && selectedText !== previousSelection && selection?.anchorNode && cardRef.current?.contains(selection.anchorNode)) return;
    if (selectedText && previousSelection === null && selection?.anchorNode && cardRef.current?.contains(selection.anchorNode)) return;
    onClick();
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: cardRef,
      onPointerDown: handleCardPointerDown,
      onClick: handleCardClick,
      className: `card card-interactive p-4 text-left w-full group cursor-pointer flex flex-col relative ${className}`,
      children: [
        onClick && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            "aria-label": name,
            "data-model-card-action": true,
            onClick: (event) => {
              event.stopPropagation();
              onClick();
            },
            className: "absolute inset-0 z-0 rounded-[inherit] border-0 bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: onClick ? "relative z-[1] flex flex-1 flex-col" : void 0, children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between mb-3", children: [
            icon,
            /* @__PURE__ */ jsx("div", { className: "flex items-center gap-1", children: shownCaps.map((cap) => {
              const { icon: Icon, color } = CAPABILITY_ICONS[cap];
              return /* @__PURE__ */ jsx("div", { className: "p-1 rounded-md bg-muted/50", title: cap, children: /* @__PURE__ */ jsx(Icon, { size: 11, className: color }) }, cap);
            }) })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "mb-2", children: /* @__PURE__ */ jsxs("div", { className: "font-medium text-sm group-hover:text-foreground flex items-center gap-1.5", children: [
            /* @__PURE__ */ jsx("span", { className: "truncate", children: name }),
            nonofficial && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-[10px] px-1.5 py-0.5 rounded badge-warning font-medium whitespace-nowrap", children: labels?.nonofficial ?? "Unofficial" }),
            suspended && /* @__PURE__ */ jsxs("span", { className: "shrink-0 inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded badge-warning font-medium whitespace-nowrap", children: [
              /* @__PURE__ */ jsx(PauseCircle, { size: 10 }),
              labels?.suspended ?? "Suspended"
            ] })
          ] }) }),
          ids.length > 0 && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-1.5 mb-3", children: ids.map((id, idx) => /* @__PURE__ */ jsx(IDBadge, { text: id }, idx)) }),
          /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground line-clamp-2 mb-3 min-h-[2.5em]", children: description ?? /* @__PURE__ */ jsx("span", { className: "opacity-40", children: labels?.noDescription ?? "No description" }) }),
          /* @__PURE__ */ jsxs("div", { className: "mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[11px] text-muted-foreground pt-3 border-t border-border", children: [
            /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1.5 min-w-0", children: [
              developer?.iconUrl && /* @__PURE__ */ jsx("div", { className: "rounded-md overflow-hidden bg-muted", style: { width: 12, height: 12 }, children: /* @__PURE__ */ jsx(Image, { src: developer.iconUrl, alt: developer.label, width: 12, height: 12, className: "object-cover" }) }),
              developer?.label && /* @__PURE__ */ jsx("span", { className: "truncate min-w-0", children: developer.label })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
              context && /* @__PURE__ */ jsx("span", { className: "bg-muted px-1.5 py-0.5 rounded-sm font-medium", children: context }),
              tier && tier !== "free" && /* @__PURE__ */ jsx("span", { className: "bg-warning-soft text-warning px-1.5 py-0.5 rounded-sm font-medium", children: tier }),
              price != null && /* @__PURE__ */ jsx("span", { className: "font-mono", children: price })
            ] })
          ] })
        ] })
      ]
    }
  );
}
var useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
var WIDE_PANEL_PX = 340;
var WIDE_TRIGGER_PX = 224;
var MAX_INLINE_FILTERS = 3;
function useElementWidth(ref) {
  const [width, setWidth] = useState(0);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setWidth(Math.round(el.getBoundingClientRect().width));
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  });
  return width;
}
var rowDomId = (prefix, id) => `${prefix}-opt-${Array.from(id, (char) => char.codePointAt(0).toString(16)).join("-")}`;
var PICKER_CONTENT_STYLE = {
  width: "clamp(18rem, var(--radix-popover-trigger-width), 28rem)",
  maxWidth: "calc(100vw - 1rem)",
  maxHeight: "min(32rem, var(--radix-popover-content-available-height))"
};
function PickerPanel({
  options,
  selected,
  multi,
  atMax,
  onPick,
  pinned,
  onTogglePin,
  filters,
  labels: L,
  renderHeader,
  renderFooter,
  onToggleGroup,
  groupAllSelected,
  selectAllLabel,
  footer,
  onBackspaceEmpty,
  resetKey,
  onEscape,
  idPrefix,
  dataYunui
}) {
  const listboxId = `${idPrefix}-listbox`;
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const panelRef = useRef(null);
  const [search, setSearch] = useState("");
  const [activeFilters, setActiveFilters] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const panelWidth = useElementWidth(panelRef);
  const wide = panelWidth === 0 || panelWidth >= WIDE_PANEL_PX;
  const domId = useCallback((id) => rowDomId(idPrefix, id), [idPrefix]);
  useEffect(() => {
    setSearch("");
    setActiveFilters([]);
  }, [resetKey]);
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
    const t = setTimeout(() => {
      const first = options.find((o) => selected.has(o.id));
      if (first && listRef.current) {
        listRef.current.querySelector(`[data-model-id="${CSS.escape(first.id)}"]`)?.scrollIntoView({ block: "nearest" });
      }
    }, 50);
    return () => clearTimeout(t);
  }, []);
  const pinnedSet = useMemo(() => new Set(pinned ?? []), [pinned]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const active = filters?.filter((f) => activeFilters.includes(f.key)) ?? [];
    return options.filter((o) => {
      if (q && !`${o.label} ${o.searchText ?? ""} ${o.group}`.toLowerCase().includes(q)) return false;
      return active.every((f) => f.match(o));
    });
  }, [options, search, activeFilters, filters]);
  const { pinnedList, groups } = useMemo(() => {
    const pinnedOut = [];
    const map = /* @__PURE__ */ new Map();
    for (const o of filtered) {
      if (pinnedSet.has(o.id)) {
        pinnedOut.push(o);
        continue;
      }
      let g = map.get(o.group);
      if (!g) {
        g = { key: o.group, label: o.groupLabel ?? o.group, icon: o.groupIcon, options: [] };
        map.set(o.group, g);
      }
      if (o.groupLabel) g.label = o.groupLabel;
      if (o.groupIcon && !g.icon) g.icon = o.groupIcon;
      g.options.push(o);
    }
    return { pinnedList: pinnedOut, groups: [...map.values()] };
  }, [filtered, pinnedSet]);
  const flat = useMemo(() => [...pinnedList, ...groups.flatMap((g) => g.options)], [pinnedList, groups]);
  const navigable = useMemo(
    () => flat.filter((o) => !o.disabled && !(multi && atMax && !selected.has(o.id))),
    [flat, multi, atMax, selected]
  );
  useEffect(() => {
    setActiveIndex(-1);
  }, [search, activeFilters, navigable.length]);
  const activeId = navigable[activeIndex]?.id;
  useEffect(() => {
    if (!activeId || !listRef.current) return;
    listRef.current.querySelector(`[data-model-id="${CSS.escape(activeId)}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);
  const pinFocusRef = useRef(null);
  useEffect(() => {
    const request = pinFocusRef.current;
    if (!request) return;
    if (request.source.isConnected) return;
    pinFocusRef.current = null;
    if (document.activeElement === document.body) {
      listRef.current?.querySelector(`button[data-pin-id="${domId(request.id)}"]`)?.focus();
    }
  }, [pinned, domId]);
  const togglePin = (id, source) => {
    pinFocusRef.current = document.activeElement === source ? { id, source } : null;
    onTogglePin?.(id);
  };
  const move = (to) => {
    if (!navigable.length) return;
    setActiveIndex((i) => to(i, navigable.length));
  };
  const onSearchKeyDown = (e) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        move((i, n) => Math.min(i + 1, n - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        move((i, n) => i < 0 ? n - 1 : Math.max(i - 1, 0));
        break;
      case "PageDown":
        e.preventDefault();
        move((i, n) => Math.min(Math.max(i, 0) + 8, n - 1));
        break;
      case "PageUp":
        e.preventDefault();
        move((i) => Math.max(i - 8, 0));
        break;
      case "Home":
        if (search === "") {
          e.preventDefault();
          move(() => 0);
        }
        break;
      case "End":
        if (search === "") {
          e.preventDefault();
          move((_, n) => n - 1);
        }
        break;
      case "Enter": {
        e.preventDefault();
        const o = navigable[activeIndex] ?? (!multi || search.trim() ? navigable[0] : void 0);
        if (o) onPick(o.id);
        break;
      }
      case " ":
        if (multi && activeIndex >= 0 && search === "") {
          e.preventDefault();
          const o = navigable[activeIndex];
          if (o) onPick(o.id);
        }
        break;
      case "Backspace":
        if (multi && search === "" && onBackspaceEmpty) {
          e.preventDefault();
          onBackspaceEmpty();
        }
        break;
      case "Escape":
        e.preventDefault();
        onEscape();
        break;
    }
  };
  const toggleFilter = (key) => setActiveFilters((p) => p.includes(key) ? p.filter((k) => k !== key) : [...p, key]);
  const hasFilters = !!filters && filters.length > 0;
  const inlineFilters = hasFilters && filters.length <= MAX_INLINE_FILTERS;
  const menuFilters = hasFilters && filters.length > MAX_INLINE_FILTERS;
  const rowProps = (o, isPinned) => ({
    domId: domId(o.id),
    option: o,
    active: o.id === activeId,
    selected: selected.has(o.id),
    blocked: !!multi && !!atMax && !selected.has(o.id),
    multi,
    wide,
    pinned: isPinned,
    isPinnable: !!onTogglePin,
    pinLabel: L.pin,
    unpinLabel: L.unpin,
    pinnedLabel: L.pinned,
    onSelect: () => onPick(o.id),
    onTogglePin: (source) => togglePin(o.id, source)
  });
  const iconBtn = "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return /* @__PURE__ */ jsxs("div", { ref: panelRef, "data-yunui": dataYunui, className: "flex min-h-0 flex-1 flex-col", children: [
    renderHeader && /* @__PURE__ */ jsx("div", { className: "border-b border-border/60 p-2", children: renderHeader() }),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 border-b border-border/60 px-3", children: [
      /* @__PURE__ */ jsx(Search, { size: 15, "aria-hidden": "true", className: "shrink-0 text-muted-foreground" }),
      /* @__PURE__ */ jsx(
        "input",
        {
          ref: inputRef,
          value: search,
          onChange: (e) => setSearch(e.target.value),
          onKeyDown: onSearchKeyDown,
          placeholder: L.search,
          "aria-label": L.search,
          role: "combobox",
          "aria-expanded": "true",
          "aria-haspopup": "listbox",
          "aria-autocomplete": "list",
          "aria-controls": listboxId,
          "aria-activedescendant": activeId != null ? domId(activeId) : void 0,
          autoComplete: "off",
          spellCheck: false,
          className: "h-11 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground md:text-sm"
        }
      ),
      search && /* @__PURE__ */ jsx("button", { type: "button", onClick: () => {
        setSearch("");
        inputRef.current?.focus();
      }, title: L.clearSearch, "aria-label": L.clearSearch, className: iconBtn, children: /* @__PURE__ */ jsx(X, { size: 13, "aria-hidden": "true" }) }),
      menuFilters && /* @__PURE__ */ jsx(FilterMenu, { filters, active: activeFilters, onToggle: toggleFilter, onClear: () => setActiveFilters([]), labels: L })
    ] }),
    inlineFilters && /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-1 border-b border-border/60 px-2.5 py-1.5", children: [
      filters.map((f) => /* @__PURE__ */ jsx(FilterChip, { filter: f, on: activeFilters.includes(f.key), onToggle: () => toggleFilter(f.key) }, f.key)),
      activeFilters.length > 0 && /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setActiveFilters([]), className: "ml-auto inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-xs text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring", children: [
        /* @__PURE__ */ jsx(X, { size: 11, "aria-hidden": "true" }),
        L.clearFilters
      ] })
    ] }),
    menuFilters && activeFilters.length > 0 && /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-1 border-b border-border/60 px-2.5 py-1.5", children: [
      filters.filter((f) => activeFilters.includes(f.key)).map((f) => /* @__PURE__ */ jsx(FilterChip, { filter: f, on: true, onToggle: () => toggleFilter(f.key) }, f.key)),
      /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setActiveFilters([]), className: "ml-auto inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-xs text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring", children: [
        /* @__PURE__ */ jsx(X, { size: 11, "aria-hidden": "true" }),
        L.clearFilters
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { ref: listRef, className: "min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain pb-1", children: [
      /* @__PURE__ */ jsx(
        "div",
        {
          id: listboxId,
          role: "listbox",
          "aria-label": L.placeholder,
          "aria-multiselectable": multi || void 0,
          "aria-owns": flat.length ? flat.map((o) => domId(o.id)).join(" ") : `${listboxId}-empty`
        }
      ),
      pinnedList.length > 0 && /* @__PURE__ */ jsxs("div", { role: "presentation", children: [
        /* @__PURE__ */ jsx(GroupHeader, { icon: /* @__PURE__ */ jsx(Pin, { size: 11, "aria-hidden": "true" }), label: L.pinned, count: pinnedList.length }),
        pinnedList.map((o) => /* @__PURE__ */ jsx(PickerRow, { ...rowProps(o, true) }, o.id))
      ] }),
      groups.map((g) => /* @__PURE__ */ jsxs("div", { role: "presentation", children: [
        /* @__PURE__ */ jsx(
          GroupHeader,
          {
            icon: g.icon,
            label: g.label,
            count: g.options.length,
            action: multi && onToggleGroup && g.options.some((o) => !o.disabled) ? /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => onToggleGroup(g.options),
                "aria-label": `${selectAllLabel}: ${g.label}`,
                className: "rounded-md px-1.5 py-0.5 text-xs font-normal text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
                children: groupAllSelected?.(g.options) ? /* @__PURE__ */ jsx(Check, { size: 12, "aria-hidden": "true" }) : selectAllLabel
              }
            ) : void 0
          }
        ),
        g.options.map((o) => /* @__PURE__ */ jsx(PickerRow, { ...rowProps(o, false) }, o.id))
      ] }, g.key)),
      filtered.length === 0 && /* @__PURE__ */ jsxs("div", { id: `${listboxId}-empty`, role: "option", "aria-disabled": "true", "aria-selected": "false", className: "flex flex-col items-center gap-2 px-4 py-9 text-center text-muted-foreground", children: [
        /* @__PURE__ */ jsx(Search, { size: 20, "aria-hidden": "true", className: "opacity-40" }),
        /* @__PURE__ */ jsx("p", { className: "text-sm", children: L.noResults })
      ] })
    ] }),
    renderFooter && filtered.length > 0 && /* @__PURE__ */ jsx("div", { className: "border-t border-border/60 px-3 py-2 text-xs text-muted-foreground", children: renderFooter(filtered.length) }),
    footer ? /* @__PURE__ */ jsxs("div", { "data-yunui": "model-multi-select-footer", className: "flex items-center gap-2 border-t border-border/60 bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground", children: [
      /* @__PURE__ */ jsxs("span", { role: "status", "aria-live": "polite", className: "tabular-nums", children: [
        footer.status,
        /* @__PURE__ */ jsx("span", { className: "sr-only", children: `, ${L.resultCount(filtered.length)}` })
      ] }),
      footer.note && /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate text-warning", children: footer.note }),
      footer.actions && /* @__PURE__ */ jsx("span", { className: "ml-auto flex shrink-0 items-center gap-1", children: footer.actions })
    ] }) : /* @__PURE__ */ jsx("span", { role: "status", "aria-live": "polite", className: "sr-only", children: L.resultCount(filtered.length) })
  ] });
}
function GroupHeader({ icon, label, count, action }) {
  return /* @__PURE__ */ jsxs("div", { "aria-hidden": action ? void 0 : "true", className: "sticky top-0 z-10 flex h-7 items-center gap-1.5 bg-popover px-3 text-xs font-medium text-muted-foreground", children: [
    icon && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "inline-flex shrink-0 items-center [&>*]:max-h-3.5 [&>*]:max-w-3.5", children: icon }),
    /* @__PURE__ */ jsx("span", { className: "truncate", children: label }),
    /* @__PURE__ */ jsx("span", { className: "tabular-nums font-normal opacity-70", children: count }),
    action && /* @__PURE__ */ jsx("span", { className: "ml-auto", children: action })
  ] });
}
function FilterChip({ filter, on, onToggle }) {
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      title: filter.title,
      "aria-label": filter.title,
      "aria-pressed": on,
      onClick: onToggle,
      className: cn(
        "inline-flex h-6 shrink-0 items-center gap-1 rounded-md border px-1.5 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
        on ? "border-primary/40 bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
      ),
      children: [
        /* @__PURE__ */ jsx("span", { className: "inline-flex items-center [&>*]:max-h-3.5", children: filter.node }),
        filter.title && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: filter.title })
      ]
    }
  );
}
function FilterMenu({
  filters,
  active,
  onToggle,
  onClear,
  labels: L
}) {
  return /* @__PURE__ */ jsxs(PopoverPrimitive.Root, { children: [
    /* @__PURE__ */ jsx(PopoverPrimitive.Trigger, { asChild: true, children: /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        title: L.filters,
        "aria-label": active.length ? `${L.filters} (${active.length})` : L.filters,
        className: cn(
          "relative inline-flex size-7 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
          active.length ? "text-foreground" : "text-muted-foreground"
        ),
        children: [
          /* @__PURE__ */ jsx(Filter, { size: 14, "aria-hidden": "true" }),
          active.length > 0 && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "absolute -right-0.5 -top-0.5 inline-flex min-w-3.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium leading-3.5 text-primary-foreground tabular-nums", children: active.length })
        ]
      }
    ) }),
    /* @__PURE__ */ jsx(PopoverPrimitive.Portal, { children: /* @__PURE__ */ jsxs(
      PopoverPrimitive.Content,
      {
        align: "end",
        sideOffset: 6,
        collisionPadding: 8,
        "data-yunui": "model-picker-filter-menu",
        className: "yunui-pop-in z-50 w-52 origin-(--radix-popover-content-transform-origin) rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg shadow-black/5 outline-none",
        children: [
          filters.map((f) => {
            const on = active.includes(f.key);
            return /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                "aria-pressed": on,
                onClick: () => onToggle(f.key),
                className: "flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left text-sm outline-none transition-colors hover:bg-foreground/5 focus-visible:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring",
                children: [
                  /* @__PURE__ */ jsx("span", { className: "inline-flex size-4 shrink-0 items-center justify-center [&>*]:max-h-4 [&>*]:max-w-4", children: f.node }),
                  /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: f.title ?? f.key }),
                  on && /* @__PURE__ */ jsx(Check, { size: 14, "aria-hidden": "true", className: "shrink-0 text-primary" })
                ]
              },
              f.key
            );
          }),
          active.length > 0 && /* @__PURE__ */ jsxs("button", { type: "button", onClick: onClear, className: "mt-1 flex h-8 w-full items-center gap-2 rounded-lg border-t border-border/60 px-2 text-left text-xs text-muted-foreground outline-none transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring", children: [
            /* @__PURE__ */ jsx(X, { size: 12, "aria-hidden": "true" }),
            L.clearFilters
          ] })
        ]
      }
    ) })
  ] });
}
var PickerRow = memo(function PickerRow2({
  option,
  selected,
  active,
  blocked,
  multi,
  wide,
  domId,
  pinned,
  isPinnable,
  pinLabel,
  unpinLabel,
  pinnedLabel,
  onSelect,
  onTogglePin
}) {
  const dead = option.disabled || blocked;
  const detail = option.detail != null && option.detail !== false ? /* @__PURE__ */ jsx(
    "div",
    {
      style: wide ? { flexShrink: 4 } : void 0,
      className: cn("min-w-0 truncate font-mono text-xs text-muted-foreground", wide ? "ml-auto max-w-[55%] text-right" : "w-full"),
      children: option.detail
    }
  ) : null;
  const nameLine = /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-1.5", children: [
    /* @__PURE__ */ jsx("span", { className: "truncate text-sm font-medium", children: option.label }),
    option.badges != null && option.badges !== false && /* @__PURE__ */ jsx("span", { className: "inline-flex shrink-0 items-center gap-1 opacity-60", children: option.badges })
  ] });
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-model-id": option.id,
      role: "presentation",
      onClick: dead ? void 0 : onSelect,
      style: { scrollMarginTop: "1.75rem" },
      className: cn(
        "group relative mx-1 flex items-center gap-1 rounded-lg px-2 transition-colors",
        dead ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        selected && !multi && "bg-primary/10",
        // Pointer hover and keyboard highlight stay distinct: hover is a light wash,
        // the keyboard row gets a stronger fill plus an inset ring.
        !dead && !active && "hover:bg-foreground/5",
        active && "bg-foreground/10 ring-1 ring-inset ring-ring/60"
      ),
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            id: domId,
            role: "option",
            "aria-selected": selected,
            "aria-description": `${pinned ? `${pinnedLabel}, ` : ""}${option.groupLabel ?? option.group}`,
            "aria-disabled": dead || void 0,
            className: cn("flex min-w-0 flex-1 items-center gap-2.5 py-1.5", wide ? "min-h-8" : "min-h-9"),
            children: [
              multi && /* @__PURE__ */ jsx(
                "span",
                {
                  "aria-hidden": "true",
                  className: cn(
                    "inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors",
                    selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"
                  ),
                  children: selected && /* @__PURE__ */ jsx(Check, { size: 11, strokeWidth: 3 })
                }
              ),
              option.icon != null && option.icon !== false && /* @__PURE__ */ jsx("span", { className: "inline-flex size-6 shrink-0 items-center justify-center [&>*]:max-h-full [&>*]:max-w-full", children: option.icon }),
              wide ? /* @__PURE__ */ jsxs(Fragment, { children: [
                nameLine,
                detail
              ] }) : /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-col", children: [
                nameLine,
                detail
              ] }),
              option.meta != null && option.meta !== false && /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1 text-xs text-muted-foreground", children: option.meta }),
              !multi && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "inline-flex size-4 shrink-0 items-center justify-center text-primary", children: selected && /* @__PURE__ */ jsx(Check, { size: 15, strokeWidth: 2.5 }) })
            ]
          }
        ),
        isPinnable && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            "data-pin-id": domId,
            "aria-pressed": pinned,
            "aria-describedby": domId,
            "aria-label": pinned ? unpinLabel : pinLabel,
            onClick: (e) => {
              e.stopPropagation();
              onTogglePin(e.currentTarget);
            },
            className: cn(
              "inline-flex size-6 shrink-0 items-center justify-center rounded-md outline-none transition-[color,background-color,opacity] focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring hover:bg-foreground/10 hover:text-foreground",
              pinned ? "text-foreground opacity-100" : "text-muted-foreground opacity-0 group-hover:opacity-100 max-lg:opacity-60"
            ),
            children: /* @__PURE__ */ jsx(Pin, { size: 13, "aria-hidden": "true", className: pinned ? "fill-current" : "" })
          }
        )
      ]
    }
  );
});
function PickerContent({
  align,
  rootRef,
  ariaLabel,
  dataYunui,
  children
}) {
  return /* @__PURE__ */ jsx(PopoverPrimitive.Portal, { children: /* @__PURE__ */ jsx(
    PopoverPrimitive.Content,
    {
      side: "bottom",
      align,
      sideOffset: 6,
      collisionPadding: 8,
      "aria-label": ariaLabel,
      "data-yunui": dataYunui,
      style: PICKER_CONTENT_STYLE,
      onOpenAutoFocus: (e) => e.preventDefault(),
      onInteractOutside: (e) => {
        const t = e.target;
        if (t && rootRef.current?.contains(t)) e.preventDefault();
      },
      className: "yunui-pop-in z-50 flex origin-(--radix-popover-content-transform-origin) flex-col overflow-hidden rounded-xl border border-border bg-popover text-sm text-popover-foreground shadow-lg shadow-black/5 outline-none",
      children
    }
  ) });
}
var DEFAULT_LABELS3 = {
  placeholder: "Select a model",
  search: "Search models\u2026",
  clearSearch: "Clear",
  clearFilters: "Clear filters",
  all: "All",
  filters: "Filters",
  pinned: "Pinned",
  noResults: "No models found",
  pin: "Pin",
  unpin: "Unpin",
  resultCount: (n) => `${n} results`
};
function ModelSelect({
  options,
  value,
  onChange,
  className,
  labels,
  pinned,
  onTogglePin,
  filters,
  renderFooter,
  renderHeader,
  filterResetKey,
  align = "start"
}) {
  const L = mergeLabels(DEFAULT_LABELS3, labels);
  const [open, setOpen] = useState(false);
  const idPrefix = `yunui-ms-${useId()}`;
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const triggerWidth = useElementWidth(rootRef);
  const selected = options.find((o) => o.id === value);
  const selectedSet = useMemo(() => new Set(value ? [value] : []), [value]);
  const pickerLabels = L;
  const pick = (id) => {
    const option = options.find((o) => o.id === id);
    if (!option || option.disabled) return;
    onChange(id);
    setOpen(false);
  };
  const showId = selected?.detail != null && selected.detail !== false && triggerWidth >= WIDE_TRIGGER_PX;
  return (
    // Fixed-width root so the trigger doesn't grow/shrink as the selected
    // label changes; override the width via `className`.
    /* @__PURE__ */ jsx("div", { ref: rootRef, className: cn("relative w-64", className), children: /* @__PURE__ */ jsxs(PopoverPrimitive.Root, { open, onOpenChange: setOpen, children: [
      /* @__PURE__ */ jsx(PopoverPrimitive.Trigger, { asChild: true, children: /* @__PURE__ */ jsxs(
        "button",
        {
          ref: triggerRef,
          type: "button",
          "aria-haspopup": "listbox",
          className: cn(
            "flex h-9 w-full items-center gap-2 rounded-lg border bg-card px-2.5 text-left text-sm outline-none transition-[color,background-color,border-color,box-shadow] duration-(--dur-fast) ease-(--ease-standard) focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            open ? "border-ring/60 ring-2 ring-ring/25" : "border-border hover:border-ring"
          ),
          children: [
            selected ? /* @__PURE__ */ jsxs(Fragment, { children: [
              selected.icon != null && selected.icon !== false && /* @__PURE__ */ jsx("span", { className: "inline-flex size-5 shrink-0 items-center justify-center [&>*]:max-h-full [&>*]:max-w-full", children: selected.icon }),
              /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate font-medium", children: selected.label }),
              showId && /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground", children: selected.detail }),
              !showId && /* @__PURE__ */ jsx("span", { className: "flex-1" })
            ] }) : /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate text-muted-foreground", children: L.placeholder }),
            /* @__PURE__ */ jsx(ChevronDown, { size: 14, "aria-hidden": "true", className: cn("shrink-0 text-muted-foreground transition-transform", open && "rotate-180") })
          ]
        }
      ) }),
      /* @__PURE__ */ jsx(PickerContent, { align, rootRef, ariaLabel: L.placeholder, dataYunui: "model-select-panel", children: /* @__PURE__ */ jsx(
        PickerPanel,
        {
          options,
          selected: selectedSet,
          multi: false,
          onPick: pick,
          pinned,
          onTogglePin,
          filters,
          labels: pickerLabels,
          renderHeader,
          renderFooter,
          resetKey: filterResetKey,
          onEscape: () => setOpen(false),
          idPrefix,
          dataYunui: "model-select-body"
        }
      ) })
    ] }) })
  );
}
var DEFAULT_LABELS4 = {
  placeholder: "Select models",
  search: "Search models\u2026",
  clearSearch: "Clear",
  clearFilters: "Clear filters",
  all: "All",
  filters: "Filters",
  pinned: "Pinned",
  noResults: "No models found",
  pin: "Pin",
  unpin: "Unpin",
  selectedCount: (n) => `${n} selected`,
  selectAll: "Select all",
  clear: "Clear",
  maxReached: "Maximum reached",
  removeChip: (label) => `Remove ${label}`,
  moreCount: (n) => `+${n}`,
  clearAll: "Clear all",
  resultCount: (n) => `${n} results`
};
function ModelMultiSelect({
  options,
  value,
  onChange,
  className,
  labels,
  pinned,
  onTogglePin,
  filters,
  max,
  maxChips = 3,
  renderFooter,
  renderHeader,
  align = "start",
  disabled
}) {
  const L = mergeLabels(DEFAULT_LABELS4, labels);
  const [isOpen, setIsOpen] = useState(false);
  const open = isOpen && !disabled;
  const idPrefix = `yunui-mms-${useId()}`;
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const valueSet = useMemo(() => new Set(value), [value]);
  const atMax = max != null && value.length >= max;
  const byId = useMemo(() => new Map(options.map((o) => [o.id, o])), [options]);
  const toggle = (id) => {
    const option = byId.get(id);
    if (!option || option.disabled) return;
    if (valueSet.has(id)) onChange(value.filter((v) => v !== id));
    else if (!atMax) onChange([...value, id]);
  };
  const remove = (id) => onChange(value.filter((v) => v !== id));
  const toggleGroup = (opts) => {
    const ids = opts.filter((o) => !o.disabled).map((o) => o.id);
    if (!ids.length) return;
    if (ids.every((id) => valueSet.has(id))) onChange(value.filter((v) => !ids.includes(v)));
    else onChange([...value, ...ids.filter((id) => !valueSet.has(id))]);
  };
  const groupAllSelected = (opts) => {
    const ids = opts.filter((o) => !o.disabled).map((o) => o.id);
    return ids.length > 0 && ids.every((id) => valueSet.has(id));
  };
  const shown = value.slice(0, Math.max(0, maxChips));
  const hidden = value.slice(shown.length);
  return /* @__PURE__ */ jsx("div", { ref: rootRef, className: cn("relative w-64", className), children: /* @__PURE__ */ jsxs(PopoverPrimitive.Root, { open, onOpenChange: setIsOpen, children: [
    /* @__PURE__ */ jsx(PopoverPrimitive.Anchor, { asChild: true, children: /* @__PURE__ */ jsxs(
      "div",
      {
        "data-yunui": "model-multi-select-trigger",
        onClick: () => !disabled && setIsOpen((o) => !o),
        className: cn(
          "flex min-h-9 w-full cursor-pointer items-center gap-1 rounded-lg border bg-card py-1 pl-1.5 pr-1 text-sm transition-[color,background-color,border-color,box-shadow] duration-(--dur-fast) ease-(--ease-standard) focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
          open ? "border-ring/60 ring-2 ring-ring/25" : "border-border hover:border-ring",
          disabled && "pointer-events-none cursor-default opacity-60"
        ),
        children: [
          /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-wrap items-center gap-1", children: [
            shown.map((id) => {
              const o = byId.get(id);
              const label = o?.label ?? id;
              return /* @__PURE__ */ jsxs("span", { "data-yunui": "model-multi-select-chip", className: "inline-flex h-6 max-w-full items-center gap-1 rounded-md bg-muted pl-1.5 pr-0.5 text-xs font-medium", children: [
                o?.icon != null && o.icon !== false && /* @__PURE__ */ jsx("span", { className: "inline-flex size-4 shrink-0 items-center justify-center [&>*]:max-h-full [&>*]:max-w-full", children: o.icon }),
                /* @__PURE__ */ jsx("span", { className: "min-w-0 max-w-36 truncate", children: label }),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    disabled,
                    onClick: (e) => {
                      e.stopPropagation();
                      remove(id);
                    },
                    "aria-label": L.removeChip(label),
                    className: "inline-flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    children: /* @__PURE__ */ jsx(X, { size: 11, "aria-hidden": "true" })
                  }
                )
              ] }, id);
            }),
            hidden.length > 0 && /* @__PURE__ */ jsx(
              "span",
              {
                "data-yunui": "model-multi-select-more",
                title: hidden.map((id) => byId.get(id)?.label ?? id).join(", "),
                className: "inline-flex h-6 shrink-0 items-center rounded-md bg-muted px-1.5 text-xs font-medium tabular-nums text-muted-foreground",
                children: L.moreCount(hidden.length)
              }
            ),
            value.length === 0 && /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate px-1 text-muted-foreground", children: L.placeholder })
          ] }),
          value.length > 0 && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              disabled,
              onClick: (e) => {
                e.stopPropagation();
                onChange([]);
              },
              title: L.clearAll,
              "aria-label": L.clearAll,
              className: "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
              children: /* @__PURE__ */ jsx(X, { size: 13, "aria-hidden": "true" })
            }
          ),
          /* @__PURE__ */ jsx(PopoverPrimitive.Trigger, { asChild: true, children: /* @__PURE__ */ jsx(
            "button",
            {
              ref: triggerRef,
              type: "button",
              disabled,
              onClick: (e) => e.stopPropagation(),
              "aria-haspopup": "listbox",
              "aria-label": value.length > 0 ? `${L.placeholder} (${L.selectedCount(value.length)})` : L.placeholder,
              className: "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
              children: /* @__PURE__ */ jsx(ChevronDown, { size: 14, "aria-hidden": "true", className: cn("transition-transform", open && "rotate-180") })
            }
          ) })
        ]
      }
    ) }),
    /* @__PURE__ */ jsx(PickerContent, { align, rootRef, ariaLabel: L.placeholder, dataYunui: "model-multi-select-panel", children: /* @__PURE__ */ jsx(
      PickerPanel,
      {
        options,
        selected: valueSet,
        multi: true,
        atMax,
        onPick: toggle,
        pinned,
        onTogglePin,
        filters,
        labels: L,
        renderHeader,
        renderFooter,
        onToggleGroup: max == null ? toggleGroup : void 0,
        groupAllSelected,
        selectAllLabel: L.selectAll,
        footer: {
          status: L.selectedCount(value.length),
          note: atMax ? L.maxReached : void 0,
          actions: value.length > 0 ? /* @__PURE__ */ jsx("button", { type: "button", onClick: () => onChange([]), className: "rounded-md px-1.5 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring", children: L.clear }) : void 0
        },
        onBackspaceEmpty: value.length > 0 ? () => onChange(value.slice(0, -1)) : void 0,
        onEscape: () => setIsOpen(false),
        idPrefix,
        dataYunui: "model-multi-select-body"
      }
    ) })
  ] }) });
}
function ModelManagerCard({
  icon,
  name,
  nameBadges,
  ids,
  selectSlot,
  actions,
  fields,
  capabilities,
  selected,
  className
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "card p-5 transition-shadow hover:shadow-md",
        selected && "ring-2 ring-primary/40 bg-muted/30",
        className
      ),
      children: [
        selectSlot && /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 -mt-2 mb-3 min-h-7", children: [
          /* @__PURE__ */ jsx("div", { className: "flex items-center", children: selectSlot }),
          actions && /* @__PURE__ */ jsx("div", { className: "flex items-center gap-0.5 -mr-1.5 text-muted-foreground", children: actions })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3", children: [
          icon && /* @__PURE__ */ jsx("div", { className: "shrink-0", children: icon }),
          /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-2", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-x-2 gap-y-1 flex-wrap min-w-0", children: [
                /* @__PURE__ */ jsx("span", { className: "font-semibold leading-tight min-w-0 break-words", children: name }),
                nameBadges
              ] }),
              !selectSlot && actions && /* @__PURE__ */ jsx("div", { className: "shrink-0 -mr-1.5 -mt-1 flex items-center gap-0.5 text-muted-foreground", children: actions })
            ] }),
            ids && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-1 mt-1.5", children: ids })
          ] })
        ] }),
        fields && fields.length > 0 && /* @__PURE__ */ jsx("dl", { className: "grid grid-cols-2 gap-x-4 gap-y-3 mt-4 text-sm", children: fields.map((f, i) => /* @__PURE__ */ jsxs("div", { className: cn("min-w-0", f.full && "col-span-2"), children: [
          /* @__PURE__ */ jsx("dt", { className: "text-[10px] font-medium uppercase tracking-wide text-muted-foreground", children: f.label }),
          /* @__PURE__ */ jsx("dd", { className: "mt-1", children: f.value })
        ] }, i)) }),
        capabilities && /* @__PURE__ */ jsxs("div", { className: "mt-4", children: [
          capabilities.label && /* @__PURE__ */ jsx("div", { className: "text-[10px] font-medium uppercase tracking-wide text-muted-foreground mb-1.5", children: capabilities.label }),
          /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-1.5", children: capabilities.value })
        ] })
      ]
    }
  );
}
var ICON_BOX = {
  row: "size-7 rounded-lg",
  card: "size-10 rounded-xl",
  header: "size-[52px] rounded-2xl"
};
var FALLBACK_GLYPH = { row: 14, card: 18, header: 24 };
var NAME_CLASS = {
  row: "text-sm font-medium leading-5",
  card: "text-sm font-semibold leading-5",
  header: "heading-entity"
};
function ModelEntity({
  name,
  id,
  icon,
  fallbackIcon,
  eyebrow,
  badges,
  meta,
  size = "row",
  as = "div",
  truncate,
  className
}) {
  const clip = truncate ?? size !== "header";
  const Name = as;
  const hasIcon = icon !== void 0 && icon !== null && icon !== false;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "model-entity", "data-size": size, className: cn("flex min-w-0 items-center gap-3", className), children: [
    /* @__PURE__ */ jsx(
      "span",
      {
        "data-yunui": "model-entity-icon",
        "data-fallback": hasIcon ? void 0 : "",
        className: cn(
          "inline-flex shrink-0 items-center justify-center overflow-hidden",
          ICON_BOX[size],
          !hasIcon && "bg-muted text-muted-foreground border border-border"
        ),
        children: hasIcon ? icon : fallbackIcon ?? /* @__PURE__ */ jsx(Box, { size: FALLBACK_GLYPH[size], "aria-hidden": "true" })
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
      size === "header" && eyebrow != null && eyebrow !== false && /* @__PURE__ */ jsx("div", { className: "text-xs leading-4 text-(--text-secondary) truncate", children: eyebrow }),
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ jsx(Name, { className: cn("m-0 min-w-0", NAME_CLASS[size], clip ? "truncate" : "break-words"), children: name }),
        badges != null && badges !== false && /* @__PURE__ */ jsx("span", { className: "inline-flex shrink-0 items-center gap-1", children: badges })
      ] }),
      id && /* @__PURE__ */ jsx("div", { className: "flex min-w-0", children: /* @__PURE__ */ jsx(IDBadge, { text: id, truncate: clip, size: size === "header" ? "default" : "sm" }) })
    ] }),
    meta != null && meta !== false && /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1", children: meta })
  ] });
}
var llmCapabilityConfig = [
  { value: "chat", icon: MessageSquare, iconColor: "text-blue-500", color: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20 hover:bg-blue-500/20" },
  { value: "streaming", icon: Waves, iconColor: "text-cyan-500", color: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20 hover:bg-cyan-500/20" },
  { value: "function_calling", icon: Code, iconColor: "text-purple-500", color: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20 hover:bg-purple-500/20" },
  { value: "vision", icon: Eye, iconColor: "text-amber-500", color: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/20" },
  { value: "thinking", icon: Brain, iconColor: "text-pink-500", color: "bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/20 hover:bg-pink-500/20" }
];
var imageCapabilityConfig = [
  { value: "image_edit", icon: Pencil, iconColor: "text-orange-500", color: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20 hover:bg-orange-500/20" },
  { value: "negative_prompt", icon: Ban, iconColor: "text-red-500", color: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20 hover:bg-red-500/20" },
  { value: "seed_control", icon: Fingerprint, iconColor: "text-indigo-500", color: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/20" },
  { value: "lora", icon: Layers, iconColor: "text-teal-500", color: "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20 hover:bg-teal-500/20" },
  { value: "guidance_scale", icon: SlidersHorizontal, iconColor: "text-yellow-500", color: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20 hover:bg-yellow-500/20" },
  { value: "strength", icon: SlidersHorizontal, iconColor: "text-orange-500", color: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20 hover:bg-orange-500/20" },
  { value: "batch", icon: Waves, iconColor: "text-cyan-500", color: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20 hover:bg-cyan-500/20" }
];
var audioCapabilityConfig = [
  { value: "tts", icon: Mic, iconColor: "text-green-500", color: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20 hover:bg-green-500/20" },
  { value: "stt", icon: MessageSquare, iconColor: "text-blue-500", color: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20 hover:bg-blue-500/20" },
  { value: "audio_translation", icon: Waves, iconColor: "text-purple-500", color: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20 hover:bg-purple-500/20" }
];
var videoCapabilityConfig = [
  { value: "video_generation", icon: Video, iconColor: "text-red-500", color: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20 hover:bg-red-500/20" }
];
var musicCapabilityConfig = [
  { value: "music_generation", icon: Music, iconColor: "text-pink-500", color: "bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/20 hover:bg-pink-500/20" }
];
var threedCapabilityConfig = [
  { value: "threed_generation", icon: Box, iconColor: "text-indigo-500", color: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/20" }
];
var realtimeCapabilityConfig = [
  { value: "realtime_voice", icon: Radio, iconColor: "text-yellow-500", color: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20 hover:bg-yellow-500/20" }
];
function CapabilitySelector({ selected, onChange, disabled = false, size = "md", columns = 4, modelType }) {
  const t = useYunUI().useT("capabilities");
  const toggleCapability = (cap) => {
    if (disabled) return;
    onChange(
      selected.includes(cap) ? selected.filter((c) => c !== cap) : [...selected, cap]
    );
  };
  const buildCapabilities = (config) => {
    return config.map((cap) => ({
      ...cap,
      label: t(cap.value)
    }));
  };
  const getCapabilities = () => {
    switch (modelType) {
      case "image_generation":
        return buildCapabilities(imageCapabilityConfig);
      case "audio":
      case "tts":
      case "stt":
        return buildCapabilities(audioCapabilityConfig);
      case "video":
      case "video_generation":
        return buildCapabilities(videoCapabilityConfig);
      case "music":
      case "music_generation":
        return buildCapabilities(musicCapabilityConfig);
      case "3d":
      case "threed":
      case "threed_generation":
        return buildCapabilities(threedCapabilityConfig);
      case "realtime":
      case "realtime_voice":
        return buildCapabilities(realtimeCapabilityConfig);
      default:
        return buildCapabilities(llmCapabilityConfig);
    }
  };
  const capabilityOptions = getCapabilities();
  const sizeClasses = size === "sm" ? "p-2.5 text-xs gap-1.5" : "p-3 text-sm gap-2";
  const iconSize = size === "sm" ? 14 : 16;
  const gridColsClass = {
    1: "grid-cols-1",
    2: "grid-cols-2",
    3: "grid-cols-2 sm:grid-cols-3",
    4: "grid-cols-2 sm:grid-cols-4",
    5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
    6: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
  }[columns] || "grid-cols-2 sm:grid-cols-3";
  return /* @__PURE__ */ jsx("div", { className: `grid ${gridColsClass} gap-2`, children: capabilityOptions.map((cap) => {
    const isSelected = selected.includes(cap.value);
    const Icon = cap.icon;
    return /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        onClick: () => toggleCapability(cap.value),
        disabled,
        "aria-pressed": isSelected,
        className: `rounded-lg border text-left transition-colors flex items-center outline-none focus-visible:ring-2 focus-visible:ring-ring ${sizeClasses} ${isSelected ? cap.color : "bg-background border-border hover:bg-muted/50"} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`,
        children: [
          /* @__PURE__ */ jsx(Icon, { size: iconSize, className: `${isSelected ? "" : cap.iconColor} shrink-0` }),
          /* @__PURE__ */ jsx("span", { className: "font-medium", children: cap.label })
        ]
      },
      cap.value
    );
  }) });
}
var CAPABILITY_BY_KEY = Object.fromEntries(
  [
    ...llmCapabilityConfig,
    ...imageCapabilityConfig,
    ...audioCapabilityConfig,
    ...videoCapabilityConfig,
    ...musicCapabilityConfig,
    ...threedCapabilityConfig,
    ...realtimeCapabilityConfig
  ].map((c) => [c.value, c])
);
function isKnownCapability(capability) {
  return capability in CAPABILITY_BY_KEY;
}
function CapabilityIcon({
  capability,
  size = 14,
  className
}) {
  const cfg = CAPABILITY_BY_KEY[capability];
  if (!cfg) return null;
  const Icon = cfg.icon;
  return /* @__PURE__ */ jsx(Icon, { size, className: cn(cfg.iconColor, "shrink-0", className) });
}

// src/ai/icon-slugs.generated.ts
var PROVIDER_ICON_SLUGS = /* @__PURE__ */ new Set([
  "ace",
  "adobe",
  "adobefirefly",
  "agentvoice",
  "agui",
  "ai2",
  "ai21",
  "ai302",
  "ai360",
  "aihubmix",
  "aimass",
  "aionlabs",
  "airjelly",
  "aistudio",
  "akashchat",
  "alephalpha",
  "alibaba",
  "alibabacloud",
  "amp",
  "antgroup",
  "anthropic",
  "antigravity",
  "anyscale",
  "apertis",
  "apple",
  "arcee",
  "askverdict",
  "assemblyai",
  "atlascloud",
  "automatic",
  "aws",
  "aya",
  "azure",
  "azureai",
  "baai",
  "baichuan",
  "baidu",
  "baiducloud",
  "bailian",
  "baseten",
  "bedrock",
  "bfl",
  "bilibili",
  "bilibiliindex",
  "bing",
  "briaai",
  "burncloud",
  "bytedance",
  "capcut",
  "centml",
  "cerebras",
  "chatglm",
  "cherrystudio",
  "civitai",
  "claude",
  "claudecode",
  "cline",
  "clipdrop",
  "cloudflare",
  "codebuddy",
  "codeflicker",
  "codegeex",
  "codex",
  "cogvideo",
  "cogview",
  "cohere",
  "colab",
  "cometapi",
  "comfyui",
  "commanda",
  "copilot",
  "copilotkit",
  "coqui",
  "coze",
  "crewai",
  "crusoe",
  "cursor",
  "cybercut",
  "dalle",
  "dbrx",
  "deepai",
  "deepcogito",
  "deepinfra",
  "deepl",
  "deepmind",
  "deepseek",
  "devin",
  "dify",
  "doc2x",
  "docsearch",
  "dolphin",
  "doubao",
  "dreammachine",
  "elevenlabs",
  "elevenx",
  "essentialai",
  "exa",
  "fal",
  "fastgpt",
  "featherless",
  "figma",
  "fireworks",
  "fishaudio",
  "flora",
  "flowith",
  "flux",
  "friendli",
  "gemini",
  "geminicli",
  "gemma",
  "giteeai",
  "github",
  "githubcopilot",
  "glama",
  "glif",
  "glmv",
  "google",
  "googlecloud",
  "goose",
  "gradio",
  "greptile",
  "grok",
  "groq",
  "hailuo",
  "haiper",
  "hedra",
  "hermesagent",
  "higress",
  "huawei",
  "huaweicloud",
  "huggingface",
  "hunyuan",
  "hyperbolic",
  "ibm",
  "ideogram",
  "iflytekcloud",
  "inception",
  "inference",
  "infermatic",
  "infinigence",
  "inflection",
  "internlm",
  "jimeng",
  "jina",
  "junie",
  "kilocode",
  "kimi",
  "kiro",
  "kling",
  "kluster",
  "kolors",
  "krea",
  "kwaikat",
  "kwaipilot",
  "lambda",
  "langchain",
  "langfuse",
  "langgraph",
  "langsmith",
  "leptonai",
  "lg",
  "lightricks",
  "liquid",
  "livekit",
  "llamaindex",
  "llava",
  "llmapi",
  "lmstudio",
  "lobehub",
  "longcat",
  "lovable",
  "lovart",
  "luma",
  "magic",
  "make",
  "manus",
  "mastra",
  "mcp",
  "mcpso",
  "menlo",
  "meshy",
  "meta",
  "metaai",
  "metagpt",
  "microsoft",
  "midjourney",
  "minimax",
  "mistral",
  "modelscope",
  "monica",
  "moonshot",
  "morph",
  "moxt",
  "myshell",
  "n8n",
  "nanobanana",
  "nebius",
  "newapi",
  "notebooklm",
  "notion",
  "nousresearch",
  "nova",
  "novelai",
  "novita",
  "nplcloud",
  "nvidia",
  "obsidian",
  "ollama",
  "openai",
  "openchat",
  "openclaw",
  "opencode",
  "openhands",
  "openhuman",
  "openrouter",
  "openwebui",
  "palm",
  "parasail",
  "perplexity",
  "phidata",
  "phind",
  "pika",
  "pixverse",
  "player2",
  "poe",
  "pollinations",
  "ppio",
  "prunaai",
  "pydanticai",
  "qingyan",
  "qiniu",
  "qoder",
  "qwen",
  "railway",
  "recraft",
  "relace",
  "replicate",
  "replit",
  "reve",
  "roocode",
  "rsshub",
  "runway",
  "rwkv",
  "sambanova",
  "search1api",
  "searchapi",
  "sensenova",
  "siliconcloud",
  "sillytavern",
  "skywork",
  "slock",
  "smithery",
  "snowflake",
  "sophnet",
  "sora",
  "spark",
  "speedai",
  "stability",
  "statecloud",
  "stepfun",
  "straico",
  "streamlake",
  "submodel",
  "suno",
  "sync",
  "targon",
  "tavily",
  "tencent",
  "tencentcloud",
  "tiangong",
  "tii",
  "together",
  "topazlabs",
  "trae",
  "tripo",
  "turix",
  "udio",
  "unstructured",
  "upstage",
  "v0",
  "vectorizerai",
  "venice",
  "vercel",
  "vertexai",
  "vidu",
  "viggle",
  "vllm",
  "volcengine",
  "voyage",
  "wenxin",
  "windsurf",
  "workersai",
  "worldrouter",
  "xai",
  "xiaomimimo",
  "xinference",
  "xpay",
  "xuanyuan",
  "yandex",
  "yi",
  "youmind",
  "yuanbao",
  "zai",
  "zapier",
  "zeabur",
  "zencoder",
  "zenmux",
  "zeroone",
  "zhipu"
]);
var developerIconMap = {
  // Major AI companies
  openai: "openai.webp",
  anthropic: "anthropic.webp",
  google: "google.webp",
  gemini: "gemini.webp",
  gemma: "gemma.webp",
  "deepseek": "deepseek.webp",
  qwen: "qwen.webp",
  mistral: "mistral.webp",
  "01.ai": "zero-one.webp",
  "zero-one": "zero-one.webp",
  xai: "grok.webp",
  // Chinese companies
  zhipu: "zhipu.webp",
  moonshot: "moonshot.webp",
  baichuan: "baichuan.webp",
  alibaba: "dashscope.png",
  minimax: "minimax.webp",
  volcengine: "volcengine.webp",
  bytedance: "byte_dance.webp",
  baidu: "wenxin.webp",
  // baidu-cloud.svg only exists under /icons/providers/; ERNIE/Wenxin icon lives in /icons/models/
  tencent: "dianxin.png",
  doubao: "doubao.webp",
  hunyuan: "hunyuan.webp",
  sparkdesk: "sparkdesk.webp",
  wenxin: "wenxin.webp",
  stepfun: "step.webp",
  // Research organizations
  ai21: "ai21.webp",
  adept: "adept.png",
  aisingapore: "aisingapore.png",
  bigcode: "bigcode.webp",
  codegeex: "codegeex.webp",
  cohere: "cohere.webp",
  dbrx: "dbrx.webp",
  gryphe: "gryphe.png",
  hailuo: "hailuo.webp",
  internlm: "internlm.webp",
  jina: "jina.webp",
  nvidia: "nvidia.webp",
  rakutenai: "rakutenai.png",
  upstage: "upstage.webp",
  voyageai: "voyageai.webp",
  xirang: "xirang.png",
  yi: "zero-one.webp",
  zai: "zai.webp",
  // Image/Audio/Video models
  chatgpt: "chatgpt.jpeg",
  dalle: "dalle.webp",
  flux: "flux.webp",
  ideogram: "ideogram.webp",
  keling: "keling.png",
  luma: "luma.webp",
  midjourney: "midjourney.webp",
  stability: "stability.webp",
  suno: "suno.webp",
  vidu: "vidu.webp",
  tokenflux: "tokenflux.png",
  // Other
  huggingface: "huggingface.webp",
  meta: "llama.png",
  facebook: "llama.png",
  // no meta.png under /icons/models/; Meta/Facebook family uses the Llama icon
  microsoft: "microsoft.webp",
  ibm: "ibm.webp",
  github: "copilot.webp",
  tele: "tele.png",
  ling: "ling.png",
  mimo: "mimo.svg",
  pangu: "pangu.svg",
  xiaomi: "xiaomi.png",
  // Model-family icons with dedicated art under /icons/models/
  claude: "claude.webp",
  codestral: "codestral.png",
  mixtral: "mixtral.png",
  pixtral: "pixtral.png",
  llava: "llava.webp",
  palm: "palm.webp",
  chatglm: "chatglm.webp",
  internvl: "internvl.png",
  minicpm: "minicpm.webp",
  nousresearch: "nousresearch.webp"
};
var modelDeveloperPatterns = [
  [/claude|anthropic/, "claude"],
  [/gemini/, "gemini"],
  [/gemma/, "gemma"],
  [/palm|bison/, "palm"],
  [/gpt|openai|davinci|chatgpt|text-embedding|dall-?e|whisper|codex|o[134]-/, "openai"],
  [/glm|chatglm|zhipu|z\.?ai/, "zai"],
  [/minimax|hailuo|abab/, "minimax"],
  [/qwen|qwq|dashscope|alibaba|tongyi|z-?image/, "qwen"],
  [/bytedance|byte-dance|lance|depth-anything|seedream|seed-/, "bytedance"],
  [/deepseek/, "deepseek"],
  [/llama|meta-/, "meta"],
  [/mistral|mixtral|codestral|pixtral|magistral|ministral/, "mistral"],
  [/grok|x-?ai/, "xai"],
  [/moonshot|kimi/, "moonshot"],
  [/doubao/, "doubao"],
  [/hunyuan/, "hunyuan"],
  [/ernie|wenxin|baidu/, "wenxin"],
  [/step-|stepfun/, "stepfun"],
  [/yi-|zero-one|01-ai/, "yi"],
  [/command|cohere/, "cohere"],
  [/phi-\d|microsoft/, "microsoft"],
  [/nemotron|nvidia/, "nvidia"],
  [/internlm|internvl/, "internlm"],
  [/flux/, "flux"]
];
function getModelDeveloperId(...identifiers) {
  const haystack = identifiers.filter(Boolean).join(" ").toLowerCase();
  for (const [pattern, developer] of modelDeveloperPatterns) {
    if (pattern.test(haystack)) return developer;
  }
  const first = identifiers.find((value) => Boolean(value));
  if (!first) return "";
  const parts = first.split("/").filter(Boolean);
  return parts.at(-1) || first;
}
function getDeveloperIdFromBaseModel(baseModel) {
  const items = Array.isArray(baseModel) ? baseModel : baseModel ? [baseModel] : [];
  for (const item of items) {
    const org = item.split("/")[0]?.trim();
    if (!org || /^(mlx-community|unsloth|collections|spaces|datasets)$/i.test(org)) continue;
    const id = getModelDeveloperId(org, item);
    if (getDeveloperIconPath(id) || getIconPath(id)) return id;
  }
  return "";
}
function getModelIconPath(developer, ...ids) {
  const dev = getModelDeveloperId(developer, ...ids);
  return getDeveloperIconPath(dev) ?? getIconPath(dev) ?? getIconPath(developer) ?? null;
}
function getDeveloperIconPath(developer) {
  if (!developer) return null;
  const file = getDeveloperIconFile(developer);
  return file ? `/icons/models/${file}` : null;
}
function getDeveloperIconFile(developer) {
  if (!developer) return null;
  const normalized = developer.toLowerCase().replace(/[-_\s]/g, "");
  if (developerIconMap[normalized]) {
    return developerIconMap[normalized];
  }
  let best = null;
  for (const [key, file] of Object.entries(developerIconMap)) {
    if (key.length >= 3 && normalized.includes(key) && (!best || key.length > best.key.length)) {
      best = { key, file };
    }
  }
  if (best) return best.file;
  return null;
}
var providerIconMap = {
  // Major providers
  openai: "openai.webp",
  anthropic: "anthropic.webp",
  google: "google.webp",
  gemini: "gemini.webp",
  deepseek: "deepseek.webp",
  liquidai: "liquid.webp",
  mistral: "mistral.webp",
  groq: "groq.webp",
  grok: "grok.webp",
  xai: "grok.webp",
  // Cloud providers
  azure: "azure.webp",
  "azure-openai": "azure.webp",
  aws: "aws.webp",
  bedrock: "bedrock.webp",
  // Chinese providers
  zhipu: "zhipu.webp",
  moonshot: "moonshot.webp",
  baichuan: "baichuan.webp",
  alibaba: "dashscope.png",
  qwen: "dashscope.png",
  dashscope: "dashscope.png",
  minimax: "minimax.webp",
  volcengine: "volcengine.webp",
  doubao: "doubao.webp",
  bytedance: "bytedance.webp",
  baidu: "baidu-cloud.webp",
  // Other providers
  nvidia: "nvidia.webp",
  huggingface: "huggingface.webp",
  ollama: "ollama.webp",
  lmstudio: "lmstudio.webp",
  openrouter: "openrouter.webp",
  tokenrouter: "tokenrouter.png",
  together: "together.webp",
  cohere: "cohere.webp",
  perplexity: "perplexity.webp",
  fireworks: "fireworks.webp",
  github: "github.webp",
  jina: "jina.webp",
  modelscope: "modelscope.webp",
  siliconflow: "silicon.webp",
  silicon: "silicon.webp",
  cerebras: "cerebras.webp",
  hyperbolic: "hyperbolic.webp",
  lepton: "lepton.png",
  cloudflare: "cloudflare.webp",
  vllm: "vllm.webp",
  zai: "zai.webp",
  // Image/special
  step: "step.webp",
  "zero-one": "zero-one.webp",
  yi: "zero-one.webp",
  infini: "infini.webp",
  // Additional providers / gateways with icons under /icons/providers/.
  // Keys are normalized (lowercase, separators stripped) to match getIconPath().
  xiaomi: "Xiaomi.png",
  intel: "intel.png",
  nomic: "nomic.png",
  mixedbread: "mixedbread.png",
  lanyun: "lanyun.png",
  newapi: "newapi.webp",
  ocoolai: "ocoolai.png",
  ph8: "ph8.png",
  ppio: "ppio.webp",
  vertexai: "vertexai.webp",
  gcp: "vertexai.webp",
  gmi: "gmi.svg",
  "302ai": "302ai.webp",
  aihubmix: "aihubmix.webp",
  dmxapi: "DMXAPI.png",
  bailian: "bailian.webp",
  bigmodel: "bigModel.webp",
  burncloud: "burncloud.webp",
  cherryin: "cherryin.png",
  giteeai: "gitee-ai.webp",
  qiniu: "qiniu.webp",
  sophnet: "sophnet.webp",
  longcat: "longcat.webp",
  alayanew: "alayanew.webp",
  cephalon: "cephalon.jpeg",
  mcprouter: "mcprouter.webp",
  gpustack: "gpustack.svg",
  kwaipilot: "Kwaipilot.webp",
  tencentcloudti: "tencent-cloud-ti.webp",
  neteaseyoudao: "netease-youdao.svg",
  aionly: "aiOnly.webp"
};
function getProviderIconOptions() {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const [key, file] of Object.entries(providerIconMap)) {
    if (seen.has(file)) continue;
    seen.add(file);
    out.push({ value: `/icons/providers/${file}`, label: key });
  }
  return out.sort((a, b) => a.label.localeCompare(b.label));
}
function normalizeProviderId(id) {
  return (id ?? "").toLowerCase().replace(/[-_\s]/g, "");
}
function getIconPath(providerId) {
  const normalized = normalizeProviderId(providerId);
  if (!normalized) return null;
  if (providerIconMap[normalized]) {
    return `/icons/providers/${providerIconMap[normalized]}`;
  }
  if (PROVIDER_ICON_SLUGS.has(normalized)) {
    return `/icons/providers/${normalized}.webp`;
  }
  let best = null;
  for (const [key, file] of Object.entries(providerIconMap)) {
    if (key.length >= 3 && normalized.includes(key) && (!best || key.length > best.key.length)) {
      best = { key, file };
    }
  }
  if (best) return `/icons/providers/${best.file}`;
  return null;
}
function applyIconBase(path, base) {
  if (!path || base === "/icons") return path;
  return path.startsWith("/icons/") ? base + path.slice(6) : path;
}
function ProviderIcon({
  provider,
  className = "",
  size = 20,
  rounded = false,
  iconUrl
}) {
  const { iconBasePath } = useYunUI();
  const sourceKey = JSON.stringify([provider ?? "", iconUrl ?? null, iconBasePath]);
  return /* @__PURE__ */ jsx(
    ProviderIconStateful,
    {
      provider,
      className,
      size,
      rounded,
      iconUrl,
      iconBasePath
    },
    sourceKey
  );
}
function ProviderIconStateful({
  provider,
  className = "",
  size = 20,
  rounded = false,
  iconUrl,
  iconBasePath
}) {
  const { Image } = useYunUI();
  const [customError, setCustomError] = useState(false);
  const [pathError, setPathError] = useState(false);
  const effectiveIconUrl = iconUrl;
  if (effectiveIconUrl && !customError) {
    if (rounded) {
      const getRadius = () => size <= 14 ? "rounded-sm" : size <= 20 ? "rounded-md" : "rounded-lg";
      return /* @__PURE__ */ jsx(
        "div",
        {
          className: `${getRadius()} overflow-hidden bg-muted flex items-center justify-center ${className}`,
          style: { width: size, height: size },
          children: /* @__PURE__ */ jsx("img", { src: effectiveIconUrl, alt: provider, width: size, height: size, className: "object-cover", onError: () => setCustomError(true) })
        }
      );
    }
    return /* @__PURE__ */ jsx("img", { src: effectiveIconUrl, alt: provider, width: size, height: size, className: `object-contain ${className}`, onError: () => setCustomError(true) });
  }
  const iconPath = applyIconBase(getIconPath(provider), iconBasePath);
  const getRadiusClass = () => {
    if (size <= 14) return "rounded-sm";
    if (size <= 20) return "rounded-md";
    return "rounded-lg";
  };
  if (iconPath && !pathError) {
    if (rounded) {
      return /* @__PURE__ */ jsx(
        "div",
        {
          className: `${getRadiusClass()} overflow-hidden bg-muted flex items-center justify-center ${className}`,
          style: { width: size, height: size },
          children: /* @__PURE__ */ jsx(
            Image,
            {
              src: iconPath,
              alt: provider,
              width: size,
              height: size,
              className: "object-cover",
              unoptimized: true,
              onError: () => setPathError(true)
            }
          )
        }
      );
    }
    return /* @__PURE__ */ jsx(
      Image,
      {
        src: iconPath,
        alt: provider,
        width: size,
        height: size,
        className: `object-contain ${className}`,
        unoptimized: true,
        onError: () => setPathError(true)
      }
    );
  }
  if (rounded) {
    return /* @__PURE__ */ jsx(
      "div",
      {
        className: `${getRadiusClass()} bg-muted flex items-center justify-center ${className}`,
        style: { width: size, height: size },
        children: /* @__PURE__ */ jsx("span", { className: "text-xs font-medium text-muted-foreground", children: (provider || "?").charAt(0).toUpperCase() })
      }
    );
  }
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      className,
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "2",
      children: [
        /* @__PURE__ */ jsx("rect", { x: "3", y: "3", width: "18", height: "18", rx: "3" }),
        /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "3" })
      ]
    }
  );
}
function ProviderAvatar({
  provider,
  size = 32,
  className = ""
}) {
  return /* @__PURE__ */ jsx(ProviderIcon, { provider, size, rounded: true, className });
}
var ProviderNames = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  gemini: "Gemini",
  deepseek: "DeepSeek",
  mistral: "Mistral",
  xai: "xAI",
  grok: "Grok",
  groq: "Groq",
  azure: "Azure",
  "azure-openai": "Azure OpenAI",
  aws: "AWS",
  bedrock: "Bedrock",
  nvidia: "NVIDIA",
  zhipu: "Zhipu",
  moonshot: "Moonshot",
  alibaba: "Alibaba",
  qwen: "Qwen",
  dashscope: "DashScope",
  minimax: "MiniMax",
  volcengine: "Volcengine",
  doubao: "Doubao",
  bytedance: "ByteDance",
  baidu: "Baidu",
  baichuan: "Baichuan",
  yi: "Yi",
  openrouter: "OpenRouter",
  tokenrouter: "TokenRouter",
  huggingface: "HuggingFace",
  ollama: "Ollama",
  lmstudio: "LM Studio",
  together: "Together",
  cohere: "Cohere",
  perplexity: "Perplexity",
  fireworks: "Fireworks",
  github: "GitHub Models",
  jina: "Jina",
  modelscope: "ModelScope",
  siliconflow: "SiliconFlow",
  silicon: "SiliconFlow",
  cerebras: "Cerebras",
  hyperbolic: "Hyperbolic",
  lepton: "Lepton",
  step: "Step",
  infini: "Infini",
  cloudflare: "Cloudflare",
  vllm: "vLLM",
  zai: "Z.ai",
  // Additional providers / gateways
  xiaomi: "Xiaomi",
  intel: "Intel",
  nomic: "Nomic",
  mixedbread: "Mixedbread",
  lanyun: "Lanyun",
  newapi: "New API",
  ocoolai: "OCoolAI",
  ph8: "PH8",
  ppio: "PPIO",
  vertexai: "Vertex AI",
  gcp: "Vertex AI",
  gmi: "GMI Cloud",
  "302ai": "302.AI",
  aihubmix: "AiHubMix",
  dmxapi: "DMXAPI",
  bailian: "Bailian",
  bigmodel: "BigModel",
  burncloud: "BurnCloud",
  cherryin: "CherryIN",
  giteeai: "Gitee AI",
  qiniu: "Qiniu",
  sophnet: "SophNet",
  longcat: "LongCat",
  alayanew: "AlayaNew",
  cephalon: "Cephalon",
  mcprouter: "MCP Router",
  gpustack: "GPUStack",
  kwaipilot: "Kwaipilot",
  tencentcloudti: "Tencent Cloud TI",
  neteaseyoudao: "NetEase Youdao",
  aionly: "AiOnly"
};
function getProviderName(providerId) {
  if (!providerId) return "";
  const normalized = providerId.toLowerCase().replace(/[-_\s]/g, "");
  if (ProviderNames[normalized]) return ProviderNames[normalized];
  let best = null;
  for (const [key, name] of Object.entries(ProviderNames)) {
    if (key.length >= 3 && normalized.includes(key) && (!best || key.length > best.key.length)) {
      best = { key, name };
    }
  }
  if (best) return best.name;
  return providerId.charAt(0).toUpperCase() + providerId.slice(1);
}
function getProxiedImageUrl(url) {
  return url;
}
function ModelIcon({
  iconUrl,
  developer,
  provider,
  className = "",
  size = 20,
  rounded = false
}) {
  const { iconBasePath } = useYunUI();
  const sourceKey = JSON.stringify([iconUrl ?? null, developer ?? null, provider ?? "", iconBasePath]);
  return /* @__PURE__ */ jsx(
    ModelIconStateful,
    {
      iconUrl,
      developer,
      provider,
      className,
      size,
      rounded,
      iconBasePath
    },
    sourceKey
  );
}
function ModelIconStateful({
  iconUrl,
  developer,
  provider,
  className = "",
  size = 20,
  rounded = false,
  iconBasePath
}) {
  const { Image } = useYunUI();
  const [failedPriority, setFailedPriority] = useState(0);
  const getRadiusClass = () => {
    if (size <= 14) return "rounded-sm";
    if (size <= 20) return "rounded-md";
    return "rounded-lg";
  };
  if (failedPriority < 1 && iconUrl && iconUrl.trim()) {
    const src = iconUrl.startsWith("http") ? getProxiedImageUrl(iconUrl) : iconUrl.startsWith("/") ? iconUrl : `${iconBasePath}/models/${iconUrl}`;
    const handleError = () => setFailedPriority(1);
    if (rounded) {
      return /* @__PURE__ */ jsx(
        "div",
        {
          className: `${getRadiusClass()} overflow-hidden bg-muted flex items-center justify-center ${className}`,
          style: { width: size, height: size },
          children: /* @__PURE__ */ jsx(
            Image,
            {
              src,
              alt: provider,
              width: size,
              height: size,
              className: "object-cover",
              unoptimized: true,
              onError: handleError
            }
          )
        }
      );
    }
    return /* @__PURE__ */ jsx(
      Image,
      {
        src,
        alt: provider,
        width: size,
        height: size,
        className: `object-contain ${className}`,
        unoptimized: true,
        onError: handleError
      }
    );
  }
  if (failedPriority < 2 && developer) {
    const developerIconFile = getDeveloperIconFile(developer);
    if (developerIconFile) {
      const src = `${iconBasePath}/models/${developerIconFile}`;
      const handleError = () => setFailedPriority(2);
      if (rounded) {
        return /* @__PURE__ */ jsx(
          "div",
          {
            className: `${getRadiusClass()} overflow-hidden bg-muted flex items-center justify-center ${className}`,
            style: { width: size, height: size },
            children: /* @__PURE__ */ jsx(
              Image,
              {
                src,
                alt: developer,
                width: size,
                height: size,
                className: "object-cover",
                unoptimized: true,
                onError: handleError
              }
            )
          }
        );
      }
      return /* @__PURE__ */ jsx(
        Image,
        {
          src,
          alt: developer,
          width: size,
          height: size,
          className: `object-contain ${className}`,
          unoptimized: true,
          onError: handleError
        }
      );
    }
  }
  return /* @__PURE__ */ jsx(ProviderIcon, { provider, size, rounded, className });
}
function ModelAvatar({
  iconUrl,
  developer,
  provider,
  size = 32,
  className = ""
}) {
  return /* @__PURE__ */ jsx(ModelIcon, { iconUrl, developer, provider, size, rounded: true, className });
}
function ProviderIconImg({ provider, size = 16 }) {
  return /* @__PURE__ */ jsx(ProviderIcon, { provider, size, rounded: true });
}
var MODEL_TYPE_ICONS = {
  chat: /* @__PURE__ */ jsx(MessageSquare, { size: 16, className: "text-blue-600" }),
  completion: /* @__PURE__ */ jsx(FileText, { size: 16, className: "text-gray-600" }),
  embedding: /* @__PURE__ */ jsx(Hash, { size: 16, className: "text-purple-600" }),
  image_generation: /* @__PURE__ */ jsx(Palette, { size: 16, className: "text-pink-600" }),
  audio: /* @__PURE__ */ jsx(Headphones, { size: 16, className: "text-orange-600" }),
  tts: /* @__PURE__ */ jsx(Volume2, { size: 16, className: "text-green-600" }),
  stt: /* @__PURE__ */ jsx(Mic, { size: 16, className: "text-red-600" }),
  video: /* @__PURE__ */ jsx(Video, { size: 16, className: "text-cyan-600" }),
  video_generation: /* @__PURE__ */ jsx(Video, { size: 16, className: "text-cyan-600" }),
  music_generation: /* @__PURE__ */ jsx(Music, { size: 16, className: "text-orange-600" }),
  rerank: /* @__PURE__ */ jsx(Shuffle, { size: 16, className: "text-indigo-600" }),
  moderation: /* @__PURE__ */ jsx(Shield, { size: 16, className: "text-yellow-600" }),
  "3d": /* @__PURE__ */ jsx(Box, { size: 16, className: "text-amber-600" }),
  realtime: /* @__PURE__ */ jsx(Radio, { size: 16, className: "text-yellow-600" })
};
function ModelTypeIcon({ type, size = 16 }) {
  const icon = MODEL_TYPE_ICONS[type.toLowerCase()];
  if (icon) {
    return /* @__PURE__ */ jsx("span", { className: "inline-flex", style: { transform: size !== 16 ? `scale(${size / 16})` : void 0 }, children: icon });
  }
  return /* @__PURE__ */ jsx(Bot, { size, className: "text-muted-foreground" });
}
var variants = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/80 disabled:bg-secondary disabled:text-secondary-foreground",
  outline: "border border-border hover:bg-accent hover:text-accent-foreground",
  ghost: "hover:bg-accent hover:text-accent-foreground",
  secondary: "border border-border bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground"
};
var buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md p-2 text-sm font-medium transition-colors duration-(--dur-fast) disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  {
    variants: {
      variant: variants,
      // fumadocs use `color` instead of `variant`
      color: variants,
      size: {
        sm: "gap-1 px-2 py-1.5 text-xs",
        icon: "p-1.5 [&_svg]:size-5",
        "icon-sm": "p-1.5 [&_svg]:size-4.5",
        "icon-xs": "p-1 [&_svg]:size-4"
      }
    }
  }
);
function LanguageSwitcher({
  locales,
  currentLocale,
  onChange,
  variant = "icon",
  align = "right",
  label = "Language",
  pending = false,
  className = ""
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const id = useId();
  const panelId = `${id}-language-options`;
  const { shift, maxHeight, placement } = useAnchoredPosition(isOpen, panelRef);
  useDismissOnOutside(isOpen, () => setIsOpen(false), containerRef, { escape: false });
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [isOpen]);
  const handleLocaleChange = (newLocale) => {
    if (pending) return;
    setIsOpen(false);
    if (newLocale === currentLocale) return;
    onChange(newLocale);
  };
  const currentLabel = locales.find((l) => l.value === currentLocale)?.label ?? currentLocale;
  return (
    // inline-flex so the root shrink-wraps the trigger; a block root filled the row and made the
    // right-0 dropdown anchor to the row's far edge instead of the trigger.
    /* @__PURE__ */ jsxs("div", { ref: containerRef, className: `relative inline-flex ${className}`, children: [
      variant === "pill" ? /* @__PURE__ */ jsxs(
        "button",
        {
          ref: triggerRef,
          type: "button",
          onClick: () => setIsOpen(!isOpen),
          className: "flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-full text-sm font-medium transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) bg-(--bg-elevated) hover:bg-(--bg-elevated)/80 border border-(--border-hairline) text-(--text-secondary) hover:text-(--text-primary) disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          disabled: pending,
          "aria-label": `${label}: ${currentLabel}`,
          "aria-expanded": isOpen,
          "aria-controls": isOpen ? panelId : void 0,
          children: [
            /* @__PURE__ */ jsx(Globe, { size: 14, className: "shrink-0" }),
            /* @__PURE__ */ jsx("span", { className: "whitespace-nowrap", children: currentLabel })
          ]
        }
      ) : /* @__PURE__ */ jsx(
        "button",
        {
          ref: triggerRef,
          type: "button",
          onClick: () => setIsOpen(!isOpen),
          className: "w-9 h-9 rounded-lg flex items-center justify-center hover:bg-foreground/5 transition-colors disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          disabled: pending,
          "aria-label": `${label}: ${currentLabel}`,
          "aria-expanded": isOpen,
          "aria-controls": isOpen ? panelId : void 0,
          children: /* @__PURE__ */ jsx(Globe, { className: "h-[1.2rem] w-[1.2rem]" })
        }
      ),
      isOpen && /* @__PURE__ */ jsx(
        "div",
        {
          ref: panelRef,
          id: panelId,
          role: "group",
          "aria-label": label,
          "aria-busy": pending || void 0,
          style: { ...align === "left" ? { marginLeft: shift } : { marginRight: -shift }, maxHeight },
          className: `absolute ${align === "left" ? "left-0" : "right-0"} ${placement === "top" ? "bottom-full mb-2 origin-bottom" : "top-full mt-2 origin-top"} z-50 flex flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-lg shadow-black/5 motion-pop`,
          children: /* @__PURE__ */ jsx("div", { className: "p-1 flex-1 min-h-0 overflow-y-auto", children: locales.map((lang) => /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              disabled: pending,
              "aria-pressed": currentLocale === lang.value,
              onClick: () => handleLocaleChange(lang.value),
              className: `dropdown-item w-full text-left !text-[var(--text-secondary)] ${currentLocale === lang.value ? "active" : ""}`,
              style: currentLocale === lang.value ? { color: "var(--text-primary)" } : void 0,
              children: /* @__PURE__ */ jsx("span", { className: "flex-1", children: lang.label })
            },
            lang.value
          )) })
        }
      )
    ] })
  );
}
function AccountMenu({
  user,
  items = [],
  signInHref,
  onSignOut,
  labels,
  className
}) {
  const { Link } = useYunUI();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const { shift, maxHeight, placement } = useAnchoredPosition(open, menuRef);
  const menuId = `${useId()}-account-menu`;
  const signInLabel = labels?.signIn ?? "Sign in";
  const signOutLabel = labels?.signOut ?? "Sign out";
  const fallbackName = labels?.fallbackName ?? "Account";
  useDismissOnOutside(open, () => setOpen(false), ref, { escape: false });
  const identityKey = user == null ? String(user) : JSON.stringify([user.name ?? "", user.email ?? "", user.avatarUrl ?? ""]);
  useEffect(() => setOpen(false), [identityKey]);
  useEffect(() => {
    if (!open) return;
    const focusableItems = () => Array.from(
      menuRef.current?.querySelectorAll("[role='menuitem']:not([aria-disabled='true'])") ?? []
    );
    const focusFirstItem = () => focusableItems()[0]?.focus();
    const frame = requestAnimationFrame(focusFirstItem);
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (event.key === "Tab") {
        setOpen(false);
        return;
      }
      const items2 = focusableItems();
      if (!items2.length) return;
      const currentIndex = items2.indexOf(document.activeElement);
      let nextIndex;
      if (event.key === "ArrowDown") nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items2.length;
      else if (event.key === "ArrowUp") nextIndex = currentIndex < 0 ? items2.length - 1 : (currentIndex - 1 + items2.length) % items2.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = items2.length - 1;
      if (nextIndex !== void 0) {
        event.preventDefault();
        event.stopPropagation();
        items2[nextIndex]?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);
  if (user === void 0) {
    return /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("block h-9 w-9", className) });
  }
  if (user === null) {
    return /* @__PURE__ */ jsx(
      Link,
      {
        href: signInHref,
        "aria-label": signInLabel,
        className: cn(
          "flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground",
          className
        ),
        children: /* @__PURE__ */ jsx(CircleUserRound, { className: "h-4 w-4" })
      }
    );
  }
  const name = user.name || fallbackName;
  return /* @__PURE__ */ jsxs("div", { ref, className: cn("relative", className), children: [
    /* @__PURE__ */ jsx(
      "button",
      {
        ref: triggerRef,
        type: "button",
        onClick: () => setOpen((v) => !v),
        "aria-haspopup": "menu",
        "aria-controls": open ? menuId : void 0,
        "aria-expanded": open,
        "aria-label": labels?.menu ?? name,
        className: "flex h-9 w-9 items-center justify-center overflow-hidden rounded-full transition-colors hover:bg-foreground/5 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        children: user.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          /* @__PURE__ */ jsx("img", { src: user.avatarUrl, alt: "", width: 28, height: 28, className: "h-7 w-7 rounded-full" })
        ) : /* @__PURE__ */ jsx(CircleUserRound, { className: "h-4 w-4 text-muted-foreground" })
      }
    ),
    open && /* @__PURE__ */ jsxs(
      "div",
      {
        id: menuId,
        ref: menuRef,
        role: "menu",
        style: { marginRight: -shift, maxHeight },
        className: `absolute right-0 ${placement === "top" ? "bottom-full mb-2" : "top-full mt-2"} z-50 w-56 overflow-y-auto rounded-2xl border border-border bg-popover p-1.5 shadow-lg shadow-black/5`,
        children: [
          /* @__PURE__ */ jsxs("div", { className: "border-b border-border px-3 py-2.5", children: [
            /* @__PURE__ */ jsx("p", { className: "truncate text-sm font-medium", children: name }),
            user.email && /* @__PURE__ */ jsx("p", { className: "text-caption truncate", children: user.email })
          ] }),
          items.map((item) => {
            const Icon = item.icon;
            const body = /* @__PURE__ */ jsxs(Fragment, { children: [
              Icon && /* @__PURE__ */ jsx(Icon, { className: "h-4 w-4", "aria-hidden": true }),
              item.label
            ] });
            const rowClass = "mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";
            return item.onSelect ? /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                role: "menuitem",
                onClick: () => {
                  item.onSelect?.();
                  setOpen(false);
                },
                className: rowClass,
                children: body
              },
              item.key
            ) : /* @__PURE__ */ jsx(
              Link,
              {
                href: item.href ?? "#",
                role: "menuitem",
                onClick: () => setOpen(false),
                className: rowClass,
                children: body
              },
              item.key
            );
          }),
          onSignOut && /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              role: "menuitem",
              onClick: () => {
                onSignOut();
                setOpen(false);
              },
              className: "mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
              children: [
                /* @__PURE__ */ jsx(LogOut, { className: "h-4 w-4", "aria-hidden": true }),
                signOutLabel
              ]
            }
          )
        ]
      }
    )
  ] });
}
var DEFAULT_LABELS5 = {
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
  const copy = mergeLabels(DEFAULT_LABELS5, labels);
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
  const statusText2 = { running: copy.running, success: copy.success, error: copy.error, approval: copy.approval, denied: copy.denied }[status];
  const meta = [summary, duration].filter(Boolean).join(" \xB7 ");
  const [announce, setAnnounce] = useState("");
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setAnnounce(`${title}: ${statusText2}`);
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
var DEFAULT_GROUP_LABELS = {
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
    /* @__PURE__ */ jsx("div", { id: listId, "data-open": isOpen, inert: !isOpen, "aria-hidden": !isOpen, className: "yunui-disclosure", children: /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("div", { className: "border-t border-border/70 py-1", children: calls.map((call, i) => /* @__PURE__ */ jsx("div", { className: isOpen ? "yunui-stagger-in" : void 0, style: { ["--i"]: i }, children: /* @__PURE__ */ jsx(Fragment$1, { children: call }) }, call.key ?? i)) }) }) })
  ] });
}

export { AccountMenu, AgentRunStatus, AgentTimeline, ApprovalQuestion, CapabilityIcon, CapabilitySelector, DiffTable, IDBadge, LanguageSwitcher, ModelAvatar, ModelCard, ModelEntity, ModelIcon, ModelManagerCard, ModelMultiSelect, ModelSelect, ModelTypeIcon, PROVIDER_ICON_SLUGS, ProviderAvatar, ProviderIcon, ProviderIconImg, ProviderNames, SelectionActions, ThinkingBlock, ToolCall, ToolCallGroup, buttonVariants, getDeveloperIconPath, getDeveloperIdFromBaseModel, getIconPath, getModelDeveloperId, getModelIconPath, getProviderIconOptions, getProviderName, isKnownCapability, normalizeProviderId };
//# sourceMappingURL=ai.js.map
//# sourceMappingURL=ai.js.map