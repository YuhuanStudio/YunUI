"use client";
import { useStreamReveal, ChatSources, ChatMessageList, MessageVersions, MessageEditButton, ChatMessage, MessageEditor, ChatComposer, formatTokenCount, formatCostUsd } from './chunk-7WL6FS6U.js';
import { TokenConfidence } from './chunk-BASPLQUC.js';
export { DiscordIcon, Footer, GithubIcon, InstagramIcon, Navbar } from './chunk-BASPLQUC.js';
import { TextShimmer, IconTile } from './chunk-TVUDWL2J.js';
import { Progress, Button, RadioGroup, RadioGroupItem, Checkbox, Card, Badge, Input, IconButton, EmptyState } from './chunk-K5ATTQT7.js';
export { LanguageSwitcher } from './chunk-7OCFXMIA.js';
import { mergeLabels } from './chunk-GRUB2GXF.js';
import './chunk-GSE44BC6.js';
import { useDismissOnOutside, FloatingPanel } from './chunk-GXUE57DC.js';
import { ProviderIcon } from './chunk-ENCONHCA.js';
export { CapabilitySelector, PROVIDER_ICON_SLUGS, ProviderAvatar, ProviderIcon, ProviderNames, getDeveloperIconPath, getIconPath, getProviderIconOptions, normalizeProviderId } from './chunk-ENCONHCA.js';
import { useYunUI } from './chunk-GWD5W5F5.js';
import { cn } from './chunk-VSS7ASN2.js';
import * as React2 from 'react';
import { useState, useId, useRef, useEffect, useMemo, useCallback, Children, isValidElement, Fragment as Fragment$1, useLayoutEffect } from 'react';
import { Sparkles, ChevronDown, Check, CircleAlert, X, Clock3, Loader2, ArrowRight, Copy, RefreshCw, ArrowUp, ChevronRight, Bot, CircleUserRound, LogOut, ClipboardCheck, Globe, BookMarked, NotebookPen, FileText, Trash2, RotateCcw, Hourglass, Terminal, Pencil, Wrench, Image, Search, CircleHelp, Scissors, ThumbsUp, Type, Radio, Box, Shield, Shuffle, Music, Video, Mic, Volume2, Headphones, Palette, Hash, MessageSquare, Ban, ShieldQuestion } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';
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
function ToolRow({ block, labels, onToggleRow, onToggleDiff, onApprove, onApproveAlways, onReject }) {
  const approval = block.approval;
  const pending = Boolean(approval && !approval.decision);
  const approvalId = approval?.id ?? block.id;
  const instanceId = useId();
  const expandable = Boolean(block.command || block.output || block.outputContent != null || block.details?.length || block.files?.length || approval);
  const disclosure = useDisclosure({ id: block.id, open: block.open, defaultOpen: block.defaultOpen ?? (pending ? true : void 0), onToggleRow });
  const [openDiff, setOpenDiff] = useState(null);
  const Icon = ICONS[block.icon ?? "tool"];
  const detailId = `${instanceId}-tool-${domIdPart(block.id)}`;
  return /* @__PURE__ */ jsxs("div", { className: cn("min-w-0", block.indent && "ml-5"), "data-yunui": "agent-tool-row", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-1", children: [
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
            block.iconNode != null ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex shrink-0 items-center justify-center", children: block.iconNode }) : /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, size: 14, className: "shrink-0 text-muted-foreground" }),
            /* @__PURE__ */ jsx("span", { className: "shrink-0 text-[13px] font-medium text-foreground", children: block.verb }),
            block.summary || block.command ? /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11.5px] text-muted-foreground", children: block.summary ?? block.command }) : /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1" }),
            approval?.decision ? /* @__PURE__ */ jsx(Badge, { variant: approval.decision === "approved" ? "success" : "error", children: approval.decidedLabel ?? approval.decision }) : null,
            statusIcon(block.status),
            /* @__PURE__ */ jsx("span", { className: "sr-only", children: statusText(block.status, labels) }),
            expandable ? /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": true, size: 14, className: cn("shrink-0 text-muted-foreground transition-transform", disclosure.open && "rotate-180") }) : null
          ]
        }
      ),
      block.action != null ? /* @__PURE__ */ jsx("div", { "data-yunui": "agent-tool-row-action", className: "flex shrink-0 items-center", children: block.action }) : null
    ] }),
    expandable ? /* @__PURE__ */ jsx(Collapse, { id: detailId, open: disclosure.open, children: /* @__PURE__ */ jsxs("div", { className: "ml-6 mr-2 mt-0.5 border-l border-border/70 py-1.5 pl-3", children: [
      approval?.message != null ? /* @__PURE__ */ jsx("p", { className: "mb-1.5 text-[12.5px] text-muted-foreground", children: approval.message }) : null,
      approval?.argsText ? /* @__PURE__ */ jsx("pre", { tabIndex: 0, role: "region", "aria-label": `${block.verb}: ${block.summary ?? block.command ?? ""}`, className: "mb-1.5 max-h-60 overflow-auto whitespace-pre-wrap bg-muted/30 px-2 py-1.5 font-mono text-[11.5px] text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring", children: approval.argsText }) : null,
      pending && approval ? /* @__PURE__ */ jsxs("div", { className: "mb-2 flex flex-wrap items-center gap-2", children: [
        /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "primary", disabled: approval.disabled || approval.busy || !onApprove, onClick: () => {
          if (!approval.disabled && !approval.busy) onApprove?.(approvalId);
        }, children: approval.allowLabel }),
        approval.alwaysLabel && onApproveAlways ? /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "secondary", disabled: approval.disabled || approval.busy, onClick: () => {
          if (!approval.disabled && !approval.busy) onApproveAlways(approvalId);
        }, children: approval.alwaysLabel }) : null,
        /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "outline", disabled: approval.disabled || approval.busy || !onReject, onClick: () => {
          if (!approval.disabled && !approval.busy) onReject?.(approvalId);
        }, children: approval.denyLabel }),
        approval.busy ? /* @__PURE__ */ jsx("span", { role: "status", className: "text-xs text-muted-foreground", children: labels.waitingForHost ?? "Waiting for host\u2026" }) : null
      ] }) : null,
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
          /* @__PURE__ */ jsx("span", { className: "sr-only", children: statusText(block.status, labels) }),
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
function ApprovalRow({ block, isLast, onApprove, onApproveAlways, onReject, labels }) {
  return /* @__PURE__ */ jsxs("div", { className: "min-w-0 py-1.5", "data-yunui": "agent-approval-row", "data-last": isLast || void 0, "aria-busy": block.busy || void 0, children: [
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-2", children: [
      /* @__PURE__ */ jsx(CircleAlert, { "aria-hidden": true, size: 14, className: "shrink-0 text-muted-foreground" }),
      /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-[13px] font-medium text-foreground", children: block.title }),
      block.verb ? /* @__PURE__ */ jsx("span", { className: "shrink-0 font-mono text-[11px] text-muted-foreground", children: block.verb }) : null,
      block.decision ? /* @__PURE__ */ jsx(Badge, { variant: block.decision === "approved" ? "success" : "error", children: block.decidedLabel ?? block.decision }) : null
    ] }),
    block.message != null ? /* @__PURE__ */ jsx("p", { className: "ml-6 mt-1 text-[12.5px] text-muted-foreground", children: block.message }) : null,
    block.argsText ? /* @__PURE__ */ jsx("pre", { tabIndex: 0, role: "region", "aria-label": block.verb ? `${block.title}: ${block.verb}` : block.title, className: "ml-6 mt-1 max-h-40 overflow-auto whitespace-pre-wrap bg-muted/30 px-2 py-1.5 font-mono text-[11.5px] text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring", children: block.argsText }) : null,
    !block.decision ? /* @__PURE__ */ jsxs("div", { className: "ml-6 mt-2 flex flex-wrap items-center gap-2", children: [
      /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "primary", disabled: block.disabled || block.busy || !onApprove, onClick: () => {
        if (!block.disabled && !block.busy) onApprove?.(block.id);
      }, children: block.allowLabel }),
      block.alwaysLabel && onApproveAlways ? /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "outline", disabled: block.disabled || block.busy, onClick: () => {
        if (!block.disabled && !block.busy) onApproveAlways(block.id);
      }, children: block.alwaysLabel }) : null,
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
  onApproveAlways,
  onReject,
  labels,
  open,
  defaultOpen = true,
  onOpenChange,
  onToggleRow,
  onToggleDiff,
  active = false,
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
          /* @__PURE__ */ jsx(Sparkles, { "aria-hidden": true, className: cn("h-3.5 w-3.5 shrink-0", active ? "text-primary" : "text-muted-foreground") }),
          active ? /* @__PURE__ */ jsx(TextShimmer, { text: summary, active: true, "data-agent-timeline-active": "true", className: "min-w-0 flex-1 truncate" }) : /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: summary }),
          /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": true, size: 14, className: cn("shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180") })
        ]
      }
    ),
    /* @__PURE__ */ jsx(Collapse, { open: isOpen, id: contentId, children: /* @__PURE__ */ jsx("div", { className: "mt-1 flex min-w-0 flex-col gap-0.5", children: visible.map((block, index) => {
      if (block.kind === "reasoning") return /* @__PURE__ */ jsx(ReasoningRow, { block, labels: labels ?? {}, onToggleRow, renderContent }, block.id);
      if (block.kind === "tool") return /* @__PURE__ */ jsx(ToolRow, { block, labels: labels ?? {}, onToggleRow, onToggleDiff, onApprove, onApproveAlways, onReject }, block.id);
      if (block.kind === "task") return /* @__PURE__ */ jsx(TaskRow, { block, labels: labels ?? {}, onToggleRow }, block.id);
      return /* @__PURE__ */ jsx(ApprovalRow, { block, isLast: index === visible.length - 1, onApprove, onApproveAlways, onReject, labels }, block.id);
    }) }) })
  ] });
}
var PHASE = { running: "acting", done: "completed", failed: "failed", cancelled: "cancelled" };
function AgentJobCard({ title, icon, status, done = 0, total = 0, statusText: statusText2, onCancel, steps = [], result, compact, labels, className }) {
  const running = status === "running";
  const { cancel, progress, ...timelineLabels } = labels ?? {};
  const summary = timelineLabels.summary ?? (() => running ? `Step ${Math.min(done + 1, Math.max(total, 1))} of ${Math.max(total, 1)}` : `${steps.length} ${steps.length === 1 ? "step" : "steps"}`);
  const pct = Math.max(4, Math.round((done + 0.5) / Math.max(1, total) * 100));
  const tileIcon = icon ?? (running ? /* @__PURE__ */ jsx(Hourglass, {}) : status === "done" ? /* @__PURE__ */ jsx(Check, {}) : status === "failed" ? /* @__PURE__ */ jsx(CircleAlert, {}) : /* @__PURE__ */ jsx(X, {}));
  const stop = running && onCancel ? /* @__PURE__ */ jsx(Button, { size: "sm", variant: "ghost", className: "h-7 shrink-0 px-2 text-xs", onClick: onCancel, children: cancel ?? "Stop" }) : null;
  const status_ = statusText2 != null ? /* @__PURE__ */ jsx(AgentRunStatus, { label: statusText2, phase: PHASE[status], active: running, className: cn("min-h-0 py-0 text-xs", !compact && "mt-0.5") }) : null;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-yunui": "agent-job-card",
      "data-status": status,
      "aria-label": typeof title === "string" ? title : void 0,
      className: cn(!compact && "overflow-hidden rounded-2xl border border-border bg-card text-card-foreground", className),
      children: [
        compact ? /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-2", children: [
          /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1", children: status_ }),
          stop
        ] }) : /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 px-3 py-2.5", children: [
          /* @__PURE__ */ jsx(IconTile, { size: 32, children: tileIcon }),
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsx("p", { className: "truncate text-sm font-medium", children: title }),
            status_
          ] }),
          stop
        ] }),
        running && total > 0 && /* @__PURE__ */ jsx("div", { className: cn(compact ? "pt-1.5" : "px-3 pb-2"), children: /* @__PURE__ */ jsx(Progress, { value: pct, className: "h-1 bg-foreground/10", "aria-label": progress ?? "Progress" }) }),
        steps.length > 0 && /* @__PURE__ */ jsx("div", { className: cn(compact ? "mt-1 -ml-1.5 max-h-48 overflow-y-auto" : "border-t border-border px-2 py-1.5"), children: /* @__PURE__ */ jsx(AgentTimeline, { blocks: [...steps], active: running, defaultOpen: running, labels: { ...timelineLabels, summary } }) }),
        result != null && /* @__PURE__ */ jsx("div", { className: cn(!compact && "border-t border-border p-2"), children: result })
      ]
    }
  );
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
      onDismiss ? /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", size: "icon", className: "h-6 w-6 shrink-0 text-muted-foreground hover:text-(--text-primary) active:text-(--text-primary)", disabled: disabled || submitting, onClick: onDismiss, "aria-label": copy.dismiss, children: /* @__PURE__ */ jsx(X, { "aria-hidden": true, className: "h-3.5 w-3.5" }) }) : null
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
var DEFAULT_LABELS2 = {
  copy: "Copy",
  copied: "Copied",
  expandAll: "Expand all",
  collapseAll: "Collapse all"
};
function parse(value) {
  if (typeof value !== "string") return { ok: true, data: value };
  try {
    return { ok: true, data: JSON.parse(value) };
  } catch {
    return { ok: false, text: value };
  }
}
var isBranch = (v) => typeof v === "object" && v !== null;
function Scalar({ value }) {
  if (typeof value === "string") return /* @__PURE__ */ jsx("span", { className: "text-success break-words", children: JSON.stringify(value) });
  if (typeof value === "number") return /* @__PURE__ */ jsx("span", { className: "text-info", children: String(value) });
  if (typeof value === "boolean") return /* @__PURE__ */ jsx("span", { className: "text-warning", children: String(value) });
  return /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "null" });
}
function Node({ name, value, depth, open }) {
  const [isOpen, setOpen] = useState(depth < open);
  const label = name !== void 0 ? /* @__PURE__ */ jsxs("span", { className: "text-foreground", children: [
    JSON.stringify(name),
    /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: ": " })
  ] }) : null;
  if (!isBranch(value)) {
    return /* @__PURE__ */ jsxs("div", { className: "pl-4", children: [
      label,
      /* @__PURE__ */ jsx(Scalar, { value })
    ] });
  }
  const entries = Array.isArray(value) ? value.map((v, i) => [String(i), v]) : Object.entries(value);
  const [openMark, closeMark] = Array.isArray(value) ? ["[", "]"] : ["{", "}"];
  const summary = `${entries.length} ${entries.length === 1 ? "item" : "items"}`;
  return /* @__PURE__ */ jsxs("div", { className: "pl-4", children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        "aria-expanded": isOpen,
        onClick: () => setOpen(!isOpen),
        className: "-ml-4 inline-flex items-center gap-0.5 rounded-sm text-left hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        children: [
          /* @__PURE__ */ jsx(ChevronRight, { "aria-hidden": true, className: cn("size-3 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-90") }),
          label,
          /* @__PURE__ */ jsxs("span", { className: "text-muted-foreground", children: [
            openMark,
            isOpen ? "" : ` ${summary} ${closeMark}`
          ] })
        ]
      }
    ),
    isOpen ? /* @__PURE__ */ jsxs(Fragment, { children: [
      entries.map(([key, child]) => /* @__PURE__ */ jsx(Node, { name: Array.isArray(value) ? void 0 : key, value: child, depth: depth + 1, open }, key)),
      /* @__PURE__ */ jsx("div", { className: "text-muted-foreground", children: closeMark })
    ] }) : null
  ] });
}
function JsonView({ value, defaultDepth = 2, labels, invalid, onCopy, className }) {
  const copy = { ...DEFAULT_LABELS2, ...labels };
  const parsed = useMemo(() => parse(value), [value]);
  const [copied, setCopied] = useState(false);
  const [version, setVersion] = useState(0);
  const [depth, setDepth] = useState(defaultDepth);
  const text = parsed.ok ? JSON.stringify(parsed.data, null, 2) : parsed.text;
  const doCopy = async () => {
    try {
      if (onCopy) await onCopy(text);
      else await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  };
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "json-view", className: cn("min-w-0 rounded-xl bg-(--bg-elevated) px-3 py-2", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-1 flex items-center justify-end gap-1 text-xs text-muted-foreground", children: [
      parsed.ok ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("button", { type: "button", onClick: () => {
          setDepth(99);
          setVersion((v) => v + 1);
        }, className: "rounded-md px-1.5 py-0.5 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", children: copy.expandAll }),
        /* @__PURE__ */ jsx("button", { type: "button", onClick: () => {
          setDepth(0);
          setVersion((v) => v + 1);
        }, className: "rounded-md px-1.5 py-0.5 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", children: copy.collapseAll })
      ] }) : null,
      /* @__PURE__ */ jsxs("button", { type: "button", onClick: doCopy, className: "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", children: [
        copied ? /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: "size-3" }) : /* @__PURE__ */ jsx(Copy, { "aria-hidden": true, className: "size-3" }),
        copied ? copy.copied : copy.copy
      ] })
    ] }),
    parsed.ok ? /* @__PURE__ */ jsx("div", { className: "-ml-4 overflow-x-auto font-mono text-[12px] leading-5", children: /* @__PURE__ */ jsx(Node, { value: parsed.data, depth: 0, open: depth }) }, version) : /* @__PURE__ */ jsxs(Fragment, { children: [
      invalid ? /* @__PURE__ */ jsx("p", { className: "mb-1 text-xs text-warning", children: invalid }) : null,
      /* @__PURE__ */ jsx("pre", { className: "m-0 overflow-x-auto whitespace-pre-wrap font-mono text-[12px] leading-5", children: parsed.text })
    ] })
  ] });
}
function AgentReply({
  content = "",
  streaming = false,
  reasoning,
  tools,
  toolsLabels,
  onApprove,
  onReject,
  onApproveAlways,
  questions,
  sources,
  sourcesLabels,
  actions,
  confidence,
  structured,
  footer,
  emptyText,
  renderContent,
  renderReasoning,
  className
}) {
  const [userOpen, setUserOpen] = useState(null);
  const shown = useStreamReveal(content, { active: streaming && !!content });
  const reasoningOpen = userOpen ?? (streaming && !content);
  const showText = Boolean(content) || !streaming && !reasoning && emptyText != null;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-reply", className: cn("min-w-0 space-y-2", className), children: [
    reasoning?.content?.trim() || reasoning?.steps?.length ? /* @__PURE__ */ jsx(
      ThinkingBlock,
      {
        content: reasoning.content,
        isStreaming: Boolean(reasoning.streaming),
        doneLabel: reasoning.doneLabel,
        steps: reasoning.steps,
        labels: reasoning.labels,
        renderContent: renderReasoning,
        open: reasoningOpen,
        onOpenChange: setUserOpen
      }
    ) : null,
    tools && tools.length > 0 ? /* @__PURE__ */ jsx(AgentTimeline, { blocks: tools, labels: toolsLabels, onApprove, onReject, onApproveAlways }) : null,
    showText ? content && structured && !streaming ? /* @__PURE__ */ jsx(JsonView, { value: content, ...structured }) : content ? renderContent ? renderContent(shown, { streaming: streaming && !!content, sources }) : /* @__PURE__ */ jsx("p", { className: "whitespace-pre-wrap text-sm leading-7", children: shown }) : /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: emptyText }) : null,
    questions ? /* @__PURE__ */ jsx("div", { "data-yunui": "agent-reply-questions", children: /* @__PURE__ */ jsx(ApprovalQuestion, { ...questions }) }) : null,
    confidence && confidence.tokens.length > 0 ? /* @__PURE__ */ jsx(TokenConfidence, { ...confidence }) : null,
    footer,
    sources && sources.length > 0 ? /* @__PURE__ */ jsx(ChatSources, { sources, labels: sourcesLabels, leading: actions, "data-testid": "agent-reply-sources" }) : actions ? /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground", children: actions }) : null
  ] });
}
function isEmptyState(value) {
  return typeof value === "object" && value !== null && !React2.isValidElement(value) && "title" in value;
}
function ChatEmptyState({ icon, title, description, suggestions = [], onPick, disabled, groupLabel, testId }) {
  return /* @__PURE__ */ jsx(
    EmptyState,
    {
      className: "py-6",
      icon,
      title,
      description,
      action: suggestions.length > 0 ? /* @__PURE__ */ jsx("div", { className: "flex w-full flex-col items-stretch gap-1.5 sm:items-center", role: "group", "aria-label": groupLabel, "data-testid": testId, children: suggestions.map((text) => /* @__PURE__ */ jsx(
        Button,
        {
          size: "sm",
          variant: "secondary",
          className: "h-auto max-w-full justify-start whitespace-normal py-1.5 text-left sm:justify-center sm:text-center",
          disabled,
          onClick: () => onPick?.(text),
          children: text
        },
        text
      )) }) : void 0
    }
  );
}
function AgentChat({
  header,
  messages,
  children,
  empty,
  composer,
  notices,
  footnote,
  renderContent,
  renderReasoning,
  assistantAvatar,
  jumpToLatestLabel,
  wide = false,
  liftEmpty = true,
  dockClassName,
  editingId: editingControlled,
  onEditingChange,
  className,
  "data-testid": testId
}) {
  const [editingLocal, setEditingLocal] = React2.useState(null);
  const editingId = editingControlled !== void 0 ? editingControlled : editingLocal;
  const setEditing = (id) => {
    setEditingLocal(id);
    onEditingChange?.(id);
  };
  const hasTurns = messages.length > 0 || Boolean(children);
  const emptyNode = isEmptyState(empty) ? /* @__PURE__ */ jsx(ChatEmptyState, { ...empty }) : empty;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-chat", className: cn("flex min-h-0 flex-1 flex-col", className), "data-testid": testId, "data-empty": hasTurns ? void 0 : "", children: [
    header,
    /* @__PURE__ */ jsxs("div", { className: cn("flex min-h-0 flex-1 flex-col", !hasTurns && "justify-center", !hasTurns && liftEmpty && "pb-[6vh]"), children: [
      /* @__PURE__ */ jsx("div", { className: cn("flex min-h-0 flex-col", hasTurns ? "flex-1" : "shrink"), children: /* @__PURE__ */ jsx(
        ChatMessageList,
        {
          jumpToLatestLabel,
          className: "px-4 md:px-6",
          empty: emptyNode ? /* @__PURE__ */ jsx("div", { className: "w-full max-w-xl px-1 py-6", children: emptyNode }) : void 0,
          children: hasTurns ? /* @__PURE__ */ jsxs("div", { className: cn("mx-auto w-full pb-6 pt-2", wide && "max-w-5xl"), "data-chat-column": "", children: [
            messages.map((message) => {
              const { id, role, name, badges, status, attachments, edit, versions, className: messageClass, content, ...reply } = message;
              const versionsNode = versions && versions.count > 1 ? /* @__PURE__ */ jsx(MessageVersions, { ...versions }) : null;
              if (role === "user") {
                const editing = Boolean(edit) && editingId === id;
                const userActions = versionsNode || edit ? /* @__PURE__ */ jsxs(Fragment, { children: [
                  versionsNode,
                  edit ? /* @__PURE__ */ jsx(MessageEditButton, { label: edit.labels?.open ?? "Edit message", disabled: edit.disabled, onClick: () => setEditing(id) }) : null
                ] }) : void 0;
                return /* @__PURE__ */ jsx(ChatMessage, { role: "user", density: "compact", className: messageClass, actions: editing ? void 0 : userActions, children: editing && edit ? /* @__PURE__ */ jsx(
                  MessageEditor,
                  {
                    value: typeof content === "string" ? content : "",
                    labels: edit.labels,
                    onCancel: () => setEditing(null),
                    onSubmit: (text) => {
                      setEditing(null);
                      edit.onSubmit(text);
                    }
                  }
                ) : /* @__PURE__ */ jsxs(Fragment, { children: [
                  attachments,
                  content
                ] }) }, id);
              }
              return /* @__PURE__ */ jsx(
                ChatMessage,
                {
                  role: "assistant",
                  density: "compact",
                  name,
                  avatar: assistantAvatar,
                  className: cn("max-sm:gap-0 max-sm:[&>div:first-child:not(:only-child)]:hidden", messageClass),
                  badges: status || badges ? /* @__PURE__ */ jsxs(Fragment, { children: [
                    status ? /* @__PURE__ */ jsx(AgentRunStatus, { label: status.label, phase: status.phase, active: status.active, elapsed: status.elapsed }) : null,
                    badges
                  ] }) : void 0,
                  children: /* @__PURE__ */ jsx(AgentReply, { ...reply, actions: versionsNode || reply.actions ? /* @__PURE__ */ jsxs(Fragment, { children: [
                    versionsNode,
                    reply.actions
                  ] }) : void 0, content, renderContent: reply.renderContent ?? renderContent, renderReasoning: reply.renderReasoning ?? renderReasoning })
                },
                id
              );
            }),
            children
          ] }) : null
        }
      ) }),
      /* @__PURE__ */ jsx("div", { className: cn("shrink-0 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6", dockClassName), "data-chat-dock": "", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto w-full max-w-[820px]", children: [
        notices,
        /* @__PURE__ */ jsx(ChatComposer, { ...composer }),
        footnote
      ] }) })
    ] })
  ] });
}
function AgentCompare({ columns, children, className, "data-testid": testId }) {
  const wide = columns.length === 3 ? "xl:grid-cols-3" : columns.length >= 4 ? "xl:grid-cols-4" : "";
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-compare", "data-testid": testId, className: cn("space-y-4", className), children: [
    /* @__PURE__ */ jsx("div", { className: cn("grid gap-3 md:grid-cols-2", wide), children: columns.map((column) => /* @__PURE__ */ jsxs(Card, { className: "min-w-0 space-y-3 p-4", "data-testid": column["data-testid"], children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
        column.tag != null ? /* @__PURE__ */ jsx("span", { className: "text-xs font-medium text-muted-foreground", children: column.tag }) : null,
        /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-sm font-medium", children: column.title }),
        column.meta
      ] }),
      column.reply ? /* @__PURE__ */ jsx(AgentReply, { ...column.reply }) : /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground", children: column.placeholder })
    ] }, column.id)) }),
    children
  ] });
}
var CHEVRON = Array.from({ length: 9 }, (_, i) => (i % 3 + Math.abs(Math.floor(i / 3) - 1)) * 90);
var ORBIT_ORDER = [0, 1, 2, 5, 8, 7, 6, 3];
var ORBIT = Array.from({ length: 9 }, (_, i) => {
  const k = ORBIT_ORDER.indexOf(i);
  return k === -1 ? null : k * 110;
});
var PATTERNS = {
  drive: { delays: CHEVRON, duration: 650, round: false },
  dots: { delays: CHEVRON, duration: 650, round: true },
  orbit: { delays: ORBIT, duration: 950, round: false }
};
var defaultFormat = (s) => s < 60 ? `${s.toFixed(1)}s` : `${Math.floor(s / 60)}m ${(s % 60).toFixed(1)}s`;
function useElapsed(startedAt, on) {
  const [mountedAt] = useState(() => Date.now());
  const from = startedAt ?? mountedAt;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(t);
  }, [on]);
  return Math.max(0, (now - from) / 1e3);
}
function AgentLoading({ label, variant = "drive", startedAt, showElapsed = true, formatElapsed = defaultFormat, className, ...props }) {
  const { delays, duration, round } = PATTERNS[variant] ?? PATTERNS.drive;
  const seconds = useElapsed(startedAt, showElapsed);
  return /* @__PURE__ */ jsxs("div", { role: "status", "aria-live": "polite", "data-yunui": "agent-loading", "data-variant": variant, className: cn("flex min-h-8 w-fit max-w-full min-w-0 items-center gap-2 py-1 text-[13px] text-muted-foreground", className), ...props, children: [
    /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "grid size-3.5 shrink-0 grid-cols-[repeat(3,4px)] content-center justify-center gap-px", children: delays.map((delay, i) => /* @__PURE__ */ jsx(
      "span",
      {
        "data-off": delay === null ? "" : void 0,
        className: cn("yunui-pixel-cell size-1 bg-primary", round ? "rounded-full" : "rounded-[1px]"),
        style: delay === null ? void 0 : { "--yunui-pixel-delay": `${delay}ms`, "--yunui-pixel-dur": `${duration}ms` }
      },
      i
    )) }),
    /* @__PURE__ */ jsx(TextShimmer, { text: label, className: "min-w-0 max-w-xl truncate font-medium text-foreground" }),
    showElapsed ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", "data-yunui": "agent-loading-elapsed", className: "shrink-0 font-mono text-[12px] tabular-nums text-muted-foreground", children: formatElapsed(seconds) }) : null
  ] });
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
var DEFAULT_LABELS3 = {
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
  const copy = mergeLabels(DEFAULT_LABELS3, labels);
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
  const activity = busyLabel ?? labels?.working ?? DEFAULT_LABELS3.working;
  const run = (action, instruction) => {
    if (locked || !onAction) return;
    setExpanded(false);
    onAction(action, instruction);
  };
  const submitPrompt = (event) => {
    event.preventDefault();
    const instruction = prompt.trim();
    if (!instruction) return;
    run(labels?.customAction ?? DEFAULT_LABELS3.customAction, instruction);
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
                /* @__PURE__ */ jsx("span", { role: "status", className: "min-w-0 max-w-[min(18rem,calc(100vw-8rem))] whitespace-normal break-words px-2 py-1 text-[11px] leading-snug text-[var(--text-secondary)]", children: state === "error" ? labels?.error ?? DEFAULT_LABELS3.error : labels?.cancelled ?? DEFAULT_LABELS3.cancelled }),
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
  variant = "card",
  className
}) {
  if (variant === "row") {
    return /* @__PURE__ */ jsxs("div", { "data-yunui": "model-manager-row", "data-selected": selected || void 0, className: cn("flex items-center gap-3 py-2 max-sm:flex-wrap", className), children: [
      icon && /* @__PURE__ */ jsx("div", { className: "shrink-0", children: icon }),
      /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5", children: [
          /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-sm", children: name }),
          capabilities && /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center gap-1", children: capabilities.value }),
          nameBadges
        ] }),
        ids && /* @__PURE__ */ jsx("div", { className: "mt-0.5 flex min-w-0 flex-wrap items-center gap-1 text-xs text-muted-foreground", children: ids })
      ] }),
      (selectSlot || actions) && /* @__PURE__ */ jsxs("div", { className: "flex shrink-0 items-center gap-1.5 max-sm:basis-full max-sm:justify-end", children: [
        actions && /* @__PURE__ */ jsx("div", { className: "flex items-center gap-0.5 text-muted-foreground", children: actions }),
        selectSlot
      ] })
    ] });
  }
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
var sizes = {
  sm: "gap-1 px-2 py-1.5 text-xs",
  icon: "p-1.5 [&_svg]:size-5",
  "icon-sm": "p-1.5 [&_svg]:size-4.5",
  "icon-xs": "p-1 [&_svg]:size-4"
};
var buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md p-2 text-sm font-medium transition-colors duration-(--dur-fast) disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  {
    variants: {
      variant: variants,
      // fumadocs use `color` instead of `variant`
      color: variants,
      size: sizes
    }
  }
);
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
  const insideRefs = useMemo(() => [menuRef], []);
  const menuId = `${useId()}-account-menu`;
  const signInLabel = labels?.signIn ?? "Sign in";
  const signOutLabel = labels?.signOut ?? "Sign out";
  const fallbackName = labels?.fallbackName ?? "Account";
  useDismissOnOutside(open, () => setOpen(false), ref, { escape: false, extraRefs: insideRefs });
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
      FloatingPanel,
      {
        id: menuId,
        ref: menuRef,
        anchorRef: ref,
        align: "end",
        role: "menu",
        className: "z-50 w-56 overflow-y-auto rounded-2xl border border-border bg-popover p-1.5 shadow-lg shadow-black/5",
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
var DEFAULT_LABELS4 = {
  questions: (n) => `${n} questions`,
  submit: "Submit",
  submitting: "Grading\u2026",
  retry: "Try again",
  score: (r, t) => `${r} / ${t} correct`,
  correct: "Correct",
  wrong: "Incorrect",
  answerIs: "Answer",
  yourAnswer: "Your answer",
  trueLabel: "True",
  falseLabel: "False",
  shortPlaceholder: "Your answer",
  unanswered: (n) => `${n} unanswered`,
  multiHint: "Select all that apply"
};
var letter = (i) => String.fromCharCode(65 + i);
function QuizCard({ title, intro, questions, answers, onAnswersChange, results, onSubmit, onRetry, submitting, renderText, actions, labels, className }) {
  const L = { ...DEFAULT_LABELS4, ...labels };
  const text = (s) => renderText ? renderText(s) : s;
  const graded = !!results;
  const byId = new Map((results ?? []).map((r) => [r.id, r]));
  const set = (id, v) => onAnswersChange({ ...answers, [id]: v });
  const missing = questions.filter((q) => answers[q.id] === void 0 || answers[q.id] === null || answers[q.id] === "" || Array.isArray(answers[q.id]) && !answers[q.id].length).length;
  const right = (results ?? []).filter((r) => r.correct).length;
  return /* @__PURE__ */ jsxs("section", { className: cn("rounded-2xl border border-border bg-card text-card-foreground", className), "data-yunui": "quiz-card", children: [
    /* @__PURE__ */ jsxs("header", { className: "flex items-center gap-3 border-b border-border px-4 py-3", children: [
      /* @__PURE__ */ jsx(IconTile, { size: 32, children: /* @__PURE__ */ jsx(ClipboardCheck, {}) }),
      /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsx("h3", { className: "truncate text-sm font-semibold", children: title }),
        /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground", children: L.questions(questions.length) })
      ] }),
      graded && /* @__PURE__ */ jsx(Badge, { variant: right === questions.length ? "success" : "outline", className: "shrink-0 tabular-nums", children: L.score(right, questions.length) }),
      actions
    ] }),
    intro != null && /* @__PURE__ */ jsx("div", { className: "px-4 pt-3 text-sm text-muted-foreground", children: intro }),
    /* @__PURE__ */ jsx("ol", { className: "flex flex-col divide-y divide-border", children: questions.map((q, i) => {
      const r = byId.get(q.id);
      const a = answers[q.id];
      const name = `quiz-${q.id}`;
      return /* @__PURE__ */ jsxs("li", { className: "px-4 py-4", "data-state": r ? r.correct ? "correct" : "wrong" : void 0, children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2", children: [
          /* @__PURE__ */ jsxs("span", { className: "mt-0.5 w-5 shrink-0 text-sm font-medium text-muted-foreground tabular-nums", children: [
            i + 1,
            "."
          ] }),
          /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1 text-sm leading-relaxed [&_p]:m-0", children: text(q.prompt) }),
          r && /* @__PURE__ */ jsxs("span", { className: cn("inline-flex shrink-0 items-center gap-1 text-xs font-medium", r.correct ? "text-success" : "text-error"), children: [
            r.correct ? /* @__PURE__ */ jsx(Check, { className: "size-3.5", "aria-hidden": true }) : /* @__PURE__ */ jsx(X, { className: "size-3.5", "aria-hidden": true }),
            r.correct ? L.correct : L.wrong
          ] })
        ] }),
        q.source != null && /* @__PURE__ */ jsx("p", { className: "mt-1 pl-7 text-[11px] text-muted-foreground", children: q.source }),
        /* @__PURE__ */ jsx("div", { className: "mt-3 pl-7", children: q.type === "single" || q.type === "truefalse" ? /* @__PURE__ */ jsx(
          RadioGroup,
          {
            value: a === null || a === void 0 ? "" : String(q.type === "truefalse" ? a ? 1 : 0 : a),
            onValueChange: (v) => set(q.id, q.type === "truefalse" ? v === "1" : Number(v)),
            disabled: graded,
            "aria-label": q.prompt.slice(0, 80),
            className: "gap-1.5",
            children: (q.type === "truefalse" ? [L.trueLabel, L.falseLabel] : q.choices ?? []).map((c, k) => {
              const value = q.type === "truefalse" ? k === 0 ? 1 : 0 : k;
              const chosen = q.type === "truefalse" ? a === (k === 0) : a === k;
              const isAnswer = r?.answer !== void 0 && (q.type === "truefalse" ? r.answer === (k === 0) : r.answer === k);
              return /* @__PURE__ */ jsxs(Option, { id: `${name}-${k}`, chosen, isAnswer: graded && isAnswer, wrongPick: graded && chosen && !isAnswer, mark: q.type === "single" ? letter(k) : void 0, children: [
                /* @__PURE__ */ jsx(RadioGroupItem, { value: String(value), id: `${name}-${k}`, className: "mt-0.5 shrink-0" }),
                /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 [&_p]:m-0", children: q.type === "single" ? text(c) : c })
              ] }, k);
            })
          }
        ) : q.type === "multi" ? /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-1.5", role: "group", "aria-label": `${q.prompt.slice(0, 60)} \xB7 ${L.multiHint}`, children: [
          /* @__PURE__ */ jsx("p", { className: "text-[11px] text-muted-foreground", children: L.multiHint }),
          (q.choices ?? []).map((c, k) => {
            const list = Array.isArray(a) ? a : [];
            const chosen = list.includes(k);
            const isAnswer = Array.isArray(r?.answer) && r.answer.includes(k);
            return /* @__PURE__ */ jsxs(Option, { id: `${name}-${k}`, chosen, isAnswer: graded && isAnswer, wrongPick: graded && chosen && !isAnswer, mark: letter(k), children: [
              /* @__PURE__ */ jsx(Checkbox, { id: `${name}-${k}`, checked: chosen, disabled: graded, onCheckedChange: (on) => set(q.id, on ? [...list, k].sort() : list.filter((x) => x !== k)), className: "mt-0.5 shrink-0" }),
              /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 [&_p]:m-0", children: text(c) })
            ] }, k);
          })
        ] }) : /* @__PURE__ */ jsx(Input, { value: typeof a === "string" ? a : "", onChange: (e) => set(q.id, e.target.value), disabled: graded, placeholder: L.shortPlaceholder, "aria-label": `${i + 1}. ${q.prompt.slice(0, 60)}`, className: "h-9" }) }),
        r && /* @__PURE__ */ jsxs(ResultNote, { correct: r.correct, className: "mt-3 ml-7 text-sm", children: [
          q.type === "short" && r.answer !== void 0 && /* @__PURE__ */ jsxs("p", { className: "text-xs", children: [
            /* @__PURE__ */ jsxs("span", { className: "font-medium", children: [
              L.answerIs,
              "\uFF1A"
            ] }),
            String(r.answer)
          ] }),
          r.feedback && /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground", children: r.feedback }),
          r.explanation && /* @__PURE__ */ jsx("div", { className: "mt-1 text-[13px] leading-relaxed text-foreground/90 [&_p]:m-0", children: text(r.explanation) })
        ] })
      ] }, q.id);
    }) }),
    /* @__PURE__ */ jsxs("footer", { className: "flex items-center justify-end gap-3 border-t border-border px-4 py-3", children: [
      !graded && missing > 0 && /* @__PURE__ */ jsx("span", { className: "mr-auto text-xs text-muted-foreground", children: L.unanswered(missing) }),
      graded ? onRetry && /* @__PURE__ */ jsx(Button, { size: "sm", variant: "secondary", onClick: onRetry, children: L.retry }) : /* @__PURE__ */ jsx(Button, { size: "sm", variant: "primary", onClick: onSubmit, disabled: submitting, children: submitting ? L.submitting : L.submit })
    ] })
  ] });
}
function ResultNote({ correct, className, children }) {
  return /* @__PURE__ */ jsx("div", { className: cn("rounded-lg border px-3 py-2", correct ? "border-success-soft bg-success-soft" : "border-error-soft bg-error-soft", className), children });
}
function Option({ id, chosen, isAnswer, wrongPick, mark, children }) {
  return /* @__PURE__ */ jsxs(
    "label",
    {
      htmlFor: id,
      "data-state": isAnswer ? "answer" : wrongPick ? "wrong" : chosen ? "chosen" : void 0,
      className: cn(
        "flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors",
        "border-border hover:bg-muted/40 has-[:disabled]:cursor-default has-[:disabled]:hover:bg-transparent",
        chosen && "border-foreground/40 bg-muted/40",
        isAnswer && "border-[color:var(--success)] bg-success-soft",
        wrongPick && "border-[color:var(--error)] bg-error-soft"
      ),
      children: [
        mark && /* @__PURE__ */ jsx("span", { className: "mt-px w-4 shrink-0 text-xs font-medium text-muted-foreground", children: mark }),
        children
      ]
    }
  );
}
var KIND_ICON = { note: NotebookPen, pack: BookMarked, quiz: ClipboardCheck, source: Globe };
function ArtifactKindIcon({ kind }) {
  const Icon = KIND_ICON[kind] ?? FileText;
  return /* @__PURE__ */ jsx(Icon, {});
}
function ArtifactKindTile({ kind, size = 36, className }) {
  return /* @__PURE__ */ jsx(IconTile, { size, className, children: /* @__PURE__ */ jsx(ArtifactKindIcon, { kind }) });
}
function ArtifactCard({ title, kind, variant = "card", meta, icon, actions, onOpen, openLabel, className }) {
  const row = variant === "row";
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn("group flex items-center gap-3 rounded-xl text-card-foreground", row ? "px-2 py-2 transition-colors hover:bg-muted/40" : "border border-border bg-card px-3 py-2.5", className),
      "data-yunui": "artifact-card",
      "data-variant": variant,
      children: [
        /* @__PURE__ */ jsx(IconTile, { size: row ? 32 : 36, children: icon ?? (kind ? /* @__PURE__ */ jsx(ArtifactKindIcon, { kind }) : /* @__PURE__ */ jsx(FileText, {})) }),
        onOpen ? /* @__PURE__ */ jsxs("button", { type: "button", onClick: onOpen, "aria-label": openLabel, className: "min-w-0 flex-1 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring", children: [
          /* @__PURE__ */ jsx("span", { className: "block truncate text-sm font-medium", children: title }),
          meta != null && /* @__PURE__ */ jsx("span", { className: "block truncate text-xs text-muted-foreground", children: meta })
        ] }) : /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsx("p", { className: "truncate text-sm font-medium", children: title }),
          meta != null && /* @__PURE__ */ jsx("p", { className: "truncate text-xs text-muted-foreground", children: meta })
        ] }),
        actions != null && /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1", children: actions })
      ]
    }
  );
}
function MistakeCard({ prompt, given, answer, explanation, meta, onResolve, renderText, labels, className }) {
  const text = (s) => renderText ? renderText(s) : s;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "mistake-card", className: cn("flex items-start gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-muted/40", className), children: [
    /* @__PURE__ */ jsx(IconTile, { size: 32, children: /* @__PURE__ */ jsx(ClipboardCheck, {}) }),
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsx("div", { className: "line-clamp-2 text-sm [&_p]:m-0", children: text(prompt) }),
      /* @__PURE__ */ jsxs(ResultNote, { correct: false, className: "mt-1.5 py-1.5 text-xs", children: [
        /* @__PURE__ */ jsxs("span", { className: "font-medium", children: [
          labels?.given ?? "Your answer",
          "\uFF1A"
        ] }),
        given ? text(given) : labels?.noAnswer ?? "(no answer)"
      ] }),
      /* @__PURE__ */ jsxs(ResultNote, { correct: true, className: "mt-1 py-1.5 text-xs", children: [
        /* @__PURE__ */ jsxs("span", { className: "font-medium", children: [
          labels?.answer ?? "Answer",
          "\uFF1A"
        ] }),
        text(answer),
        explanation && /* @__PURE__ */ jsx("div", { className: "mt-1 text-foreground/90 [&_p]:m-0", children: text(explanation) })
      ] }),
      meta != null && /* @__PURE__ */ jsx("p", { className: "mt-1 text-[11px] text-muted-foreground", children: meta })
    ] }),
    onResolve && /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        "aria-label": labels?.resolve ?? "I know this now",
        title: labels?.resolve ?? "I know this now",
        onClick: onResolve,
        className: "shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        children: /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: "size-4" })
      }
    )
  ] });
}
function ModelUsageRow({ icon, name, detail, calls, tokens, usd, share, formatTokens, formatCost, labels, className }) {
  const parts = [
    calls != null ? labels?.calls ? labels.calls(calls) : `${calls.toLocaleString()} ${calls === 1 ? "call" : "calls"}` : null,
    tokens != null ? labels?.tokens ? labels.tokens(tokens) : `${(formatTokens ?? formatTokenCount)(tokens)} tokens` : null,
    usd !== void 0 ? (formatCost ?? ((v) => formatCostUsd(v, 2)))(usd) : null
  ].filter((x) => x != null);
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "model-usage-row", className: cn("min-w-0", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2.5 text-sm", children: [
      icon != null && /* @__PURE__ */ jsx("span", { className: "shrink-0", children: icon }),
      /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1 truncate max-sm:whitespace-normal", children: [
        /* @__PURE__ */ jsx("span", { className: "max-sm:block max-sm:truncate", children: name }),
        detail != null && /* @__PURE__ */ jsx("span", { className: "ml-1.5 text-xs text-muted-foreground max-sm:ml-0 max-sm:block max-sm:leading-4", children: detail })
      ] }),
      /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: parts.join(" \xB7 ") })
    ] }),
    share != null && /* @__PURE__ */ jsx("div", { className: cn("mt-1 h-1 overflow-hidden rounded-full bg-muted", icon != null && "ml-[calc(1.25rem+0.625rem)]"), children: /* @__PURE__ */ jsx("div", { role: "presentation", className: "h-full rounded-full bg-primary/60", style: { width: `${Math.max(0, Math.min(100, share))}%` } }) })
  ] });
}
function MemoryItem({ value, title, kind, meta, onForget, forgetLabel, className }) {
  const quiet = [kind, title, meta].filter((x) => x != null && x !== "" && x !== false);
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "memory-item", className: cn("group/memory flex items-center gap-3 py-3 text-sm", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsx("div", { className: "leading-6 break-words", children: value }),
      quiet.length > 0 && /* @__PURE__ */ jsx("p", { className: "mt-0.5 text-xs leading-5 text-muted-foreground break-words", children: quiet.map((x, i) => /* @__PURE__ */ jsxs(React2.Fragment, { children: [
        i > 0 && /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: " \xB7 " }),
        x
      ] }, i)) })
    ] }),
    onForget && /* @__PURE__ */ jsx(
      IconButton,
      {
        label: forgetLabel ?? "Forget",
        icon: /* @__PURE__ */ jsx(Trash2, { className: "size-4" }),
        onClick: onForget,
        className: "size-8 shrink-0 p-0 grid place-items-center text-muted-foreground hover:bg-error-soft hover:text-error [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/memory:opacity-100 [@media(hover:hover)]:group-focus-within/memory:opacity-100 focus-visible:opacity-100"
      }
    )
  ] });
}
function MemoryList({ children, empty, ariaLabel, className }) {
  const items = React2.Children.toArray(children);
  if (!items.length) return empty != null ? /* @__PURE__ */ jsx("div", { "data-yunui": "memory-list-empty", className: "py-3 text-sm text-muted-foreground", children: empty }) : null;
  return /* @__PURE__ */ jsx("ul", { "data-yunui": "memory-list", "aria-label": ariaLabel, className: cn("divide-y divide-border", className), children: items.map((c, i) => /* @__PURE__ */ jsx("li", { children: c }, React2.isValidElement(c) && c.key != null ? c.key : i)) });
}
function MemoryGroup({ label, children, className }) {
  const id = React2.useId();
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "memory-group", "aria-labelledby": id, className: cn("pt-4 first:pt-3.5", className), children: [
    /* @__PURE__ */ jsx("h4", { id, className: "text-xs font-medium text-muted-foreground", children: label }),
    /* @__PURE__ */ jsx(MemoryList, { children })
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

export { AccountMenu, AgentChat, AgentCompare, AgentJobCard, AgentLoading, AgentReply, AgentRunStatus, AgentTimeline, ApprovalQuestion, ArtifactCard, ArtifactKindIcon, ArtifactKindTile, DiffTable, JsonView, MemoryGroup, MemoryItem, MemoryList, MistakeCard, ModelManagerCard, ModelTypeIcon, ModelUsageRow, ProviderIconImg, QuizCard, SelectionActions, ThinkingBlock, ToolCall, ToolCallGroup, buttonVariants };
//# sourceMappingURL=ai.js.map
//# sourceMappingURL=ai.js.map