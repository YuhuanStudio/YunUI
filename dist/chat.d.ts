import * as React from 'react';
import { ReactNode } from 'react';
export { C as ChatComposer, a as ChatComposerCommand, b as ChatComposerLabels, c as ChatComposerMenuItem, d as ChatComposerMenuLabels, e as ChatComposerModel, f as ChatComposerProps, g as ChatSources, h as ChatSourcesLabels, i as ChatSourcesProps, M as MessageEditButton, j as MessageEditor, k as MessageEditorLabels, l as MessageEditorProps, m as MessageVersions, n as MessageVersionsLabels, o as MessageVersionsProps, S as SourceFavicon, p as SourceFaviconProps, q as StreamingAction, r as StreamingSource, s as StreamingText, t as StreamingTextLabels, u as StreamingTextProps, v as StreamingTextState, w as StreamingToken } from './chat-sources-BfovU4hS.js';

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
interface ChatAttachmentListProps extends React.HTMLAttributes<HTMLUListElement> {
    /** Accessible name of the list ("Files to send"). */
    label: string;
    /** One `ChatAttachment` per child; each is wrapped in a list item. */
    children?: React.ReactNode;
}
/**
 * Several attachments in one wrapping row: a labelled list with even gaps, for the composer's queued files or a sent
 * message's files. Renders nothing when it has no children.
 */
declare function ChatAttachmentList({ label, children, className, ...props }: ChatAttachmentListProps): React.JSX.Element | null;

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

export { ChatAttachment, ChatAttachmentList, type ChatAttachmentListProps, type ChatAttachmentProps, type ChatAttachmentStatus, ChatHeader, type ChatHeaderProps, ChatMessage, ChatMessageList, type ChatMessageListProps, type ChatMessageProps, type ChatRole, ContextCards, type ContextCardsLabels, type ContextCardsProps, type ContextChunk, GenerationStats, type GenerationStatsDetail, type GenerationStatsProps, LIVE_READING_INTERVAL_MS, type StreamRevealOptions, nextRevealEnd, useStreamReveal };
