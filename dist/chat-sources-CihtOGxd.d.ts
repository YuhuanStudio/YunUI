import * as React from 'react';
import { R as ReorderLabels } from './use-reorder-bCD8_3mE.js';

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

interface ChatComposerQueueItem {
    id: string;
    text: string;
}
/**
 * Messages written while a reply runs, waiting their turn. The host holds them and sends them; every action is a
 * request it may act on. Leaving a callback out removes its button.
 */
interface ChatComposerQueue {
    items: readonly ChatComposerQueueItem[];
    onEdit?: (id: string, text: string) => void;
    onRemove?: (id: string) => void;
    /** Send this one now: steer the running reply with it, or stop and send. */
    onSendNow?: (id: string) => void;
    /** The new order of all the ids. */
    onReorder?: (ids: string[]) => void;
}
interface ChatComposerQueueLabels {
    /** @defaultValue "Queued" */
    queue?: string;
    /** @defaultValue "Send now" */
    sendNow?: string;
    /** @defaultValue "Edit" */
    editQueued?: string;
    /** The field of the row being edited. @defaultValue "Queued message" */
    queuedMessage?: string;
    /** @defaultValue "Delete" */
    removeQueued?: string;
    /** @defaultValue "Move" */
    moveQueued?: string;
    /** @defaultValue "3 more" */
    moreQueued?: (count: number) => string;
    /** @defaultValue "Show less" */
    lessQueued?: string;
    /** What is spoken while moving a row. */
    reorder?: ReorderLabels;
}

/**
 * A mention inside a text: `at` is a position in the text, which never contains the mention itself. Several at one
 * position keep the order of the list.
 */
interface ChatMention {
    id: string;
    label: string;
    icon?: React.ReactNode;
    at: number;
}

/** A host-owned item shown in the Composer's source or model menu. */
interface ChatComposerMenuItem {
    /** Stable host identifier; callbacks return this id rather than the display label. */
    id: string;
    label: string;
    description?: React.ReactNode;
    icon?: React.ReactNode;
    disabled?: boolean;
    /** A source only: rows of one group sit under one heading. Rows without a group come first. */
    group?: string;
    /** Other words to find it by, ranked under its name and never shown. */
    keywords?: readonly string[];
    /**
     * Why it cannot be chosen, shown in place of the description. The row is greyed, the arrow keys still reach it and
     * it is read out; choosing it does nothing and leaves the menu open.
     */
    disabledReason?: React.ReactNode;
}
/** A host command. If present, `insertText` is inserted verbatim at the active slash token or caret. */
interface ChatComposerCommand extends ChatComposerMenuItem {
    /** Exact insertion text; whitespace/newlines are not inferred or rewritten. */
    insertText?: string;
}
/** A host-owned model row, optionally grouped with other models. */
interface ChatComposerModel extends Omit<ChatComposerMenuItem, "keywords" | "disabledReason"> {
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
    /** A quiet second line in the "+" menu: what turning it on does. */
    description?: React.ReactNode;
}
/** A row of the host's own in the "+" menu: something it does, or (`node`) whatever it draws there. */
type ChatComposerAddItem = {
    id: string;
    label: string;
    icon?: React.ReactNode;
    description?: React.ReactNode;
    onSelect?: () => void;
    disabled?: boolean;
} | {
    id: string;
    node: React.ReactNode;
};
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
/** A long text that was pasted and set aside, as the host holds it. */
interface ChatComposerPaste {
    id: string;
    /** "Pasted text", a file name. */
    name: string;
    /** Under the name: "12,400 characters". */
    meta?: React.ReactNode;
    /** What was pasted, so that it can be put back. */
    text: string;
}
interface ChatComposerLongPaste {
    /** A paste longer than this many characters is handed to `onPaste` and not typed into the prompt. */
    over: number;
    onPaste: (text: string) => void;
    /** Those set aside: each is a chip over the prompt. */
    items: readonly ChatComposerPaste[];
    /** Removed, or put back into the prompt. */
    onRemove: (id: string) => void;
}
/** A passage the next message answers. */
interface ChatComposerQuote {
    text: string;
    onRemove: () => void;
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
interface ChatComposerLabels extends ChatComposerMenuLabels, ChatComposerConnectorLabels, ChatComposerQueueLabels {
    /** The `@` button and its row in the "+" menu; `sources` names the list. @defaultValue `sources` */
    sourcesButton?: string;
    /** On the chip of a long paste. @defaultValue "Put back as text" */
    putBack?: string;
    /** Read before the quoted passage. @defaultValue "Replying to" */
    quoting?: string;
    /** @defaultValue "Remove quote" */
    removeQuote?: string;
    /** Send button. @defaultValue "Send" */
    send?: string;
    /** Stop-generating button. @defaultValue "Stop" */
    stop?: string;
    /** The key in the send button's tooltip; "" shows none. @defaultValue "↵" */
    sendShortcut?: string;
    /** A key the host binds to stopping, shown in that tooltip. None by default. */
    stopShortcut?: string;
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
    /** The send button while it starts a live conversation. @defaultValue "Start a live conversation" */
    call?: string;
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
    /**
     * While `disabled`, the model, effort and permission pickers still work: a chat whose setup is chosen before it
     * starts. The field, send and everything else stay off. @defaultValue false
     */
    keepPickers?: boolean;
    placeholder?: string;
    /** Messages waiting while a reply runs, over the prompt. */
    queue?: ChatComposerQueue;
    /** Turns a very long paste into an attachment. The host makes the file from the text. */
    longPaste?: ChatComposerLongPaste;
    /** The passage being answered, as a chip over the prompt. */
    quote?: ChatComposerQuote;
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
    /** Rows of the host's own at the end of the "+" menu. */
    addItems?: readonly ChatComposerAddItem[];
    /** Outside services (MCP servers): a button with the marks of those that are on, opening a panel of switches. */
    connectors?: ChatComposerConnectors;
    /** How much the assistant may do unasked: a button that names the choice. */
    modes?: ChatComposerModes;
    /** Drawn before the model trigger, e.g. a context usage ring. */
    meter?: React.ReactNode;
    /** Draws a microphone button. */
    onVoice?: () => void;
    /** Starts a live conversation. While there is nothing to send, the send button is the button for it. */
    onCall?: () => void;
    recording?: boolean;
    /** Reasoning effort, beside the model. Leave it out for a model that has none. */
    effort?: ChatComposerEffort;
    /** Optional host-owned source list. Supplying `[]` renders the localized empty state. */
    sourceItems?: readonly ChatComposerMenuItem[];
    /** Host-owned selected source ids, used for chips and menu selection state. */
    selectedSourceIds?: readonly string[];
    /** Host callback for selecting or removing a source. The second argument is the desired selected state. */
    onSourceToggle?: (id: string, selected: boolean) => void;
    /** The order and the words of the source groups. A group not named here comes after, under its own id. */
    sourceGroups?: readonly {
        id: string;
        label: string;
    }[];
    /**
     * Mentions inside the text, at positions of `value`, which never contains them. When given, choosing from the `@`
     * menu makes a mention in place of the typed `@query`; `onSourceToggle` is still told to select it.
     */
    mentions?: readonly ChatMention[];
    /** A mention was made, moved by an edit before it, or taken away. */
    onMentionsChange?: (mentions: ChatMention[]) => void;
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
    /** Set to the model button, so that a panel of the host's own can stand on it (`PopoverAnchor virtualRef`). */
    modelAnchorRef?: React.RefObject<HTMLButtonElement | null>;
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
declare function ChatComposer({ value, onChange, onSend, onStop, progress, loading, sendWhileLoading, disabled, keepPickers, placeholder, queue, longPaste, quote, attachments, toolbar, attach, tools, addItems, meter, onVoice, onCall, recording, effort, connectors, modes, sourceItems, selectedSourceIds, onSourceToggle, sourceGroups, mentions, onMentionsChange, commandItems, onCommandSelect, modelItems, selectedModelId, onModelChange, modelFooter, modelAnchorRef, dragging: draggingProp, onDraggingChange, sendDisabled, onFiles, onEditLast, allowSendEmpty, maxRows, minRows, sourceChips, menuButtons, labels, sendLabel, stopLabel, className, }: ChatComposerProps): React.JSX.Element;

type ChatMarkerKind = "date" | "model" | "compacted" | "checkpoint" | "unread" | "note";
interface ChatMarkerLabels {
    /** The words of the line, per kind. @defaultValue "Model changed" */
    model?: string;
    /** @defaultValue "Context compacted" */
    compacted?: string;
    /** @defaultValue "Checkpoint" */
    checkpoint?: string;
    /** @defaultValue "New messages" */
    unread?: string;
    /** Opens `summary`. @defaultValue "Summary" */
    summary?: string;
    /** @defaultValue "Restore" */
    restore?: string;
}
interface ChatMarkerProps {
    /** What the line marks. `note` is anything else, in the words of `label`. */
    kind: ChatMarkerKind;
    /** The words, instead of the default for `kind`. */
    label?: React.ReactNode;
    /** `error`: it says that something failed, with a red dot. */
    tone?: "error";
    /** `date` only: written as a day in the page's language. */
    date?: Date | number | string;
    /** `compacted` only: what was kept of the earlier messages, opened from the line. */
    summary?: React.ReactNode;
    /** `checkpoint` only: go back to here. The host restores. */
    onRestore?: () => void;
    labels?: ChatMarkerLabels;
    /** The language of `date`. Defaults to the page's `lang`. */
    locale?: string;
    /** Written as `data-message-id` on its words, so that a list can scroll to a marker that shares a line. */
    id?: string;
    /**
     * Other things that happened at the same point: they share the line, so that several do not stack up. `AgentChat`
     * does this for model, compacted and checkpoint markers that follow one another.
     */
    also?: readonly Omit<ChatMarkerProps, "also" | "className">[];
    className?: string;
}
/**
 * A quiet centred line between messages: a new day, another model, the context compacted, a checkpoint, the first
 * unread message. `AgentChat` draws it for a `{ role: "marker" }` entry of `messages`.
 */
declare function ChatMarker({ also, className, ...first }: ChatMarkerProps): React.JSX.Element;

type MessageRating = "up" | "down";
interface MessageActionsLabels {
    /** Accessible name of the whole bar. @defaultValue "Message actions" */
    group?: string;
    /** @defaultValue "Copy" */
    copy?: string;
    /** @defaultValue "Copied" */
    copied?: string;
    /** @defaultValue "Copy failed" */
    copyFailed?: string;
    /** In the "more" menu when `copy.text` is given. @defaultValue "Copy as plain text" */
    copyText?: string;
    /** @defaultValue "Try again" */
    retry?: string;
    /** Heading over `retryModels`. @defaultValue "Try again with" */
    retryWith?: string;
    /** @defaultValue "Branch from here" */
    branch?: string;
    /** @defaultValue "Good response" */
    up?: string;
    /** @defaultValue "Bad response" */
    down?: string;
    /** Heading of the reasons under a thumbs down. @defaultValue "What went wrong?" */
    reasonTitle?: string;
    /** @defaultValue "Tell us more (optional)" */
    comment?: string;
    /** @defaultValue "Send" */
    send?: string;
    /** @defaultValue "Read aloud" */
    readAloud?: string;
    /** @defaultValue "Stop reading" */
    stopReading?: string;
    /** @defaultValue "Share" */
    share?: string;
    /** @defaultValue "More" */
    more?: string;
}
interface MessageActionsItem {
    id: string;
    label: string;
    icon?: React.ReactNode;
    onSelect: () => void;
    disabled?: boolean;
    /** Drawn in the error colour: delete, report. */
    danger?: boolean;
}
interface MessageActionsProps {
    /**
     * The message as text. A string is what the button copies (the Markdown of a reply); with `text` the "more" menu
     * also offers the plain form.
     */
    copy?: string | {
        markdown: string;
        text?: string;
    };
    /** Ask for another answer. `modelId` is set when one of `retryModels` was chosen. */
    onRetry?: (modelId?: string) => void;
    /** Models to try again with: the retry button then opens a menu. */
    retryModels?: readonly {
        id: string;
        label: string;
        hint?: string;
    }[];
    /** Start a new thread from this message. */
    onBranch?: () => void;
    /** Controlled rating; `null` is none. */
    rating?: MessageRating | null;
    defaultRating?: MessageRating | null;
    /**
     * The thumbs are drawn when given. Called with `null` when a rating is taken back, and again with a `reason` and
     * `comment` if the reader adds them after a thumbs down.
     */
    onRate?: (rating: MessageRating | null, detail?: {
        reason?: string;
        comment?: string;
    }) => void;
    /** Reasons offered after a thumbs down. Without them no question is asked. */
    reasons?: readonly string[];
    /** The host is reading this message aloud. */
    speaking?: boolean;
    /** Start or stop reading aloud; the host does the speaking and sets `speaking`. */
    onReadAloud?: () => void;
    onShare?: () => void;
    /** Rows of the "more" menu. */
    more?: readonly MessageActionsItem[];
    /** Stop retry and branch, e.g. while a reply streams. */
    disabled?: boolean;
    /**
     * Out of sight until the message is pointed at or has the focus; always shown where there is no hover. It keeps its
     * place, so nothing moves. In `AgentChat` every reply but the last is quiet by default.
     */
    quiet?: boolean;
    labels?: MessageActionsLabels;
    /** The host's own buttons, at the end of the bar. */
    children?: React.ReactNode;
    className?: string;
}
/**
 * The row of things to do with a message: copy, try again, rate, and more (read aloud, share, the host's rows). Each
 * control is drawn only when the host gives what it needs, and the host does the work. `AgentChat` draws it from a
 * row's `actionBar`.
 */
declare function MessageActions({ copy, onRetry, retryModels, onBranch, rating, defaultRating, onRate, reasons, speaking, onReadAloud, onShare, more, disabled, quiet, labels, children, className, }: MessageActionsProps): React.JSX.Element | null;

type ReplyNoticeReason = "rate-limit" | "reconnecting" | "offline" | "unavailable" | "refused" | "stopped" | "failed";
interface ReplyNoticeLabels {
    /** @defaultValue "Try again" */
    retry?: string;
    /** @defaultValue "Use another model" */
    useAnother?: string;
    /** @defaultValue "Continue" */
    continue?: string;
    /** @defaultValue "Dismiss" */
    dismiss?: string;
    /** The words of the countdown; `time` is "1:05". @defaultValue (time) => `Try again in ${time}` */
    wait?: (time: string) => string;
}
interface ReplyNoticeProps {
    /** What happened. It picks the dot and the default words. */
    reason: ReplyNoticeReason;
    /** The words beside the dot, instead of the default for `reason`. */
    title?: string;
    /** More about it: a limit, which model, what the provider said. */
    detail?: React.ReactNode;
    /** When a rate limit lifts, in epoch milliseconds. It counts down, and `onRetry` waits for it. */
    retryAt?: number;
    onRetry?: () => void;
    onUseAnother?: () => void;
    onContinue?: () => void;
    onDismiss?: () => void;
    /** `dock` is a box for the space above the composer; `inline` is a line under a reply. @defaultValue "inline" */
    placement?: "inline" | "dock";
    labels?: ReplyNoticeLabels;
    className?: string;
}
/**
 * Why a reply is not there, or not whole, and what can be done: a rate limit with its countdown, a lost connection,
 * a model that cannot be used, a refusal, a reply that stopped. A dot and words; the host decides what happened.
 */
declare function ReplyNotice({ reason, title, detail, retryAt, onRetry, onUseAnother, onContinue, onDismiss, placement, labels, className }: ReplyNoticeProps): React.JSX.Element;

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

/** A passage selected in a reply. */
interface ChatSelection {
    text: string;
    /** The message it is from, when its row carries `data-message-id` (as `AgentChat`'s do). */
    messageId?: string;
}
/** A host's own thing to do with a selected passage: explain, look up, translate. */
interface ChatSelectionAction {
    id: string;
    label: string;
    icon?: React.ReactNode;
    onSelect: (selection: ChatSelection) => void;
}

interface ChatMessageListHandle {
    /** Brings the message to the top of the view. The row carries `data-message-id`. False when it is not here (load older ones first). */
    scrollToMessage: (id: string) => boolean;
    /** To the newest message, and follow it again. */
    scrollToLatest: () => void;
    /**
     * The reader has just sent: their next message comes into view even if they had scrolled away. Call it from the
     * composer's send, not for a message that arrives by itself (a queued one, another person's).
     */
    pinNextTurn: () => void;
}
interface ChatMessageListLabels {
    /** @defaultValue "Previous question" */
    previousTurn?: string;
    /** @defaultValue "Next question" */
    nextTurn?: string;
    /** @defaultValue "Loading earlier messages" */
    loadingOlder?: string;
    /** Name of the bar over selected words. @defaultValue "Selected text" */
    selection?: string;
    /** @defaultValue "Quote" */
    quote?: string;
    /** Said with "Jump to latest" when messages arrived below. @defaultValue (count) => `${count} new` */
    newMessages?: (count: number) => string;
}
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
    /**
     * Where a newly sent turn goes. `bottom`: the list follows the newest words. `top`: the reader's message comes to the
     * top of the view and stays while the reply grows under it, so it is read from its first line. A reader who has
     * scrolled away is left where they are. @defaultValue "bottom"
     */
    turnAnchor?: "bottom" | "top";
    /** The reader is at the top: load earlier messages and put them in front. The view keeps its place. Asked once per first row. */
    onReachTop?: () => void;
    /** Says that they are on their way. */
    loadingOlder?: boolean;
    /**
     * While scrolled away, two arrows beside "Jump to latest" step between the reader's own messages. Alt + Up / Down do
     * the same from inside the list. @defaultValue false
     */
    turnNavigation?: boolean;
    /**
     * Selecting words in a reply offers "Quote": give it to the composer's `quote`. Messages are told apart by
     * `data-role="assistant"`, as `ChatMessage` draws them.
     */
    onQuote?: (selection: ChatSelection) => void;
    /** The host's own actions on the same bar. */
    selectionActions?: readonly ChatSelectionAction[];
    ref?: React.Ref<ChatMessageListHandle>;
    /** Distance (px) from the bottom still considered "at the bottom". @defaultValue 120 */
    stickThreshold?: number;
    /** Name of the arrow that returns to the newest message. @defaultValue "Jump to latest" */
    jumpToLatestLabel?: string;
    labels?: ChatMessageListLabels;
    className?: string;
}
interface JumpToLatestProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
    /** Hidden, it leaves the tab order and is not read. @defaultValue true */
    visible?: boolean;
    /** Its name, for screen readers and on hover. @defaultValue "Jump to latest" */
    label?: string;
    /** Messages that arrived while reading above: shown beside the arrow. */
    count?: number;
    /** What the count says aloud. @defaultValue (count) => `${count} new` */
    countLabel?: (count: number) => string;
}
/**
 * The round arrow that leads back to the newest message, for a list the host scrolls itself. `ChatMessageList` draws
 * this one. It is small so that it covers as little of the words as it can.
 */
declare function JumpToLatest({ visible, label, count, countLabel, className, ...props }: JumpToLatestProps): React.JSX.Element;
/**
 * Scrollable message container with smart stick-to-bottom. Marks itself with
 * `data-scroll-container="true"` so lazy content images (from
 * `@yuhuanowo/yunui/content`) use it as their IntersectionObserver root.
 */
declare function ChatMessageList({ children, empty, autoScroll, turnAnchor, onReachTop, loadingOlder, turnNavigation, onQuote, selectionActions, stickThreshold, jumpToLatestLabel, labels, className, ref, }: ChatMessageListProps): React.JSX.Element;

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
    /**
     * A source was chosen: a plain press on its link, which is still followed, so a dialog the chat is in can close. A
     * press that opens it elsewhere (with a modifier key or the middle button) is not reported. With it a source
     * without a link is a button.
     */
    onSelect?: (source: StreamingSource) => void;
    /** The same after the sources control: actions that are out of sight most of the time leave no gap before it. */
    trailing?: React.ReactNode;
    className?: string;
}
/**
 * The answer's sources as one collapsed "N sources" control (stacked favicons + count) that opens a
 * compact list of favicon, title and domain, the way ChatGPT and Claude.ai show them. Pair it with
 * numbered `InlineCitation` markers in a `MarkdownRenderer` answer; `StreamingText` has the same
 * disclosure built in for token answers.
 */
declare function ChatSources({ sources, open, defaultOpen, onOpenChange, labels, leading, trailing, onSelect, className, ...props }: ChatSourcesProps & Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onSelect">): React.JSX.Element | null;

export { type StreamingAction as $, type ChatMessageListLabels as A, type ChatMessageListProps as B, type ChatMention as C, type ChatSelection as D, type ChatSelectionAction as E, ChatSources as F, type ChatSourcesLabels as G, type ChatSourcesProps as H, type JumpToLatestProps as I, JumpToLatest as J, type MessageActionsItem as K, type MessageActionsLabels as L, MessageActions as M, type MessageActionsProps as N, MessageEditor as O, type MessageEditorLabels as P, type MessageEditorProps as Q, type MessageRating as R, MessageVersions as S, type MessageVersionsLabels as T, type MessageVersionsProps as U, ReplyNotice as V, type ReplyNoticeLabels as W, type ReplyNoticeProps as X, type ReplyNoticeReason as Y, SourceFavicon as Z, type SourceFaviconProps as _, ChatComposer as a, type StreamingSource as a0, StreamingText as a1, type StreamingTextLabels as a2, type StreamingTextProps as a3, type StreamingTextState as a4, type StreamingToken as a5, citationHref as a6, parseCitationHref as a7, type ChatComposerAddItem as b, type ChatComposerCommand as c, type ChatComposerConnector as d, type ChatComposerConnectorLabels as e, type ChatComposerConnectors as f, type ChatComposerEffort as g, type ChatComposerLabels as h, type ChatComposerLongPaste as i, type ChatComposerMenuItem as j, type ChatComposerMenuLabels as k, type ChatComposerModel as l, type ChatComposerModes as m, type ChatComposerPaste as n, type ChatComposerProps as o, type ChatComposerQueue as p, type ChatComposerQueueItem as q, type ChatComposerQueueLabels as r, type ChatComposerQuote as s, type ChatComposerTool as t, ChatMarker as u, type ChatMarkerKind as v, type ChatMarkerLabels as w, type ChatMarkerProps as x, ChatMessageList as y, type ChatMessageListHandle as z };
