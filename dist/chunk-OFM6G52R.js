"use client";
import { ScrollPre } from './chunk-VF7GQNAY.js';
import { stateMark, AgentRowLine, AgentDisclosure, AgentStatus, agentIndent, onAnswerKey, Fit, agentMonoClass, AgentDecision } from './chunk-NL4TEC7N.js';
import { CodeLines } from './chunk-ECTTVZWY.js';
import { RevealedText } from './chunk-7IMUBBTO.js';
import { Button } from './chunk-K6PFEHVC.js';
import { Unchanged } from './chunk-SPWF3RB2.js';
import { TextAction } from './chunk-NKHVPDMY.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useId, useState, useRef, useLayoutEffect, useCallback } from 'react';
import { Brain, FileText, Terminal, Pencil, Wrench, Image, Globe, Search } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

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
  think: Brain,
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
var rowState = (status) => status === "error" ? "failed" : status;
function statusIcon(status) {
  return stateMark(rowState(status));
}
function statusText(status, labels) {
  if (status === "warning") return labels.warning ?? "Done with warnings";
  if (status === "waiting") return labels.waiting ?? "Waiting for approval";
  if (status === "done") return labels.completed ?? "Completed";
  if (status === "failed") return labels.failed ?? "Failed";
  if (status === "cancelled") return labels.cancelled ?? "Cancelled";
  if (status === "error") return labels.error ?? labels.failed ?? "Failed";
  if (status === "pending") return labels.pending ?? "Pending";
  if (status === "paused") return labels.paused ?? "Paused";
  return labels.running ?? "Running";
}
var LINE_KIND = { add: "add", del: "remove", context: "context" };
function diffLines(lines) {
  return lines.map((line) => ({
    key: line.id,
    kind: LINE_KIND[line.tone],
    content: line.tone === "context" ? line.text : line.text.replace(line.tone === "add" ? /^\+ ?/ : /^[-−] ?/, "")
  }));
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
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-timeline-reasoning-disclosure", className: "min-w-0", children: [
    /* @__PURE__ */ jsx(
      AgentRowLine,
      {
        mark: /* @__PURE__ */ jsx(Brain, { "aria-hidden": true, className: "size-3.5" }),
        title: block.label,
        live: block.active,
        titleProps: block.active ? { "data-agent-timeline-active": "true" } : void 0,
        status: block.active ? /* @__PURE__ */ jsx(AgentStatus, { state: "running", label: labels.running ?? "Running" }) : null,
        open: expandable ? disclosure.open : void 0,
        disabled: !expandable || !disclosure.canToggle,
        "aria-expanded": expandable ? disclosure.open : void 0,
        "aria-controls": expandable ? title : void 0,
        onClick: disclosure.toggle
      }
    ),
    expandable ? /* @__PURE__ */ jsx(AgentDisclosure, { id: title, open: disclosure.open, children: /* @__PURE__ */ jsx("div", { "data-yunui": "agent-timeline-reasoning-content", className: cn("py-1 pr-2 text-ui leading-relaxed text-muted-foreground", agentIndent(true)), children: renderContent ? renderContent(block.content) : /* @__PURE__ */ jsx("div", { className: "whitespace-pre-wrap", children: block.content }) }) }) : null
  ] });
}
var DECISION_WORDS = { approved: "Approved", rejected: "Denied", expired: "Expired", timedout: "Timed out", failed: "Failed" };
var LAPSED = {
  expired: { mark: "pending", detail: "expiredDetail", words: "Expired \xB7 nobody answered in time", on: "askAgain", action: "Ask again" },
  timedout: { mark: "paused", detail: "timedoutDetail", words: "Timed out \xB7 the agent went on without it", on: "resume", action: "Resume" },
  failed: { mark: "failed", detail: "failedDetail", words: "Failed \xB7 it did not go through", on: "retry", action: "Retry" }
};
var lapsedOf = (decision) => decision === "expired" || decision === "timedout" || decision === "failed" ? decision : void 0;
function Decision({ decision, label, labels }) {
  const words = label ?? labels[decision] ?? DECISION_WORDS[decision];
  return /* @__PURE__ */ jsx("span", { "data-decision": decision, title: words, className: cn("flex min-w-0 shrink-[100000] items-center text-xs", decision === "rejected" ? "text-soft" : "text-muted-foreground"), children: /* @__PURE__ */ jsx(Fit, { children: words }) });
}
function Expired({ state, id, label, askedAt, labels, onAskAgain }) {
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-approval-expired", "data-state": state, className: "flex min-w-0 flex-wrap items-center justify-between gap-2", children: [
    /* @__PURE__ */ jsxs("p", { className: "m-0 min-w-0 text-xs text-muted-foreground", children: [
      label ?? labels[LAPSED[state].detail] ?? LAPSED[state].words,
      askedAt ? ` \xB7 ${(labels.askedAt?.(askedAt) ?? `Asked ${askedAt}`).replace(/ /g, "\xA0")}` : null
    ] }),
    onAskAgain ? /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "secondary", onClick: () => onAskAgain(id), children: labels[LAPSED[state].on] ?? LAPSED[state].action }) : null
  ] });
}
var queueText = (queue, labels) => queue && queue.total > 1 ? labels.queue?.(queue.current, queue.total) ?? `${queue.current} of ${queue.total}` : void 0;
function ToolRow({ block, labels, onToggleRow, onToggleDiff, onApprove, onApproveAlways, onReject, onAnswer, onAskAgain }) {
  const approval = block.approval;
  const waiting = block.status === "waiting";
  const pending = Boolean(approval && !approval.decision);
  const expired = lapsedOf(approval?.decision);
  const approvalId = approval?.id ?? block.id;
  const instanceId = useId();
  const content = Boolean(block.command || block.output || block.outputContent != null || block.details?.length || block.files?.length || approval);
  const expandable = pending || (block.expandable ?? content);
  const counted = Boolean(block.additions || block.deletions);
  const endOfRow = block.tags != null || counted;
  const words = block.statusText;
  const disclosure = useDisclosure({ id: block.id, open: block.open, defaultOpen: block.defaultOpen ?? (pending || expired ? true : void 0), onToggleRow });
  const [openDiff, setOpenDiff] = useState(null);
  const Icon = ICONS[block.icon ?? "tool"];
  const open = pending || disclosure.open;
  const detailId = `${instanceId}-tool-${domIdPart(block.id)}`;
  const summary = block.summary ?? block.command;
  const outputName = labels.toolOutput?.(block.verb) ?? `${block.verb} output`;
  const fileChip = "inline-flex h-6 max-w-full items-center gap-2 rounded-full bg-muted px-2.5 font-mono text-2xs font-normal text-soft";
  return /* @__PURE__ */ jsxs("div", { className: cn("min-w-0", endOfRow && "@container/tool", block.indent && "ml-5"), "data-yunui": "agent-tool-row", onKeyDown: pending ? onAnswerKey : void 0, children: [
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-1", children: [
      /* @__PURE__ */ jsx(
        AgentRowLine,
        {
          as: pending ? "div" : "button",
          mark: /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex", children: block.iconNode ?? /* @__PURE__ */ jsx(Icon, { className: "size-3.5" }) }),
          titleClassName: pending || waiting ? "whitespace-normal! break-words leading-5" : void 0,
          title: block.verb,
          live: block.status === "running" && !pending,
          marked: pending || waiting,
          note: summary ? /* @__PURE__ */ jsx(RevealedText, { children: summary }) : void 0,
          status: /* @__PURE__ */ jsxs(Fragment, { children: [
            approval?.decision ? /* @__PURE__ */ jsx(Decision, { decision: approval.decision, label: expired ? void 0 : approval.decidedLabel, labels }) : null,
            pending ? /* @__PURE__ */ jsx(AgentStatus, { state: "waiting", label: labels.waiting ?? "Waiting for approval" }) : approval?.decision === "rejected" || expired ? /* @__PURE__ */ jsx("span", { className: "sr-only", children: statusText(block.status, labels) }) : words && (block.status === "done" || block.status === "running") ? /* @__PURE__ */ jsx(Fit, { className: "shrink-[100000] text-xs text-muted-foreground", children: words }) : /* @__PURE__ */ jsx(AgentStatus, { state: rowState(block.status), marked: counted && block.status === "done", label: words ?? statusText(block.status, labels) })
          ] }),
          meta: pending ? queueText(approval?.queue, labels) : endOfRow ? /* @__PURE__ */ jsxs(Fragment, { children: [
            block.tags,
            counted ? /* @__PURE__ */ jsxs("span", { "data-line-counts": true, className: "shrink-0", children: [
              block.additions ? /* @__PURE__ */ jsxs("span", { className: "text-success", children: [
                "+",
                block.additions
              ] }) : null,
              block.deletions ? /* @__PURE__ */ jsxs("span", { className: "ml-1 text-error", children: [
                "\u2212",
                block.deletions
              ] }) : null
            ] }) : null,
            block.duration ? /* @__PURE__ */ jsx("span", { className: "shrink-0", children: block.duration }) : null
          ] }) : block.duration,
          metaClassName: !pending && endOfRow ? "flex max-w-[60%] items-center gap-2 overflow-hidden @max-[30rem]/tool:max-w-full @max-[30rem]/tool:basis-full @max-[30rem]/tool:pl-[1.375rem]" : void 0,
          className: !pending && endOfRow ? "@max-[30rem]/tool:flex-wrap @max-[30rem]/tool:gap-y-0" : void 0,
          open: expandable && !pending ? disclosure.open : void 0,
          disabled: !expandable || !disclosure.canToggle,
          "aria-expanded": expandable && !pending ? disclosure.open : void 0,
          "aria-controls": content && expandable && !pending ? detailId : void 0,
          onClick: disclosure.toggle
        }
      ),
      block.action != null ? /* @__PURE__ */ jsx("div", { "data-yunui": "agent-tool-row-action", className: "flex shrink-0 items-center", children: block.action }) : null
    ] }),
    content && expandable ? /* @__PURE__ */ jsx(AgentDisclosure, { id: detailId, open, children: /* @__PURE__ */ jsxs("div", { className: cn("flex min-w-0 flex-col gap-2 pb-2 pr-2 pt-1", agentIndent(true)), children: [
      approval?.message != null ? /* @__PURE__ */ jsx("p", { className: "m-0 text-ui text-muted-foreground", children: approval.message }) : null,
      approval?.argsText ? /* @__PURE__ */ jsx(ScrollPre, { role: "region", "aria-label": `${block.verb}: ${summary ?? ""}`, className: agentMonoClass, children: /* @__PURE__ */ jsx(RevealedText, { children: approval.argsText }) }) : null,
      approval?.content,
      pending && approval?.expiresIn != null ? /* @__PURE__ */ jsx("p", { className: "m-0 text-xs tabular-nums text-muted-foreground", children: approval.expiresIn }) : null,
      expired && approval ? /* @__PURE__ */ jsx(Expired, { state: expired, id: approvalId, label: approval.decidedLabel, askedAt: approval.askedAt, labels, onAskAgain }) : null,
      pending && approval ? /* @__PURE__ */ jsx(
        AgentDecision,
        {
          allowLabel: approval.allowLabel,
          alwaysLabel: approval.alwaysLabel,
          denyLabel: approval.denyLabel,
          onAllow: onApprove && (() => onApprove(approvalId)),
          onAlways: onApproveAlways && (() => onApproveAlways(approvalId)),
          onDeny: onReject && (() => onReject(approvalId)),
          answers: approval.answers,
          onAnswer: onAnswer && ((answerId) => onAnswer(approvalId, answerId)),
          attributes: approval.answerAttributes,
          busy: approval.busy,
          disabled: approval.disabled,
          busyLabel: labels.waitingForHost ?? "Waiting for host\u2026",
          choice: approval.choice,
          keyHints: approval.keyHints
        }
      ) : null,
      block.command ? /* @__PURE__ */ jsxs("div", { className: "break-all font-mono text-xs text-soft", children: [
        "$ ",
        block.command
      ] }) : null,
      block.outputContent != null ? /* @__PURE__ */ jsx("div", { role: "region", "aria-label": outputName, className: "min-w-0", children: block.outputContent }) : block.output ? /* @__PURE__ */ jsx(ScrollPre, { role: "region", "aria-label": outputName, className: agentMonoClass, children: block.output }) : null,
      block.details?.length ? /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-1", children: block.details.map((detail) => /* @__PURE__ */ jsx("div", { className: cn("flex items-baseline justify-between gap-3 text-xs", toneClass(detail.tone ?? "context"), detail.mono && "font-mono"), children: /* @__PURE__ */ jsx("span", { className: "min-w-0 whitespace-pre-wrap break-words", children: detail.text }) }, detail.id)) }) : null,
      block.files?.length ? /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-1.5", children: block.files.map((file, fileIndex) => {
        const fileOpen = openDiff === file.id;
        const canShowLines = Boolean(file.lines?.length || onToggleDiff);
        const diffId = `${instanceId}-diff-${fileIndex}-${domIdPart(file.id)}`;
        const chip = /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", title: file.file, children: file.file }),
          /* @__PURE__ */ jsxs("span", { className: "shrink-0 text-success tabular-nums", children: [
            "+",
            file.additions
          ] }),
          file.deletions ? /* @__PURE__ */ jsxs("span", { className: "shrink-0 text-error tabular-nums", children: [
            "\u2212",
            file.deletions
          ] }) : null
        ] });
        return /* @__PURE__ */ jsxs("span", { className: "min-w-0 max-w-full", children: [
          canShowLines ? /* @__PURE__ */ jsx(TextAction, { "aria-expanded": fileOpen, "aria-controls": file.lines?.length ? diffId : void 0, "aria-label": labels.showDiff?.(file.file) ?? `Show diff for ${file.file}`, onClick: () => {
            const next = fileOpen ? null : file.id;
            setOpenDiff(next);
            onToggleDiff?.(file.id, next !== null);
          }, className: cn(fileChip, "shrink hover:bg-selected"), children: chip }) : /* @__PURE__ */ jsx("span", { className: fileChip, children: chip }),
          file.lines?.length ? /* @__PURE__ */ jsx(AgentDisclosure, { open: fileOpen, id: diffId, children: /* @__PURE__ */ jsx(ScrollPre, { "aria-label": file.file, className: "m-0 mt-1 max-h-48 min-w-0 overflow-auto rounded-xl bg-muted-soft px-3 py-2 text-xs leading-5 focus-ring-inset", children: /* @__PURE__ */ jsx(CodeLines, { lines: diffLines(file.lines), marks: { add: labels.addedLine ?? "Added:", remove: labels.removedLine ?? "Removed:", highlight: "" } }) }) }) : null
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
  const running = block.status === "running";
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-task-row", className: "min-w-0", children: [
    /* @__PURE__ */ jsx(
      AgentRowLine,
      {
        mark: block.wrap ? /* @__PURE__ */ jsx("span", { className: "flex h-5 items-center", children: statusIcon(block.status) }) : statusIcon(block.status),
        title: block.wrap ? /* @__PURE__ */ jsx(Fragment, { children: block.label }) : block.label,
        titleClassName: block.wrap ? "whitespace-normal! break-words leading-5" : void 0,
        className: block.wrap ? "items-start" : void 0,
        live: running,
        status: /* @__PURE__ */ jsx(AgentStatus, { marked: true, state: rowState(block.status), label: statusText(block.status, labels) }),
        meta: block.amount != null || block.step !== void 0 && running ? /* @__PURE__ */ jsxs(Fragment, { children: [
          block.amount,
          block.step !== void 0 && running ? /* @__PURE__ */ jsx("span", { className: block.amount != null ? "ml-2 font-mono" : "font-mono", children: block.step }) : null
        ] }) : void 0,
        open: expandable ? disclosure.open : void 0,
        disabled: !expandable || !disclosure.canToggle,
        "aria-expanded": expandable ? disclosure.open : void 0,
        "aria-controls": expandable ? detailId : void 0,
        onClick: disclosure.toggle
      }
    ),
    expandable ? /* @__PURE__ */ jsx(AgentDisclosure, { id: detailId, open: disclosure.open, children: /* @__PURE__ */ jsx("div", { className: cn("pb-2 pr-2 pt-1", agentIndent(true)), children: block.details?.map((detail) => /* @__PURE__ */ jsxs("div", { className: "flex items-baseline justify-between gap-3 py-0.5 text-xs", children: [
      /* @__PURE__ */ jsx("span", { className: "min-w-0 break-words text-muted-foreground", children: detail.label }),
      detail.meta != null ? /* @__PURE__ */ jsx("span", { className: "shrink-0 tabular-nums text-muted-foreground", children: detail.meta }) : null
    ] }, detail.id)) }) }) : null
  ] });
}
function ApprovalRow({ block, isLast, onApprove, onApproveAlways, onReject, onAnswer, onAskAgain, labels }) {
  const expired = lapsedOf(block.decision);
  return (
    // Focusable so a press on its text puts the number keys in reach.
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 rounded-xl focus-ring-inset", role: "group", "aria-label": block.title, tabIndex: block.decision ? void 0 : -1, onKeyDown: block.decision ? void 0 : onAnswerKey, "data-yunui": "agent-approval-row", "data-last": isLast || void 0, "aria-busy": block.busy || void 0, children: [
      /* @__PURE__ */ jsx(
        AgentRowLine,
        {
          as: "div",
          mark: stateMark(block.decision === "approved" ? "done" : block.decision === "rejected" ? "cancelled" : expired ? LAPSED[expired].mark : "waiting"),
          title: block.title,
          titleClassName: "whitespace-normal! break-words leading-5",
          marked: !block.decision,
          note: block.verb ? /* @__PURE__ */ jsx("span", { className: "font-mono text-xs", children: /* @__PURE__ */ jsx(RevealedText, { children: block.verb }) }) : void 0,
          status: expired ? null : block.decision ? /* @__PURE__ */ jsx(Decision, { decision: block.decision, label: block.decidedLabel, labels: labels ?? {} }) : /* @__PURE__ */ jsx(AgentStatus, { marked: true, state: "waiting", label: labels?.waiting ?? "Waiting for approval" }),
          meta: block.decision ? void 0 : queueText(block.queue, labels ?? {})
        }
      ),
      block.message != null || block.argsText || block.content != null || !block.decision || expired ? /* @__PURE__ */ jsxs("div", { className: cn("flex min-w-0 flex-col gap-2 pb-2 pr-2", agentIndent(true)), children: [
        block.message != null ? /* @__PURE__ */ jsx("p", { className: "m-0 text-ui text-muted-foreground", children: block.message }) : null,
        block.argsText ? /* @__PURE__ */ jsx(ScrollPre, { role: "region", "aria-label": block.verb ? `${block.title}: ${block.verb}` : block.title, className: cn(agentMonoClass, "max-h-40"), children: /* @__PURE__ */ jsx(RevealedText, { children: block.argsText }) }) : null,
        block.content,
        !block.decision && block.expiresIn != null ? /* @__PURE__ */ jsx("p", { className: "m-0 text-xs tabular-nums text-muted-foreground", children: block.expiresIn }) : null,
        expired ? /* @__PURE__ */ jsx(Expired, { state: expired, id: block.id, label: block.decidedLabel, askedAt: block.askedAt, labels: labels ?? {}, onAskAgain }) : null,
        !block.decision ? /* @__PURE__ */ jsx(
          AgentDecision,
          {
            allowLabel: block.allowLabel,
            alwaysLabel: block.alwaysLabel,
            denyLabel: block.denyLabel,
            onAllow: onApprove && (() => onApprove(block.id)),
            onAlways: onApproveAlways && (() => onApproveAlways(block.id)),
            onDeny: onReject && (() => onReject(block.id)),
            answers: block.answers,
            onAnswer: onAnswer && ((answerId) => onAnswer(block.id, answerId)),
            attributes: block.answerAttributes,
            busy: block.busy,
            disabled: block.disabled,
            busyLabel: labels?.waitingForHost ?? "Waiting for host\u2026",
            choice: block.choice,
            keyHints: block.keyHints
          }
        ) : null
      ] }) : null
    ] })
  );
}
function useLatest(handler) {
  const latest = useRef(handler);
  useLayoutEffect(() => {
    latest.current = handler;
  });
  const stable = useCallback((...args) => latest.current?.(...args), []);
  return handler ? stable : void 0;
}
function said(block, labels) {
  if (!labels) return null;
  const request = block.kind === "approval" ? block : block.kind === "tool" && "approval" in block ? block.approval : void 0;
  return [
    block.kind === "tool" ? labels.toolOutput?.(block.verb) : null,
    block.kind === "tool" ? block.files?.map((file) => labels.showDiff?.(file.file)) : null,
    request?.queue ? labels.queue?.(request.queue.current, request.queue.total) : null,
    request?.askedAt ? labels.askedAt?.(request.askedAt) : null
  ];
}
function AgentTimeline({
  blocks,
  renderContent,
  onApprove: approve,
  onApproveAlways: approveAlways,
  onReject: reject,
  onAnswer: answer,
  onAskAgain: askAgain,
  labels,
  open,
  defaultOpen = true,
  onOpenChange,
  onToggleRow: toggleRow,
  onToggleDiff: toggleDiff,
  active = false,
  className
}) {
  const contentId = `${useId()}-timeline-content`;
  const onApprove = useLatest(approve);
  const onApproveAlways = useLatest(approveAlways);
  const onReject = useLatest(reject);
  const onAnswer = useLatest(answer);
  const onAskAgain = useLatest(askAgain);
  const onToggleRow = useLatest(toggleRow);
  const onToggleDiff = useLatest(toggleDiff);
  const offered = [approve, approveAlways, reject, answer, askAgain, toggleRow, toggleDiff].map(Boolean);
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const controlled = open !== void 0;
  const waits = blocks.some((block) => block.kind === "approval" ? !block.decision : block.kind === "tool" && "approval" in block && Boolean(block.approval && !block.approval.decision));
  const isOpen = waits || (controlled ? open : internalOpen);
  const canToggle = !waits && (!controlled || Boolean(onOpenChange));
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
  const words = Object.fromEntries(Object.entries(labels ?? {}).filter(([, label]) => typeof label !== "function"));
  const requestOpen = () => {
    if (!canToggle) return;
    const next = !isOpen;
    if (!controlled) setInternalOpen(next);
    onOpenChange?.(next);
  };
  const showSummary = controlled || !defaultOpen || active || visible.length > 1 || !["tool", "approval"].includes(visible[0].kind);
  return /* @__PURE__ */ jsxs("div", { className: cn("flex min-w-0 flex-col", className), "data-yunui": "agent-timeline", children: [
    showSummary ? /* @__PURE__ */ jsx(
      AgentRowLine,
      {
        title: summary,
        live: active,
        titleProps: active ? { "data-agent-timeline-active": "true" } : void 0,
        open: waits ? void 0 : isOpen,
        disabled: !canToggle,
        "aria-expanded": waits ? void 0 : isOpen,
        "aria-controls": waits ? void 0 : contentId,
        onClick: requestOpen
      }
    ) : null,
    /* @__PURE__ */ jsx(AgentDisclosure, { open: isOpen, id: contentId, children: /* @__PURE__ */ jsx("div", { className: cn("flex min-w-0 flex-col", showSummary && "pl-[1.375rem]"), children: visible.map((block, index) => {
      const isLast = block.kind === "approval" && index === visible.length - 1;
      const row = () => {
        if (block.kind === "reasoning") return /* @__PURE__ */ jsx(ReasoningRow, { block, labels: labels ?? {}, onToggleRow, renderContent });
        if (block.kind === "tool") return /* @__PURE__ */ jsx(ToolRow, { block, labels: labels ?? {}, onToggleRow, onToggleDiff, onApprove, onApproveAlways, onReject, onAnswer, onAskAgain });
        if (block.kind === "task") return /* @__PURE__ */ jsx(TaskRow, { block, labels: labels ?? {}, onToggleRow });
        return /* @__PURE__ */ jsx(ApprovalRow, { block, isLast, onApprove, onApproveAlways, onReject, onAnswer, onAskAgain, labels });
      };
      return /* @__PURE__ */ jsx(Unchanged, { data: [block, isLast, block.kind === "reasoning" ? renderContent : null, offered, words, said(block, labels)], render: row }, block.id);
    }) }) })
  ] });
}

export { AgentTimeline, statusIcon, statusText };
//# sourceMappingURL=chunk-OFM6G52R.js.map
//# sourceMappingURL=chunk-OFM6G52R.js.map