import { C as ChatMention } from './chat-sources-CihtOGxd.js';
export { a as ChatComposer, b as ChatComposerAddItem, c as ChatComposerCommand, d as ChatComposerConnector, e as ChatComposerConnectorLabels, f as ChatComposerConnectors, g as ChatComposerEffort, h as ChatComposerLabels, i as ChatComposerLongPaste, j as ChatComposerMenuItem, k as ChatComposerMenuLabels, l as ChatComposerModel, m as ChatComposerModes, n as ChatComposerPaste, o as ChatComposerProps, p as ChatComposerQueue, q as ChatComposerQueueItem, r as ChatComposerQueueLabels, s as ChatComposerQuote, t as ChatComposerTool, u as ChatMarker, v as ChatMarkerKind, w as ChatMarkerLabels, x as ChatMarkerProps, y as ChatMessageList, z as ChatMessageListHandle, A as ChatMessageListLabels, B as ChatMessageListProps, D as ChatSelection, E as ChatSelectionAction, F as ChatSources, G as ChatSourcesLabels, H as ChatSourcesProps, J as JumpToLatest, I as JumpToLatestProps, M as MessageActions, K as MessageActionsItem, L as MessageActionsLabels, N as MessageActionsProps, O as MessageEditor, P as MessageEditorLabels, Q as MessageEditorProps, R as MessageRating, S as MessageVersions, T as MessageVersionsLabels, U as MessageVersionsProps, V as ReplyNotice, W as ReplyNoticeLabels, X as ReplyNoticeProps, Y as ReplyNoticeReason, Z as SourceFavicon, _ as SourceFaviconProps, $ as StreamingAction, a0 as StreamingSource, a1 as StreamingText, a2 as StreamingTextLabels, a3 as StreamingTextProps, a4 as StreamingTextState, a5 as StreamingToken, a6 as citationHref, a7 as parseCitationHref } from './chat-sources-CihtOGxd.js';
import * as React from 'react';
import { ReactNode } from 'react';
export { f as formatCostUsd, a as formatTokenCount } from './format-CDF6wlMN.js';
import './use-reorder-bCD8_3mE.js';

/** The pencil under a sent message that opens its editor. */
declare function MessageEditButton({ label, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    label?: string;
}): React.JSX.Element;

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
    /**
     * The speaker of the message above goes on: the avatar and the name are left out and the text stays in line with it.
     * Badges and the time are kept.
     */
    continued?: boolean;
    /**
     * A user message only: a text longer than this many lines is folded behind "Show more". It is left whole when
     * folding would hide no more than two lines.
     */
    foldLines?: number;
    /**
     * A user message whose `children` is its text, a string: the mentions, drawn in it as capsules at their `at`.
     * Copying gives `@Label` in their place.
     */
    mentions?: readonly ChatMention[];
    /** The words of the fold. @defaultValue { showMore: "Show more", showLess: "Show less" } */
    foldLabels?: {
        showMore?: string;
        showLess?: string;
    };
}
/**
 * A single chat message row: avatar, header (name + badges + timestamp), body,
 * optional footer (reasoning/tools/details) and persistent action slots.
 *
 * Fully presentational — no data/model types. Feed the body as children
 * (e.g. `<MarkdownRenderer content={…} />` from `@yuhuanowo/yunui/content`) and
 * pass badges/actions/footer as your app sees fit.
 */
declare function ChatMessage({ role, name, avatar, timestamp, badges, actions, footer, className, children, density, variant, foldLines, foldLabels, mentions, continued, }: ChatMessageProps): React.JSX.Element;

interface ChatQuoteProps {
    /** The passage, as it was selected. Two lines of it are shown. */
    text: string;
    /** The message it came from: inside a `ChatMessageList` the quote then leads back to it. */
    messageId?: string;
    /** Read before the passage. @defaultValue "Quote" */
    label?: string;
    /** Name of the button that leads back. @defaultValue "Go to the quoted message" */
    openLabel?: string;
    className?: string;
}
/** A quoted passage standing on the message that answers it. */
declare function ChatQuote({ text, messageId, label, openLabel, className }: ChatQuoteProps): React.JSX.Element;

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
 * Chat header shell: a bar with left / status /
 * actions slots. Compose your model selector (e.g. YunUI `ModelSelect`), mode
 * chips and toggles into the slots.
 */
declare function ChatHeader({ left, status, actions, className, children, }: ChatHeaderProps): React.JSX.Element;

interface GenerationStatsDetail {
    label: ReactNode;
    value: ReactNode;
}
interface GenerationStatsLabels {
    tokens?: string;
    speed?: string;
    latency?: string;
    /** Name of the latency row in the compact tooltip (`latency` is the unit). @defaultValue "Latency" */
    latencyName?: string;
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
    /** Inline variant: before the prompt size, e.g. "In". */
    in?: string;
    /** Inline variant: before the output size, e.g. "Out". */
    out?: string;
    /** Inline variant: before the reasoning time, e.g. "Thought". */
    think?: string;
    /** The unit of seconds, e.g. "s": the inline variant, and any time of a second or more. */
    seconds?: string;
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
    /** Reasoning time in milliseconds (inline variant; shown once the reply settled, from 100 ms). */
    thinkMs?: number;
    /** The token count is an estimate (no usage from the server): drawn with a leading "~". */
    estimated?: boolean;
    /**
     * `chips` (default): the model as a copyable id and one quiet reading per metric. `inline`: muted text split by "·" on the message's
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
    labels?: GenerationStatsLabels;
    /** Format the latency (and first-token) chip yourself. By default: milliseconds under a second, then seconds. */
    formatLatency?: (latencyMs: number) => string;
    /** Format the cost yourself. Default `$0.0042`. */
    formatCost?: (usd: number) => string;
    className?: string;
}

/** Minimum time between two drawn values of one live reading (about 4 Hz: readable, not frozen). */
declare const LIVE_READING_INTERVAL_MS = 240;
/**
 * The readings of an assistant turn — token counts, throughput, latency, and
 * optionally cache, model, first-token time and cost. The model is an `IDBadge` (press to copy);
 * the readings are quiet words beside it. With `compact` it collapses into one info button with a tooltip.
 * Millisecond values are rounded for display (`144.89999…` prints `145 ms`).
 * Presentational and data-driven; pass labels for i18n (defaults are English).
 * Renders nothing when there's no data.
 *
 * `variant="inline"` draws the same facts as muted text on a message header; with `live` the changing
 * numbers update at a readable pace without moving the line, and `details` adds a tooltip.
 */
declare function GenerationStats({ tokens, inputTokens, outputTokens, tokensPerSecond, latencyMs, ttftMs, firstTokenMs, cachedTokens, promptTokens, model, costUsd, compact, thinkMs, estimated, variant, live, waitingLabel, details, detailsNote, detailsLabel, formatNumber, labels, formatLatency, formatCost, className, }: GenerationStatsProps): React.JSX.Element | null;

type ChatAttachmentStatus = "idle" | "loading" | "error";
interface ChatAttachmentProps extends React.HTMLAttributes<HTMLDivElement> {
    name: React.ReactNode;
    meta?: React.ReactNode;
    icon?: React.ReactNode;
    preview?: React.ReactNode;
    status?: ChatAttachmentStatus;
    progress?: number;
    actions?: React.ReactNode;
    /** `lg` is a 64px thumbnail for a picture: the name is its tooltip and is read out (give the image `alt=""`), status and actions sit over its corners. @defaultValue "sm" */
    size?: "sm" | "lg";
    /** Opens the picture or file: the preview becomes a button. */
    onOpen?: () => void;
    /** Accessible name of that button. @defaultValue "Open " followed by the name */
    openLabel?: string;
}
/**
 * Compact attachment surface shared by composers and sent messages.
 * The host supplies localized labels and actions; YunUI owns the visual
 * hierarchy, progress treatment and status affordances.
 */
declare function ChatAttachment({ name, meta, icon, preview, status, progress, actions, size, onOpen, openLabel, className, ...props }: ChatAttachmentProps): React.JSX.Element;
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
    /** A tiny tag before the source name ("PDF"). Leave it out for a page number or a plain site. */
    badge?: string;
    /** A web page's host. Without a `badge`, the source chip is marked with the site's initial (or a globe for an IP or localhost). */
    domain?: string;
    /** The card's leading mark, drawn bare at 14px (a file-type icon, a globe). A generic text mark by default. */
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

interface ChatEmptyStateProps {
    /** Who is speaking: the assistant's mark (e.g. a model avatar). A rounded-square sparkle tile by default; `null` for none. */
    avatar?: React.ReactNode;
    /** The greeting. */
    title: React.ReactNode;
    /** A line under it (what the assistant knows, what it can do). */
    subtitle?: React.ReactNode;
    /** Starter prompts, drawn as small centred pills. */
    suggestions?: readonly string[];
    onSuggest?: (text: string, index: number) => void;
    /** Show the suggestions but do not accept a pick, e.g. while a model loads. */
    disabled?: boolean;
    labels?: {
        /** Accessible name of the suggestions group. Default "Suggestions". */
        suggestions?: string;
    };
    className?: string;
    /** `data-testid` of the suggestions group. */
    suggestionsTestId?: string;
}
/**
 * The empty screen of a chat: who is speaking, a greeting, a line of context, and starter prompts. It is YunUI's
 * `EmptyState` with suggestions, and what `AgentChat` draws for its `empty` object. Presentational: the host writes
 * the greeting, decides the suggestions and handles the pick.
 */
declare function ChatEmptyState({ avatar, title, subtitle, suggestions, onSuggest, disabled, labels, className, suggestionsTestId }: ChatEmptyStateProps): React.JSX.Element;

interface ChatNudgeAction {
    label: string;
    onClick: () => void;
}
type ChatNudgeAnchor = HTMLElement | DOMRect | {
    x: number;
    y: number;
} | null | undefined;
interface ChatNudgeBubbleProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "style" | "onReset"> {
    /** What it noticed ("Focus session ended"): a small line of plain words above what is said. */
    label?: React.ReactNode;
    /** What the assistant says. */
    text: React.ReactNode;
    /** One suggested action. */
    action?: ChatNudgeAction;
    /** Reply: shown as a button, and the text itself is tappable (bubble). Omit to hide both. */
    onReply?: () => void;
    /** Close it. Shown as a close button on the bubble and on the inline card. */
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

export { ChatAttachment, ChatAttachmentList, type ChatAttachmentListProps, type ChatAttachmentProps, type ChatAttachmentStatus, ChatEmptyState, type ChatEmptyStateProps, ChatHeader, type ChatHeaderProps, ChatMention, ChatMessage, type ChatMessageProps, type ChatNudgeAction, type ChatNudgeAnchor, ChatNudgeBubble, type ChatNudgeBubbleProps, ChatQuote, type ChatQuoteProps, type ChatRole, ContextCards, type ContextCardsLabels, type ContextCardsProps, type ContextChunk, GenerationStats, type GenerationStatsDetail, type GenerationStatsLabels, type GenerationStatsProps, LIVE_READING_INTERVAL_MS, MessageEditButton, type StreamRevealOptions, nextRevealEnd, useStreamReveal };
