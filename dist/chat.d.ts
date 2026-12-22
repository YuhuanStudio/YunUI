import * as React from 'react';

type ChatRole = "user" | "assistant" | "system";
interface ChatMessageProps {
    /** Who sent the message. Drives the default avatar and name. */
    role: ChatRole;
    /** Display name in the header. Defaults to a role label. */
    name?: React.ReactNode;
    /** Avatar node. Defaults to a role icon in a themed circle. */
    avatar?: React.ReactNode;
    /** Right-aligned timestamp (or any node) in the header. */
    timestamp?: React.ReactNode;
    /** Inline chips next to the name (model, latency, mode, …). */
    badges?: React.ReactNode;
    /** Actions in normal flow below the content (copy, regenerate, …). */
    actions?: React.ReactNode;
    /** Extra content below the body — reasoning steps, tool details, JSON, … */
    footer?: React.ReactNode;
    className?: string;
    /** The message body (plain text, or a rendered <MarkdownRenderer/>). */
    children?: React.ReactNode;
    /** Vertical rhythm for dense transcripts and more spacious assistants. */
    density?: "compact" | "comfortable";
    /**
     * `default` is a full message row. For non-user roles, `inline` is one quiet line
     * (the `avatar` slot is its leading glyph) for things like a local command's
     * result; `note` is a bordered card (glyph + `badges`, body, `actions`) for an
     * inline notice such as a nudge from the assistant.
     */
    variant?: "default" | "inline" | "note";
}
/**
 * A single chat message row: avatar, header (name + badges + timestamp), body,
 * optional footer (reasoning/tools/details) and persistent action slots.
 *
 * Fully presentational — no data/model types. Feed the body as children
 * (e.g. `<MarkdownRenderer content={…} />` from `@yuhuanowo/yunui/content`) and
 * pass badges/actions/footer as your app sees fit.
 */
declare function ChatMessage({ role, name, avatar, timestamp, badges, actions, footer, className, children, density, variant, }: ChatMessageProps): React.JSX.Element;

interface ChatMessageListProps {
    /** The message rows (e.g. <ChatMessage/> elements). */
    children?: React.ReactNode;
    /** Shown centered when there are no messages. */
    empty?: React.ReactNode;
    /**
     * Auto-stick to the bottom as content grows — but only while the user is
     * already near the bottom, so scrolling up to read isn't interrupted.
     * @defaultValue true
     */
    autoScroll?: boolean;
    /** Distance (px) from the bottom still considered "at the bottom". @defaultValue 120 */
    stickThreshold?: number;
    /** Label of the pill that returns to the newest message. @defaultValue "Jump to latest" */
    jumpToLatestLabel?: string;
    className?: string;
}
/**
 * Scrollable message container with smart stick-to-bottom. Marks itself with
 * `data-scroll-container="true"` so lazy content images (from
 * `@yuhuanowo/yunui/content`) use it as their IntersectionObserver root.
 */
declare function ChatMessageList({ children, empty, autoScroll, stickThreshold, jumpToLatestLabel, className, }: ChatMessageListProps): React.JSX.Element;

/** A host-owned item shown in the Composer's source or model menu. */
interface ChatComposerMenuItem {
    /** Stable host identifier; callbacks return this id rather than the display label. */
    id: string;
    label: string;
    description?: React.ReactNode;
    icon?: React.ReactNode;
    disabled?: boolean;
}
/** A host command. If present, `insertText` is inserted verbatim at the active slash token or caret. */
interface ChatComposerCommand extends ChatComposerMenuItem {
    /** Exact insertion text; whitespace/newlines are not inferred or rewritten. */
    insertText?: string;
}
/** A host-owned model row, optionally grouped with other models. */
interface ChatComposerModel extends ChatComposerMenuItem {
    group?: string;
    groupLabel?: string;
}
interface ChatComposerMenuLabels {
    prompt?: string;
    sources?: string;
    commands?: string;
    model?: string;
    noSources?: string;
    noCommands?: string;
    noModels?: string;
    noMatchingSources?: string;
    noMatchingCommands?: string;
    removeSource?: (label: string) => string;
}
interface ChatComposerLabels extends ChatComposerMenuLabels {
    /** Send button. @defaultValue "Send" */
    send?: string;
    /** Stop-generating button. @defaultValue "Stop" */
    stop?: string;
}
interface ChatComposerProps {
    value: string;
    onChange: (value: string) => void;
    /** Called when the user sends (Enter or the send button). */
    onSend: () => void;
    /** Called when the stop button is pressed while `loading`. */
    onStop?: () => void;
    /** 0..1 progress of the running reply, drawn as a thin ring around the stop button. Host-owned: omit unless the engine reports it. */
    progress?: number;
    loading?: boolean;
    disabled?: boolean;
    placeholder?: string;
    /** Attachment chips / previews, rendered above the textarea. The host owns the content and its actions. */
    attachments?: React.ReactNode;
    /** Left-aligned host toolbar (attach, mode, feature toggles, …). */
    toolbar?: React.ReactNode;
    /** Optional host-owned source list. Supplying `[]` renders the localized empty state. */
    sourceItems?: readonly ChatComposerMenuItem[];
    /** Host-owned selected source ids, used for chips and menu selection state. */
    selectedSourceIds?: readonly string[];
    /** Host callback for selecting or removing a source. The second argument is the desired selected state. */
    onSourceToggle?: (id: string, selected: boolean) => void;
    /** Optional host-owned command list. Commands never infer insertion text from an id or label. */
    commandItems?: readonly ChatComposerCommand[];
    /** Host callback for semantic command selection. */
    onCommandSelect?: (item: ChatComposerCommand) => void;
    /** Optional host-owned model list. Supplying `[]` renders the localized empty state. */
    modelItems?: readonly ChatComposerModel[];
    /** Host-owned selected model id. */
    selectedModelId?: string;
    /** Host callback for model selection. Without it, model options are disabled. */
    onModelChange?: (id: string) => void;
    /** Force-disable the send button even with text (e.g. invalid state). */
    sendDisabled?: boolean;
    /** Allow sending with empty text — e.g. when attachments alone make a valid message. @defaultValue false */
    allowSendEmpty?: boolean;
    /** Max rows before the textarea scrolls. @defaultValue 8 */
    maxRows?: number;
    /**
     * Rows the empty textarea shows. Without it the prompt keeps its roomy
     * three-row default; `1` gives a single line that grows as you type.
     */
    minRows?: number;
    /** Show the selected sources as removable chips above the prompt. Hide them when the host summarises the selection elsewhere. @defaultValue true */
    sourceChips?: boolean;
    /** Show the toolbar's Sources / Commands buttons. Typing `@` and `/` opens the menus either way. @defaultValue true */
    menuButtons?: boolean;
    /** @deprecated Use labels.send. Retained for 0.2.17 compatibility. */
    sendLabel?: string;
    /** @deprecated Use labels.stop. Retained for 0.2.17 compatibility. */
    stopLabel?: string;
    /** Accessible names and menu copy. Existing send/stop overrides remain supported. */
    labels?: ChatComposerLabels;
    className?: string;
}
/**
 * Controlled chat input with host-provided attachment, toolbar, source,
 * command, and model slots. No model, source, upload, or execution behavior is
 * bundled into this component.
 */
declare function ChatComposer({ value, onChange, onSend, onStop, progress, loading, disabled, placeholder, attachments, toolbar, sourceItems, selectedSourceIds, onSourceToggle, commandItems, onCommandSelect, modelItems, selectedModelId, onModelChange, sendDisabled, allowSendEmpty, maxRows, minRows, sourceChips, menuButtons, labels, sendLabel, stopLabel, className, }: ChatComposerProps): React.JSX.Element;

interface ChatHeaderProps {
    /** Left cluster — sidebar toggle, title, model selector, … */
    left?: React.ReactNode;
    /** Center status cluster — mode indicator, feature chips, … (optional). */
    status?: React.ReactNode;
    /** Right cluster — theme toggle, workspace toggle, actions, … */
    actions?: React.ReactNode;
    className?: string;
    /** Overrides the slot layout entirely when provided. */
    children?: React.ReactNode;
}
/**
 * Chat header shell: a translucent, backdrop-blurred bar with left / status /
 * actions slots. Compose your model selector (e.g. YunUI `ModelSelect`), mode
 * chips and toggles into the slots.
 */
declare function ChatHeader({ left, status, actions, className, children, }: ChatHeaderProps): React.JSX.Element;

interface GenerationStatsLabels {
    tokens?: string;
    speed?: string;
    latency?: string;
    /** Time-to-first-token chip, e.g. "TTFT". */
    ttft?: string;
    /** Prefix-cache chip, e.g. "cached". */
    cached?: string;
    /** Prompt-size chip, e.g. "prompt". */
    prompt?: string;
    /** Prefix of the model name in the compact tooltip. Omit the model line's prefix by passing "". */
    model?: string;
    /** First-token time, e.g. "First token". */
    firstToken?: string;
    /** Cost, e.g. "Cost". */
    cost?: string;
    inputTokens?: string;
    outputTokens?: string;
    /** Accessible name of the compact trigger. */
    details?: string;
}
interface GenerationStatsProps {
    /** Output token count (e.g. `completion_tokens` from an OpenAI-style usage). */
    tokens?: number;
    /** Input (prompt) token count. Shown only when given. */
    inputTokens?: number;
    /** Output token count; same as `tokens`, and wins over it when both are given. */
    outputTokens?: number;
    /** Throughput in tokens/second. If omitted but `tokens` + `latencyMs`
     *  are given, it's derived as `tokens / (latencyMs / 1000)`; `null` hides it
     *  (when latency includes tool time, a derived rate would mislead). */
    tokensPerSecond?: number | null;
    /** Total generation latency in milliseconds. */
    latencyMs?: number;
    /** Time to first token, in milliseconds. Shown as its own chip when set. */
    ttftMs?: number;
    /** Time to the first token, in milliseconds. Same measurement as `ttftMs`, shown with the
     *  "First token" label (`labels.firstToken`) instead of "TTFT". */
    firstTokenMs?: number;
    /** Prompt tokens served from the prefix cache. */
    cachedTokens?: number;
    /** Total prompt (input) tokens. With `cachedTokens` the cache chip reads
     *  "cached / prompt"; alone it renders a prompt-size chip. */
    promptTokens?: number;
    /** Model name or label. */
    model?: string;
    /** Cost in US dollars. */
    costUsd?: number;
    /**
     * `false` (default) is a row of badges. `true` is one quiet info button whose
     * tooltip lists every metric, for placing inside an answer's action row.
     */
    compact?: boolean;
    /** Localized unit labels — components carry no copy of their own. Defaults
     *  are English: tokens / tok/s / ms / TTFT / cached / prompt. */
    labels?: GenerationStatsLabels;
    /** Format the latency (and first-token) chip yourself (e.g. `8.8 s`). Replaces `${ms} ${labels.latency}`. */
    formatLatency?: (latencyMs: number) => string;
    /** Format the cost yourself. Default `$0.0042`. */
    formatCost?: (usd: number) => string;
    className?: string;
}
/** 2570 → "2.57K", 1_200_000 → "1.20M". The one token-count format of every YunUI stat. */
declare function formatTokenCount(n: number): string;
/** 0.0123 → "$0.0123", 0 → "$0.0000"; `null`/`undefined` (no price known) → "—". */
declare function formatCostUsd(usd: number | null | undefined, digits?: number): string;
/**
 * Metric chips for an assistant turn — token counts, throughput, latency, and
 * optionally cache, model, first-token time and cost. Each metric is a YunUI
 * `Badge`, so a generation stat reads as a peer of every other chip in the
 * system; with `compact` it collapses into one info button with a tooltip.
 * Millisecond values are rounded for display (`144.89999…` prints `145 ms`).
 * Presentational and data-driven; pass labels for i18n (defaults are English).
 * Renders nothing when there's no data.
 */
declare function GenerationStats({ tokens, inputTokens, outputTokens, tokensPerSecond, latencyMs, ttftMs, firstTokenMs, cachedTokens, promptTokens, model, costUsd, compact, labels, formatLatency, formatCost, className, }: GenerationStatsProps): React.JSX.Element | null;

type ChatAttachmentStatus = "idle" | "loading" | "error";
interface ChatAttachmentProps extends React.HTMLAttributes<HTMLDivElement> {
    name: React.ReactNode;
    meta?: React.ReactNode;
    icon?: React.ReactNode;
    preview?: React.ReactNode;
    status?: ChatAttachmentStatus;
    progress?: number;
    actions?: React.ReactNode;
}
/**
 * Compact attachment surface shared by composers and sent messages.
 * The host supplies localized labels and actions; YunUI owns the visual
 * hierarchy, progress treatment and status affordances.
 */
declare function ChatAttachment({ name, meta, icon, preview, status, progress, actions, className, ...props }: ChatAttachmentProps): React.JSX.Element;

/** One host-owned retrieval chunk shown beneath an answer or beside a conversation. */
interface ContextChunk {
    id: string;
    title: string;
    body: React.ReactNode;
    source: string;
    /** A tiny tag before the source name ("PDF"). Leave it out for a page number or a plain site. */
    badge?: string;
    /** A web page's host. Without a `badge`, the source chip is marked with the site's initial (or a globe for an IP or localhost). */
    domain?: string;
    /** The card's leading mark, drawn in a rounded-square tile (a file-type icon, a globe). A generic text mark by default. */
    icon?: React.ReactNode;
    chars?: React.ReactNode;
    href?: string;
    badgeTone?: "neutral" | "info" | "success" | "warning" | "destructive";
    selected?: boolean;
    /** Host controls at the end of the card's footer (delete, pin…). */
    actions?: React.ReactNode;
}
interface ContextCardsLabels {
    header?: React.ReactNode;
    count?: React.ReactNode;
    empty?: React.ReactNode;
    include?: string;
    exclude?: string;
    openSource?: (source: string) => string;
}
interface ContextCardsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
    chunks: readonly ContextChunk[];
    /** `compact` is for a dense list: tighter padding, no divider under the title, the body clamped to two lines. @defaultValue "comfortable" */
    density?: "comfortable" | "compact";
    /** Draw the "Retrieved context · N sources" header. Turn it off when the surrounding panel already says it. @defaultValue true */
    showHeader?: boolean;
    labels?: ContextCardsLabels;
    onSourceOpen?: (chunk: ContextChunk) => void;
    /** The host supplies the next selected value. Without this callback no Include/Exclude control is shown. */
    onSelectionChange?: (id: string, selected: boolean) => void;
}
/**
 * Host-data adaptation of Beautiful UI's `ContextCards` primitive
 * (`reference/beautiful-ui/components/primitives/ContextCards.tsx`, MIT,
 * commit 44a274e598395ab61e7c96c26fda2758780253b7). It keeps the source
 * multi-card hierarchy while using YunUI semantic tokens and caller-owned data.
 */
declare function ContextCards({ chunks, density, showHeader, labels, className, onSourceOpen, onSelectionChange, ...props }: ContextCardsProps): React.JSX.Element;

/** A host-supplied piece of answer text. Text is rendered verbatim, including whitespace. */
interface StreamingToken {
    id?: string;
    text: string;
    /** Render a source chip at this position. Resolve it with `sourceId`. */
    cite?: boolean;
    sourceId?: string;
}
/** A host-supplied citation source. `id` is a stable key referenced by citation tokens. */
interface StreamingSource {
    id: string;
    name: string;
    domain?: string;
    href?: string;
    image?: string;
}
type StreamingAction = "copy" | "retry" | "positive" | "negative";
type StreamingTextState = "streaming" | "complete" | "error" | "cancelled" | "empty";
interface StreamingTextLabels {
    sources?: string;
    followUps?: string;
    actions?: string;
    copyAnswer?: string;
    retryAnswer?: string;
    positiveFeedback?: string;
    negativeFeedback?: string;
    streaming?: string;
    error?: string;
    cancelled?: string;
    empty?: string;
}
interface StreamingTextProps {
    /** Exact host-provided token sequence. YunUI does not insert or normalize whitespace. */
    content: readonly StreamingToken[];
    sources?: readonly StreamingSource[];
    followUps?: readonly string[];
    state?: StreamingTextState;
    /** Optional host-controlled prefix length while streaming. */
    visibleCount?: number;
    /** Controlled source disclosure. Without `onSourcesOpenChange`, it is read-only. */
    sourcesOpen?: boolean;
    defaultSourcesOpen?: boolean;
    onSourcesOpenChange?: (open: boolean) => void;
    labels?: StreamingTextLabels;
    onAction?: (action: StreamingAction) => void;
    onFollowUp?: (text: string, index: number) => void;
    /**
     * Render the visible answer text yourself (e.g. with `MarkdownRenderer` from
     * `@yuhuanowo/yunui/content`). Receives the visible tokens' text joined in
     * order. A citation token whose `sourceId` resolves is written into that text
     * as a fragment link `[label](#yunui-cite-<id>)` (see `citationHref` /
     * `parseCitationHref`), so a Markdown renderer can draw it as an
     * `InlineCitation` through `renderLink`. Defaults to plain pre-wrapped text.
     */
    renderContent?: (text: string) => React.ReactNode;
    /**
     * `hover` keeps the action row out of the way until the pointer is over the
     * message (or focus is inside it); touch screens always show it. @defaultValue "always"
     */
    revealActions?: "always" | "hover";
    /** Extra host controls at the end of the action row (e.g. a details popover). */
    extraActions?: React.ReactNode;
    /** Controls under the message when `state` is `error` or `cancelled` (e.g. a retry button). */
    errorActions?: React.ReactNode;
    className?: string;
}
/** The fragment href a citation token takes in `renderContent` mode. */
declare const citationHref: (sourceId: string) => string;
/** The source id inside a `citationHref`, or `undefined` for any other href. */
declare function parseCitationHref(href?: string): string | undefined;
/**
 * Host-controlled adaptation of Beautiful UI's `StreamingText` primitive
 * (`reference/beautiful-ui/components/primitives/StreamingText.tsx`, MIT,
 * commit 44a274e598395ab61e7c96c26fda2758780253b7). It retains the source
 * citation, action, source-list and follow-up layout; the host owns content,
 * state, source identities and every action callback. It has no timers.
 */
declare function StreamingText({ content, sources, followUps, state, visibleCount, sourcesOpen, defaultSourcesOpen, onSourcesOpenChange, labels, onAction, onFollowUp, renderContent, revealActions, extraActions, errorActions, className, }: StreamingTextProps): React.JSX.Element;

interface ChatEmptyStateProps {
    /** Who is speaking: the assistant's mark (e.g. a model avatar). A rounded-square sparkle tile by default, the same one `ChatMessage` uses. */
    avatar?: React.ReactNode;
    /** The greeting. */
    title: React.ReactNode;
    /** A line under it (what the assistant knows, what it can do). */
    subtitle?: React.ReactNode;
    /** Starter prompts; each is one tappable line, styled like `StreamingText` follow-ups. */
    suggestions?: readonly string[];
    onSuggest?: (text: string, index: number) => void;
    labels?: {
        /** Accessible name of the suggestions group. Default "Suggestions". */
        suggestions?: string;
    };
    className?: string;
}
/**
 * The first screen of a conversation: the assistant says hello and offers a few
 * ways to start. It lines up with the assistant rows below it (same avatar
 * column), so the first answer continues the same column.
 */
declare function ChatEmptyState({ avatar, title, subtitle, suggestions, onSuggest, labels, className }: ChatEmptyStateProps): React.JSX.Element;

interface ChatNudgeAction {
    label: string;
    onClick: () => void;
}
type ChatNudgeAnchor = HTMLElement | DOMRect | {
    x: number;
    y: number;
} | null | undefined;
interface ChatNudgeBubbleProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "style" | "onReset"> {
    /** What it noticed ("Focus session ended"): a small line above the words, or a badge inline. */
    label?: React.ReactNode;
    /** What the assistant says. */
    text: React.ReactNode;
    /** One suggested action. */
    action?: ChatNudgeAction;
    /** Reply: shown as a button, and the text itself is tappable (bubble). Omit to hide both. */
    onReply?: () => void;
    /** Close it. Shown as a close button on the bubble. */
    onDismiss?: () => void;
    /**
     * `bubble` floats by `anchor` (a dock icon) with an arrow, over everything; `inline` is a
     * card inside the conversation thread.
     * @defaultValue "bubble"
     */
    variant?: "bubble" | "inline";
    /** What the bubble points at: an element, a rect, or a point. Without one it sits at the bottom-left of the window. */
    anchor?: ChatNudgeAnchor;
    /** Which side of the anchor. `auto` picks above unless there is no room. @defaultValue "auto" */
    placement?: "top" | "bottom" | "auto";
    /**
     * A selector for things the bubble must not lie over (a player beside the dock). It rises above the ones in its way, or
     * steps to their right where there is no room above, and follows when they appear, move or go.
     */
    avoid?: string;
    /** Call `onDismiss` after this many milliseconds (the words stay wherever the host keeps them). */
    autoDismissMs?: number;
    labels?: {
        /** Accessible name of the close button. Default "Dismiss". */
        dismiss?: string;
        /** The reply button. Default "Reply". */
        reply?: string;
    };
    className?: string;
}
/**
 * The assistant speaking up on its own. As a `bubble` it floats beside the thing it
 * belongs to (a dock icon) with an arrow, like someone next to you rather than a
 * banner; as an `inline` card it sits in the thread. Presentational: the host
 * decides when it shows, what the buttons do, and where the words are kept.
 */
declare function ChatNudgeBubble({ label, text, action, onReply, onDismiss, variant, anchor, placement, avoid, autoDismissMs, labels, className, ...rest }: ChatNudgeBubbleProps): React.JSX.Element;

/**
 * Where the next reveal commit ends: `words` whole words past `from`, cut after the
 * whitespace that follows them. A trailing word that may still be growing is held
 * back (returns `from`) unless `flush` says nothing more is coming.
 */
declare function nextRevealEnd(text: string, from: number, words: number, flush: boolean): number;
interface StreamRevealOptions {
    /** While false the full text is shown at once (finished, stopped or not streaming). */
    active: boolean;
    /** Commit period in ms. @defaultValue 34 */
    intervalMs?: number;
    /** Words per commit at a steady pace. @defaultValue 3 */
    wordsPerCommit?: number;
    /** A backlog drains in about this many ms, so a burst never trails far behind. @defaultValue 480 */
    drainMs?: number;
    /** A held tail word is released after this idle time. @defaultValue 140 */
    holdMs?: number;
}
/**
 * Paces a growing string for display: commits every `intervalMs` on an animation
 * frame clock, a few whole words at a time, with catch-up when the stream runs
 * ahead. Settled text is never rewritten, so a Markdown renderer only appends.
 * Turning `active` off (the stream ended or was cancelled) reveals everything now.
 * A replaced (non-prefix) string is shown whole.
 */
declare function useStreamReveal(text: string, { active, intervalMs, wordsPerCommit, drainMs, holdMs }: StreamRevealOptions): string;

export { ChatAttachment, type ChatAttachmentProps, type ChatAttachmentStatus, ChatComposer, type ChatComposerCommand, type ChatComposerLabels, type ChatComposerMenuItem, type ChatComposerMenuLabels, type ChatComposerModel, type ChatComposerProps, ChatEmptyState, type ChatEmptyStateProps, ChatHeader, type ChatHeaderProps, ChatMessage, ChatMessageList, type ChatMessageListProps, type ChatMessageProps, type ChatNudgeAction, type ChatNudgeAnchor, ChatNudgeBubble, type ChatNudgeBubbleProps, type ChatRole, ContextCards, type ContextCardsLabels, type ContextCardsProps, type ContextChunk, GenerationStats, type GenerationStatsLabels, type GenerationStatsProps, type StreamRevealOptions, type StreamingAction, type StreamingSource, StreamingText, type StreamingTextLabels, type StreamingTextProps, type StreamingTextState, type StreamingToken, citationHref, formatCostUsd, formatTokenCount, nextRevealEnd, parseCitationHref, useStreamReveal };
