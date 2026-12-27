"use client";

import { useCallback, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
    Brain, FileText, Globe, Image as ImageIcon, Pencil, Search, Terminal, Wrench,
} from "lucide-react";
import { cn } from "../lib/cn";
import { ScrollPre } from "../lib/scroll-pre";
import { Button } from "../primitives/button";
import { TextAction } from "../primitives/parts";
import { RevealedText } from "../lib/reveal-hidden";
import { Unchanged } from "../lib/unchanged";
import { CodeLines, type CodeLine } from "../patterns/code-block";
import { agentIndent, agentMonoClass, onAnswerKey, AgentDecision, AgentDisclosure, AgentRowLine, AgentStatus, Fit, stateMark, type AgentAnswer, type AgentAnswerAttributes, type AgentExtraAnswer, type AgentKeyHints, type AgentRowState } from "./agent-row";

export type { AgentAnswerAttributes, AgentExtraAnswer, AgentKeyHints };

/**
 * AgentTimeline — host-fed activity, tool and task rows. The compact summary,
 * disclosure, inline detail and diff-chip interactions adapt Beautiful UI's
 * `ToolChips.tsx`, `TaskRows.tsx` and `ThinkingState.tsx` from commit
 * 44a274e598395ab61e7c96c26fda2758780253b7 (MIT). YunUI uses its existing
 * tokens, the shared agent row and Lucide icons. No demo fixtures or timers are
 * embedded; statuses and partial output come from the host. The expired approval adapts `ApprovalExpired.tsx` from
 * commit d89776f (MIT).
 */

/** Kept at the original six icons for compatibility with complete Record maps. */
export type AgentTimelineIconName = "terminal" | "search" | "globe" | "image" | "file" | "tool";
/** Additional icon names used only by the additive entry API. */
export type AgentTimelineEntryIconName = AgentTimelineIconName | "think" | "write" | "run" | "read";
/** Kept unchanged for compatibility with existing exhaustive status switches. */
export type AgentTimelineToolStatus = "running" | "done" | "error";
export type AgentTimelineTaskStatus = "pending" | "running" | "paused" | "done" | "failed" | "cancelled";
export type AgentTimelineDiffTone = "add" | "del" | "context";
/** A tool entry's states: a run's three, plus `cancelled`, `warning` (finished, not cleanly) and `waiting` (for the person). */
export type AgentTimelineToolEntryStatus = AgentTimelineToolStatus | "pending" | "cancelled" | "warning" | "waiting";

export interface AgentTimelineToolDetail {
    id: string;
    text: ReactNode;
    tone?: AgentTimelineDiffTone;
    mono?: boolean;
}

export interface AgentTimelineDiffLine {
    id: string;
    text: string;
    tone: AgentTimelineDiffTone;
}

export interface AgentTimelineFileChange {
    id: string;
    file: string;
    additions: number;
    deletions?: number;
    lines?: readonly AgentTimelineDiffLine[];
}

export interface AgentTimelineTaskDetail {
    id: string;
    label: ReactNode;
    meta?: ReactNode;
}

export type AgentTimelineBlock =
    | {
          kind: "reasoning"; id: string; label: string; content: string
          /** Marks the one current reasoning summary in a live turn. */
          active?: boolean
          /** Opens the disclosure on first render while retaining user control. */
          defaultOpen?: boolean
          /** Controlled row disclosure; pair with `onToggleRow`. */
          open?: boolean
      }
    | {
          kind: "tool"; id: string; verb: string; summary?: string
          status: AgentTimelineToolStatus; icon?: AgentTimelineIconName
          command?: string; output?: string
          /** Host-supplied structured detail lines and file diffs. */
          details?: readonly AgentTimelineToolDetail[]
          files?: readonly AgentTimelineFileChange[]
          indent?: boolean
          defaultOpen?: boolean
          open?: boolean
      }
    | {
          /** A host tool-decision request; distinct from the ApprovalQuestion survey component. */
          kind: "approval"; id: string; title: string; /** The tool's name, shown in mono beside the title; leave empty to hide it. */ verb?: string; message?: string
          argsText?: string; allowLabel: string; denyLabel: string
          /** Optional third choice ("allow for this conversation"); needs `onApproveAlways` on the timeline. */
          alwaysLabel?: string
          /**
           * `expired` (nobody answered in time), `timedout` (the agent moved on) and `failed` (the answer did not go
           * through) offer one way on through `onAskAgain`: "Ask again", "Resume" or "Retry".
           */
          decision?: "approved" | "rejected" | "expired" | "timedout" | "failed"; decidedLabel?: string
          /** While it waits, how long it still will, host-formatted and counted: "Expires in 0:12". */
          expiresIn?: ReactNode
          /** Host-controlled in-flight acknowledgement; does not imply a decision. */
          busy?: boolean
          /** Host may disable the decision controls while retaining the request. */
          disabled?: boolean
          /** Anything the person should see before answering. Elements with `data-agent-answer` join the number keys. */
          content?: ReactNode
          /** The current answer, shown on its button; otherwise the one last pressed. */
          choice?: AgentAnswer | (string & {})
          /** Answers of the host's own beside these, reported through `onAnswer`. */
          answers?: readonly AgentExtraAnswer[]
          /** `data-*` and `aria-*` attributes of the allow, always and deny buttons. */
          answerAttributes?: Partial<Record<AgentAnswer, AgentAnswerAttributes>>
          /** This request's place among those waiting: "1 of 3". */
          queue?: { current: number; total: number }
          /** Draws each answer's number key, or the host's own hint by answer id. */
          keyHints?: AgentKeyHints
          /** When it was asked, host-formatted; shown once expired. */
          askedAt?: string
      };

/** New task rows are additive; the older AgentTimelineBlock union stays closed. */
export interface AgentTimelineTaskBlock {
    kind: "task";
    id: string;
    label: string;
    amount?: ReactNode;
    status: AgentTimelineTaskStatus;
    step?: number;
    details?: readonly AgentTimelineTaskDetail[];
    defaultOpen?: boolean;
    open?: boolean;
    /** Long labels wrap instead of being cut off. */
    wrap?: boolean;
}

/** Broader tool row used only in the additive AgentTimelineEntry API. */
export type AgentTimelineToolEntryBlock = Omit<Extract<AgentTimelineBlock, { kind: "tool" }>, "icon" | "status" | "output"> & {
    /** An approval for this call, shown inside the row: it opens while pending and keeps its Allowed / Denied badge after. */
    approval?: AgentTimelineToolApproval;
    icon?: AgentTimelineEntryIconName;
    /** A host mark in place of the built-in glyph (e.g. an `IconTile` with the tool's own icon); at most 20px. */
    iconNode?: ReactNode;
    status: AgentTimelineToolEntryStatus;
    /** This row's own words for its state ("Queued behind 2"), seen on the row in every state. */
    statusText?: string;
    /** Short labels at the end of the row (a `Badge`, a `TagList`). Not for controls: they stand inside the row's button. */
    tags?: ReactNode;
    /** Lines added and removed by the call, at the end of the row. */
    additions?: number;
    deletions?: number;
    /**
     * Whether the row can be pressed open. `true` for a row whose content the host shows elsewhere (`onToggleRow`
     * says when); `false` to keep it shut. Without it, a row opens when it has content here.
     */
    expandable?: boolean;
    /** Host-formatted time the call took ("1.2s"), at the end of the row. */
    duration?: string;
    /** Additive rich host output slot; takes precedence over the legacy text output. */
    output?: string;
    outputContent?: ReactNode;
    /** A host control beside the row, outside its disclosure button (e.g. Undo for an action the agent took). */
    action?: ReactNode;
};

/** A decision the host needs before (or has made about) a tool call, folded into that call's row. */
export interface AgentTimelineToolApproval {
    /** What the host's callbacks receive; defaults to the tool entry's id. */
    id?: string;
    /** Text above the arguments, e.g. why the tool wants to run. */
    message?: string;
    /** What will happen: a diff, a command. Shown in the row's details. */
    argsText?: string;
    allowLabel: string;
    denyLabel: string;
    /** Third answer, shown only with `onApproveAlways`. */
    alwaysLabel?: string;
    decision?: "approved" | "rejected" | "expired" | "timedout" | "failed";
    /** While it waits, how long it still will, host-formatted and counted: "Expires in 0:12". */
    expiresIn?: ReactNode;
    decidedLabel?: string;
    /** The host is delivering the answer. */
    busy?: boolean;
    disabled?: boolean;
    content?: ReactNode;
    choice?: AgentAnswer | (string & {});
    /** Answers of the host's own beside these, reported through `onAnswer`. */
    answers?: readonly AgentExtraAnswer[];
    /** `data-*` and `aria-*` attributes of the allow, always and deny buttons. */
    answerAttributes?: Partial<Record<AgentAnswer, AgentAnswerAttributes>>;
    queue?: { current: number; total: number };
    keyHints?: AgentKeyHints;
    askedAt?: string;
}

/** Use this additive entry when a tool call is explicitly cancelled. */
export type AgentTimelineCancelledToolBlock = Omit<AgentTimelineToolEntryBlock, "status"> & { status: "cancelled" };
export type AgentTimelineEntry = AgentTimelineBlock | AgentTimelineTaskBlock | AgentTimelineToolEntryBlock;

export interface AgentTimelineSummary {
    steps: number;
    reasoning: number;
    tools: number;
    tasks: number;
    approvals: number;
}

export interface AgentTimelineLabels {
    /** Localize the summary from actual block counts; no message count is inferred. */
    summary?: (counts: AgentTimelineSummary) => string;
    stepCount?: (count: number) => string;
    process?: string;
    completed?: string;
    failed?: string;
    cancelled?: string;
    pending?: string;
    running?: string;
    error?: string;
    waitingForHost?: string;
    /** On a row whose call waits for the person. @defaultValue "Waiting for approval" */
    waiting?: string;
    /** A paused task. @defaultValue "Paused" */
    paused?: string;
    /** A decided request, where the block has no `decidedLabel`. @defaultValue "Approved" */
    approved?: string;
    /** @defaultValue "Denied" */
    rejected?: string;
    /** @defaultValue "Expired" */
    expired?: string;
    /** The line under an expired request. @defaultValue "Expired · nobody answered in time" */
    expiredDetail?: string;
    /** @defaultValue "Timed out" */
    timedout?: string;
    /** @defaultValue "Timed out · the agent went on without it" */
    timedoutDetail?: string;
    /** @defaultValue "Failed · it did not go through" */
    failedDetail?: string;
    /** The way on after a time-out. @defaultValue "Resume" */
    resume?: string;
    /** The way on after a failure. @defaultValue "Retry" */
    retry?: string;
    /** @defaultValue "Asked 2:41 PM" */
    askedAt?: (when: string) => string;
    /** @defaultValue "Ask again" */
    askAgain?: string;
    /** @defaultValue "1 of 3" */
    queue?: (current: number, total: number) => string;
    /** A call that finished, but not cleanly. @defaultValue "Done with warnings" */
    warning?: string;
    /** Said before an added line of a file's diff. @defaultValue "Added:" */
    addedLine?: string;
    /** @defaultValue "Removed:" */
    removedLine?: string;
    toolOutput?: (verb: string) => string;
    showDiff?: (file: string) => string;
}

export interface AgentTimelineProps {
    blocks: AgentTimelineEntry[];
    /** Render reasoning text (e.g. with a Markdown renderer). Plain text by default. */
    renderContent?: (text: string) => ReactNode;
    onApprove?: (id: string) => void;
    onReject?: (id: string) => void;
    /** Called by an approval block's optional third choice (`alwaysLabel`). */
    onApproveAlways?: (id: string) => void;
    /** One of a request's own `answers` was pressed. */
    onAnswer?: (id: string, answerId: string) => void;
    /** An expired request's way on; without it no button is drawn. */
    onAskAgain?: (id: string) => void;
    labels?: AgentTimelineLabels;
    /** Controlled run summary. Without onOpenChange it is read-only. */
    open?: boolean;
    /** The global summary starts open to retain the previous visible-row default. */
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    onToggleRow?: (id: string, open: boolean) => void;
    onToggleDiff?: (id: string, open: boolean) => void;
    /** The run is still going: the summary row shimmers, like a live reasoning row. */
    active?: boolean;
    className?: string;
}

/** Injective, selector-safe encoding: punctuation/Unicode IDs must not alias. */
function domIdPart(value: string) {
    return Array.from(value, (character) => character.codePointAt(0)?.toString(16) ?? "0").join("-") || "empty";
}

const ICONS: Record<AgentTimelineEntryIconName, typeof Terminal> = {
    terminal: Terminal,
    search: Search,
    globe: Globe,
    image: ImageIcon,
    file: FileText,
    tool: Wrench,
    think: Brain,
    write: Pencil,
    run: Terminal,
    read: FileText,
};

type OpenProps = {
    id: string;
    open?: boolean;
    defaultOpen?: boolean;
    onToggleRow?: (id: string, open: boolean) => void;
};

function useDisclosure({ id, open: controlledOpen, defaultOpen = false, onToggleRow }: OpenProps) {
    // Until the person clicks, the row follows its default: a call waiting for an answer is open, and folds once answered.
    const [userOpen, setUserOpen] = useState<boolean | null>(null);
    const controlled = controlledOpen !== undefined;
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

const rowState = (status: AgentTimelineToolEntryStatus | AgentTimelineTaskStatus): AgentRowState => (status === "error" ? "failed" : status);

/** Shared with AgentJobCard; not part of the public API. */
export function statusIcon(status: AgentTimelineToolStatus | AgentTimelineTaskStatus | "cancelled") {
    return stateMark(rowState(status));
}

export function statusText(status: AgentTimelineToolEntryStatus | AgentTimelineTaskStatus, labels: AgentTimelineLabels) {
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

const LINE_KIND = { add: "add", del: "remove", context: "context" } as const;

/** A file's diff, drawn like every other: marks and tints from `CodeLines`. A written "+ " or "- " gives way to the mark. */
function diffLines(lines: readonly AgentTimelineDiffLine[]): CodeLine[] {
    return lines.map((line) => ({
        key: line.id,
        kind: LINE_KIND[line.tone],
        content: line.tone === "context" ? line.text : line.text.replace(line.tone === "add" ? /^\+ ?/ : /^[-−] ?/, ""),
    }));
}

function toneClass(tone: AgentTimelineDiffTone) {
    if (tone === "add") return "text-(--success)";
    if (tone === "del") return "text-(--error)";
    return "text-muted-foreground";
}

function ReasoningRow({ block, labels, onToggleRow, renderContent }: {
    block: Extract<AgentTimelineBlock, { kind: "reasoning" }>;
    labels: AgentTimelineLabels;
    onToggleRow?: (id: string, open: boolean) => void;
    renderContent?: (text: string) => ReactNode;
}) {
    const instanceId = useId();
    const expandable = Boolean(block.content.trim());
    const disclosure = useDisclosure({ id: block.id, open: block.open, defaultOpen: block.defaultOpen, onToggleRow });
    const title = `${instanceId}-reasoning-${domIdPart(block.id)}`;
    return (
        <div data-yunui="agent-timeline-reasoning-disclosure" className="min-w-0">
            <AgentRowLine
                mark={<Brain aria-hidden className="size-3.5" />}
                title={block.label}
                live={block.active}
                titleProps={block.active ? { "data-agent-timeline-active": "true" } : undefined}
                status={block.active ? <AgentStatus state="running" label={labels.running ?? "Running"} /> : null}
                open={expandable ? disclosure.open : undefined}
                disabled={!expandable || !disclosure.canToggle}
                aria-expanded={expandable ? disclosure.open : undefined}
                aria-controls={expandable ? title : undefined}
                onClick={disclosure.toggle}
            />
            {expandable ? (
                <AgentDisclosure id={title} open={disclosure.open}>
                    <div data-yunui="agent-timeline-reasoning-content" className={cn("py-1 pr-2 text-ui leading-relaxed text-muted-foreground", agentIndent(true))}>
                        {renderContent ? renderContent(block.content) : <div className="whitespace-pre-wrap">{block.content}</div>}
                    </div>
                </AgentDisclosure>
            ) : null}
        </div>
    );
}

type Decided = NonNullable<AgentTimelineToolApproval["decision"]>;
type Lapsed = Exclude<Decided, "approved" | "rejected">;

/** Allowed and lapsed stay quiet; a refusal is said in red. */
const DECISION_WORDS = { approved: "Approved", rejected: "Denied", expired: "Expired", timedout: "Timed out", failed: "Failed" } as const;
const LAPSED = {
    expired: { mark: "pending", detail: "expiredDetail", words: "Expired · nobody answered in time", on: "askAgain", action: "Ask again" },
    timedout: { mark: "paused", detail: "timedoutDetail", words: "Timed out · the agent went on without it", on: "resume", action: "Resume" },
    failed: { mark: "failed", detail: "failedDetail", words: "Failed · it did not go through", on: "retry", action: "Retry" },
} as const;
const lapsedOf = (decision: Decided | undefined): Lapsed | undefined => (decision === "expired" || decision === "timedout" || decision === "failed" ? decision : undefined);

function Decision({ decision, label, labels }: { decision: Decided; label?: string; labels: AgentTimelineLabels }) {
    const words = label ?? labels[decision] ?? DECISION_WORDS[decision];
    return (
        <span data-decision={decision} title={words} className={cn("flex min-w-0 shrink-[100000] items-center text-xs", decision === "rejected" ? "text-soft" : "text-muted-foreground")}>
            <Fit>{words}</Fit>
        </span>
    );
}

/** What became of a request nobody answered, and the one way on. */
function Expired({ state, id, label, askedAt, labels, onAskAgain }: { state: Lapsed; id: string; label?: string; askedAt?: string; labels: AgentTimelineLabels; onAskAgain?: (id: string) => void }) {
    return (
        <div data-yunui="agent-approval-expired" data-state={state} className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <p className="m-0 min-w-0 text-xs text-muted-foreground">
                {label ?? labels[LAPSED[state].detail] ?? LAPSED[state].words}
                {/* one piece: a time of day is never split from its words */}
                {askedAt ? ` · ${(labels.askedAt?.(askedAt) ?? `Asked ${askedAt}`).replace(/ /g, "\u00a0")}` : null}
            </p>
            {onAskAgain ? <Button type="button" size="sm" variant="secondary" onClick={() => onAskAgain(id)}>{labels[LAPSED[state].on] ?? LAPSED[state].action}</Button> : null}
        </div>
    );
}

const queueText = (queue: { current: number; total: number } | undefined, labels: AgentTimelineLabels) =>
    queue && queue.total > 1 ? labels.queue?.(queue.current, queue.total) ?? `${queue.current} of ${queue.total}` : undefined;

function ToolRow({ block, labels, onToggleRow, onToggleDiff, onApprove, onApproveAlways, onReject, onAnswer, onAskAgain }: {
    block: AgentTimelineToolEntryBlock;
    labels: AgentTimelineLabels;
    onToggleRow?: (id: string, open: boolean) => void;
    onToggleDiff?: (id: string, open: boolean) => void;
    onApprove?: (id: string) => void;
    onApproveAlways?: (id: string) => void;
    onReject?: (id: string) => void;
    onAnswer?: (id: string, answerId: string) => void;
    onAskAgain?: (id: string) => void;
}) {
    const approval = block.approval;
    // Waiting for the person, whether or not the answers are given here.
    const waiting = block.status === "waiting";
    const pending = Boolean(approval && !approval.decision);
    const expired = lapsedOf(approval?.decision);
    const approvalId = approval?.id ?? block.id;
    const instanceId = useId();
    const content = Boolean(block.command || block.output || block.outputContent != null || block.details?.length || block.files?.length || approval);
    // A request waiting for its answer is never shut away.
    const expandable = pending || (block.expandable ?? content);
    const counted = Boolean(block.additions || block.deletions);
    const endOfRow = block.tags != null || counted;
    const words = block.statusText;
    const disclosure = useDisclosure({ id: block.id, open: block.open, defaultOpen: block.defaultOpen ?? (pending || expired ? true : undefined), onToggleRow });
    const [openDiff, setOpenDiff] = useState<string | null>(null);
    const Icon = ICONS[block.icon ?? "tool"];
    // A call that waits for the person cannot be folded away: its answers would go with it.
    const open = pending || disclosure.open;
    const detailId = `${instanceId}-tool-${domIdPart(block.id)}`;
    const summary = block.summary ?? block.command;
    const outputName = labels.toolOutput?.(block.verb) ?? `${block.verb} output`;
    const fileChip = "inline-flex h-6 max-w-full items-center gap-2 rounded-full bg-muted px-2.5 font-mono text-2xs font-normal text-soft";
    return (
        <div className={cn("min-w-0", endOfRow && "@container/tool", block.indent && "ml-5")} data-yunui="agent-tool-row" onKeyDown={pending ? onAnswerKey : undefined}>
            <div className="flex min-w-0 items-center gap-1">
                <AgentRowLine
                    as={pending ? "div" : "button"}
                    mark={<span aria-hidden className="flex">{block.iconNode ?? <Icon className="size-3.5" />}</span>}
                    // What is being asked for is never cut.
                    titleClassName={pending || waiting ? "whitespace-normal! break-words leading-5" : undefined}
                    title={block.verb}
                    live={block.status === "running" && !pending}
                    marked={pending || waiting}
                    note={summary ? <RevealedText>{summary}</RevealedText> : undefined}
                    status={
                        <>
                            {approval?.decision ? <Decision decision={approval.decision} label={expired ? undefined : approval.decidedLabel} labels={labels} /> : null}
                            {pending
                                ? <AgentStatus state="waiting" label={labels.waiting ?? "Waiting for approval"} />
                                : approval?.decision === "rejected" || expired
                                    ? <span className="sr-only">{statusText(block.status, labels)}</span>
                                    : words && (block.status === "done" || block.status === "running")
                                        // these two states draw no words of their own
                                        ? <Fit className="shrink-[100000] text-xs text-muted-foreground">{words}</Fit>
                                        : <AgentStatus state={rowState(block.status)} marked={counted && block.status === "done"} label={words ?? statusText(block.status, labels)} />}
                        </>
                    }
                    meta={pending ? queueText(approval?.queue, labels) : endOfRow ? (
                        <>
                            {block.tags}
                            {counted ? (
                                <span data-line-counts className="shrink-0">
                                    {block.additions ? <span className="text-success">+{block.additions}</span> : null}
                                    {block.deletions ? <span className="ml-1 text-error">−{block.deletions}</span> : null}
                                </span>
                            ) : null}
                            {block.duration ? <span className="shrink-0">{block.duration}</span> : null}
                        </>
                    ) : block.duration}
                    // Where a row is narrow, its tags and counts go under the words instead of cutting them.
                    metaClassName={!pending && endOfRow ? "flex max-w-[60%] items-center gap-2 overflow-hidden @max-[30rem]/tool:max-w-full @max-[30rem]/tool:basis-full @max-[30rem]/tool:pl-[1.375rem]" : undefined}
                    className={!pending && endOfRow ? "@max-[30rem]/tool:flex-wrap @max-[30rem]/tool:gap-y-0" : undefined}
                    open={expandable && !pending ? disclosure.open : undefined}
                    disabled={!expandable || !disclosure.canToggle}
                    aria-expanded={expandable && !pending ? disclosure.open : undefined}
                    aria-controls={content && expandable && !pending ? detailId : undefined}
                    onClick={disclosure.toggle}
                />
                {block.action != null ? <div data-yunui="agent-tool-row-action" className="flex shrink-0 items-center">{block.action}</div> : null}
            </div>
            {content && expandable ? (
                <AgentDisclosure id={detailId} open={open}>
                    <div className={cn("flex min-w-0 flex-col gap-2 pb-2 pr-2 pt-1", agentIndent(true))}>
                        {approval?.message != null ? <p className="m-0 text-ui text-muted-foreground">{approval.message}</p> : null}
                        {approval?.argsText ? <ScrollPre role="region" aria-label={`${block.verb}: ${summary ?? ""}`} className={agentMonoClass}><RevealedText>{approval.argsText}</RevealedText></ScrollPre> : null}
                        {approval?.content}
                        {pending && approval?.expiresIn != null ? <p className="m-0 text-xs tabular-nums text-muted-foreground">{approval.expiresIn}</p> : null}
                        {expired && approval ? <Expired state={expired} id={approvalId} label={approval.decidedLabel} askedAt={approval.askedAt} labels={labels} onAskAgain={onAskAgain} /> : null}
                        {pending && approval ? (
                            <AgentDecision
                                allowLabel={approval.allowLabel}
                                alwaysLabel={approval.alwaysLabel}
                                denyLabel={approval.denyLabel}
                                onAllow={onApprove && (() => onApprove(approvalId))}
                                onAlways={onApproveAlways && (() => onApproveAlways(approvalId))}
                                onDeny={onReject && (() => onReject(approvalId))}
                                answers={approval.answers}
                                onAnswer={onAnswer && ((answerId) => onAnswer(approvalId, answerId))}
                                attributes={approval.answerAttributes}
                                busy={approval.busy}
                                disabled={approval.disabled}
                                busyLabel={labels.waitingForHost ?? "Waiting for host…"}
                                choice={approval.choice}
                                keyHints={approval.keyHints}
                            />
                        ) : null}
                        {block.command ? <div className="break-all font-mono text-xs text-soft">$ {block.command}</div> : null}
                        {block.outputContent != null ? (
                            <div role="region" aria-label={outputName} className="min-w-0">{block.outputContent}</div>
                        ) : block.output ? (
                            <ScrollPre role="region" aria-label={outputName} className={agentMonoClass}>{block.output}</ScrollPre>
                        ) : null}
                        {block.details?.length ? (
                            <div className="flex flex-col gap-1">
                                {block.details.map((detail) => <div key={detail.id} className={cn("flex items-baseline justify-between gap-3 text-xs", toneClass(detail.tone ?? "context"), detail.mono && "font-mono")}><span className="min-w-0 whitespace-pre-wrap break-words">{detail.text}</span></div>)}
                            </div>
                        ) : null}
                        {block.files?.length ? (
                            <div className="flex flex-wrap gap-1.5">
                                {block.files.map((file, fileIndex) => {
                                    const fileOpen = openDiff === file.id;
                                    const canShowLines = Boolean(file.lines?.length || onToggleDiff);
                                    const diffId = `${instanceId}-diff-${fileIndex}-${domIdPart(file.id)}`;
                                    const chip = (
                                        <>
                                            <span className="min-w-0 truncate" title={file.file}>{file.file}</span>
                                            <span className="shrink-0 text-success tabular-nums">+{file.additions}</span>
                                            {file.deletions ? <span className="shrink-0 text-error tabular-nums">−{file.deletions}</span> : null}
                                        </>
                                    );
                                    return (
                                        <span key={file.id} className="min-w-0 max-w-full">
                                            {canShowLines ? (
                                                <TextAction aria-expanded={fileOpen} aria-controls={file.lines?.length ? diffId : undefined} aria-label={labels.showDiff?.(file.file) ?? `Show diff for ${file.file}`} onClick={() => { const next = fileOpen ? null : file.id; setOpenDiff(next); onToggleDiff?.(file.id, next !== null); }} className={cn(fileChip, "shrink hover:bg-selected")}>{chip}</TextAction>
                                            ) : <span className={fileChip}>{chip}</span>}
                                            {file.lines?.length ? (
                                                <AgentDisclosure open={fileOpen} id={diffId}>
                                                    <ScrollPre aria-label={file.file} className="m-0 mt-1 max-h-48 min-w-0 overflow-auto rounded-xl bg-muted-soft px-3 py-2 text-xs leading-5 focus-ring-inset">
                                                        <CodeLines lines={diffLines(file.lines)} marks={{ add: labels.addedLine ?? "Added:", remove: labels.removedLine ?? "Removed:", highlight: "" }} />
                                                    </ScrollPre>
                                                </AgentDisclosure>
                                            ) : null}
                                        </span>
                                    );
                                })}
                            </div>
                        ) : null}
                    </div>
                </AgentDisclosure>
            ) : null}
        </div>
    );
}

function TaskRow({ block, labels, onToggleRow }: {
    block: AgentTimelineTaskBlock;
    labels: AgentTimelineLabels;
    onToggleRow?: (id: string, open: boolean) => void;
}) {
    const instanceId = useId();
    const expandable = Boolean(block.details?.length);
    const disclosure = useDisclosure({ id: block.id, open: block.open, defaultOpen: block.defaultOpen, onToggleRow });
    const detailId = `${instanceId}-task-${domIdPart(block.id)}`;
    const running = block.status === "running";
    return (
        <div data-yunui="agent-task-row" className="min-w-0">
            <AgentRowLine
                mark={block.wrap ? <span className="flex h-5 items-center">{statusIcon(block.status)}</span> : statusIcon(block.status)}
                // A shimmer paints one line only, so a wrapping title leaves "running" to the line beside it.
                title={block.wrap ? <>{block.label}</> : block.label}
                titleClassName={block.wrap ? "whitespace-normal! break-words leading-5" : undefined}
                className={block.wrap ? "items-start" : undefined}
                live={running}
                status={<AgentStatus marked state={rowState(block.status)} label={statusText(block.status, labels)} />}
                meta={block.amount != null || (block.step !== undefined && running) ? (
                    <>
                        {block.amount}
                        {block.step !== undefined && running ? <span className={block.amount != null ? "ml-2 font-mono" : "font-mono"}>{block.step}</span> : null}
                    </>
                ) : undefined}
                open={expandable ? disclosure.open : undefined}
                disabled={!expandable || !disclosure.canToggle}
                aria-expanded={expandable ? disclosure.open : undefined}
                aria-controls={expandable ? detailId : undefined}
                onClick={disclosure.toggle}
            />
            {expandable ? (
                <AgentDisclosure id={detailId} open={disclosure.open}>
                    <div className={cn("pb-2 pr-2 pt-1", agentIndent(true))}>
                        {block.details?.map((detail) => <div key={detail.id} className="flex items-baseline justify-between gap-3 py-0.5 text-xs"><span className="min-w-0 break-words text-muted-foreground">{detail.label}</span>{detail.meta != null ? <span className="shrink-0 tabular-nums text-muted-foreground">{detail.meta}</span> : null}</div>)}
                    </div>
                </AgentDisclosure>
            ) : null}
        </div>
    );
}

function ApprovalRow({ block, isLast, onApprove, onApproveAlways, onReject, onAnswer, onAskAgain, labels }: { block: Extract<AgentTimelineBlock, { kind: "approval" }>; isLast: boolean; onApprove?: (id: string) => void; onApproveAlways?: (id: string) => void; onReject?: (id: string) => void; onAnswer?: (id: string, answerId: string) => void; onAskAgain?: (id: string) => void; labels?: AgentTimelineLabels }) {
    const expired = lapsedOf(block.decision);
    return (
        // Focusable so a press on its text puts the number keys in reach.
        <div className="min-w-0 rounded-xl focus-ring-inset" role="group" aria-label={block.title} tabIndex={block.decision ? undefined : -1} onKeyDown={block.decision ? undefined : onAnswerKey} data-yunui="agent-approval-row" data-last={isLast || undefined} aria-busy={block.busy || undefined}>
            <AgentRowLine
                as="div"
                mark={stateMark(block.decision === "approved" ? "done" : block.decision === "rejected" ? "cancelled" : expired ? LAPSED[expired].mark : "waiting")}
                // What is being asked for is never cut: the title wraps.
                title={block.title}
                titleClassName="whitespace-normal! break-words leading-5"
                marked={!block.decision}
                note={block.verb ? <span className="font-mono text-xs"><RevealedText>{block.verb}</RevealedText></span> : undefined}
                status={expired
                    ? null
                    : block.decision
                        ? <Decision decision={block.decision} label={block.decidedLabel} labels={labels ?? {}} />
                        : <AgentStatus marked state="waiting" label={labels?.waiting ?? "Waiting for approval"} />}
                meta={block.decision ? undefined : queueText(block.queue, labels ?? {})}
            />
            {block.message != null || block.argsText || block.content != null || !block.decision || expired ? (
                <div className={cn("flex min-w-0 flex-col gap-2 pb-2 pr-2", agentIndent(true))}>
                    {block.message != null ? <p className="m-0 text-ui text-muted-foreground">{block.message}</p> : null}
                    {block.argsText ? <ScrollPre role="region" aria-label={block.verb ? `${block.title}: ${block.verb}` : block.title} className={cn(agentMonoClass, "max-h-40")}><RevealedText>{block.argsText}</RevealedText></ScrollPre> : null}
                    {block.content}
                    {!block.decision && block.expiresIn != null ? <p className="m-0 text-xs tabular-nums text-muted-foreground">{block.expiresIn}</p> : null}
                    {expired ? <Expired state={expired} id={block.id} label={block.decidedLabel} askedAt={block.askedAt} labels={labels ?? {}} onAskAgain={onAskAgain} /> : null}
                    {!block.decision ? (
                        <AgentDecision
                            allowLabel={block.allowLabel}
                            alwaysLabel={block.alwaysLabel}
                            denyLabel={block.denyLabel}
                            onAllow={onApprove && (() => onApprove(block.id))}
                            onAlways={onApproveAlways && (() => onApproveAlways(block.id))}
                            onDeny={onReject && (() => onReject(block.id))}
                            answers={block.answers}
                            onAnswer={onAnswer && ((answerId) => onAnswer(block.id, answerId))}
                            attributes={block.answerAttributes}
                            busy={block.busy}
                            disabled={block.disabled}
                            busyLabel={labels?.waitingForHost ?? "Waiting for host…"}
                            choice={block.choice}
                            keyHints={block.keyHints}
                        />
                    ) : null}
                </div>
            ) : null}
        </div>
    );
}

/** A handler with one identity for the life of the timeline that calls the latest one, so a host's inline function redraws no row. */
function useLatest<A extends unknown[]>(handler: ((...args: A) => void) | undefined) {
    const latest = useRef(handler);
    useLayoutEffect(() => { latest.current = handler; });
    const stable = useCallback((...args: A) => latest.current?.(...args), []);
    return handler ? stable : undefined;
}

/** What the label functions say for one block: all a row takes from them. */
function said(block: AgentTimelineEntry, labels: AgentTimelineLabels | undefined) {
    if (!labels) return null;
    const request = block.kind === "approval" ? block : block.kind === "tool" && "approval" in block ? block.approval : undefined;
    return [
        block.kind === "tool" ? labels.toolOutput?.(block.verb) : null,
        block.kind === "tool" ? block.files?.map((file) => labels.showDiff?.(file.file)) : null,
        request?.queue ? labels.queue?.(request.queue.current, request.queue.total) : null,
        request?.askedAt ? labels.askedAt?.(request.askedAt) : null,
    ];
}

export function AgentTimeline({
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
    className,
}: AgentTimelineProps) {
    const contentId = `${useId()}-timeline-content`;
    const onApprove = useLatest(approve);
    const onApproveAlways = useLatest(approveAlways);
    const onReject = useLatest(reject);
    const onAnswer = useLatest(answer);
    const onAskAgain = useLatest(askAgain);
    const onToggleRow = useLatest(toggleRow);
    const onToggleDiff = useLatest(toggleDiff);
    // which handlers are given changes what a row offers
    const offered = [approve, approveAlways, reject, answer, askAgain, toggleRow, toggleDiff].map(Boolean);
    const [internalOpen, setInternalOpen] = useState(defaultOpen);
    const controlled = open !== undefined;
    const waits = blocks.some((block) => block.kind === "approval" ? !block.decision : block.kind === "tool" && "approval" in block && Boolean(block.approval && !block.approval.decision));
    // Nothing that waits for an answer can be folded away.
    const isOpen = waits || (controlled ? open : internalOpen);
    const canToggle = !waits && (!controlled || Boolean(onOpenChange));
    const visible = blocks.filter((block) => !(block.kind === "reasoning" && !block.content.trim() && !block.active));
    if (!visible.length) return null;

    const counts: AgentTimelineSummary = {
        steps: visible.length,
        reasoning: visible.filter((block) => block.kind === "reasoning").length,
        tools: visible.filter((block) => block.kind === "tool").length,
        tasks: visible.filter((block) => block.kind === "task").length,
        approvals: visible.filter((block) => block.kind === "approval").length,
    };
    const summary = labels?.summary?.(counts) ?? labels?.stepCount?.(counts.steps) ??
        (counts.steps ? `${counts.steps} ${counts.steps === 1 ? "step" : "steps"}` : labels?.process ?? "Process");
    // the labels that are plain words; the ones that are functions count by what they say for a row, so a host that
    // writes them inline redraws nothing and one that changes what they say redraws what says it
    const words = Object.fromEntries(Object.entries(labels ?? {}).filter(([, label]) => typeof label !== "function"));
    const requestOpen = () => {
        if (!canToggle) return;
        const next = !isOpen;
        if (!controlled) setInternalOpen(next);
        onOpenChange?.(next);
    };

    // One tool call, or one call waiting for an answer, says it all in its own row.
    const showSummary = controlled || !defaultOpen || active || visible.length > 1 || !["tool", "approval"].includes(visible[0].kind);
    return (
        <div className={cn("flex min-w-0 flex-col", className)} data-yunui="agent-timeline">
            {showSummary ? <AgentRowLine
                title={summary}
                live={active}
                titleProps={active ? { "data-agent-timeline-active": "true" } : undefined}
                open={waits ? undefined : isOpen}
                disabled={!canToggle}
                aria-expanded={waits ? undefined : isOpen}
                aria-controls={waits ? undefined : contentId}
                onClick={requestOpen}
            /> : null}
            <AgentDisclosure open={isOpen} id={contentId}>
                {/* One pitch for every row; what belongs to the summary stands a mark's width in from it. */}
                <div className={cn("flex min-w-0 flex-col", showSummary && "pl-[1.375rem]")}>
                    {visible.map((block, index) => {
                        const isLast = block.kind === "approval" && index === visible.length - 1;
                        const row = () => {
                            if (block.kind === "reasoning") return <ReasoningRow block={block} labels={labels ?? {}} onToggleRow={onToggleRow} renderContent={renderContent} />;
                            if (block.kind === "tool") return <ToolRow block={block} labels={labels ?? {}} onToggleRow={onToggleRow} onToggleDiff={onToggleDiff} onApprove={onApprove} onApproveAlways={onApproveAlways} onReject={onReject} onAnswer={onAnswer} onAskAgain={onAskAgain} />;
                            if (block.kind === "task") return <TaskRow block={block} labels={labels ?? {}} onToggleRow={onToggleRow} />;
                            return <ApprovalRow block={block} isLast={isLast} onApprove={onApprove} onApproveAlways={onApproveAlways} onReject={onReject} onAnswer={onAnswer} onAskAgain={onAskAgain} labels={labels} />;
                        };
                        // one row redraws for one changed block, though the host may rebuild all of them
                        return <Unchanged key={block.id} data={[block, isLast, block.kind === "reasoning" ? renderContent : null, offered, words, said(block, labels)]} render={row} />;
                    })}
                </div>
            </AgentDisclosure>
        </div>
    );
}
