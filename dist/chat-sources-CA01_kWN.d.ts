import * as React from 'react';

/** An outside service (an MCP server) whose tools the assistant may use. */
interface ChatComposerConnector {
    id: string;
    label: string;
    icon?: React.ReactNode;
    /** A few words under the name: "12 tools", the account, why it failed. */
    description?: React.ReactNode;
    /** @defaultValue "connected" */
    status?: "connected" | "connecting" | "disconnected" | "failed";
    /** On for this conversation. Only a connected one can be. */
    enabled?: boolean;
}
interface ChatComposerConnectors {
    items: readonly ChatComposerConnector[];
    onToggle: (id: string, enabled: boolean) => void;
    /** Starts the sign-in of one that is not connected, or failed. */
    onConnect?: (id: string) => void;
    /** Adds a row at the foot that leads to the host's own settings. */
    onManage?: () => void;
}
interface ChatComposerConnectorLabels {
    /** The button and the heading of its panel. @defaultValue "Connectors" */
    connectors?: string;
    /** Added to the button's name. @defaultValue "3 on" */
    connectorsOn?: (count: number) => string;
    /** @defaultValue "Connect" */
    connect?: string;
    /** For one whose sign-in failed or ran out. @defaultValue "Sign in again" */
    reconnect?: string;
    /** @defaultValue "Connecting…" */
    connecting?: string;
    /** @defaultValue "Manage connectors" */
    manageConnectors?: string;
}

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
    /** Short trailing text on the first line: context size, price. */
    meta?: React.ReactNode;
    /** Small capability glyphs on the second line. */
    marks?: React.ReactNode;
}
/** Something the user turns on for a message, in the "+" menu: web search, research. While on it is a chip in the row. */
interface ChatComposerTool {
    id: string;
    label: string;
    icon: React.ReactNode;
    active?: boolean;
    /** Without it the tool is disabled. */
    onToggle?: () => void;
    disabled?: boolean;
}
/** How much the assistant may do without asking. */
interface ChatComposerModes {
    value: string;
    options: readonly {
        value: string;
        label: string;
        description?: React.ReactNode;
        icon?: React.ReactNode;
        /** Colours the icon: this one lets the assistant act unasked. */
        caution?: boolean;
    }[];
    onChange: (value: string) => void;
    /** @defaultValue "Permissions" */
    label?: string;
}
/** How hard the model should think: a button of its own after the model, which opens a slider. */
interface ChatComposerEffort {
    value: string;
    options: readonly {
        value: string;
        label: string;
    }[];
    onChange: (value: string) => void;
    /** @defaultValue "Effort" */
    label?: string;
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
    /** Search box of the model menu, shown from nine models. @defaultValue "Search models…" */
    searchModels?: string;
    /** @defaultValue "No matching models" */
    noMatchingModels?: string;
    removeSource?: (label: string) => string;
}
interface ChatComposerLabels extends ChatComposerMenuLabels, ChatComposerConnectorLabels {
    /** Send button. @defaultValue "Send" */
    send?: string;
    /** Stop-generating button. @defaultValue "Stop" */
    stop?: string;
    /** The line shown over the composer while files are dragged onto it. @defaultValue "Drop files to attach" */
    drop?: string;
    /** Attach button, and the first row of the folded menu. @defaultValue "Add files" */
    attach?: string;
    /** The same button when it opens a menu. @defaultValue "Add files and tools" */
    more?: string;
    /** That button when there is no attach. @defaultValue "Tools" */
    tools?: string;
    /** Beside the moving bars while recording. @defaultValue "Listening" */
    recording?: string;
    /** Microphone button; its pressed state says whether it is recording. @defaultValue "Voice input" */
    voice?: string;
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
    /**
     * While `loading`, Enter (and a send button beside Stop) calls `onSend` for a follow-up: the host queues it or steers
     * the run with it. @defaultValue false
     */
    sendWhileLoading?: boolean;
    disabled?: boolean;
    placeholder?: string;
    /** Attachment chips / previews, rendered above the textarea. The host owns the content and its actions. */
    attachments?: React.ReactNode;
    /** Left-aligned host controls, after the attach, `@`, `/` and tool buttons. */
    toolbar?: React.ReactNode;
    /** Draws an attach button that opens a file picker and hands the files to `onFiles`. `multiple` defaults to true. */
    attach?: boolean | {
        accept?: string;
        multiple?: boolean;
    };
    /** Switches in the "+" menu. One that is on is also a chip in the row, which turns it off. */
    tools?: readonly ChatComposerTool[];
    /** Outside services (MCP servers): a button with the marks of those that are on, opening a panel of switches. */
    connectors?: ChatComposerConnectors;
    /** How much the assistant may do unasked: a button that names the choice. */
    modes?: ChatComposerModes;
    /** Drawn before the model trigger, e.g. a context usage ring. */
    meter?: React.ReactNode;
    /** Draws a microphone button. */
    onVoice?: () => void;
    recording?: boolean;
    /** Reasoning effort, beside the model. Leave it out for a model that has none. */
    effort?: ChatComposerEffort;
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
    /** At the foot of the model menu, e.g. an "All models…" row (`className="dropdown-item w-full"`). Pressing a button or link in it closes the menu. */
    modelFooter?: React.ReactNode;
    /** Shows the drop surface, controlled by a host that watches a larger area (the whole page). Leave out to let the composer manage it. */
    dragging?: boolean;
    /** Files entered or left the composer. */
    onDraggingChange?: (dragging: boolean) => void;
    /**
     * Files pasted into the prompt or dropped on the composer. The host decides what to accept and how to show it
     * (through `attachments`); the composer only hands the files over. Plain-text paste is left alone.
     */
    onFiles?: (files: File[]) => void;
    /** Up Arrow in an empty prompt (caret at the start): the host opens the last message for editing. */
    onEditLast?: () => void;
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
    /** Show the Sources / Commands buttons. Typing `@` and `/` opens the menus either way. @defaultValue true */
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
declare function ChatComposer({ value, onChange, onSend, onStop, progress, loading, sendWhileLoading, disabled, placeholder, attachments, toolbar, attach, tools, meter, onVoice, recording, effort, connectors, modes, sourceItems, selectedSourceIds, onSourceToggle, commandItems, onCommandSelect, modelItems, selectedModelId, onModelChange, modelFooter, dragging: draggingProp, onDraggingChange, sendDisabled, onFiles, onEditLast, allowSendEmpty, maxRows, minRows, sourceChips, menuButtons, labels, sendLabel, stopLabel, className, }: ChatComposerProps): React.JSX.Element;

interface MessageVersionsLabels {
    /** Accessible name of the whole control. @defaultValue "Message versions" */
    group?: string;
    /** @defaultValue "Previous version" */
    previous?: string;
    /** @defaultValue "Next version" */
    next?: string;
}
interface MessageVersionsProps {
    /** Zero-based index of the version on screen. */
    index: number;
    /** How many versions the message has. Nothing renders below two. */
    count: number;
    onChange: (index: number) => void;
    /** Stop switching while a reply is streaming. */
    disabled?: boolean;
    labels?: MessageVersionsLabels;
    className?: string;
}
/**
 * The "‹ 2 / 3 ›" switcher under a message that has more than one version (a regenerated reply, an edited prompt).
 * Presentational: the host owns the versions and which one is shown.
 */
declare function MessageVersions({ index, count, onChange, disabled, labels, className }: MessageVersionsProps): React.JSX.Element | null;
interface MessageEditorLabels {
    /** Accessible name of the text box. @defaultValue "Edit message" */
    field?: string;
    /** @defaultValue "Save and send" */
    save?: string;
    /** The button `onSaveOnly` draws. @defaultValue "Save" */
    saveOnly?: string;
    /** @defaultValue "Cancel" */
    cancel?: string;
}
interface MessageEditorProps {
    /** The message text to start from. */
    value: string;
    onSubmit: (text: string) => void;
    /** Adds a button that keeps the new text without sending it again. */
    onSaveOnly?: (text: string) => void;
    onCancel: () => void;
    /** Enter saves and Shift+Enter breaks the line (never while an input method is composing). @defaultValue false */
    submitOnEnter?: boolean;
    /** Quiet words or a node beside the buttons, e.g. what Enter does. */
    hint?: React.ReactNode;
    labels?: MessageEditorLabels;
    className?: string;
}
/**
 * An inline editor for a sent message. Cmd/Ctrl+Enter saves (and Enter alone with `submitOnEnter`), Escape cancels; saving an empty or unchanged text is
 * disabled. It sits where the message was, in the same muted bubble.
 */
declare function MessageEditor({ value, onSubmit, onSaveOnly, onCancel, submitOnEnter, hint, labels, className }: MessageEditorProps): React.JSX.Element;
/** The pencil under a sent message that opens its editor. */
declare function MessageEditButton({ label, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    label?: string;
}): React.JSX.Element;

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
    /** The retry action. @defaultValue "Regenerate", or "Retry" after a failed or stopped answer */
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

interface SourceFaviconProps {
    /** Icon URL (http/https or same-origin). Without one, or when it fails to load, a neutral globe tile shows. */
    src?: string;
    /** Pixel size of the square tile. */
    size?: number;
    /** Round the tile (stacked in the disclosure) instead of a soft square. */
    round?: boolean;
    className?: string;
}
/** A source's favicon, or a neutral globe tile when none is known; for host citation chips. */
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

export { type StreamingTextProps as A, type StreamingTextState as B, ChatComposer as C, type StreamingToken as D, citationHref as E, parseCitationHref as F, MessageEditButton as M, SourceFavicon as S, type ChatComposerCommand as a, type ChatComposerConnector as b, type ChatComposerConnectorLabels as c, type ChatComposerConnectors as d, type ChatComposerEffort as e, type ChatComposerLabels as f, type ChatComposerMenuItem as g, type ChatComposerMenuLabels as h, type ChatComposerModel as i, type ChatComposerModes as j, type ChatComposerProps as k, type ChatComposerTool as l, ChatSources as m, type ChatSourcesLabels as n, type ChatSourcesProps as o, MessageEditor as p, type MessageEditorLabels as q, type MessageEditorProps as r, MessageVersions as s, type MessageVersionsLabels as t, type MessageVersionsProps as u, type SourceFaviconProps as v, type StreamingAction as w, type StreamingSource as x, StreamingText as y, type StreamingTextLabels as z };
