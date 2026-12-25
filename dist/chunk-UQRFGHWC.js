"use client";
import { TextShimmer } from './chunk-DVUTJGAM.js';
import { Badge } from './chunk-SP7DUSTN.js';
import { Button } from './chunk-EYNCFHRI.js';
import { cn } from './chunk-HB7CGNBN.js';
import { useId, useState } from 'react';
import { Loader2, Check, CircleAlert, X, Clock3, Sparkles, ChevronDown, FileText, Terminal, Pencil, Wrench, Image, Globe, Search } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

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
  const [userOpen, setUserOpen] = useState(null);
  const controlled = controlledOpen !== void 0;
  const open = controlled ? controlledOpen : userOpen ?? defaultOpen;
  const canToggle = !controlled || Boolean(onToggleRow);
  const toggle = () => {
    if (!canToggle) return;
    const next = !open;
    if (!controlled) setUserOpen(next);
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
          className: "group flex min-h-7 w-full min-w-0 items-center gap-2 rounded-lg px-2 text-left transition-colors hover:bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-default",
          children: [
            block.iconNode != null ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex shrink-0 items-center justify-center", children: block.iconNode }) : /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, size: 14, className: "shrink-0 text-muted-foreground" }),
            /* @__PURE__ */ jsx("span", { className: "shrink-0 text-[13px] font-medium text-foreground", children: block.verb }),
            block.summary || block.command ? /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-[12.5px] text-muted-foreground", children: block.summary ?? block.command }) : null,
            approval?.decision ? /* @__PURE__ */ jsx("span", { "data-decision": approval.decision, className: cn("shrink-0 text-xs", approval.decision === "approved" ? "text-muted-foreground" : "text-error"), children: approval.decidedLabel ?? approval.decision }) : null,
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
      approval?.argsText ? /* @__PURE__ */ jsx("pre", { tabIndex: 0, role: "region", "aria-label": `${block.verb}: ${block.summary ?? block.command ?? ""}`, className: "mb-2 max-h-60 w-fit max-w-full overflow-auto whitespace-pre-wrap rounded-md bg-muted/60 px-2 py-1 font-mono text-[11.5px] text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring", children: approval.argsText }) : null,
      pending && approval ? /* @__PURE__ */ jsxs("div", { className: "mb-1 flex flex-wrap items-center gap-1", children: [
        /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "primary", disabled: approval.disabled || approval.busy || !onApprove, onClick: () => {
          if (!approval.disabled && !approval.busy) onApprove?.(approvalId);
        }, children: approval.allowLabel }),
        approval.alwaysLabel && onApproveAlways ? /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "ghost", disabled: approval.disabled || approval.busy, onClick: () => {
          if (!approval.disabled && !approval.busy) onApproveAlways(approvalId);
        }, children: approval.alwaysLabel }) : null,
        /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "ghost", disabled: approval.disabled || approval.busy || !onReject, onClick: () => {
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
        className: "flex min-h-7 w-full min-w-0 items-center gap-2 rounded-lg px-2 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-default",
        children: [
          statusIcon(block.status),
          /* @__PURE__ */ jsx("span", { className: "sr-only", children: statusText(block.status, labels) }),
          /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate text-[13px] text-foreground", children: block.label }),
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
    !block.decision ? /* @__PURE__ */ jsxs("div", { className: "ml-6 mt-2 flex flex-wrap items-center gap-1", children: [
      /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "primary", disabled: block.disabled || block.busy || !onApprove, onClick: () => {
        if (!block.disabled && !block.busy) onApprove?.(block.id);
      }, children: block.allowLabel }),
      block.alwaysLabel && onApproveAlways ? /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "ghost", disabled: block.disabled || block.busy, onClick: () => {
        if (!block.disabled && !block.busy) onApproveAlways(block.id);
      }, children: block.alwaysLabel }) : null,
      /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "ghost", disabled: block.disabled || block.busy || !onReject, onClick: () => {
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
  const showSummary = controlled || !defaultOpen || active || visible.length > 1 || visible[0].kind !== "tool";
  return /* @__PURE__ */ jsxs("div", { className: cn("flex min-w-0 flex-col", className), "data-yunui": "agent-timeline", children: [
    showSummary ? /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        disabled: !canToggle,
        "aria-expanded": isOpen,
        "aria-controls": contentId,
        onClick: requestOpen,
        className: "flex min-h-7 w-fit max-w-full items-center gap-2 rounded-lg px-2 text-left text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-default",
        children: [
          /* @__PURE__ */ jsx(Sparkles, { "aria-hidden": true, className: cn("h-3.5 w-3.5 shrink-0", active ? "text-primary" : "text-muted-foreground") }),
          active ? /* @__PURE__ */ jsx(TextShimmer, { text: summary, active: true, "data-agent-timeline-active": "true", className: "min-w-0 flex-1 truncate" }) : /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: summary }),
          /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": true, size: 14, className: cn("shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180") })
        ]
      }
    ) : null,
    /* @__PURE__ */ jsx(Collapse, { open: isOpen, id: contentId, children: /* @__PURE__ */ jsx("div", { className: "mt-0.5 flex min-w-0 flex-col gap-0.5", children: visible.map((block, index) => {
      if (block.kind === "reasoning") return /* @__PURE__ */ jsx(ReasoningRow, { block, labels: labels ?? {}, onToggleRow, renderContent }, block.id);
      if (block.kind === "tool") return /* @__PURE__ */ jsx(ToolRow, { block, labels: labels ?? {}, onToggleRow, onToggleDiff, onApprove, onApproveAlways, onReject }, block.id);
      if (block.kind === "task") return /* @__PURE__ */ jsx(TaskRow, { block, labels: labels ?? {}, onToggleRow }, block.id);
      return /* @__PURE__ */ jsx(ApprovalRow, { block, isLast: index === visible.length - 1, onApprove, onApproveAlways, onReject, labels }, block.id);
    }) }) })
  ] });
}

export { AgentTimeline, statusIcon, statusText };
//# sourceMappingURL=chunk-UQRFGHWC.js.map
//# sourceMappingURL=chunk-UQRFGHWC.js.map