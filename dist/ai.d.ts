import * as React from 'react';
import { ReactNode, HTMLAttributes, ElementType } from 'react';
import * as class_variance_authority_types from 'class-variance-authority/types';
import { VariantProps } from 'class-variance-authority';
export { P as ProviderAvatar, e as ProviderIcon, f as ProviderNames, h as getDeveloperIconPath, i as getIconPath, j as getProviderIconOptions, n as normalizeProviderId } from './provider-icons-bgBTnami.js';
export { LanguageOption, LanguageSwitcher } from './language.js';
export { D as DiscordIcon, F as Footer, a as FooterLink, b as FooterProps, c as FooterSection, d as FooterSocial, G as GithubIcon, I as InstagramIcon, N as NavLink, e as Navbar } from './footer-BCd-S806.js';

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
 * sparkle header, plain status row and indented trace geometry, while the host
 * remains the only source of content and step state. It contains no run timer.
 */
declare function ThinkingBlock({ content, isStreaming, doneLabel, defaultOpen, open, onOpenChange, steps, selectedStepId, onStepSelect, labels, renderContent, }: ThinkingBlockProps): React.JSX.Element;

/**
 * AgentTimeline — host-fed activity, tool and task rows. The compact summary,
 * disclosure, inline detail and diff-chip interactions adapt Beautiful UI's
 * `ToolChips.tsx`, `TaskRows.tsx` and `ThinkingState.tsx` from commit
 * 44a274e598395ab61e7c96c26fda2758780253b7 (MIT). YunUI uses its existing
 * tokens, Badge, TextShimmer and Lucide icons. No demo fixtures or timers are
 * embedded; statuses and partial output come from the host.
 */
/** Kept at the original six icons for compatibility with complete Record maps. */
type AgentTimelineIconName = "terminal" | "search" | "globe" | "image" | "file" | "tool";
/** Additional icon names used only by the additive entry API. */
type AgentTimelineEntryIconName = AgentTimelineIconName | "think" | "write" | "run" | "read";
/** Kept unchanged for compatibility with existing exhaustive status switches. */
type AgentTimelineToolStatus = "running" | "done" | "error";
type AgentTimelineTaskStatus = "pending" | "running" | "done" | "failed" | "cancelled";
type AgentTimelineDiffTone = "add" | "del" | "context";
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
    decision?: "approved" | "rejected";
    decidedLabel?: string;
    /** Host-controlled in-flight acknowledgement; does not imply a decision. */
    busy?: boolean;
    /** Host may disable the decision controls while retaining the request. */
    disabled?: boolean;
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
}
/** Broader tool row used only in the additive AgentTimelineEntry API. */
type AgentTimelineToolEntryBlock = Omit<Extract<AgentTimelineBlock, {
    kind: "tool";
}>, "icon" | "status" | "output"> & {
    icon?: AgentTimelineEntryIconName;
    /** A host mark in place of the built-in glyph (e.g. an `IconTile` with the tool's own icon); about 20px. */
    iconNode?: ReactNode;
    status: AgentTimelineToolStatus | "cancelled";
    /** Additive rich host output slot; takes precedence over the legacy text output. */
    output?: string;
    outputContent?: ReactNode;
    /** A host control beside the row, outside its disclosure button (e.g. Undo for an action the agent took). */
    action?: ReactNode;
};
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
declare function AgentTimeline({ blocks, renderContent, onApprove, onApproveAlways, onReject, labels, open, defaultOpen, onOpenChange, onToggleRow, onToggleDiff, active, className, }: AgentTimelineProps): React.JSX.Element | null;

type AgentJobStatus = "running" | "done" | "failed" | "cancelled";
interface AgentJobCardLabels extends AgentTimelineLabels {
    /** The stop button. Default "Stop". */
    cancel?: string;
    /** Accessible name of the progress bar. Default "Progress". */
    progress?: string;
}
interface AgentJobCardProps {
    title: React.ReactNode;
    /** The leading mark; shown in a rounded-square tile. An hourglass while running and a check when done by default. */
    icon?: React.ReactNode;
    status: AgentJobStatus;
    /** Steps finished and steps in all: drives the progress bar while running. */
    done?: number;
    total?: number;
    /** The one status line ("Reading 2 of 5 · you can do something else"), shown with `AgentRunStatus`. */
    statusText?: string;
    /** Stop the job. The button shows only while running. */
    onCancel?: () => void;
    /** The job's steps, as timeline task blocks. Open while running, collapsed once finished. */
    steps?: readonly AgentTimelineTaskBlock[];
    /** What the job produced (a note, a quiz…): sits below the steps, inside the card. */
    result?: React.ReactNode;
    /** Plain placement inside something that already is a row or card: no border, no tile, no title (the title stays as the accessible name). */
    compact?: boolean;
    labels?: AgentJobCardLabels;
    className?: string;
}
/**
 * A background job in a conversation: what it is, one status line, a progress
 * bar, the steps it takes and, when it lands, what it made. Presentational: the
 * host polls the job and maps it onto these props.
 */
declare function AgentJobCard({ title, icon, status, done, total, statusText, onCancel, steps, result, compact, labels, className }: AgentJobCardProps): React.JSX.Element;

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
}
interface ApprovalQuestionAnswer {
    optionIds: readonly string[];
    otherText?: string;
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
    /** Host-controlled read-only state. */
    disabled?: boolean;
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
declare function ApprovalQuestion({ questions, activeQuestionId, answers, onAnswersChange, onActiveQuestionChange, onSkip, onSubmit, onDismiss, submitting, disabled, labels, className, }: ApprovalQuestionProps): React.JSX.Element | null;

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

/**
 * AgentLoading — a pixel-grid loader with a shimmering label and an elapsed
 * clock, for the wait before an agent's first token or a long tool call.
 * Adapted from Beautiful UI's `components/primitives/LoadingState.tsx` at
 * commit 44a274e598395ab61e7c96c26fda2758780253b7 (MIT): the Drive / Dots /
 * Orbit grids and the label + mono timer layout. The Surfer video variant is
 * left out. It sits in the same row geometry as `AgentRunStatus` (13px label,
 * 14px indicator box, primary-tinted activity, muted meta) so the two can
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
    /** Span both grid columns (e.g. a long price line). */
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
    /** Row-select control (a checkbox). Sits at the left of the top control bar. */
    selectSlot?: ReactNode;
    /** Row actions (edit / enable / inspect / delete …) — sit at the right of the
     *  top control bar (no footer rule). */
    actions?: ReactNode;
    /** Labelled specs — provider, developer, type, status, context/resolution,
     *  max output, price, … — laid out in a 2-column grid. */
    fields?: ModelManagerField[];
    /** Capability badges + an optional label. */
    capabilities?: {
        label?: ReactNode;
        value: ReactNode;
    };
    /** Mark the row selected (a ring + tint). */
    selected?: boolean;
    /**
     * `card` (default) is the full admin card. `row` is one lean line for a long list inside a
     * settings group: icon, name + badges, ids, the capability glyphs inline, and `selectSlot`
     * (a switch, say) at the end beside `actions`. `fields` are not shown in a row.
     */
    variant?: "card" | "row";
    className?: string;
}
/** A model-management row as a card (all admin columns, top-to-bottom). */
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
    /** Grid column count. @defaultValue 4 */
    columns?: 2 | 3 | 4;
    /** Filters which capability set is shown (e.g. "image_generation", "audio", "video"). Defaults to the LLM set. */
    modelType?: string;
}
/** Multi-select grid of toggleable model capabilities; the option set adapts to `modelType`. */
declare function CapabilitySelector({ selected, onChange, disabled, size, columns, modelType }: CapabilitySelectorProps): React.JSX.Element;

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

type FumadocsButtonSize = 'sm' | 'icon' | 'icon-sm' | 'icon-xs';
declare const buttonVariants: (props?: ({
    variant?: "primary" | "secondary" | "ghost" | "outline" | null | undefined;
    color?: "primary" | "secondary" | "ghost" | "outline" | null | undefined;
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
    /** Avatar image URL; a glyph is shown when absent. */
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
declare function QuizCard({ title, intro, questions, answers, onAnswersChange, results, onSubmit, onRetry, submitting, renderText, actions, labels, className }: QuizCardProps): React.JSX.Element;
/** What a stored study artifact is; picks its default mark. */
type ArtifactKind = "note" | "pack" | "quiz" | "source";
/** The mark of an artifact kind (a bare icon), for places that bring their own tile. */
declare function ArtifactKindIcon({ kind }: {
    kind: ArtifactKind;
}): React.JSX.Element;
/** The mark of an artifact kind in YunUI's rounded-square tile: one place that knows a note from a pack from a quiz. */
declare function ArtifactKindTile({ kind, size, className }: {
    kind: ArtifactKind;
    size?: number;
    className?: string;
}): React.JSX.Element;
interface ArtifactCardProps {
    title: React.ReactNode;
    /** What it is: its default mark (note, pack, quiz, source). `icon` wins when both are given. */
    kind?: ArtifactKind;
    /** `card` (default) is a bordered card; `row` is a borderless line for a list, with a smaller mark and a hover tint. */
    variant?: "card" | "row";
    /** "Study guide · 12 sections" */
    meta?: React.ReactNode;
    /** the leading mark (an icon); a document icon by default */
    icon?: React.ReactNode;
    /** host actions (open, export…) */
    actions?: React.ReactNode;
    onOpen?: () => void;
    openLabel?: string;
    className?: string;
}
/** A compact card for something an assistant produced: a note, a study guide, a report. */
declare function ArtifactCard({ title, kind, variant, meta, icon, actions, onOpen, openLabel, className }: ArtifactCardProps): React.JSX.Element;
interface MistakeCardLabels {
    /** "Your answer" */
    given?: string;
    /** "Answer" */
    answer?: string;
    /** shown when the question was left blank. Default "(no answer)". */
    noAnswer?: string;
    /** Accessible name of the resolve button. Default "I know this now". */
    resolve?: string;
}
interface MistakeCardProps {
    prompt: string;
    /** What the student answered; empty = left blank. */
    given?: string | null;
    /** The correct answer, in the question's own terms. */
    answer: string;
    explanation?: string;
    /** A muted line: how often it was missed, the subject. */
    meta?: React.ReactNode;
    /** Mark it learned. The button shows only when given. */
    onResolve?: () => void;
    /** Render text (Markdown, math); plain by default. */
    renderText?: (text: string) => React.ReactNode;
    labels?: MistakeCardLabels;
    className?: string;
}
/**
 * One question the student got wrong: the prompt, what they answered and what was right (in the
 * same tinted boxes `QuizCard` grades with), and a way to say "I know this now".
 */
declare function MistakeCard({ prompt, given, answer, explanation, meta, onResolve, renderText, labels, className }: MistakeCardProps): React.JSX.Element;

interface ModelUsageRowLabels {
    /** "12 calls". Default English with a singular. */
    calls?: (n: number) => string;
    /** "3.40K tokens". Default `${formatTokenCount(n)} tokens`. */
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
    /** Replace the number formatting (default: `formatTokenCount`, `formatCostUsd(usd, 2)`). */
    formatTokens?: (n: number) => string;
    formatCost?: (usd: number | null) => string;
    labels?: ModelUsageRowLabels;
    className?: string;
}
/**
 * One model's line in a usage list: its mark and name, what it did, and calls ·
 * tokens · cost, formatted the way `GenerationStats` formats them. Presentational;
 * the host sums its own data.
 */
declare function ModelUsageRow({ icon, name, detail, calls, tokens, usd, share, formatTokens, formatCost, labels, className }: ModelUsageRowProps): React.JSX.Element;

interface MemoryItemProps {
    /** The remembered sentence: the row's primary text. */
    value: React.ReactNode;
    /** A short label for what it is about ("Study needs"): first part of the quiet line under the sentence. */
    title?: React.ReactNode;
    /** What kind of memory, as plain text in the quiet line. Prefer grouping rows with `MemoryGroup`. */
    kind?: React.ReactNode;
    /** More for the quiet line (a date, progress). */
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
/** A divided list of `MemoryItem`s, with an empty line. */
declare function MemoryList({ children, empty, ariaLabel, className }: MemoryListProps): React.JSX.Element | null;
interface MemoryGroupProps {
    /** The section label ("Preferences", "Goals"). */
    label: React.ReactNode;
    children?: React.ReactNode;
    className?: string;
}
/** A small labelled section of `MemoryItem`s, so the kind is said once instead of on every row. */
declare function MemoryGroup({ label, children, className }: MemoryGroupProps): React.JSX.Element;

type ToolCallStatus = "running" | "success" | "error" | "approval" | "denied";
interface ToolCallLabels {
    /** Spoken status words, announced when a call changes state. */
    running?: string;
    success?: string;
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
    /** The tool's mark: an icon or logo, 16px. */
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
    /** Lines shown before "Show more". @defaultValue 8 */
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
declare function ToolCall({ title, status, mark, summary, duration, reason, input, output, maxLines, open, defaultOpen, onOpenChange, onApprove, onDeny, onRetry, labels, index, className, }: ToolCallProps): React.JSX.Element;
interface ToolCallGroupLabels {
    /** "Used 4 tools" once finished. */
    used?: (count: number) => string;
    /** "Using 3 tools" while any call is running. */
    using?: (count: number) => string;
    /** "Waiting for you" when a call needs a decision. */
    waiting?: string;
    /** "1 failed". */
    failed?: (count: number) => string;
}
interface ToolCallGroupProps {
    /** `ToolCall` elements of one assistant turn. */
    children: ReactNode;
    /** Overlapping marks of the tools used, shown in the header. */
    marks?: ReactNode;
    /** Host-formatted total duration. */
    duration?: string;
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
declare function ToolCallGroup({ children, marks, duration, open, defaultOpen, onOpenChange, autoCollapse, labels, className }: ToolCallGroupProps): React.JSX.Element;

export { AccountMenu, type AccountMenuItem, type AccountMenuProps, type AccountMenuUser, AgentJobCard, type AgentJobCardLabels, type AgentJobCardProps, type AgentJobStatus, AgentLoading, type AgentLoadingProps, type AgentLoadingVariant, type AgentRunPhase, type AgentRunState, AgentRunStatus, type AgentRunStatusProps, type AgentRunTerminalPhase, AgentTimeline, type AgentTimelineBlock, type AgentTimelineCancelledToolBlock, type AgentTimelineDiffLine, type AgentTimelineDiffTone, type AgentTimelineEntry, type AgentTimelineEntryIconName, type AgentTimelineFileChange, type AgentTimelineIconName, type AgentTimelineLabels, type AgentTimelineProps, type AgentTimelineSummary, type AgentTimelineTaskBlock, type AgentTimelineTaskDetail, type AgentTimelineTaskStatus, type AgentTimelineToolDetail, type AgentTimelineToolEntryBlock, type AgentTimelineToolStatus, ApprovalQuestion, type ApprovalQuestionAnswer, type ApprovalQuestionAnswers, type ApprovalQuestionData, type ApprovalQuestionLabels, type ApprovalQuestionOption, type ApprovalQuestionOtherOption, type ApprovalQuestionProps, ArtifactCard, type ArtifactCardProps, type ArtifactKind, ArtifactKindIcon, ArtifactKindTile, type ButtonProps, CapabilitySelector, DiffTable, type DiffTableCategoryTone, type DiffTableChange, type DiffTableLabels, type DiffTableProps, type DiffTableRow, type DiffTableState, type FumadocsButtonSize, MemoryGroup, type MemoryGroupProps, MemoryItem, type MemoryItemProps, MemoryList, type MemoryListProps, MistakeCard, type MistakeCardLabels, type MistakeCardProps, ModelManagerCard, type ModelManagerCardProps, type ModelManagerField, ModelTypeIcon, ModelUsageRow, type ModelUsageRowLabels, type ModelUsageRowProps, PROVIDER_ICON_SLUGS, ProviderIconImg, type QuizAnswer, QuizCard, type QuizCardLabels, type QuizCardProps, type QuizQuestionView, type QuizResultItem, type SelectionAction, SelectionActions, type SelectionActionsLabels, type SelectionActionsProps, type SelectionActionsState, ThinkingBlock, type ThinkingBlockLabels, type ThinkingBlockProps, type ThinkingBlockStep, type ThinkingStepStatus, ToolCall, ToolCallGroup, type ToolCallGroupLabels, type ToolCallGroupProps, type ToolCallLabels, type ToolCallProps, type ToolCallStatus, buttonVariants };
