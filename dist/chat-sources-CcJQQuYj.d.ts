import * as React from 'react';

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

export { ChatComposer as C, SourceFavicon as S, type ChatComposerCommand as a, type ChatComposerLabels as b, type ChatComposerMenuItem as c, type ChatComposerMenuLabels as d, type ChatComposerModel as e, type ChatComposerProps as f, ChatSources as g, type ChatSourcesLabels as h, type ChatSourcesProps as i, type SourceFaviconProps as j, type StreamingAction as k, type StreamingSource as l, StreamingText as m, type StreamingTextLabels as n, type StreamingTextProps as o, type StreamingTextState as p, type StreamingToken as q };
