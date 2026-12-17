import * as React from 'react';
import { ReactNode } from 'react';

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
}
/**
 * A single chat message row: avatar, header (name + badges + timestamp), body,
 * optional footer (reasoning/tools/details) and persistent action slots.
 *
 * Fully presentational — no data/model types. Feed the body as children
 * (e.g. `<MarkdownRenderer content={…} />` from `@yuhuanowo/yunui/content`) and
 * pass badges/actions/footer as your app sees fit.
 */
declare function ChatMessage({ role, name, avatar, timestamp, badges, actions, footer, className, children, density, }: ChatMessageProps): React.JSX.Element;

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
declare function ChatComposer({ value, onChange, onSend, onStop, progress, loading, disabled, placeholder, attachments, toolbar, sourceItems, selectedSourceIds, onSourceToggle, commandItems, onCommandSelect, modelItems, selectedModelId, onModelChange, sendDisabled, allowSendEmpty, maxRows, labels, sendLabel, stopLabel, className, }: ChatComposerProps): React.JSX.Element;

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

interface GenerationStatsDetail {
    label: ReactNode;
    value: ReactNode;
}
interface GenerationStatsProps {
    /** Output token count (e.g. `completion_tokens` from an OpenAI-style usage). */
    tokens?: number;
    /** Throughput in tokens/second. If omitted but `tokens` + `latencyMs` are
     *  given, it's derived as `tokens / (latencyMs / 1000)`. */
    tokensPerSecond?: number;
    /** Total generation latency in milliseconds. */
    latencyMs?: number;
    /** Time to first token, in milliseconds. Shown as its own chip when set. */
    ttftMs?: number;
    /** Prompt tokens served from the prefix cache. */
    cachedTokens?: number;
    /** Total prompt (input) tokens. With `cachedTokens` the cache chip reads
     *  "cached / prompt"; alone it renders a prompt-size chip. */
    promptTokens?: number;
    /** Reasoning time in milliseconds (inline variant; shown once the reply settled, from 100 ms). */
    thinkMs?: number;
    /** The token count is an estimate (no usage from the server): drawn with a leading "~". */
    estimated?: boolean;
    /**
     * `chips` (default): one Badge per metric. `inline`: muted text split by "·" on the message's
     * header line ("in 28 · out 82 · 154.5 tok/s · TTFT 103 ms · 0.6 s"), the way chat apps show it.
     */
    variant?: "chips" | "inline";
    /**
     * The reply is still streaming. Changing numbers are drawn at a readable pace (a new value at most
     * about every 240 ms, never values the host did not report), with tabular digits in a box that only
     * grows while live, so the line does not jitter. Under reduced motion every value is drawn at once.
     */
    live?: boolean;
    /** Shown first while `live` and no `ttftMs` yet ("waiting for the first token"). */
    waitingLabel?: ReactNode;
    /** Full detail for a tooltip on the (focusable) row: exact numbers, cache hit, decoding mode… */
    details?: readonly GenerationStatsDetail[];
    /** One more line at the end of the tooltip (e.g. speculative decoding as the engine reported it). */
    detailsNote?: ReactNode;
    /** Accessible name of the row when `details` makes it focusable. */
    detailsLabel?: string;
    /** Locale number formatting; defaults to `toLocaleString` with the given fraction digits. */
    formatNumber?: (value: number, digits: number) => string;
    /** Localized unit labels — components carry no copy of their own. Defaults
     *  are English: tokens / tok/s / ms / TTFT / cached / prompt / in / out / think / s. */
    labels?: {
        tokens?: string;
        speed?: string;
        latency?: string;
        ttft?: string;
        cached?: string;
        prompt?: string;
        in?: string;
        out?: string;
        think?: string;
        seconds?: string;
    };
    className?: string;
}
/** Minimum time between two drawn values of one live reading (about 4 Hz: readable, not frozen). */
declare const LIVE_READING_INTERVAL_MS = 240;
/**
 * A row of metric chips for an assistant turn — token count, throughput and
 * latency. Each metric is a YunUI `Badge`, so a generation stat reads as a peer
 * of every other chip in the system. Presentational and data-driven; pass unit
 * labels for i18n (defaults are English). Renders nothing when there's no data.
 *
 * `variant="inline"` draws the same facts as muted text on a message header; with `live` the changing
 * numbers update at a readable pace without moving the line, and `details` adds a tooltip.
 */
declare function GenerationStats({ tokens, tokensPerSecond, latencyMs, ttftMs, cachedTokens, promptTokens, thinkMs, estimated, variant, live, waitingLabel, details, detailsNote, detailsLabel, formatNumber, labels, className, }: GenerationStatsProps): React.JSX.Element | null;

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
    className?: string;
}
/**
 * Host-controlled adaptation of Beautiful UI's `StreamingText` primitive
 * (`reference/beautiful-ui/components/primitives/StreamingText.tsx`, MIT,
 * commit 44a274e598395ab61e7c96c26fda2758780253b7). It retains the source
 * citation, action, source-list and follow-up layout; the host owns content,
 * state, source identities and every action callback. It has no timers.
 */
declare function StreamingText({ content, sources, followUps, state, visibleCount, sourcesOpen, defaultSourcesOpen, onSourcesOpenChange, labels, onAction, onFollowUp, className, }: StreamingTextProps): React.JSX.Element;

/** One host-owned retrieval chunk shown beneath an answer or beside a conversation. */
interface ContextChunk {
    id: string;
    title: string;
    body: React.ReactNode;
    source: string;
    badge: string;
    chars?: React.ReactNode;
    href?: string;
    badgeTone?: "neutral" | "info" | "success" | "warning" | "destructive";
    selected?: boolean;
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
declare function ContextCards({ chunks, labels, className, onSourceOpen, onSelectionChange, ...props }: ContextCardsProps): React.JSX.Element;

interface SourceFaviconProps {
    /** Icon URL (http/https or same-origin). Without one, or when it fails to load, a neutral globe tile shows. */
    src?: string;
    /** Pixel size of the square tile. */
    size?: number;
    /** Round the tile (stacked in the disclosure) instead of a soft square. */
    round?: boolean;
    className?: string;
}
/** A source's favicon, or a neutral globe tile when none is known; shared by `ChatSources` and host citation chips. */
declare function SourceFavicon({ src, size, round, className }: SourceFaviconProps): React.JSX.Element;
interface ChatSourcesLabels {
    /** The unit after the count: "sources". The count is prefixed by YunUI. */
    sources?: string;
    /** Full text of the disclosure button; overrides `${count} ${sources}`. */
    summary?: string;
}
interface ChatSourcesProps {
    /** Cited pages, in citation order. Reuses the `StreamingText` source shape. */
    sources: readonly StreamingSource[];
    /** Controlled disclosure. Without `onOpenChange` it is read-only. */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    labels?: ChatSourcesLabels;
    /** Answer actions (copy, retry, feedback) shown on the same row, before the sources control. */
    leading?: React.ReactNode;
    className?: string;
}
/**
 * The answer's sources as one collapsed "N sources" control (stacked favicons + count) that opens a
 * compact list of favicon, title and domain, the way ChatGPT and Claude.ai show them. Pair it with
 * numbered `InlineCitation` markers in a `MarkdownRenderer` answer; `StreamingText` has the same
 * disclosure built in for token answers.
 */
declare function ChatSources({ sources, open, defaultOpen, onOpenChange, labels, leading, className, ...props }: ChatSourcesProps & Omit<React.HTMLAttributes<HTMLDivElement>, "children">): React.JSX.Element | null;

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

export { ChatAttachment, type ChatAttachmentProps, type ChatAttachmentStatus, ChatComposer, type ChatComposerCommand, type ChatComposerLabels, type ChatComposerMenuItem, type ChatComposerMenuLabels, type ChatComposerModel, type ChatComposerProps, ChatHeader, type ChatHeaderProps, ChatMessage, ChatMessageList, type ChatMessageListProps, type ChatMessageProps, type ChatRole, ChatSources, type ChatSourcesLabels, type ChatSourcesProps, ContextCards, type ContextCardsLabels, type ContextCardsProps, type ContextChunk, GenerationStats, type GenerationStatsDetail, type GenerationStatsProps, LIVE_READING_INTERVAL_MS, SourceFavicon, type SourceFaviconProps, type StreamRevealOptions, type StreamingAction, type StreamingSource, StreamingText, type StreamingTextLabels, type StreamingTextProps, type StreamingTextState, type StreamingToken, nextRevealEnd, useStreamReveal };
