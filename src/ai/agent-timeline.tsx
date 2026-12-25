"use client";

import { useId, useState, type ReactNode } from "react";
import {
    FileText, Globe, Image as ImageIcon, Pencil, Search, Sparkles, Terminal, Wrench,
} from "lucide-react";
import { cn } from "../lib/cn";
import { TextAction } from "../primitives/parts";
import { agentIndent, agentMonoClass, AgentDecision, AgentDisclosure, AgentRowLine, AgentStatus, stateMark, type AgentRowState } from "./agent-row";

/**
 * AgentTimeline — host-fed activity, tool and task rows. The compact summary,
 * disclosure, inline detail and diff-chip interactions adapt Beautiful UI's
 * `ToolChips.tsx`, `TaskRows.tsx` and `ThinkingState.tsx` from commit
 * 44a274e598395ab61e7c96c26fda2758780253b7 (MIT). YunUI uses its existing
 * tokens, the shared agent row and Lucide icons. No demo fixtures or timers are
 * embedded; statuses and partial output come from the host.
 */

/** Kept at the original six icons for compatibility with complete Record maps. */
export type AgentTimelineIconName = "terminal" | "search" | "globe" | "image" | "file" | "tool";
/** Additional icon names used only by the additive entry API. */
export type AgentTimelineEntryIconName = AgentTimelineIconName | "think" | "write" | "run" | "read";
/** Kept unchanged for compatibility with existing exhaustive status switches. */
export type AgentTimelineToolStatus = "running" | "done" | "error";
export type AgentTimelineTaskStatus = "pending" | "running" | "done" | "failed" | "cancelled";
export type AgentTimelineDiffTone = "add" | "del" | "context";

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
          decision?: "approved" | "rejected"; decidedLabel?: string
          /** Host-controlled in-flight acknowledgement; does not imply a decision. */
          busy?: boolean
          /** Host may disable the decision controls while retaining the request. */
          disabled?: boolean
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
}

/** Broader tool row used only in the additive AgentTimelineEntry API. */
export type AgentTimelineToolEntryBlock = Omit<Extract<AgentTimelineBlock, { kind: "tool" }>, "icon" | "status" | "output"> & {
    /** An approval for this call, shown inside the row: it opens while pending and keeps its Allowed / Denied badge after. */
    approval?: AgentTimelineToolApproval;
    icon?: AgentTimelineEntryIconName;
    /** A host mark in place of the built-in glyph (e.g. an `IconTile` with the tool's own icon); at most 20px. */
    iconNode?: ReactNode;
    status: AgentTimelineToolStatus | "cancelled";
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
    decision?: "approved" | "rejected";
    decidedLabel?: string;
    /** The host is delivering the answer. */
    busy?: boolean;
    disabled?: boolean;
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
    think: Sparkles,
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

const rowState = (status: AgentTimelineToolStatus | AgentTimelineTaskStatus | "cancelled"): AgentRowState => (status === "error" ? "failed" : status);

/** Shared with AgentJobCard; not part of the public API. */
export function statusIcon(status: AgentTimelineToolStatus | AgentTimelineTaskStatus | "cancelled") {
    return stateMark(rowState(status));
}

export function statusText(status: AgentTimelineToolStatus | AgentTimelineTaskStatus | "cancelled", labels: AgentTimelineLabels) {
    if (status === "done") return labels.completed ?? "Completed";
    if (status === "failed") return labels.failed ?? "Failed";
    if (status === "cancelled") return labels.cancelled ?? "Cancelled";
    if (status === "error") return labels.error ?? "Error";
    if (status === "pending") return labels.pending ?? "Pending";
    return labels.running ?? "Running";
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
                mark={<Sparkles aria-hidden className="size-3.5" />}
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

/** Allowed stays quiet; a refusal is said in red. */
function Decision({ decision, label }: { decision: "approved" | "rejected"; label?: string }) {
    return <span data-decision={decision} className={cn("shrink-0 text-xs", decision === "approved" ? "text-muted-foreground" : "text-error")}>{label ?? decision}</span>;
}

function ToolRow({ block, labels, onToggleRow, onToggleDiff, onApprove, onApproveAlways, onReject }: {
    block: AgentTimelineToolEntryBlock;
    labels: AgentTimelineLabels;
    onToggleRow?: (id: string, open: boolean) => void;
    onToggleDiff?: (id: string, open: boolean) => void;
    onApprove?: (id: string) => void;
    onApproveAlways?: (id: string) => void;
    onReject?: (id: string) => void;
}) {
    const approval = block.approval;
    const pending = Boolean(approval && !approval.decision);
    const approvalId = approval?.id ?? block.id;
    const instanceId = useId();
    const expandable = Boolean(block.command || block.output || block.outputContent != null || block.details?.length || block.files?.length || approval);
    const disclosure = useDisclosure({ id: block.id, open: block.open, defaultOpen: block.defaultOpen ?? (pending ? true : undefined), onToggleRow });
    const [openDiff, setOpenDiff] = useState<string | null>(null);
    const Icon = ICONS[block.icon ?? "tool"];
    const detailId = `${instanceId}-tool-${domIdPart(block.id)}`;
    const summary = block.summary ?? block.command;
    const outputName = labels.toolOutput?.(block.verb) ?? `${block.verb} output`;
    const fileChip = "inline-flex h-6 max-w-full items-center gap-2 rounded-full bg-muted px-2.5 font-mono text-2xs font-normal text-soft";
    return (
        <div className={cn("min-w-0", block.indent && "ml-5")} data-yunui="agent-tool-row">
            <div className="flex min-w-0 items-center gap-1">
                <AgentRowLine
                    mark={<span aria-hidden className="flex">{block.iconNode ?? <Icon className="size-3.5" />}</span>}
                    title={block.verb}
                    live={block.status === "running" && !pending}
                    marked={pending}
                    note={summary}
                    status={
                        <>
                            {approval?.decision ? <Decision decision={approval.decision} label={approval.decidedLabel} /> : null}
                            {pending
                                ? <AgentStatus state="waiting" label={labels.waiting ?? "Waiting for approval"} />
                                : approval?.decision === "rejected"
                                    ? <span className="sr-only">{statusText(block.status, labels)}</span>
                                    : <AgentStatus state={rowState(block.status)} label={statusText(block.status, labels)} />}
                        </>
                    }
                    open={expandable ? disclosure.open : undefined}
                    disabled={!expandable || !disclosure.canToggle}
                    aria-expanded={expandable ? disclosure.open : undefined}
                    aria-controls={expandable ? detailId : undefined}
                    onClick={disclosure.toggle}
                />
                {block.action != null ? <div data-yunui="agent-tool-row-action" className="flex shrink-0 items-center">{block.action}</div> : null}
            </div>
            {expandable ? (
                <AgentDisclosure id={detailId} open={disclosure.open}>
                    <div className={cn("flex min-w-0 flex-col gap-2 pb-2 pr-2 pt-1", agentIndent(true))}>
                        {approval?.message != null ? <p className="m-0 text-ui text-muted-foreground">{approval.message}</p> : null}
                        {approval?.argsText ? <pre tabIndex={0} role="region" aria-label={`${block.verb}: ${summary ?? ""}`} className={agentMonoClass}>{approval.argsText}</pre> : null}
                        {pending && approval ? (
                            <AgentDecision
                                allowLabel={approval.allowLabel}
                                alwaysLabel={approval.alwaysLabel}
                                denyLabel={approval.denyLabel}
                                onAllow={onApprove && (() => onApprove(approvalId))}
                                onAlways={onApproveAlways && (() => onApproveAlways(approvalId))}
                                onDeny={onReject && (() => onReject(approvalId))}
                                busy={approval.busy}
                                disabled={approval.disabled}
                                busyLabel={labels.waitingForHost ?? "Waiting for host…"}
                            />
                        ) : null}
                        {block.command ? <div className="break-all font-mono text-xs text-soft">$ {block.command}</div> : null}
                        {block.outputContent != null ? (
                            <div role="region" aria-label={outputName} className="min-w-0">{block.outputContent}</div>
                        ) : block.output ? (
                            <pre role="region" aria-label={outputName} tabIndex={0} className={agentMonoClass}>{block.output}</pre>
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
                                                    <pre className={cn(agentMonoClass, "mt-1 max-h-48")}>
                                                        {file.lines.map((line) => <span key={line.id} className={cn("block whitespace-pre-wrap", toneClass(line.tone))}>{line.text}{"\n"}</span>)}
                                                    </pre>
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
                mark={statusIcon(block.status)}
                title={block.label}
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

function ApprovalRow({ block, isLast, onApprove, onApproveAlways, onReject, labels }: { block: Extract<AgentTimelineBlock, { kind: "approval" }>; isLast: boolean; onApprove?: (id: string) => void; onApproveAlways?: (id: string) => void; onReject?: (id: string) => void; labels?: AgentTimelineLabels }) {
    return (
        <div className="min-w-0" data-yunui="agent-approval-row" data-last={isLast || undefined} aria-busy={block.busy || undefined}>
            <AgentRowLine
                as="div"
                mark={stateMark(block.decision === "approved" ? "done" : block.decision === "rejected" ? "cancelled" : "waiting")}
                title={block.title}
                marked={!block.decision}
                note={block.verb ? <span className="font-mono text-xs">{block.verb}</span> : undefined}
                status={block.decision
                    ? <Decision decision={block.decision} label={block.decidedLabel} />
                    : <AgentStatus state="waiting" label={labels?.waiting ?? "Waiting for approval"} />}
            />
            {block.message != null || block.argsText || !block.decision ? (
                <div className={cn("flex min-w-0 flex-col gap-2 pb-2 pr-2", agentIndent(true))}>
                    {block.message != null ? <p className="m-0 text-ui text-muted-foreground">{block.message}</p> : null}
                    {block.argsText ? <pre tabIndex={0} role="region" aria-label={block.verb ? `${block.title}: ${block.verb}` : block.title} className={cn(agentMonoClass, "max-h-40")}>{block.argsText}</pre> : null}
                    {!block.decision ? (
                        <AgentDecision
                            allowLabel={block.allowLabel}
                            alwaysLabel={block.alwaysLabel}
                            denyLabel={block.denyLabel}
                            onAllow={onApprove && (() => onApprove(block.id))}
                            onAlways={onApproveAlways && (() => onApproveAlways(block.id))}
                            onDeny={onReject && (() => onReject(block.id))}
                            busy={block.busy}
                            disabled={block.disabled}
                            busyLabel={labels?.waitingForHost ?? "Waiting for host…"}
                        />
                    ) : null}
                </div>
            ) : null}
        </div>
    );
}

export function AgentTimeline({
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
    className,
}: AgentTimelineProps) {
    const contentId = `${useId()}-timeline-content`;
    const [internalOpen, setInternalOpen] = useState(defaultOpen);
    const controlled = open !== undefined;
    const isOpen = controlled ? open : internalOpen;
    const canToggle = !controlled || Boolean(onOpenChange);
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
                mark={<Sparkles aria-hidden className="size-3.5" />}
                title={summary}
                live={active}
                titleProps={active ? { "data-agent-timeline-active": "true" } : undefined}
                open={isOpen}
                disabled={!canToggle}
                aria-expanded={isOpen}
                aria-controls={contentId}
                onClick={requestOpen}
            /> : null}
            <AgentDisclosure open={isOpen} id={contentId}>
                <div className="mt-0.5 flex min-w-0 flex-col gap-0.5">
                    {visible.map((block, index) => {
                        if (block.kind === "reasoning") return <ReasoningRow key={block.id} block={block} labels={labels ?? {}} onToggleRow={onToggleRow} renderContent={renderContent} />;
                        if (block.kind === "tool") return <ToolRow key={block.id} block={block} labels={labels ?? {}} onToggleRow={onToggleRow} onToggleDiff={onToggleDiff} onApprove={onApprove} onApproveAlways={onApproveAlways} onReject={onReject} />;
                        if (block.kind === "task") return <TaskRow key={block.id} block={block} labels={labels ?? {}} onToggleRow={onToggleRow} />;
                        return <ApprovalRow key={block.id} block={block} isLast={index === visible.length - 1} onApprove={onApprove} onApproveAlways={onApproveAlways} onReject={onReject} labels={labels} />;
                    })}
                </div>
            </AgentDisclosure>
        </div>
    );
}
