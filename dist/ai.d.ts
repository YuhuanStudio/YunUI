import * as React from 'react';
import { ReactNode, HTMLAttributes, ElementType } from 'react';
import { a as AgentAnswer, b as AgentExtraAnswer, c as AgentAnswerAttributes, d as AgentKeyHints } from './agent-row-CWeK0WEF.js';
import { a0 as StreamingSource, G as ChatSourcesLabels, N as MessageActionsProps, X as ReplyNoticeProps, C as ChatMention, P as MessageEditorLabels, U as MessageVersionsProps, x as ChatMarkerProps, o as ChatComposerProps, B as ChatMessageListProps, z as ChatMessageListHandle } from './chat-sources-CihtOGxd.js';
import { R as ReorderLabels } from './use-reorder-bCD8_3mE.js';
import { C as CodeLine } from './code-block-CPEYKppD.js';
import { T as TokenConfidenceProps } from './footer-eUlRYWdO.js';
export { D as DiscordIcon, F as Footer, a as FooterLink, b as FooterProps, c as FooterSection, d as FooterSocial, G as GithubIcon, I as InstagramIcon, N as NavLink, e as Navbar } from './footer-eUlRYWdO.js';
import * as class_variance_authority_types from 'class-variance-authority/types';
import { VariantProps } from 'class-variance-authority';
export { P as ProviderAvatar, e as ProviderIcon, f as ProviderNames, h as getDeveloperIconPath, i as getIconPath, j as getProviderIconOptions, n as normalizeProviderId } from './provider-icons-BoYtYmEM.js';
export { LanguageOption, LanguageSwitcher } from './language.js';
import { a as PickerOption } from './picker-gJdnXXgJ.js';
import { S as SegmentTone } from './segmented-bar-NNk39y8w.js';

/** A host-owned step in an agent reasoning/search/coding trace. */
type ThinkingStepStatus = "pending" | "running" | "done" | "failed" | "cancelled";
interface ThinkingBlockStep {
    id: string;
    label: string;
    detail?: ReactNode;
    meta?: ReactNode;
    status: ThinkingStepStatus;
    mono?: boolean;
}
interface ThinkingBlockLabels {
    title?: string;
    active?: string;
    inProgress?: string;
    completed?: string;
    failed?: string;
    cancelled?: string;
    pending?: string;
}
interface ThinkingBlockProps {
    content: string;
    isStreaming?: boolean;
    /**
     * Title once thinking has finished, e.g. "Thought for 4s". The host computes it from
     * its own timestamps; when it is set the live title settles into it with one crossfade.
     */
    doneLabel?: string;
    defaultOpen?: boolean;
    /** Controlled disclosure state. Without `onOpenChange`, the trigger is read-only. */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Host-supplied detail rows (Steps / Search / Coding / Reasoning). */
    steps?: readonly ThinkingBlockStep[];
    selectedStepId?: string;
    onStepSelect?: (id: string) => void;
    labels?: ThinkingBlockLabels;
    /** Render reasoning text (e.g. with a Markdown renderer). Defaults to plain pre-wrapped text. */
    renderContent?: (content: string) => ReactNode;
}
/**
 * Compact, host-fed reasoning disclosure based on Beautiful UI's
 * `components/primitives/ThinkingState.tsx` at commit
 * `44a274e598395ab61e7c96c26fda2758780253b7` (MIT). It adopts the source's
 * sparkle header and indented trace, drawn as the shared agent row, while the host
 * remains the only source of content and step state. It contains no run timer.
 */
declare function ThinkingBlock({ content, isStreaming, doneLabel, defaultOpen, open, onOpenChange, steps, selectedStepId, onStepSelect, labels, renderContent, }: ThinkingBlockProps): React.JSX.Element;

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
type AgentTimelineIconName = "terminal" | "search" | "globe" | "image" | "file" | "tool";
/** Additional icon names used only by the additive entry API. */
type AgentTimelineEntryIconName = AgentTimelineIconName | "think" | "write" | "run" | "read";
/** Kept unchanged for compatibility with existing exhaustive status switches. */
type AgentTimelineToolStatus = "running" | "done" | "error";
type AgentTimelineTaskStatus = "pending" | "running" | "paused" | "done" | "failed" | "cancelled";
type AgentTimelineDiffTone = "add" | "del" | "context";
/** A tool entry's states: a run's three, plus `cancelled`, `warning` (finished, not cleanly) and `waiting` (for the person). */
type AgentTimelineToolEntryStatus = AgentTimelineToolStatus | "pending" | "cancelled" | "warning" | "waiting";
interface AgentTimelineToolDetail {
    id: string;
    text: ReactNode;
    tone?: AgentTimelineDiffTone;
    mono?: boolean;
}
interface AgentTimelineDiffLine {
    id: string;
    text: string;
    tone: AgentTimelineDiffTone;
}
interface AgentTimelineFileChange {
    id: string;
    file: string;
    additions: number;
    deletions?: number;
    lines?: readonly AgentTimelineDiffLine[];
}
interface AgentTimelineTaskDetail {
    id: string;
    label: ReactNode;
    meta?: ReactNode;
}
type AgentTimelineBlock = {
    kind: "reasoning";
    id: string;
    label: string;
    content: string;
    /** Marks the one current reasoning summary in a live turn. */
    active?: boolean;
    /** Opens the disclosure on first render while retaining user control. */
    defaultOpen?: boolean;
    /** Controlled row disclosure; pair with `onToggleRow`. */
    open?: boolean;
} | {
    kind: "tool";
    id: string;
    verb: string;
    summary?: string;
    status: AgentTimelineToolStatus;
    icon?: AgentTimelineIconName;
    command?: string;
    output?: string;
    /** Host-supplied structured detail lines and file diffs. */
    details?: readonly AgentTimelineToolDetail[];
    files?: readonly AgentTimelineFileChange[];
    indent?: boolean;
    defaultOpen?: boolean;
    open?: boolean;
} | {
    /** A host tool-decision request; distinct from the ApprovalQuestion survey component. */
    kind: "approval";
    id: string;
    title: string; /** The tool's name, shown in mono beside the title; leave empty to hide it. */
    verb?: string;
    message?: string;
    argsText?: string;
    allowLabel: string;
    denyLabel: string;
    /** Optional third choice ("allow for this conversation"); needs `onApproveAlways` on the timeline. */
    alwaysLabel?: string;
    /**
     * `expired` (nobody answered in time), `timedout` (the agent moved on) and `failed` (the answer did not go
     * through) offer one way on through `onAskAgain`: "Ask again", "Resume" or "Retry".
     */
    decision?: "approved" | "rejected" | "expired" | "timedout" | "failed";
    decidedLabel?: string;
    /** While it waits, how long it still will, host-formatted and counted: "Expires in 0:12". */
    expiresIn?: ReactNode;
    /** Host-controlled in-flight acknowledgement; does not imply a decision. */
    busy?: boolean;
    /** Host may disable the decision controls while retaining the request. */
    disabled?: boolean;
    /** Anything the person should see before answering. Elements with `data-agent-answer` join the number keys. */
    content?: ReactNode;
    /** The current answer, shown on its button; otherwise the one last pressed. */
    choice?: AgentAnswer | (string & {});
    /** Answers of the host's own beside these, reported through `onAnswer`. */
    answers?: readonly AgentExtraAnswer[];
    /** `data-*` and `aria-*` attributes of the allow, always and deny buttons. */
    answerAttributes?: Partial<Record<AgentAnswer, AgentAnswerAttributes>>;
    /** This request's place among those waiting: "1 of 3". */
    queue?: {
        current: number;
        total: number;
    };
    /** Draws each answer's number key, or the host's own hint by answer id. */
    keyHints?: AgentKeyHints;
    /** When it was asked, host-formatted; shown once expired. */
    askedAt?: string;
};
/** New task rows are additive; the older AgentTimelineBlock union stays closed. */
interface AgentTimelineTaskBlock {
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
type AgentTimelineToolEntryBlock = Omit<Extract<AgentTimelineBlock, {
    kind: "tool";
}>, "icon" | "status" | "output"> & {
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
interface AgentTimelineToolApproval {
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
    queue?: {
        current: number;
        total: number;
    };
    keyHints?: AgentKeyHints;
    askedAt?: string;
}
/** Use this additive entry when a tool call is explicitly cancelled. */
type AgentTimelineCancelledToolBlock = Omit<AgentTimelineToolEntryBlock, "status"> & {
    status: "cancelled";
};
type AgentTimelineEntry = AgentTimelineBlock | AgentTimelineTaskBlock | AgentTimelineToolEntryBlock;
interface AgentTimelineSummary {
    steps: number;
    reasoning: number;
    tools: number;
    tasks: number;
    approvals: number;
}
interface AgentTimelineLabels {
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
interface AgentTimelineProps {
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
declare function AgentTimeline({ blocks, renderContent, onApprove: approve, onApproveAlways: approveAlways, onReject: reject, onAnswer: answer, onAskAgain: askAgain, labels, open, defaultOpen, onOpenChange, onToggleRow: toggleRow, onToggleDiff: toggleDiff, active, className, }: AgentTimelineProps): React.JSX.Element | null;

/** `waiting` means the job needs the person; `queued` has not started; `paused` was stopped for now; `stopping` was told to stop and has not yet. */
type AgentJobStatus = "queued" | "running" | "waiting" | "paused" | "stopping" | "done" | "failed" | "cancelled";
interface AgentJobCardLabels extends AgentTimelineLabels {
    /** The stop button. Default "Stop". */
    cancel?: string;
    /** Accessible name of the progress bar. Default "Progress". */
    progress?: string;
    /** Default "Pause". */
    pause?: string;
    /** Default "Resume". */
    resume?: string;
    /** The status line of a queued job without `statusText`. Default "Queued". */
    queued?: string;
    /** Default "Needs you". */
    waiting?: string;
    /** Default "Paused". */
    paused?: string;
    /** The status line of a stopping job without `statusText`. Default "Stopping…". */
    stopping?: string;
    /** Name of the fold button when there are sub-jobs and no steps. Default "3 sub-tasks". */
    subJobs?: (count: number) => string;
}
/** A job inside a job (a sub-agent): one row, with its own sub-jobs indented under it. */
interface AgentSubJob {
    id: string;
    title: React.ReactNode;
    status: AgentJobStatus;
    /** What it is doing, at the end of its row. */
    statusText?: string;
    /** Makes the row pressable: show this sub-agent's own transcript. */
    onOpen?: () => void;
    children?: readonly AgentSubJob[];
}
interface AgentJobCardProps {
    title: React.ReactNode;
    /** An optional glyph before the title. The status line already carries the spinner or check. */
    icon?: React.ReactNode;
    status: AgentJobStatus;
    /** Steps finished and steps in all: drives the progress bar. */
    done?: number;
    total?: number;
    /** The one status line ("Reading 2 of 5 · you can do something else"). */
    statusText?: string;
    /** Stop the job. The button shows while it is not over. */
    onCancel?: () => void;
    /** Shows a pause button while running. */
    onPause?: () => void;
    /** Shows a resume button while paused. */
    onResume?: () => void;
    /** The job's steps, as timeline task blocks. Open until the job is over, then collapsed. */
    steps?: readonly AgentTimelineTaskBlock[];
    /** Sub-agents' jobs, shown as rows with the steps. */
    children?: readonly AgentSubJob[];
    /** What the job produced (a report, a change, a data set…): sits below the steps, inside the card. */
    result?: React.ReactNode;
    /** Plain placement inside something that already is a row or card: no border, no title (the title stays as the accessible name). */
    compact?: boolean;
    labels?: AgentJobCardLabels;
    className?: string;
}
/**
 * A long job an assistant runs in the background. One line says what it is and where it has got to, a short bar shows how
 * far, and the steps and sub-agents sit under it: open until it is over, then folded. Presentational: the host runs the
 * job, reports `status` / `done` / `total` / `steps`, and handles stop, pause and resume.
 */
declare function AgentJobCard({ title, icon, status, done, total, statusText, onCancel, onPause, onResume, steps, children: jobs, result, compact, labels, className }: AgentJobCardProps): React.JSX.Element;

/** A stable-id answer choice in a host-owned questionnaire. */
interface ApprovalQuestionOption {
    id: string;
    label: ReactNode;
    detail?: ReactNode;
    disabled?: boolean;
}
interface ApprovalQuestionOtherOption {
    /** Stable ID stored in `optionIds`; do not use the option's array index. */
    id: string;
    label: ReactNode;
    placeholder?: string;
}
/** Data for one question. This collects answers; it does not authorize a tool action. */
interface ApprovalQuestionData {
    id: string;
    title: string;
    message?: ReactNode;
    type: "single" | "multiple";
    options: readonly ApprovalQuestionOption[];
    other?: ApprovalQuestionOtherOption;
    required?: boolean;
    /** An optional free-text field under the choices; stored in the answer's `notes`. */
    notes?: boolean | {
        label?: string;
        placeholder?: string;
    };
}
interface ApprovalQuestionAnswer {
    optionIds: readonly string[];
    otherText?: string;
    notes?: string;
}
type ApprovalQuestionAnswers = Readonly<Record<string, ApprovalQuestionAnswer>>;
interface ApprovalQuestionLabels {
    dismiss?: string;
    back?: string;
    next?: string;
    skip?: string;
    submit?: string;
    submitting?: string;
    otherPlaceholder?: string;
    progress?: (current: number, total: number) => string;
    notes?: string;
    /** Name of a page mark. */
    page?: (number: number, title: string) => string;
    /** The line of a lapsed request. Defaults "Expired · nobody answered in time", "Timed out · the agent went on without it", "Failed · it did not go through". */
    lapsed?: Partial<Record<"expired" | "timedout" | "failed", string>>;
    /** The one way on. Defaults "Ask again", "Resume", "Retry". */
    wayOn?: Partial<Record<"expired" | "timedout" | "failed", string>>;
    /** Name of the row of page marks. */
    pages?: string;
}
interface ApprovalQuestionProps {
    questions: readonly ApprovalQuestionData[];
    /** The host controls which stable question ID is visible. */
    activeQuestionId: string;
    /** Controlled answers keyed by stable question ID, containing stable option IDs. */
    answers: ApprovalQuestionAnswers;
    onAnswersChange: (answers: ApprovalQuestionAnswers) => void;
    onActiveQuestionChange?: (id: string) => void;
    onSkip?: (questionId: string) => void;
    onSubmit?: (answers: ApprovalQuestionAnswers) => void;
    /** Requests dismissal; the host decides whether to hide or cancel this question. */
    onDismiss?: () => void;
    /** Host-controlled request in flight; choices and navigation are disabled until it changes. */
    submitting?: boolean;
    /** Numbered marks under the question that jump to any of them. */
    pageMarks?: boolean;
    /** Offers Submit on every question, once all required ones are answered. */
    canSubmitAnytime?: boolean;
    /** Keys 1-9 choose the answers, in the order drawn, while focus is in the card and not in a field. @defaultValue false */
    numberKeys?: boolean;
    /** Draws each answer's number (and turns the number keys on). @defaultValue false */
    keyHints?: boolean;
    /** At the start of the foot, after Back: a link, a note, a control of the host's. */
    footer?: ReactNode;
    /** Host-controlled read-only state. */
    disabled?: boolean;
    /** Nobody answered in time, the agent went on, or the answers did not go through: they are kept, and `onAskAgain` is the one way on. */
    lapsed?: "expired" | "timedout" | "failed";
    onAskAgain?: () => void;
    labels?: ApprovalQuestionLabels;
    className?: string;
}
/** Controlled, explicit-step questionnaire adapted from Beautiful UI ApprovalCard's
 * question/choice interaction (commit 44a274e598395ab61e7c96c26fda2758780253b7,
 * components/primitives/ApprovalCard.tsx, MIT). It deliberately uses stable host
 * IDs rather than array indexes, and a questionnaire submit never approves or
 * executes a tool. Upstream MIT attribution is preserved in
 * `licenses/beautiful-ui-MIT.txt`.
 */
declare function ApprovalQuestion({ questions, activeQuestionId, answers, onAnswersChange, onActiveQuestionChange, onSkip, onSubmit, onDismiss, submitting, disabled, pageMarks, canSubmitAnytime, numberKeys, keyHints, footer, labels, className, lapsed, onAskAgain, }: ApprovalQuestionProps): React.JSX.Element | null;

type AgentPlanStatus = "pending" | "active" | "waiting" | "done" | "skipped" | "failed";
interface AgentPlanItem {
    id: string;
    label: React.ReactNode;
    status: AgentPlanStatus;
    /** A short second line: why it was skipped, what failed, what it found. */
    note?: React.ReactNode;
    /** What the step came to, at the end of its row ("128 files"). */
    result?: React.ReactNode;
    /** A long label and note wrap instead of being cut off. */
    wrap?: boolean;
    /** What the step asks before it goes on; shown with Approve and Skip while its `status` is "waiting". */
    ask?: React.ReactNode;
}
/** How the run as a whole stands. */
type AgentPlanRunStatus = "proposed" | "running" | "waiting" | "stopped" | "done" | "failed";
interface AgentPlanLabels {
    /** Default "Plan". */
    title?: string;
    /** Default "3 of 7". */
    count?: (done: number, total: number) => string;
    /** Spoken before each item. */
    pending?: string;
    active?: string;
    done?: string;
    skipped?: string;
    failed?: string;
    waiting?: string;
    /** The status word in the header. Defaults "Running", "Waiting for you", "Stopped", "Finished", "Failed". */
    status?: Partial<Record<AgentPlanRunStatus, string>>;
    /** @deprecated Not drawn: the count in the header says it. */
    step?: (current: number, total: number) => string;
    /** Default "Stopped after 2 of 5". */
    stoppedAfter?: (done: number, total: number) => string;
    /** The one line of a finished plan. Default "Finished in 0:10", or "Finished" without a time. */
    finished?: (time: string | undefined) => string;
    /** After it. Default "5 steps", or "3 of 5 steps" when some did not run. */
    steps?: (done: number, total: number) => string;
    /** Default "Stop". */
    stop?: string;
    /** Default "Run plan". */
    run?: string;
    /** Default "Run again". */
    runAgain?: string;
    /** Default "Edit". */
    edit?: string;
    /** Ends editing. Default "Done". */
    finishEditing?: string;
    /** Default "Add step". */
    addStep?: string;
    /** In an empty step. Default "Describe the step". */
    placeholder?: string;
    /** Name of a step's field. Default "Step 2". */
    field?: (position: number) => string;
    /** Default "Move step 2". */
    move?: (position: number) => string;
    /** Default "Remove step 2". */
    remove?: (position: number) => string;
    /** Default "Approve". */
    approve?: string;
    /** Default "Skip". */
    skip?: string;
    /** What is spoken while a step is dragged. */
    reorder?: ReorderLabels;
}
interface AgentPlanProps {
    items: readonly AgentPlanItem[];
    /** Controlled fold; pair with `onOpenChange`. */
    open?: boolean;
    /** @defaultValue true */
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    labels?: AgentPlanLabels;
    className?: string;
    /** Time spent so far, as the host counts it; shown as m:ss. */
    elapsedMs?: number;
    /** A status word in the header; `done` also says the plan is complete. */
    status?: AgentPlanRunStatus;
    /** Puts Stop at the end of the header while the plan runs or waits. */
    onStop?: () => void;
    /** Puts Run plan under the steps while `status` is "proposed". */
    onRun?: () => void;
    /** Puts Run again there once the plan is stopped, finished or failed. */
    onRunAgain?: () => void;
    /**
     * Puts Edit under the steps of a proposed plan (at the end of the header of a stopped one): steps not yet run can be renamed, added, removed and
     * dragged into another order. A step whose `label` is not a string can be moved and removed only.
     */
    onItemsChange?: (items: AgentPlanItem[]) => void;
    /** Controlled editing; pair with `onEditingChange`. */
    editing?: boolean;
    onEditingChange?: (editing: boolean) => void;
    /** The yes of a waiting step. */
    onApprove?: (id: string) => void;
    onSkip?: (id: string) => void;
    /** The steps scroll past this height; the header stays where it is. A number is pixels. */
    maxHeight?: number | string;
    /** A complete plan (`status="done"`, or a timed one with every step done or skipped) folds to one line. @defaultValue true */
    collapseWhenDone?: boolean;
}
/**
 * The to-do list an agent keeps while it works: one line an item with an optional note, and how many are done.
 * Presentational: the host owns the items, their status and the time. It folds; a click wins.
 * With `onRun` and `onItemsChange` it is first a proposal that can be edited; a waiting step asks in its own row.
 * The proposal, the editing, the ask, the run's time, results and one-line finish adapt Beautiful UI's `TaskRowsPlan.tsx` (commit d89776f, MIT).
 */
declare function AgentPlan({ items, open, defaultOpen, onOpenChange, labels, className, elapsedMs, status, onStop, collapseWhenDone, onRun, onRunAgain, onItemsChange, editing, onEditingChange, onApprove, onSkip, maxHeight }: AgentPlanProps): React.JSX.Element | null;

type AgentRunPhase = "thinking" | "acting" | "observing" | "reflecting" | "responding" | "waiting";
type AgentRunTerminalPhase = "completed" | "failed" | "cancelled";
/** Additive runtime phase type; `AgentRunPhase` remains the legacy activity union. */
type AgentRunState = AgentRunPhase | AgentRunTerminalPhase;
interface AgentRunStatusProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** Runtime-owned summary of the one activity currently in progress. */
    label: string;
    phase?: AgentRunState;
    /** Keeps the row layout stable while disabling decorative motion. */
    active?: boolean;
    /**
     * Host-formatted elapsed time ("14s"). Shown in tabular numerals after the label; the
     * component never runs its own clock, so it can only show a value the engine reported.
     */
    elapsed?: string;
}
/**
 * Single-line activity state based on Beautiful UI's compact status header in
 * `components/primitives/ThinkingState.tsx` at commit
 * `44a274e598395ab61e7c96c26fda2758780253b7` (MIT). This row stays separate
 * from AgentTimeline so the host can show a current activity without adding a
 * second status badge to every durable process row.
 */
declare function AgentRunStatus({ label, phase, active, elapsed, className, ...props }: AgentRunStatusProps): React.JSX.Element;

/** What an assistant produced or used; picks its default mark. A kind the component does not know gets the document mark. */
type ArtifactKind = "document" | "code" | "web" | "data" | "image" | "video" | "audio" | "chart" | "file" | "diff" | "source" | "note" | "pack" | "quiz";
/** The mark of an artifact kind (a bare icon), for places that bring their own tile. */
declare function ArtifactKindIcon({ kind }: {
    kind: ArtifactKind;
}): React.JSX.Element;
/** The mark of an artifact kind on a ground of its own, for a grid of covers. In a row or a card an icon stands bare. */
declare function ArtifactKindTile({ kind, size, className }: {
    kind: ArtifactKind;
    size?: number;
    className?: string;
}): React.JSX.Element;
/** One file of a change. */
interface ArtifactChange {
    /** Its path: the folder is drawn quieter than the file's own name. */
    name: string;
    /** Lines the host has marked `add`, `remove` or `context` (see `CodeBlock` `lines`). With them the file opens. */
    lines?: readonly CodeLine[];
    /** Counts, where the lines are not given or are only a part. */
    added?: number;
    removed?: number;
    /** A word beside the counts: "New", "Renamed", "Deleted". */
    tag?: React.ReactNode;
    /** What happened to the file: its mark at the start of the row, which stands for `tag` where the card is narrow. @defaultValue "modified" */
    status?: "added" | "deleted" | "renamed" | "modified";
    /** Opens the file in the host instead of its lines here. */
    onOpen?: () => void;
    /** Whether its lines are drawn at first. Default: when it is the only file, or the whole change is short (60 lines). */
    defaultOpen?: boolean;
    /** Controls of this file's own, at the end of its row (open, undo…). */
    actions?: React.ReactNode;
    /** Said when the row is pointed at or focused: the full path, why it changed. */
    hint?: React.ReactNode;
    /** Under `review`: the name its decision is kept by. Default: `name`. */
    id?: string;
    /** Under `review`: the parts of the file that are answered one by one, instead of `lines`. */
    hunks?: readonly ArtifactHunk[];
}
/** A part of one file's change. */
interface ArtifactHunk {
    /** Unique in the whole card. */
    id: string;
    lines: readonly CodeLine[];
    /** Words over it ("Lines 12 to 30", "The retry"). Default: "Change 2 of 3". */
    title?: React.ReactNode;
}
type ArtifactDecision = "accepted" | "rejected";
interface ArtifactReviewLabels {
    accept?: string;
    reject?: string;
    accepted?: string;
    rejected?: string;
    undo?: string;
    acceptAll?: string;
    /** @defaultValue "3 of 7 left" */
    left?: (left: number, total: number) => string;
    done?: (accepted: number, rejected: number) => string;
    hunk?: (at: number, count: number) => string;
}
interface ArtifactReview {
    /** By hunk id, or by a file's `id` or `name`. What is not here is still open. */
    decisions?: Readonly<Record<string, ArtifactDecision>>;
    defaultDecisions?: Readonly<Record<string, ArtifactDecision>>;
    onDecisionsChange?: (decisions: Readonly<Record<string, ArtifactDecision>>) => void;
    /** The ones just answered ("Accept all" sends several); `undefined` when an answer is taken back. */
    onDecide?: (ids: readonly string[], decision: ArtifactDecision | undefined) => void;
    /** The changes can be read and not answered: while the host applies them. */
    disabled?: boolean;
    labels?: ArtifactReviewLabels;
}
interface ArtifactCardProps {
    title: React.ReactNode;
    /** What it is (document, code, web, data, image…): its default mark. `icon` wins when both are given. */
    kind?: ArtifactKind;
    /** `card` (default) is a bordered card; `row` is a borderless line for a list. */
    variant?: "card" | "row";
    /** "Report · 12 sections". Stands after the title, and under it where there is no room. */
    meta?: React.ReactNode;
    /** A look inside, under the title: a thumbnail or a few lines. Clipped to a short block; `card` only. */
    preview?: React.ReactNode;
    /** The changed files, for `kind="diff"`: a row each with its counts, which opens on its lines. `card` only. */
    changes?: readonly ArtifactChange[];
    /** Files shown before "Show more". @defaultValue 5 */
    maxFiles?: number;
    /** What a screen reader hears before a changed line. @defaultValue "Added:" and "Removed:" */
    changeLabels?: {
        added?: string;
        removed?: string;
        showAll?: (lines: number) => string;
        moreFiles?: (files: number) => string;
        fewerFiles?: string;
    };
    /** The leading mark (an icon); a document icon by default. */
    icon?: React.ReactNode;
    /** Host actions (open, export…). */
    actions?: React.ReactNode;
    onOpen?: () => void;
    openLabel?: string;
    /** It is the one open in the panel beside the thread: it takes the line at its left. */
    active?: boolean;
    /**
     * With `changes`, each file (or each of its `hunks`) can be accepted, rejected or left: A and R answer, the arrows
     * move, and "Accept all" takes what is left. `card` only.
     */
    review?: ArtifactReview;
    className?: string;
}
/** A compact card for something an assistant produced or used: a document, a change, a page, a data set, an image. */
declare function ArtifactCard({ title, kind, variant, meta, preview, changes, maxFiles, changeLabels, icon, actions, onOpen, openLabel, active, review, className }: ArtifactCardProps): React.JSX.Element;

interface JsonViewLabels {
    copy?: string;
    copied?: string;
    expandAll?: string;
    collapseAll?: string;
    /** The count on a closed object or array. */
    items?: (count: number) => string;
}
interface JsonViewProps {
    /** A parsed value, or JSON text. Text that does not parse renders as plain text under `invalid`. */
    value: unknown;
    /** Levels open at first. @defaultValue 2 */
    defaultDepth?: number;
    labels?: JsonViewLabels;
    /** Shown above a text value that is not valid JSON. */
    invalid?: React.ReactNode;
    /** Called with the pretty-printed text after the copy button. The default writes to the clipboard. */
    onCopy?: (text: string) => void | Promise<void>;
    className?: string;
}
/**
 * A structured (JSON) reply, pretty-printed as a collapsible tree with copy, for answers the host asked the model to
 * return as JSON. Siblings followed: CodeBlock's mono 12px listing and copy affordance, TokenConfidence's quiet
 * elevated surface; value colours are the status helpers (text-success / text-info / text-warning), so every theme follows.
 */
declare function JsonView({ value, defaultDepth, labels, invalid, onCopy, className }: JsonViewProps): React.JSX.Element;

/** The one activity the run is in now, shown beside the assistant's name. Host-owned; `elapsed` is a host-formatted string. */
interface AgentChatStatus {
    label: string;
    phase?: AgentRunState;
    active?: boolean;
    elapsed?: string;
}
/** The model's reasoning for a reply. While it streams with no answer yet the block is open, then it folds; a click wins. */
interface AgentChatReasoning {
    content: string;
    /** Reasoning text is still arriving. */
    streaming?: boolean;
    /** "Thought for 4 s", once reasoning has finished. */
    doneLabel?: string;
    steps?: readonly ThinkingBlockStep[];
    labels?: ThinkingBlockLabels;
    /** Set it to hold the block open or shut. Left out, it is open while it streams with no answer yet, and a click wins. */
    open?: boolean;
    /** A click asked for this state. */
    onOpenChange?: (open: boolean) => void;
}
/**
 * One piece of a reply that alternates between words and work. `id` must be stable: it keeps a part's open state and
 * its streaming position. A part is redrawn only when one of its own fields changes, so keep the arrays and callbacks
 * of finished parts (and `renderContent`) identical between renders.
 */
type AgentReplyPart = {
    id: string;
} & ({
    type: "text";
    content: string;
    streaming?: boolean;
} | ({
    type: "reasoning";
} & AgentChatReasoning)
/** An `AgentTimeline`, with all its props. Its handlers win over the reply's, for this part's approvals. */
 | ({
    type: "tools";
    entries: AgentTimelineEntry[];
} & Omit<AgentTimelineProps, "blocks">) | ({
    type: "plan";
} & AgentPlanProps) | ({
    type: "question";
} & ApprovalQuestionProps) | ({
    type: "artifact";
} & ArtifactCardProps) | ({
    type: "job";
} & AgentJobCardProps) | {
    type: "node";
    node: React.ReactNode;
});
interface AgentReplyProps {
    /** The message this reply belongs to; `renderContent` is given it, so one function serves every row. */
    messageId?: string;
    /**
     * The reply in order: say something, run tools, say more, show a file, ask, go on. When given, it is what the body is
     * made of, and `reasoning`, `tools`, `content` and `questions` are not drawn. `confidence`, `footer`, sources and
     * actions stay at the end.
     */
    parts?: readonly AgentReplyPart[];
    /** The answer text. Paced for display while `streaming`. */
    content?: string;
    /** The answer is still arriving. */
    streaming?: boolean;
    reasoning?: AgentChatReasoning;
    /** Tool calls, tasks and approvals as one AgentTimeline. */
    tools?: AgentTimelineEntry[];
    toolsLabels?: AgentTimelineLabels;
    onApprove?: (id: string) => void;
    onReject?: (id: string) => void;
    /** The optional third approval answer (`alwaysLabel` on an approval block). */
    onApproveAlways?: (id: string) => void;
    /** A host-owned question flow (ApprovalQuestion) shown under the timeline. */
    questions?: ApprovalQuestionProps;
    /** Cited pages: they become the "N sources" control on the answer row. */
    sources?: readonly StreamingSource[];
    sourcesLabels?: ChatSourcesLabels;
    /** A source in the "N sources" list was chosen (see `ChatSources`' `onSelect`); its link is still followed. */
    onSourceSelect?: (source: StreamingSource) => void;
    /** Answer actions (copy, retry, feedback) on the same row as the sources control. */
    actions?: React.ReactNode;
    /** The ready-made bar (`MessageActions`): copy, try again, rating, read aloud, share, more. It comes after `actions`. */
    actionBar?: MessageActionsProps;
    /** Why the reply is not there or not whole (`ReplyNotice`): a rate limit, a lost connection, stopped part way. */
    notice?: ReplyNoticeProps;
    /** Per-token probabilities for the answer (a `logprobs` reply): shaded text with the top alternatives on hover. */
    confidence?: Pick<TokenConfidenceProps, "tokens" | "labels">;
    /** The answer is structured JSON: once the reply has finished, show it as a collapsible tree with copy instead of text. */
    structured?: Pick<JsonViewProps, "labels" | "invalid" | "onCopy" | "defaultDepth">;
    /** Anything below the answer: notes, limits. */
    footer?: React.ReactNode;
    /** Shown instead of an empty answer once the reply has finished with no text. */
    emptyText?: React.ReactNode;
    /** Render the answer, e.g. with a MarkdownRenderer. Plain pre-wrapped text by default. */
    renderContent?: (text: string, context: {
        streaming: boolean;
        sources?: readonly StreamingSource[];
        id?: string;
    }) => React.ReactNode;
    /** Render the reasoning text. Plain by default. */
    renderReasoning?: (text: string) => React.ReactNode;
    className?: string;
}
/**
 * The body of an assistant reply: reasoning, tool timeline, answer text (or ordered `parts`) and the answer row (actions plus "N sources").
 * Used by `AgentChat` for each message, and on its own wherever a reply is shown outside a transcript (a compare column).
 */
declare function AgentReply({ actionBar, ...reply }: AgentReplyProps): React.JSX.Element;
/** A transcript row. An assistant row carries the same fields as `AgentReply`; its `renderContent` overrides the chat-wide one. */
interface AgentChatMessage extends Omit<AgentReplyProps, "className"> {
    id: string;
    role: "user" | "assistant";
    /** When it was sent: a `Date` is written as a time in the page's language, anything else as given. */
    timestamp?: React.ReactNode | Date;
    /** Next things to ask, under the newest message once it has finished. */
    followUps?: readonly string[];
    onFollowUp?: (text: string, index: number) => void;
    name?: React.ReactNode;
    /** The speaker of the row above goes on: no avatar and no name again. `groupSpeakers` works this out by itself. */
    continued?: boolean;
    /** This row's avatar, for a thread with more than one assistant; wins over `assistantAvatar`. */
    avatar?: React.ReactNode;
    /** Chips after the name (generation stats, model, mode). */
    badges?: React.ReactNode;
    /** The run-status badge beside the name. */
    status?: AgentChatStatus;
    /** A user row only: the passage this message answers. */
    quote?: {
        text: string;
        messageId?: string;
    };
    /** Its attachments (images, documents): above the text of a user message, under that of a reply. */
    attachments?: React.ReactNode;
    /** A user row only: mentions in its `content`, a string, drawn as capsules at their `at`. */
    mentions?: readonly ChatMention[];
    /** A user row only: shows the edit pencil; saving calls `onSubmit` with the new text and the host resends. */
    edit?: AgentChatEdit;
    /** More than one version of this row (a regenerated reply, an edited prompt): shows the "2 / 3" switcher. */
    versions?: MessageVersionsProps;
    className?: string;
}
/**
 * A line between messages, in `messages` where it belongs: a day, another model, a checkpoint. See `ChatMarker`.
 * It names every field of a message as absent, so code that reads `messages[i].content` still compiles.
 */
type AgentChatMarker = ChatMarkerProps & {
    id: string;
    role: "marker";
} & {
    [Field in Exclude<keyof AgentChatMessage, keyof ChatMarkerProps | "id" | "role">]?: undefined;
};
type AgentChatEntry = AgentChatMessage | AgentChatMarker;
interface AgentChatEdit {
    onSubmit: (text: string) => void;
    /** Adds "Save" beside "Save and send": keep the text without resending. */
    onSaveOnly?: (text: string) => void;
    /** Disable the pencil, e.g. while a reply streams. */
    disabled?: boolean;
    labels?: MessageEditorLabels & {
        open?: string;
    };
}
interface AgentChatEmptyState {
    icon?: React.ReactNode;
    title: string;
    description?: string;
    /** Starter prompts; picking one calls `onPick`. */
    suggestions?: readonly string[];
    onPick?: (text: string) => void;
    disabled?: boolean;
    groupLabel?: string;
    /** `data-testid` of the starter-prompt group. */
    testId?: string;
}
interface AgentChatProps {
    /** The id of the user row whose editor is open; with `onEditingChange` the host controls it (Up Arrow in the composer). Leave both off to let rows manage it. */
    editingId?: string | null;
    onEditingChange?: (id: string | null) => void;
    /** A ChatHeader (or any node) above the transcript. */
    header?: React.ReactNode;
    messages: readonly AgentChatEntry[];
    /** More rows after the messages, or the whole transcript when the host lays it out itself (a compare grid). */
    children?: React.ReactNode;
    /** Shown while there is nothing to show. */
    empty?: AgentChatEmptyState | React.ReactNode;
    /** The composer; value, models, commands, sources and attachments are all host state. Leave it out to show a thread read-only. */
    composer?: ChatComposerProps;
    /** Notices pinned between the transcript and the composer. */
    notices?: React.ReactNode;
    /** A line under the composer. */
    footnote?: React.ReactNode;
    renderContent?: AgentReplyProps["renderContent"];
    renderReasoning?: AgentReplyProps["renderReasoning"];
    /** Actions of an assistant row, asked for by the row that draws them, for rows with none of their own. */
    renderActions?: (id: string) => React.ReactNode;
    /** The same for the chips after the name. */
    renderBadges?: (id: string) => React.ReactNode;
    /** The bar of an assistant row with no `actionBar` of its own. */
    renderActionBar?: (id: string) => MessageActionsProps | undefined;
    /**
     * Leave out the avatar and the name when the same speaker goes on: the row above has the same role, name and avatar,
     * with no marker in between. @defaultValue false
     */
    groupSpeakers?: boolean;
    /** A user message longer than this many lines is folded behind "Show more"; 0 folds nothing. @defaultValue 12 */
    foldUserAfter?: number;
    foldLabels?: {
        showMore?: string;
        showLess?: string;
    };
    /** The language of times and days. Defaults to the page's `lang`. */
    locale?: string;
    /** The assistant's avatar; the default is YunUI's. */
    assistantAvatar?: React.ReactNode;
    jumpToLatestLabel?: string;
    /** Turn anchor, loading older, question steps: passed to the `ChatMessageList`. */
    list?: Omit<ChatMessageListProps, "children" | "empty" | "className" | "jumpToLatestLabel" | "ref">;
    /** `scrollToMessage`, `scrollToLatest`. */
    listRef?: React.Ref<ChatMessageListHandle>;
    /** A wider column for side-by-side replies. */
    wide?: boolean;
    /** Extra classes of the composer dock: a host with its own bottom bar adds the clearance it needs here. */
    dockClassName?: string;
    /** Sit the empty state a little above the middle (a full page); off inside a dialog. */
    liftEmpty?: boolean;
    className?: string;
    "data-testid"?: string;
}
/**
 * A complete agent chat workspace: header, a smart-scrolling transcript in one centred column, and the composer pinned under it.
 * It is fully host-driven. The host maps its own stream and state to messages (streamed text, reasoning, tool entries, sources,
 * run status, questions), composer props and callbacks; the component holds no data, requests nothing and runs no model.
 * Compose it from public pieces: ChatHeader, ChatMessageList, ChatMessage, ChatComposer, AgentRunStatus, ThinkingBlock,
 * AgentTimeline, ApprovalQuestion, ChatSources.
 */
declare function AgentChat({ header, messages, children, empty, composer, notices, footnote, renderContent, renderReasoning, renderActions, renderBadges, renderActionBar, groupSpeakers, foldUserAfter, foldLabels, locale, assistantAvatar, jumpToLatestLabel, list, listRef, wide, liftEmpty, dockClassName, editingId: editingControlled, onEditingChange, className, "data-testid": testId, }: AgentChatProps): React.JSX.Element;

interface AgentCompareColumn {
    id: string;
    /** A letter or short tag before the title ("A"). */
    tag?: React.ReactNode;
    title: React.ReactNode;
    /** Chips after the title: settings, generation stats, a verdict against column A. */
    meta?: React.ReactNode;
    /** The reply to show. Without it the column shows `placeholder`. */
    reply?: AgentReplyProps;
    /** Shown when there is no reply yet (queued, not run). */
    placeholder?: React.ReactNode;
    "data-testid"?: string;
}
interface AgentCompareProps {
    columns: readonly AgentCompareColumn[];
    /** Summary rows under the columns: deltas, a verdict table. Host-owned. */
    children?: React.ReactNode;
    className?: string;
    "data-testid"?: string;
}
/**
 * N replies to one prompt, side by side: one column on a phone, two from md, three or four from xl. Each column is a
 * Card with a header line (tag, title, host chips) over an `AgentReply`, so reasoning, tools, sources and the answer
 * look exactly as they do in `AgentChat`. The host runs the models and supplies every reply and verdict.
 */
declare function AgentCompare({ columns, children, className, "data-testid": testId }: AgentCompareProps): React.JSX.Element;

/**
 * AgentLoading — a pixel-grid loader with a shimmering label and an elapsed
 * clock, for the wait before an agent's first token or a long tool call.
 * Adapted from Beautiful UI's `components/primitives/LoadingState.tsx` at
 * commit 44a274e598395ab61e7c96c26fda2758780253b7 (MIT): the Drive / Dots /
 * Orbit grids and the label + mono timer layout. The Surfer video variant is
 * left out. It sits in the same row geometry as `AgentRunStatus` (13px label,
 * 14px indicator box, monochrome activity, muted meta) so the two can
 * replace each other in place. Elapsed time counts from the host's
 * `startedAt`, so remounting does not reset it.
 */
type AgentLoadingVariant = "drive" | "dots" | "orbit";
interface AgentLoadingProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** The single visible and accessible status text. */
    label: string;
    variant?: AgentLoadingVariant;
    /** Epoch ms the work started. Without it the clock counts from mount. */
    startedAt?: number;
    /** Show the elapsed clock. @defaultValue true */
    showElapsed?: boolean;
    /** Format the elapsed seconds. Defaults to `4.2s` / `1m 3.0s`. */
    formatElapsed?: (seconds: number) => string;
}
declare function AgentLoading({ label, variant, startedAt, showElapsed, formatElapsed, className, ...props }: AgentLoadingProps): React.JSX.Element;

/** Host-provided row in a proposed data change. */
type DiffTableState = "idle" | "busy" | "applied" | "error" | "cancelled" | "disabled";
type DiffTableChange = "remove" | "add" | "unchanged";
type DiffTableCategoryTone = "accent" | "muted" | "warning";
interface DiffTableRow {
    /** Stable host ID used by `selectedIds` and callbacks. */
    id: string;
    /** Primary cell and default accessible name for the row control. */
    primary: string;
    category: ReactNode;
    secondary: ReactNode;
    change: DiffTableChange;
    categoryTone?: DiffTableCategoryTone;
    accessibleLabel?: string;
    /** Keeps a changed row visible as context; it cannot be selected or applied. */
    disabled?: boolean;
}
interface DiffTableLabels {
    title?: ReactNode;
    hint?: ReactNode;
    /** The word before a row that would be taken away. Default "Remove". */
    remove?: string;
    /** And before one that would be added. Default "Add". */
    add?: string;
    /** Naming any column draws the rows as a table with these heads, in place of the sentences. */
    primaryColumn?: ReactNode;
    categoryColumn?: ReactNode;
    secondaryColumn?: ReactNode;
    selectionSummary?: (removals: number, additions: number) => ReactNode;
    apply?: (count: number) => ReactNode;
    reject?: ReactNode;
    applied?: (count: number) => ReactNode;
    busy?: ReactNode;
    error?: ReactNode;
    cancelled?: ReactNode;
    disabled?: ReactNode;
    includeRow?: (label: string) => string;
    /** When there are no rows. */
    empty?: ReactNode;
}
interface DiffTableProps {
    rows: readonly DiffTableRow[];
    /** Controlled IDs for included additions/removals. */
    selectedIds: readonly string[];
    onSelectionChange?: (selectedIds: readonly string[]) => void;
    /** Host callbacks; the component never marks a request successful itself. */
    onApply?: (selectedIds: readonly string[]) => void;
    onReject?: (selectedIds: readonly string[]) => void;
    state?: DiffTableState;
    /** Optional host-rendered request detail for non-idle states. */
    statusMessage?: ReactNode;
    /** Use when the host clears `selectedIds` after apply but wants to retain result count. */
    resultCount?: number;
    labels?: DiffTableLabels;
    className?: string;
}
/**
 * Review proposed row changes while keeping selection, apply/reject requests,
 * and request outcomes under host control. Adapted from the pinned MIT source
 * `reference/beautiful-ui/components/primitives/DiffTable.tsx` at
 * `44a274e598395ab61e7c96c26fda2758780253b7`.
 */
declare function DiffTable({ rows, selectedIds, onSelectionChange, onApply, onReject, state, statusMessage, resultCount, labels, className, }: DiffTableProps): React.JSX.Element;

/** One host-owned action in the contextual selection bar. */
interface SelectionAction {
    /** Stable host action identifier; callbacks receive `action ?? id`. */
    id: string;
    /** Optional localized visible label; defaults to the stable ID. */
    label?: ReactNode;
    icon?: ReactNode;
    /** Value reported to the host callback; defaults to `id`. */
    action?: string;
    /** Host-provided activity label for this action while the host reports busy. */
    busyLabel?: string;
}
type SelectionActionsState = "idle" | "busy" | "result" | "error" | "cancelled";
interface SelectionActionsLabels {
    keep?: string;
    discard?: string;
    placeholder?: string;
    submitInstruction?: string;
    customAction?: string;
    working?: string;
    error?: string;
    cancelled?: string;
    retry?: string;
    showMoreActions?: string;
    showFewerActions?: string;
    result?: string;
}
interface SelectionActionsProps {
    /** Optional prose immediately before the selected passage. */
    lead?: ReactNode;
    selectedText: string;
    /** Host-provided rewrite. It is never generated by this component. */
    resultText?: string;
    /** Host owns all request state; no internal request timer or optimistic result. */
    state?: SelectionActionsState;
    /** Host-owned actions. Omitting this uses the general-purpose default action set. */
    actions?: readonly SelectionAction[];
    /** Current host activity label; used only while `state="busy"`. */
    busyLabel?: ReactNode;
    labels?: SelectionActionsLabels;
    disabled?: boolean;
    onAction?: (action: string, instruction?: string) => void;
    onAccept?: (result: string) => void;
    onDismiss?: () => void;
    onRetry?: () => void;
    className?: string;
}
/**
 * Contextual actions anchored below host-selected text. The host supplies the
 * passage, generated result, request lifecycle, and callbacks. Adapted from the
 * pinned MIT source `reference/beautiful-ui/components/primitives/SelectionActions.tsx`
 * at `44a274e598395ab61e7c96c26fda2758780253b7`.
 */
declare function SelectionActions({ lead, selectedText, resultText, state, actions, busyLabel, labels, disabled, onAction, onAccept, onDismiss, onRetry, className, }: SelectionActionsProps): React.JSX.Element;

/** One labelled spec shown in the card's spec grid. */
interface ModelManagerField {
    label: ReactNode;
    value: ReactNode;
    /** @deprecated No effect: every field has a line of its own. */
    full?: boolean;
}
interface ModelManagerCardProps {
    /** Leading model icon. */
    icon?: ReactNode;
    /** Model display name (the card title). */
    name: ReactNode;
    /** Inline status badges next to the name (YAML, deprecated, inactive, suspended…). */
    nameBadges?: ReactNode;
    /** Id / alias chips rendered under the name. */
    ids?: ReactNode;
    /** Row-select control (a checkbox). Leads the identity line. */
    selectSlot?: ReactNode;
    /** Row actions (edit / enable / inspect / delete …), at the
     *  top right corner. */
    actions?: ReactNode;
    /** Labelled specs — provider, developer, type, status, context/resolution,
     *  max output, price: a name and a reading to a line. */
    fields?: ModelManagerField[];
    /** Capability badges + an optional label. */
    capabilities?: {
        label?: ReactNode;
        value: ReactNode;
    };
    /** Mark the card selected (a darker border and a tint). */
    selected?: boolean;
    /**
     * `card` (default) is the full admin card. `row` is one lean line for a long list inside a
     * settings group: icon, name + badges, ids, the capability glyphs inline, and `selectSlot`
     * (a switch, say) at the end beside `actions`. `fields` are not shown in a row.
     */
    variant?: "card" | "row";
    className?: string;
}
/** A model-management row as a card: identity first, then its facts. */
declare function ModelManagerCard({ icon, name, nameBadges, ids, selectSlot, actions, fields, capabilities, selected, variant, className, }: ModelManagerCardProps): React.JSX.Element;

interface CapabilitySelectorProps {
    /** Currently selected capability keys (controlled). */
    selected: string[];
    /** Called with the next selection when a capability is toggled. */
    onChange: (capabilities: string[]) => void;
    /** Disable interaction and dim the control. */
    disabled?: boolean;
    /** Button size: `sm` or `md` (default). */
    size?: "sm" | "md";
    /** @deprecated No effect: the chips wrap at their own width, so no name is cut off. */
    columns?: 2 | 3 | 4;
    /** Filters which capability set is shown (e.g. "image_generation", "audio", "video"). Defaults to the LLM set. */
    modelType?: string;
}
/** Multi-select chips for model capabilities; the option set adapts to `modelType`. */
declare function CapabilitySelector({ selected, onChange, disabled, size, modelType }: CapabilitySelectorProps): React.JSX.Element;

/**
 * Rounded provider icon — a thin alias over the canonical {@link ProviderIcon}
 * (rounded avatar style). Kept for call sites that prefer the short name.
 */
declare function ProviderIconImg({ provider, size }: {
    provider: string;
    size?: number;
}): React.JSX.Element;
/** Capability/type icon for a model (chat, embedding, tts, …). */
declare function ModelTypeIcon({ type, size }: {
    type: string;
    size?: number;
}): React.JSX.Element;

type FumadocsButtonVariant = 'primary' | 'outline' | 'ghost' | 'secondary';
type FumadocsButtonSize = 'sm' | 'icon' | 'icon-sm' | 'icon-xs';
declare const buttonVariants: (props?: ({
    variant?: FumadocsButtonVariant | null | undefined;
    color?: FumadocsButtonVariant | null | undefined;
    size?: FumadocsButtonSize | null | undefined;
} & class_variance_authority_types.ClassProp) | undefined) => string;
/** Variant props for {@link buttonVariants}: `variant`/`color` (primary, outline, ghost, secondary) and `size` (sm, icon, icon-sm, icon-xs). */
type ButtonProps = VariantProps<typeof buttonVariants>;

declare const PROVIDER_ICON_SLUGS: ReadonlySet<string>;

interface AccountMenuUser {
    /** Display name. Falls back to `fallbackName` when absent. */
    name?: string | null;
    /** Shown under the name in the menu header. */
    email?: string | null;
    /** Avatar image URL; initials from the name or email are shown when absent. */
    avatarUrl?: string | null;
}
interface AccountMenuItem {
    key: string;
    label: ReactNode;
    icon?: ElementType;
    /** Navigate on select. */
    href?: string;
    /** Or run something on select (takes precedence over `href`). */
    onSelect?: () => void;
}
interface AccountMenuProps {
    /**
     * The signed-in user, `null` when signed out, or `undefined` while the
     * answer is still unknown.
     *
     * The three-state shape is the point: a session cookie is usually
     * `httpOnly`, so the page cannot read it and only the server can answer.
     * While it is `undefined` this renders a fixed-size placeholder rather than
     * guessing — showing "sign in" first and swapping to an avatar makes every
     * page load look like it signed the reader out.
     */
    user: AccountMenuUser | null | undefined;
    /** Menu entries above the sign-out row. */
    items?: AccountMenuItem[];
    /** Where the signed-out button links. */
    signInHref: string;
    /** Called when the sign-out row is chosen. Omit to hide the row. */
    onSignOut?: () => void;
    /** Every string this renders — localize them yourself. */
    labels?: {
        signIn?: string;
        signOut?: string;
        /** Accessible name for the trigger, e.g. "{name} menu". */
        menu?: string;
        /** Shown when the user has no name. */
        fallbackName?: string;
    };
    className?: string;
}
/**
 * The navbar account control: a sign-in glyph when signed out, the reader's
 * avatar when signed in, and a menu with their identity, your links and a
 * sign-out row.
 *
 * Extracted from YunNEWS, which handles the signed-in swap better than the
 * other apps — hence upstreaming it so they all get it. Purely presentational:
 * the host fetches the session, supplies every label and owns each action.
 */
declare function AccountMenu({ user, items, signInHref, onSignOut, labels, className, }: AccountMenuProps): React.JSX.Element;

interface ArtifactVersion {
    id: string;
    /** The text of it: shown as source, copied and downloaded. */
    source?: string;
    /** What it looks like (rendered Markdown, a page, a picture). With both, the reader switches between them. */
    preview?: React.ReactNode;
    /** What changed, in a few words ("Shorter introduction"). */
    note?: React.ReactNode;
    /** The name a download gets; the panel's `filename` otherwise. */
    filename?: string;
    /** Still being written: its line breathes. */
    streaming?: boolean;
}
type ArtifactView = "preview" | "source";
interface ArtifactPanelLabels {
    /** Name of the panel for a screen reader where the title is not a string. @defaultValue "Artifact" */
    panel?: string;
    preview?: string;
    source?: string;
    view?: string;
    versions?: string;
    /** What a screen reader hears, and each line's tooltip. @defaultValue "Version 3 of 3" */
    version?: (at: number, count: number) => string;
    /** The words beside the lines. @defaultValue "Version 3" */
    versionName?: (at: number) => string;
    previousVersion?: string;
    nextVersion?: string;
    copy?: string;
    copied?: string;
    copyFailed?: string;
    download?: string;
    expand?: string;
    collapse?: string;
    close?: string;
    /** Name of the handle that changes the width. */
    resize?: string;
}
interface ArtifactPanelProps {
    /**
     * Open from the start, it stands beside the thread; where it would be a sheet over everything it stays away and
     * `onOpenChange(false)` says so, until the reader asks for it. @defaultValue true
     */
    open?: boolean;
    /** With it the panel has a close button, and Escape inside it closes. */
    onOpenChange?: (open: boolean) => void;
    title: React.ReactNode;
    /** Quiet words after the title ("Document"). */
    meta?: React.ReactNode;
    kind?: ArtifactKind;
    icon?: React.ReactNode;
    /** Oldest first. */
    versions: readonly ArtifactVersion[];
    /** Left out, the newest is shown, and so is each newer one as it comes, until the reader goes back. */
    version?: string;
    defaultVersion?: string;
    onVersionChange?: (id: string) => void;
    view?: ArtifactView;
    defaultView?: ArtifactView;
    onViewChange?: (view: ArtifactView) => void;
    /** Width beside the thread, in px. The thread always keeps 320. @defaultValue 480 */
    width?: number;
    defaultWidth?: number;
    onWidthChange?: (width: number) => void;
    /** Over the whole space, thread included. */
    expanded?: boolean;
    defaultExpanded?: boolean;
    onExpandedChange?: (expanded: boolean) => void;
    filename?: string;
    /** Instead of the download of `source` as a file. */
    onDownload?: (version: ArtifactVersion) => void;
    /** The host's own actions, before copy and download. */
    actions?: React.ReactNode;
    labels?: ArtifactPanelLabels;
    /**
     * The thread. The panel then opens beside it, or over it as a sheet where the space is under 660px. Without it the
     * panel is the whole thing.
     */
    children?: React.ReactNode;
    className?: string;
}
/**
 * What an assistant made, opened beside the thread that made it: its versions, preview or source, copy, download,
 * full width and close. The thread is not rebuilt and keeps its place when the panel opens, closes or is dragged.
 */
declare function ArtifactPanel({ open, onOpenChange, title, meta, kind, icon, versions, version, defaultVersion, onVersionChange, view: givenView, defaultView, onViewChange, width: givenWidth, defaultWidth, onWidthChange, expanded: givenExpanded, defaultExpanded, onExpandedChange, filename, onDownload, actions, labels, children, className }: ArtifactPanelProps): React.JSX.Element | null;

interface CommandOutputLabels {
    /** Name of the scrolling region. @defaultValue "Command output" */
    region?: string;
    running?: string;
    /** @defaultValue "Exit 0" */
    exit?: (code: number) => string;
    stopped?: string;
    /** While it runs and has said nothing. */
    waiting?: string;
    /** When it ended and said nothing. */
    empty?: string;
    showHidden?: (lines: number) => string;
    hideAgain?: (lines: number) => string;
    jump?: string;
    newLines?: (lines: number) => string;
    copy?: string;
    copied?: string;
    copyFailed?: string;
}
interface CommandOutputProps {
    /** Everything written so far, ANSI colours and all. Give the whole text each time; only what is new is read. */
    output: string;
    /** The command itself, drawn over its output. Leave it out under a row that already says it. */
    command?: string;
    /** Still writing: the line beside the command breathes and the view follows the newest words. */
    running?: boolean;
    /** How it ended. 0 is said quietly, anything else with a red dot. */
    exitCode?: number | null;
    /** Ended by someone, not by itself. */
    stopped?: boolean;
    /** Host-formatted time ("12.4s"). */
    duration?: string;
    /** Lines kept in view at the start and at the end of a long output; the middle is folded. @defaultValue 20 and 100 */
    head?: number;
    tail?: number;
    /** The folded middle. */
    expanded?: boolean;
    defaultExpanded?: boolean;
    onExpandedChange?: (expanded: boolean) => void;
    /**
     * Whether the view follows the newest words, for a switch of the host's own. Left out, it follows until the reader
     * scrolls up. The reader always comes first: scrolling up lets go and says so in `onFollowChange`.
     */
    follow?: boolean;
    onFollowChange?: (follow: boolean) => void;
    /** @defaultValue true */
    copyable?: boolean;
    labels?: CommandOutputLabels;
    /** A height class for the scrolling part. @defaultValue "max-h-72" */
    heightClass?: string;
    className?: string;
}
/**
 * What a command writes, as it writes it. It follows the newest words until the reader scrolls up, folds the middle
 * of a long run, and says how it ended. For the output of a `ToolCall` or a timeline step (`outputContent`), or alone.
 */
declare function CommandOutput({ output, command, running, exitCode, stopped, duration, head, tail, expanded: given, defaultExpanded, onExpandedChange, follow: givenFollow, onFollowChange, copyable, labels, heightClass, className }: CommandOutputProps): React.JSX.Element;

type AgentAvatarSize = 20 | 28 | 36 | 44 | 104;
type AgentAvatarState = "idle" | "working" | "waiting";
interface AgentAvatarProps {
    /** The same seed always draws the same mark: an agent's id or name. */
    seed: string;
    /** @defaultValue 28 */
    size?: AgentAvatarSize;
    /** Ink, or a colour of its own. @defaultValue "ink" */
    tone?: "ink" | "color";
    /** A colour the host gives this agent, as any CSS colour; wins over `tone`. */
    color?: string;
    /** `working` lights the squares in turn while on screen; `waiting` adds a dot. @defaultValue "idle" */
    state?: AgentAvatarState;
    /** How far a piece of work is, 0 to 1: the squares fill in reading order instead of drawing the mark, and one more is lit while `working`. */
    progress?: number;
    /** Names the agent for assistive technology. Without it the mark is decoration. */
    label?: string;
    className?: string;
}
/**
 * An agent's mark, from a seed: a shape of its own out of nine squares, the squares of `AgentLoading` and the context
 * meter. At work the full ones light in turn, as while loading. The idea of a seeded mark with idle, working and
 * waiting states follows Beautiful UI's `AgentAvatar.tsx` (commit d89776f, MIT); the drawing is YunUI's own.
 */
declare function AgentAvatar({ seed, size, tone, color, state, progress, label, className }: AgentAvatarProps): React.JSX.Element;
interface AgentAvatarGroupMember {
    /** The seed of the member's mark and colour, as in `AgentAvatar`. */
    id: string;
    /** Its own colour, as any CSS colour. Left out, the one its seed gives. */
    color?: string;
    state?: AgentAvatarState;
}
interface AgentAvatarGroupProps {
    /** The members, in order. Any number: the drawing grows with it. */
    agents: readonly AgentAvatarGroupMember[];
    /** `id` of the one who leads: drawn whole, with the rest as a badge on its corner; under 44px the first of the shared squares. */
    lead?: string;
    /** Side of the tile, in px. @defaultValue 36 */
    size?: number;
    className?: string;
}
/**
 * A group of agents as one mark of the same squares, drawn by how many there are: one is itself; two to nine share the
 * nine squares, a colour each; more grow a denser field with like colours side by side. A leader is drawn whole and
 * wears the others as a badge. Whoever works has its squares lit, one member after another. Decoration: write the
 * group's name beside it. (`AvatarGroup` overlaps round pictures.)
 */
declare function AgentAvatarGroup({ agents, lead, size, className }: AgentAvatarGroupProps): React.JSX.Element | null;

interface AgentHandoffProps {
    /** `id` (the seed) and colour of the agent that hands on. */
    from: {
        id: string;
        color?: string;
    };
    /** Of the one that takes over. */
    to: {
        id: string;
        color?: string;
    };
    /** Under way: the middle column carries it across. */
    active?: boolean;
    /** Under 28px it is two blocks and an arrow. @defaultValue 36 */
    size?: number;
    /** Said to assistive technology ("Research hands on to Writer"). Without it the mark is decoration. */
    label?: string;
    className?: string;
}
/** Work passing from one agent to another, in nine squares: the one at the left, the one at the right, and what is on its way between. */
declare function AgentHandoff({ from, to, active, size, label, className }: AgentHandoffProps): React.JSX.Element;
interface AgentActivityProps {
    /** How busy each day was, 0 to 1, oldest first. Up to 25 are drawn, the latest last. */
    days: readonly number[];
    color?: string;
    /** @defaultValue 36 */
    size?: number;
    /** Said to assistive technology ("Busy on 12 of the last 25 days"). Without it the mark is decoration. */
    label?: string;
    className?: string;
}
/** The last days of an agent as one tile: a square a day, the busier the fuller. For a calendar one can read, see `ArchiveCalendar`. */
declare function AgentActivity({ days, color, size, label, className }: AgentActivityProps): React.JSX.Element;

type ConnectRequestState = "idle" | "connecting" | "connected" | "failed";
interface ConnectRequestItem {
    id: string;
    /** What the connection would let the agent do. */
    title: string;
    reason?: ReactNode;
    /** The service's name, used in "Connect …". */
    service: string;
    /** The service's mark (a brand icon, a ProviderIcon). */
    icon?: ReactNode;
    /** What made the agent ask: one quiet line under the reason, cut to that line. Hidden once it failed. */
    evidence?: ReactNode;
    /** @defaultValue "idle" */
    state?: ConnectRequestState;
    /** Why it failed. */
    error?: ReactNode;
}
interface ConnectRequestLabels {
    region?: string;
    connect?: (service: string) => string;
    notNow?: string;
    connecting?: (service: string) => string;
    connected?: (service: string) => string;
    failed?: (service: string) => string;
    retry?: string;
    /** Closes a connected request. */
    done?: string;
    fold?: string;
    /** The folded line. */
    pill?: (count: number) => string;
    /** Name of the way to the next request. */
    show?: (title: string) => string;
    /** How many more wait, as words; pressing them brings the next forward. */
    more?: (count: number) => string;
}
interface ConnectRequestProps {
    /** The first is in front unless `activeId` says otherwise; the rest wait behind it. */
    requests: readonly ConnectRequestItem[];
    activeId?: string;
    onActiveChange?: (id: string) => void;
    onConnect?: (id: string) => void;
    /** "Not now", and "Done" once connected. The host removes the request. */
    onDismiss?: (id: string) => void;
    /** Unfolded. Pair with `onOpenChange` to control it. */
    open?: boolean;
    /** @defaultValue true */
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    labels?: ConnectRequestLabels;
    className?: string;
}
/**
 * The agent asks for the one connection that would let it do more. Where several wait it says how many; all of it folds to a pill.
 * Presentational: the host owns the requests and their state, and does the connecting.
 * Adapts Beautiful UI's `AgentAsk.tsx` (commit d89776f, MIT).
 */
declare function ConnectRequest({ requests, activeId, onActiveChange, onConnect, onDismiss, open, defaultOpen, onOpenChange, labels, className }: ConnectRequestProps): React.JSX.Element | null;

interface AutomationSlot {
    /** Reported to `onChange`. */
    id: string;
    /** What this part is ("Trigger", "Time"): names the control and heads its list. */
    label: string;
    value: string;
    /** Not drawn since a value is words in the sentence; kept for hosts that pass it. */
    icon?: ReactNode;
}
type AutomationPart = string | (AutomationSlot & {
    kind?: "choice";
    options: PickerOption[];
}) | (AutomationSlot & {
    kind: "text";
    placeholder?: string;
}) | (AutomationSlot & {
    kind: "time";
});
type AutomationChoice = Extract<AutomationPart, {
    options: PickerOption[];
}>;
/** One ending on offer while the sentence is written. */
interface AutomationSuggestion {
    /** The end of the text that it finishes ("when a fo" is finished from "a fo"). */
    typed: string;
    /** The value it becomes. Its `value` names the option whose label finishes the text. */
    part: AutomationChoice;
    /** Words written before the value (", then "), offered with it. `typed` is then the start of `lead` plus label. */
    lead?: string;
}
/** When a phrase can be finished, and into what. */
interface AutomationRule {
    /** Becomes the value's `id`. */
    id: string;
    /** What this part is ("Trigger"): names the value and heads the list. */
    label: string;
    options: PickerOption[];
    /** Not drawn; kept for hosts that pass it. */
    icon?: ReactNode;
    /** What must stand before the phrase, as `/when\s+$/i`. Without it the phrase may start anywhere. */
    after?: RegExp;
    /** Characters typed before it offers. @defaultValue 1 */
    minLength?: number;
    /** The words that lead into it (", then "). With it, the rule offers itself when its turn comes. */
    prompt?: string;
    /** The sentence is not complete without it. @defaultValue true */
    required?: boolean;
    /** Said under the sentence while it is missing: "Say what should happen". */
    missing?: string;
}
interface AutomationSentenceLabels {
    on?: string;
    off?: string;
    /** Name of the switch. */
    toggle?: string;
    /** Name of the field the sentence is written in. */
    input?: string;
    /** In the empty field. */
    placeholder?: string;
    /** Name of the list. */
    suggestions?: string;
    /** Said to a screen reader when an ending is offered. */
    offered?: (ending: string) => string;
    /** In a value's list. */
    remove?: string;
    /** While a required part is missing and its rule says nothing of its own. */
    incomplete?: string;
}
interface AutomationSentenceProps {
    /** Words and variable parts, in reading order. Spaces belong to the words. */
    parts?: readonly AutomationPart[];
    /** Uncontrolled: what the sentence starts as. */
    defaultParts?: readonly AutomationPart[];
    onChange?: (id: string, value: string) => void;
    /** The whole sentence, after words are typed, a value is added, changed or removed. */
    onPartsChange?: (parts: AutomationPart[]) => void;
    /** Given (or `suggest`), the sentence can be written. */
    rules?: readonly AutomationRule[];
    /** Endings for the text so far, in place of `rules`. Called while the field has focus. */
    suggest?: (text: string) => readonly AutomationSuggestion[];
    /** Whether the rule says enough to run: until then there is no switch. Default: every required rule has its value. */
    complete?: boolean;
    title?: ReactNode;
    enabled?: boolean;
    /** Shows the on/off switch in the foot. */
    onEnabledChange?: (enabled: boolean) => void;
    /** Host-formatted: "Last run 2 hours ago". */
    lastRun?: ReactNode;
    disabled?: boolean;
    labels?: AutomationSentenceLabels;
    className?: string;
}
/**
 * A rule written as a sentence. What may vary is words on a light ground: press to choose, or type over them; on/off
 * and the last run are below. With `rules` or `suggest` the sentence is also written: the likely next words wait in
 * faint ink, and taking them only darkens them where they stand. Presentational: the host owns the values.
 * Adapts Beautiful UI's `AutomationSentence.tsx` (commit d89776f, MIT).
 */
declare function AutomationSentence({ parts: given, defaultParts, onChange, onPartsChange, rules, suggest, complete: told, title, enabled, onEnabledChange, lastRun, disabled, labels, className }: AutomationSentenceProps): React.JSX.Element;

type RecommendationConfidence = "high" | "medium" | "low" | "none";
interface Recommendation {
    id: string;
    /** The suggestion, as a sentence. */
    title: ReactNode;
    /** Why the agent suggests it. */
    reason?: ReactNode;
    /** How sure the agent is, said in words after the reason. */
    confidence?: RecommendationConfidence;
    /** The words of the action. Default "Accept". */
    actionLabel?: string;
    /** And once done. Default "Accepted". */
    doneLabel?: string;
    /** Its line among the other options; `title` when not given. */
    summary?: ReactNode;
}
interface RecommendationCardLabels {
    accept?: string;
    accepted?: string;
    /** Heading over the other options. */
    otherOptions?: string;
    confidence?: Partial<Record<RecommendationConfidence, string>>;
}
interface RecommendationCardProps {
    /** The suggestion and its alternatives. The chosen one is shown; the others stand below it as lines to press. */
    options: readonly Recommendation[];
    /** What the card is asking: "Restock before the weekend?". */
    title?: ReactNode;
    selectedId?: string;
    /** @defaultValue the first option */
    defaultSelectedId?: string;
    onSelectedChange?: (id: string) => void;
    /** The option that has been done, or `null`. Uncontrolled, a press does it. */
    acceptedId?: string | null;
    onAccept?: (id: string) => void;
    /** The host is doing it. */
    busy?: boolean;
    /** Why it could not be done; the action stays for another try. */
    error?: ReactNode;
    labels?: RecommendationCardLabels;
    className?: string;
}
/**
 * A suggestion with its reason and how sure the agent is, the action, and the other options as plain lines; pressing
 * one makes it the suggestion. Presentational: the host owns the options and does the work.
 * Adapts Beautiful UI's `RecommendationCard.tsx` (commit d89776f, MIT).
 */
declare function RecommendationCard({ options, title, selectedId, defaultSelectedId, onSelectedChange, acceptedId, onAccept, busy, error, labels, className }: RecommendationCardProps): React.JSX.Element | null;

type CredentialSetupStatus = "idle" | "connecting" | "connected" | "failed";
interface CredentialField {
    /** Key of the value handed to `onConnect`. */
    id: string;
    label: string;
    /** Where to find it. */
    hint?: ReactNode;
    /** A page where it is found. */
    href?: string;
    linkLabel?: string;
    placeholder?: string;
    /** The host's complaint about this value. */
    error?: string;
    optional?: boolean;
    /** `false` for a value that is not secret (an id, a region, an address): a plain field that shows what was typed. @defaultValue true */
    secret?: boolean;
    /** The variable's name in a pasted `.env` block ("SERVICE_API_KEY"); `id` also matches. */
    env?: string;
    /** Recognises this secret by its shape, so one pasted into the wrong field moves here. */
    matches?: (value: string) => boolean;
    /** What the host shows once connected ("••••3f9a"). The component keeps no value. */
    masked?: string;
}
interface CredentialSetupLabels {
    connect?: string;
    connecting?: string;
    connected?: string;
    failed?: string;
    replace?: string;
    required?: string;
    optional?: string;
    getKey?: string;
    show?: (field: string) => string;
    hide?: (field: string) => string;
    moved?: (field: string) => string;
}
interface CredentialSetupProps {
    title: ReactNode;
    description?: ReactNode;
    /** The service's mark. */
    icon?: ReactNode;
    fields: readonly CredentialField[];
    /** @defaultValue "idle" */
    status?: CredentialSetupStatus;
    /** Why it failed. */
    reason?: ReactNode;
    /** Gets the trimmed values once. Keep them out of logs and state you persist. */
    onConnect?: (values: Record<string, string>) => void;
    /** Shows "Replace keys" once connected; the host then sets `status` back to "idle". */
    onReplace?: () => void;
    labels?: CredentialSetupLabels;
    className?: string;
}
/**
 * Connect a service with named secrets. The values live only in the fields, and are dropped once connected.
 * Adapts Beautiful UI's `CredentialSetup.tsx` (commit d89776f, MIT).
 */
declare function CredentialSetup({ title, description, icon, fields, status, reason, onConnect, onReplace, labels, className }: CredentialSetupProps): React.JSX.Element;

type QuizAnswer = number | number[] | boolean | string | null;
interface QuizQuestionView {
    id: string;
    type: "single" | "multi" | "truefalse" | "short";
    prompt: string;
    choices?: string[];
    /** where it came from ("講義.pdf p.3"), shown small under the prompt */
    source?: React.ReactNode;
}
interface QuizResultItem {
    id: string;
    correct: boolean;
    /** the correct answer, in the question's own terms (index / indexes / boolean / text) */
    answer?: QuizAnswer;
    explanation?: string;
    /** a grader's note (short answers) */
    feedback?: string;
}
interface QuizCardLabels {
    questions?: (n: number) => string;
    submit?: string;
    submitting?: string;
    retry?: string;
    score?: (right: number, total: number) => string;
    correct?: string;
    wrong?: string;
    answerIs?: string;
    yourAnswer?: string;
    trueLabel?: string;
    falseLabel?: string;
    shortPlaceholder?: string;
    unanswered?: (n: number) => string;
    multiHint?: string;
}
interface QuizCardProps {
    title: React.ReactNode;
    intro?: React.ReactNode;
    questions: QuizQuestionView[];
    answers: Record<string, QuizAnswer>;
    onAnswersChange: (answers: Record<string, QuizAnswer>) => void;
    /** set after grading: answers lock and each question shows right / wrong, the answer and the explanation */
    results?: QuizResultItem[] | null;
    onSubmit: () => void;
    onRetry?: () => void;
    submitting?: boolean;
    /** render a prompt / choice / explanation (Markdown, math); plain text by default */
    renderText?: (text: string) => React.ReactNode;
    /** extra controls in the header (export, open in a panel…) */
    actions?: React.ReactNode;
    labels?: QuizCardLabels;
    className?: string;
}
/**
 * A learning component: a quiz an assistant made (single choice, multiple choice, true or false, short answer). The host
 * owns the data and grading: it passes questions without answers, keeps the answers (controlled), submits, and passes
 * back a result per question. Prompts and explanations can be rich (`renderText`, e.g. Markdown with math).
 */
declare function QuizCard({ title, intro, questions, answers, onAnswersChange, results, onSubmit, onRetry, submitting, renderText, actions, labels, className }: QuizCardProps): React.JSX.Element;

interface MistakeCardLabels {
    /** "Your answer" */
    given?: string;
    /** "Answer" */
    answer?: string;
    /** shown when the question was left blank. Default "(no answer)". */
    noAnswer?: string;
    /** The words of the resolve button. Default "Got it". */
    resolve?: string;
}
interface MistakeCardProps {
    prompt: string;
    /** What the person answered; empty = left blank. */
    given?: string | null;
    /** The correct answer, in the question's own terms. */
    answer: string;
    explanation?: string;
    /** A muted line: how often it was missed, the topic. */
    meta?: React.ReactNode;
    /** Mark it learned. The button shows only when given. */
    onResolve?: () => void;
    /** Render text (Markdown, math); plain by default. */
    renderText?: (text: string) => React.ReactNode;
    labels?: MistakeCardLabels;
    className?: string;
}
/**
 * A learning component. One question answered wrongly: the prompt, what was answered and what was right (marked
 * the way `QuizCard` marks a graded question), and a way to say "I know this now".
 */
declare function MistakeCard({ prompt, given, answer, explanation, meta, onResolve, renderText, labels, className }: MistakeCardProps): React.JSX.Element;

interface ModelUsageRowLabels {
    /** "12 calls". Default English with a singular. */
    calls?: (n: number) => string;
    /** "3.4K tokens". Default `${formatTokensShort(n)} tokens`. */
    tokens?: (n: number) => string;
}
interface ModelUsageRowProps {
    /** The model's mark (an avatar in a rounded tile). */
    icon?: React.ReactNode;
    name: React.ReactNode;
    /** A muted line after the name: what it was used for. */
    detail?: React.ReactNode;
    calls?: number;
    tokens?: number;
    /** Cost in USD; `null` means the price is unknown and shows "—". Omit to leave the cost out. */
    usd?: number | null;
    /** 0–100: this row's share of the whole, drawn as a thin bar under the line. */
    share?: number;
    /** Replace the number formatting (default: `formatTokensShort`, `formatCostUsd(usd, 2)`). */
    formatTokens?: (n: number) => string;
    formatCost?: (usd: number | null) => string;
    labels?: ModelUsageRowLabels;
    className?: string;
}
/**
 * One model's line in a usage list: its mark and name, what it did, and calls ·
 * tokens · cost, in the short form every usage surface shows. Presentational;
 * the host sums its own data.
 */
declare function ModelUsageRow({ icon, name, detail, calls, tokens, usd, share, formatTokens, formatCost, labels, className }: ModelUsageRowProps): React.JSX.Element;

interface MemoryItemProps {
    /** The remembered sentence: the row's primary text. */
    value: React.ReactNode;
    /** A short label for what it is about ("Deploys"): first part of the quiet line under the sentence. */
    title?: React.ReactNode;
    /** What kind of memory, as plain text in the quiet line. Prefer grouping rows with `MemoryGroup`. */
    kind?: React.ReactNode;
    /** More for the quiet line (a date, a source). */
    meta?: React.ReactNode;
    /** Forget it. The button shows only when given. */
    onForget?: () => void;
    /** Accessible name of the forget button. Default "Forget". */
    forgetLabel?: string;
    className?: string;
}
/**
 * One thing an assistant remembers about the user: the sentence, one quiet line under it, and a
 * small button to forget it (shown on hover or focus with a mouse, always on touch screens).
 */
declare function MemoryItem({ value, title, kind, meta, onForget, forgetLabel, className }: MemoryItemProps): React.JSX.Element;
interface MemoryListProps {
    children?: React.ReactNode;
    /** Shown instead of the list when there are no children. */
    empty?: React.ReactNode;
    /** Accessible name of the list. */
    ariaLabel?: string;
    className?: string;
}
/** A list of `MemoryItem`s, with an empty line. */
declare function MemoryList({ children, empty, ariaLabel, className }: MemoryListProps): React.JSX.Element | null;
interface MemoryGroupProps {
    /** The section label ("Preferences", "Goals"). */
    label: React.ReactNode;
    children?: React.ReactNode;
    className?: string;
}
/** A small labelled section of `MemoryItem`s, so the kind is said once instead of on every row. */
declare function MemoryGroup({ label, children, className }: MemoryGroupProps): React.JSX.Element;

/** `warning`: it finished, but not cleanly (a command that ended with a non-zero exit code); say why in `reason`. */
type ToolCallStatus = "running" | "success" | "warning" | "error" | "approval" | "denied";
interface ToolCallLabels {
    /** Spoken status words, announced when a call changes state. */
    running?: string;
    success?: string;
    warning?: string;
    error?: string;
    approval?: string;
    denied?: string;
    input?: string;
    output?: string;
    allow?: string;
    deny?: string;
    retry?: string;
    copy?: string;
    copied?: string;
    copyFailed?: string;
    showMore?: string;
    showLess?: string;
}
interface ToolCallProps {
    /** The call in plain words ("Searched issues in repo"). Shimmers while running. */
    title: string;
    status: ToolCallStatus;
    /** The tool's mark: an icon or logo, drawn at 14px. */
    mark?: ReactNode;
    /** Quiet meta beside the status ("4 results"). */
    summary?: string;
    /** Host-formatted duration ("1.2s"). Never invented by the component. */
    duration?: string;
    /** Why a call failed or was denied; shown under the title. */
    reason?: string;
    /** The arguments, verbatim. */
    input?: string;
    /** The result, verbatim. */
    output?: string;
    /** The result drawn by the host, instead of `output`: a `CommandOutput`, a table. */
    outputContent?: ReactNode;
    /** Lines shown before "Show more". While the call waits for approval nothing is cut: the box scrolls. @defaultValue 8 */
    maxLines?: number;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    onApprove?: () => void;
    onDeny?: () => void;
    onRetry?: () => void;
    labels?: ToolCallLabels;
    /** Stagger index inside an opening group. */
    index?: number;
    className?: string;
}
/**
 * One tool call row for an agent transcript: the tool's mark and the call in plain
 * words, a live state while it runs, and the input and output one click away.
 * A call awaiting a decision shows inline Allow and Deny; a failed one shows its
 * reason and Retry. Presentational: the host owns status, text and every handler.
 * Interaction model studied from public documentation of Arc's tool-call row;
 * implementation is original.
 */
declare function ToolCall({ title, status, mark, summary, duration, reason, input, output, outputContent, maxLines, open, defaultOpen, onOpenChange, onApprove, onDeny, onRetry, labels, index, className, }: ToolCallProps): React.JSX.Element;
interface ToolCallGroupLabels {
    /** "Used 4 tools" once finished. */
    used?: (count: number) => string;
    /** "Using 3 tools" while any call is running. */
    using?: (count: number) => string;
    /** "Waiting for you" when a call needs a decision. */
    waiting?: string;
    /** "1 failed". */
    failed?: (count: number) => string;
    /** "1 warning". */
    warned?: (count: number) => string;
}
interface ToolCallGroupProps {
    /** `ToolCall` elements of one assistant turn. */
    children: ReactNode;
    /** Overlapping marks of the tools used, shown in the header. */
    marks?: ReactNode;
    /** What stands at the end of the header once finished: a host-formatted total time, or a node (`+9 −1` in colour). */
    duration?: ReactNode;
    /**
     * These calls are one round of a longer run ("Round 2"): the header reads the round, then the number of calls, and
     * stands on its own line with no card around the group.
     */
    round?: ReactNode;
    /** What the round used (tokens, cost), at the end of the header. Words, not controls: the header is a button. */
    usage?: ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Fold 450ms after every call has finished, unless the person opened or closed anything. @defaultValue true */
    autoCollapse?: boolean;
    labels?: ToolCallGroupLabels;
    className?: string;
}
/**
 * Several calls from one assistant turn under a quiet header. While the agent works
 * the header reads "Using 3 tools" with a shimmer; a call that needs a decision
 * opens a closed group; once every call has finished the list folds itself away so
 * the answer reads right under "Used 4 tools". Rows settle in 20ms apart when opened.
 */
declare function ToolCallGroup({ children, marks, duration, round, usage, open, defaultOpen, onOpenChange, autoCollapse, labels, className }: ToolCallGroupProps): React.JSX.Element;

interface ContextSegment {
    id: string;
    label: string;
    tokens: number;
    /** A status colour for a category that needs attention. Default: a step of ink, or of the brand under a colour theme. */
    tone?: SegmentTone;
    /** `reserved` is held back (auto-compact buffer), `deferred` is listed but not loaded and not counted. @defaultValue "used" */
    kind?: "used" | "reserved" | "free" | "deferred";
    /** What the category is made of; the row then folds open. */
    items?: readonly {
        id?: string;
        label: string;
        tokens?: number;
    }[];
}
interface UsageLabels {
    context?: string;
    /** Beside the percent. Default "475K of 1M". */
    of?: (used: string, limit: string) => string;
    /** Where the size of the window is not known. */
    unknownLimit?: string;
    /** Default "492K left". */
    left?: (tokens: string) => string;
    /** Accessible name of the meter button and the field. Default "Context: 47% used". */
    contextUsed?: (percent: string) => string;
    freeSpace?: string;
    details?: string;
    title?: string;
    close?: string;
    tokens?: string;
    models?: string;
    limits?: string;
    input?: string;
    output?: string;
    /** Output without its reasoning. Default "Answer". */
    answer?: string;
    reasoning?: string;
    cacheRead?: string;
    cacheWrite?: string;
    total?: string;
    /** Default "72% from cache". */
    fromCache?: (percent: string) => string;
    cost?: string;
    byDay?: string;
    /** Default "62% used". */
    percentUsed?: (percent: string) => string;
    /** Default `Resets ${when}`. */
    resets?: (when: string) => string;
    /** "12 calls" in a model row. */
    calls?: (n: number) => string;
    /** "3.4K tokens" in a model row. */
    modelTokens?: (n: number) => string;
}
interface UsageFormatters {
    /** Default three digits: "475K", "1.24M". */
    formatTokens?: (n: number) => string;
    /** `percent` is 0-100. Default "43.8%", or "<0.1%" for a trace. */
    formatPercent?: (percent: number, digits: number) => string;
    /** Default `$0.00`; `null` (price unknown) shows a dash. */
    formatCost?: (usd: number | null) => string;
}
interface ContextBreakdownProps extends Pick<UsageFormatters, "formatTokens" | "formatPercent"> {
    /** Tokens in the window now. */
    used: number;
    /** Size of the window. Left out (or 0) where it is not known: the count is shown, and no share of anything. */
    limit?: number;
    segments: readonly ContextSegment[];
    labels?: UsageLabels;
    className?: string;
}
/**
 * What fills a context window: the window as a field of squares, filled by category, and a row for each. Pointing at a
 * row lights its squares, and the other way round.
 */
declare function ContextBreakdown({ used, limit, segments, labels, formatTokens, formatPercent, className }: ContextBreakdownProps): React.JSX.Element;
interface ContextMeterProps extends ContextBreakdownProps {
    /** Adds the "Usage details" action to the popover. */
    onOpenDetails?: () => void;
}
/** Nine small squares that fill with the context window; pressing them shows the breakdown. */
declare function ContextMeter({ onOpenDetails, className, ...breakdown }: ContextMeterProps): React.JSX.Element;
interface UsageTotals {
    input?: number;
    output?: number;
    reasoning?: number;
    cacheRead?: number;
    cacheWrite?: number;
    /** Shown only when given: providers differ on what a total includes. */
    total?: number;
    /** 0-100. */
    cacheHitRate?: number;
    /** USD; `null` = price unknown. */
    cost?: number | null;
}
type UsageModel = {
    id: string;
} & Pick<ModelUsageRowProps, "name" | "icon" | "detail" | "calls" | "tokens" | "usd" | "share">;
interface UsagePlanLimit {
    id: string;
    label: string;
    /** How much of the window is used, 0-100. */
    percent: number;
    /** When it resets, already worded ("in 2 h", "Mon 09:00"). */
    resets?: string;
}
/** One day of the chart. The four parts are stacked, so they must not overlap (reasoning belongs to output). */
interface UsageDay {
    id: string;
    label: string;
    input?: number;
    output?: number;
    cacheRead?: number;
    cacheWrite?: number;
}
interface UsageDialogProps extends UsageFormatters {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    context?: Pick<ContextBreakdownProps, "used" | "limit" | "segments">;
    totals?: UsageTotals;
    models?: readonly UsageModel[];
    limits?: readonly UsagePlanLimit[];
    history?: readonly UsageDay[];
    labels?: UsageLabels;
    /**
     * What takes the focus when the dialog closes, for one opened from something that is gone by then (a row of a
     * menu). Without it the focus goes back to what had it before.
     */
    returnFocusRef?: React.RefObject<HTMLElement | null>;
    className?: string;
}
/** The whole of usage in a window of its own: context, plan limits, tokens, days and models. What has no data is left out. */
declare function UsageDialog({ open, onOpenChange, returnFocusRef, context, totals, models, limits, history, labels, formatTokens, formatPercent, formatCost, className }: UsageDialogProps): React.JSX.Element;

type AgentScreenStatus = "connecting" | "live" | "paused" | "ended" | "failed";
interface AgentScreenLabels {
    connecting: string;
    live: string;
    paused: string;
    ended: string;
    failed: string;
    retry: string;
    open: string;
    close: string;
    takeOver: string;
    handBack: string;
    /** Beside the status while the person drives. */
    inControl: string;
    record: string;
    stopRecording: string;
    recording: string;
    /** The short word beside the clock. */
    rec: string;
    /** The same when the session failed or ended while recording. */
    recStopped: string;
    /** What the picture is, to a screen reader. */
    screen: string;
    pointer: string;
}
interface AgentScreenProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
    status: AgentScreenStatus;
    /** The window's title, or whose screen it is. */
    title: string;
    /** The page's address. */
    address?: string;
    /** A picture or a video of the screen. */
    src?: string;
    /** When the address does not end in a video's extension. */
    mediaType?: "image" | "video";
    /** A live element instead of `src`: a canvas, a video fed by a stream, an iframe. It is built once and moved between the card and the viewer. */
    children?: ReactNode;
    /** Width over height of the screen. A picture or video reports its own. @defaultValue 1.6 */
    aspectRatio?: number;
    /** Where the pointer is, as fractions of the screen from its top left; `null` for none. */
    pointer?: {
        x: number;
        y: number;
    } | null;
    /** Who drives: shows Take over or Hand back. @defaultValue "agent" */
    controlledBy?: "agent" | "user";
    onTakeOver?: () => void;
    onHandBack?: () => void;
    recording?: boolean;
    /** When the recording began (epoch ms), so the clock survives a remount. Otherwise it counts from when this component first saw it. */
    recordingStartedAt?: number;
    /** Draws the Record and Stop button. */
    onRecordingChange?: (recording: boolean) => void;
    onRetry?: () => void;
    /** Why it failed or ended. */
    message?: ReactNode;
    /** The host's own buttons, beside Take over and Record in the viewer. */
    actions?: ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    labels?: Partial<AgentScreenLabels>;
}
/**
 * What an agent that uses a computer or a browser sees: a resting card that opens into a large viewer. The screen is
 * always whole, never cropped. Connecting to it, recording it and driving it are the host's; this draws them.
 */
declare function AgentScreen({ status, title, address, src, mediaType, children, aspectRatio, pointer, controlledBy, onTakeOver, onHandBack, recording, recordingStartedAt, onRecordingChange, onRetry, message, actions, open, defaultOpen, onOpenChange, labels, className, ...props }: AgentScreenProps): React.JSX.Element;

export { AccountMenu, type AccountMenuItem, type AccountMenuProps, type AccountMenuUser, AgentActivity, type AgentActivityProps, AgentAnswer, AgentAnswerAttributes, AgentAvatar, AgentAvatarGroup, type AgentAvatarGroupMember, type AgentAvatarGroupProps, type AgentAvatarProps, type AgentAvatarSize, type AgentAvatarState, AgentChat, type AgentChatEdit, type AgentChatEmptyState, type AgentChatEntry, type AgentChatMarker, type AgentChatMessage, type AgentChatProps, type AgentChatReasoning, type AgentChatStatus, AgentCompare, type AgentCompareColumn, type AgentCompareProps, AgentExtraAnswer, AgentHandoff, type AgentHandoffProps, AgentJobCard, type AgentJobCardLabels, type AgentJobCardProps, type AgentJobStatus, AgentKeyHints, AgentLoading, type AgentLoadingProps, type AgentLoadingVariant, AgentPlan, type AgentPlanItem, type AgentPlanLabels, type AgentPlanProps, type AgentPlanRunStatus, type AgentPlanStatus, AgentReply, type AgentReplyPart, type AgentReplyProps, type AgentRunPhase, type AgentRunState, AgentRunStatus, type AgentRunStatusProps, type AgentRunTerminalPhase, AgentScreen, type AgentScreenLabels, type AgentScreenProps, type AgentScreenStatus, type AgentSubJob, AgentTimeline, type AgentTimelineBlock, type AgentTimelineCancelledToolBlock, type AgentTimelineDiffLine, type AgentTimelineDiffTone, type AgentTimelineEntry, type AgentTimelineEntryIconName, type AgentTimelineFileChange, type AgentTimelineIconName, type AgentTimelineLabels, type AgentTimelineProps, type AgentTimelineSummary, type AgentTimelineTaskBlock, type AgentTimelineTaskDetail, type AgentTimelineTaskStatus, type AgentTimelineToolApproval, type AgentTimelineToolDetail, type AgentTimelineToolEntryBlock, type AgentTimelineToolEntryStatus, type AgentTimelineToolStatus, ApprovalQuestion, type ApprovalQuestionAnswer, type ApprovalQuestionAnswers, type ApprovalQuestionData, type ApprovalQuestionLabels, type ApprovalQuestionOption, type ApprovalQuestionOtherOption, type ApprovalQuestionProps, ArtifactCard, type ArtifactCardProps, type ArtifactChange, type ArtifactDecision, type ArtifactHunk, type ArtifactKind, ArtifactKindIcon, ArtifactKindTile, ArtifactPanel, type ArtifactPanelLabels, type ArtifactPanelProps, type ArtifactReview, type ArtifactReviewLabels, type ArtifactVersion, type ArtifactView, type AutomationPart, type AutomationRule, AutomationSentence, type AutomationSentenceLabels, type AutomationSentenceProps, type AutomationSuggestion, type ButtonProps, CapabilitySelector, CommandOutput, type CommandOutputLabels, type CommandOutputProps, ConnectRequest, type ConnectRequestItem, type ConnectRequestLabels, type ConnectRequestProps, type ConnectRequestState, ContextBreakdown, type ContextBreakdownProps, ContextMeter, type ContextMeterProps, type ContextSegment, type CredentialField, CredentialSetup, type CredentialSetupLabels, type CredentialSetupProps, type CredentialSetupStatus, DiffTable, type DiffTableCategoryTone, type DiffTableChange, type DiffTableLabels, type DiffTableProps, type DiffTableRow, type DiffTableState, type FumadocsButtonSize, type FumadocsButtonVariant, JsonView, type JsonViewLabels, type JsonViewProps, MemoryGroup, type MemoryGroupProps, MemoryItem, type MemoryItemProps, MemoryList, type MemoryListProps, MistakeCard, type MistakeCardLabels, type MistakeCardProps, ModelManagerCard, type ModelManagerCardProps, type ModelManagerField, ModelTypeIcon, ModelUsageRow, type ModelUsageRowLabels, type ModelUsageRowProps, PROVIDER_ICON_SLUGS, ProviderIconImg, type QuizAnswer, QuizCard, type QuizCardLabels, type QuizCardProps, type QuizQuestionView, type QuizResultItem, type Recommendation, RecommendationCard, type RecommendationCardLabels, type RecommendationCardProps, type RecommendationConfidence, type SelectionAction, SelectionActions, type SelectionActionsLabels, type SelectionActionsProps, type SelectionActionsState, ThinkingBlock, type ThinkingBlockLabels, type ThinkingBlockProps, type ThinkingBlockStep, type ThinkingStepStatus, ToolCall, ToolCallGroup, type ToolCallGroupLabels, type ToolCallGroupProps, type ToolCallLabels, type ToolCallProps, type ToolCallStatus, type UsageDay, UsageDialog, type UsageDialogProps, type UsageFormatters, type UsageLabels, type UsageModel, type UsagePlanLimit, type UsageTotals, buttonVariants };
