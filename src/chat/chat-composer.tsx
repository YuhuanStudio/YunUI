"use client";

import * as React from "react";
import { useClientWidth } from "../lib/hooks";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, AtSign, AudioLines, Brain, Mic, Paperclip, Plug, Plus, Square, SquareSlash, X } from "lucide-react";
import { cn } from "../lib/cn";
import { fitHeight, sizesItself } from "../lib/fit-textarea";
import { mergeLabels } from "../lib/merge-labels";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { onDemand } from "../lib/on-demand";
import { IconAction, panelClass, rowHeadingClass, TextAction } from "../primitives/parts";
import { Picker } from "../primitives/picker";
import { StateMessage } from "../primitives/state-message";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "../primitives/popover";
import type { StepSliderProps } from "../primitives/step-slider";
import { ChatAttachment } from "./chat-attachment";
import type { ChatComposerConnector, ChatComposerConnectorLabels, ChatComposerConnectors } from "./composer-connectors";
import type { ChatComposerQueue, ChatComposerQueueLabels } from "./composer-extras";
import type { ComposerMentionsLink, ComposerMentionsProps } from "./composer-mentions";
import { mentionInner, type ChatMention } from "./mention-inner";
import { fetched as fetchedPart } from "./fetched";

// Fetched when a host has something for them to show. Read with `use`, so that once it is here it is drawn at once
// (`lazy` would still show its fallback for a turn); until then its place is held.
const extras = onDemand(() => import("./composer-extras"));
// The menus behind "+" and the permissions: a plain composer has neither. Until they are here their buttons are drawn
// as they will be, so nothing moves.
const menus = onDemand(() => import("../primitives/dropdown-menu"));
// What opens in a popover of its own, fetched with the composer that will offer it.
const StepSlider = fetchedPart<StepSliderProps>(() => import("../primitives/step-slider").then((m) => m.StepSlider), <div aria-hidden className="h-12" />);
const ConnectorList = fetchedPart<{ connectors: ChatComposerConnectors; labels?: ChatComposerConnectorLabels }>(
  () => import("./composer-connectors").then((m) => m.ComposerConnectorList),
  <div aria-hidden className="h-24" />,
);
// mentions inside the text: only for a host that passes `mentions`
const Mentions = fetchedPart<ComposerMentionsProps>(() => import("./composer-mentions").then((m) => m.ComposerMentions));
// the tooltip of the send button arrives after the composer: it is not part of what a chat loads first
const SendTip = React.lazy(() => import("../primitives/picker-tip"));

const isConnectorOn = (item: ChatComposerConnector) => (item.status ?? "connected") === "connected" && !!item.enabled;

function Fetched<T>({ from, draw }: { from: () => Promise<T | undefined>; draw: (part: T) => React.ReactNode }) {
  const part = React.use(from());
  return part ? <>{draw(part)}</> : null;
}

const fetched = <T,>(from: () => Promise<T | undefined>, fallback: React.ReactNode, draw: (part: T) => React.ReactNode) => (
  <React.Suspense fallback={fallback}>
    <Fetched from={from} draw={draw} />
  </React.Suspense>
);
const room = (height: number) => <div aria-hidden style={{ height }} />;

/** A host-owned item shown in the Composer's source or model menu. */
export interface ChatComposerMenuItem {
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
export interface ChatComposerCommand extends ChatComposerMenuItem {
  /** Exact insertion text; whitespace/newlines are not inferred or rewritten. */
  insertText?: string;
}

/** A host-owned model row, optionally grouped with other models. */
export interface ChatComposerModel extends Omit<ChatComposerMenuItem, "keywords" | "disabledReason"> {
  group?: string;
  groupLabel?: string;
  /** Short trailing text on the first line: context size, price. */
  meta?: React.ReactNode;
  /** Small capability glyphs on the second line. */
  marks?: React.ReactNode;
}

/** Something the user turns on for a message, in the "+" menu: web search, research. While on it is a chip in the row. */
export interface ChatComposerTool {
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
export type ChatComposerAddItem =
  | { id: string; label: string; icon?: React.ReactNode; description?: React.ReactNode; onSelect?: () => void; disabled?: boolean }
  | { id: string; node: React.ReactNode };

/** How much the assistant may do without asking. */
export interface ChatComposerModes {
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
export interface ChatComposerEffort {
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
  /** @defaultValue "Effort" */
  label?: string;
}

/** A long text that was pasted and set aside, as the host holds it. */
export interface ChatComposerPaste {
  id: string;
  /** "Pasted text", a file name. */
  name: string;
  /** Under the name: "12,400 characters". */
  meta?: React.ReactNode;
  /** What was pasted, so that it can be put back. */
  text: string;
}

export interface ChatComposerLongPaste {
  /** A paste longer than this many characters is handed to `onPaste` and not typed into the prompt. */
  over: number;
  onPaste: (text: string) => void;
  /** Those set aside: each is a chip over the prompt. */
  items: readonly ChatComposerPaste[];
  /** Removed, or put back into the prompt. */
  onRemove: (id: string) => void;
}

/** A passage the next message answers. */
export interface ChatComposerQuote {
  text: string;
  onRemove: () => void;
}

export interface ChatComposerMenuLabels {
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

export interface ChatComposerLabels extends ChatComposerMenuLabels, ChatComposerConnectorLabels, ChatComposerQueueLabels {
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

export interface ChatComposerProps {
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
  attach?: boolean | { accept?: string; multiple?: boolean };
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
  sourceGroups?: readonly { id: string; label: string }[];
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

type MenuKind = "sources" | "commands";
/** Between a button and what it opens. */
const MENU_GAP = 6;
/** The composer's buttons carry 14px glyphs. */
const toolClass = "[&_svg]:size-3.5";
/** A round 28px button, until it has a word beside its glyph. */
const roundClass = cn(toolClass, "size-7 px-0");
type TextMenuItem = ChatComposerMenuItem | ChatComposerCommand;
type Selection = { start: number; end: number };
type Token = { kind: "sources" | "commands"; start: number; query: string };

function safeId(value: string) {
  const points = Array.from(value, (character) => character.codePointAt(0)?.toString(16) ?? "0");
  return `id-${points.join("-") || "empty"}`;
}

// PromptBar interaction adapted from Beautiful UI (MIT), pinned at
// slev12397/beautiful-ui@44a274e598395ab61e7c96c26fda2758780253b7.
// This port is controlled: all data and side effects stay with the host.
/** `@` also opens after Chinese, Japanese or Korean text and its punctuation; not after Latin letters or digits. */
const SOURCE_TOKEN = /(^|[\s(\u0001\u3000-\u303f\uff01-\uff0f\uff1a-\uff20\uff3b-\uff40\uff5b-\uff65\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Bopomofo}\p{sc=Hangul}])@([^\s,;!?()[\]{}\u0001]*(?: [^\s,;!?()[\]{}@\u0001]*)*)$/u;
const COMMAND_TOKEN = /(^|[\s(])\/([^\s,;!?()[\]{}\u0001]*)$/;

/** `value` has `\u0001` where a mention stands. */
function parseToken(value: string, caret: number): Token | null {
  const before = value.slice(0, caret);
  const command = COMMAND_TOKEN.exec(before);
  const match = command ?? SOURCE_TOKEN.exec(before);
  if (!match || match[2].startsWith(" ")) return null;
  return {
    kind: command ? "commands" : "sources",
    start: match.index + match[1].length,
    query: match[2].toLowerCase(),
  };
}

function tokenEnd(value: string, start: number, caret: number) {
  let end = caret;
  while (end < value.length && /[\p{L}\p{N}._-]/u.test(value[end])) end += 1;
  return Math.max(start + 1, end);
}

/** How well an item answers what was typed: its name from the start, a word of it, any part of it, then its description. */
function matchRank(item: TextMenuItem, q: string, kind: "sources" | "commands") {
  const names = [item.label, item.id].map((n) => (kind === "commands" ? n.replace(/^\/+/, "") : n).toLowerCase());
  if (names.includes(q)) return 0;
  if (names.some((n) => n.startsWith(q))) return 1;
  if (names.some((n) => n.split(/[\s:_./-]+/).some((w) => w.startsWith(q)))) return 2;
  if (names.some((n) => n.includes(q))) return 3;
  if (item.keywords?.some((word) => word.toLowerCase().includes(q))) return 4;
  return kind === "commands" && typeof item.description === "string" && item.description.toLowerCase().includes(q) ? 5 : -1;
}

function matchingItems(items: readonly TextMenuItem[], query: string, kind: "sources" | "commands") {
  const q = query.toLowerCase();
  if (!q) return [...items];
  return items
    .map((item, i) => ({ item, i, rank: matchRank(item, q, kind) }))
    .filter((x) => x.rank >= 0)
    .sort((a, b) => a.rank - b.rank || a.i - b.i)
    .map((x) => x.item);
}

/** A query of several words is kept only while it finds something, and is not a name already written out. */
function stillNames(items: readonly TextMenuItem[], query: string) {
  return !(query.endsWith(" ") && items.some((item) => item.label.toLowerCase() === query.trim())) && matchingItems(items, query, "sources").length > 0;
}

const DEFAULT_MENU_LABELS: Required<ChatComposerMenuLabels> = {
  prompt: "Message prompt",
  sources: "Sources",
  commands: "Commands",
  model: "Select a model",
  noSources: "No sources available",
  noCommands: "No commands available",
  noModels: "No models available",
  noMatchingSources: "No matching sources",
  noMatchingCommands: "No matching commands",
  searchModels: "Search models…",
  noMatchingModels: "No matching models",
  removeSource: (label) => `Remove ${label}`,
};

/** The panel of the source and command menus. The models are a `Picker`. */
const menuPanelClass = cn(panelClass, "motion-pop overflow-y-auto overscroll-contain p-1");

/** The one row of those menus: a fixed mark box, the name, and what it is after it, or under it where that does not fit. */
const MenuRow = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & {
  item: ChatComposerMenuItem;
  descriptionId: string;
  /** Keep the mark's room on a row without one, so names in one list line up. */
  markBox: boolean;
  chosen: boolean;
}>(function MenuRow({ item, descriptionId, markBox, chosen, className, ...props }, ref) {
  const why = item.disabledReason;
  const about = why ?? item.description;
  const detail = about != null;
  return (
    <button
      ref={ref}
      type="button"
      role="option"
      // already a tall row: the phone's enlarged target would overflow the list and give it a scrollbar
      data-no-tap-target=""
      aria-label={item.label}
      aria-describedby={detail ? descriptionId : undefined}
      className={cn("dropdown-item w-full gap-2 text-left disabled:cursor-not-allowed disabled:opacity-50", "min-h-8 py-1", chosen && "active", why != null && "cursor-not-allowed text-muted-foreground", className)}
      {...props}
    >
      {markBox && <span aria-hidden className="flex size-5 shrink-0 items-center justify-center overflow-hidden text-muted-foreground yunui-fit">{item.icon}</span>}
      <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
        <span title={item.label} className="max-w-full truncate">{item.label}</span>
        {detail && <span id={descriptionId} className="line-clamp-2 min-w-0 whitespace-normal text-xs font-normal text-muted-foreground [overflow-wrap:anywhere]">{about}</span>}
      </span>
    </button>
  );
});

/**
 * Controlled chat input with host-provided attachment, toolbar, source,
 * command, and model slots. No model, source, upload, or execution behavior is
 * bundled into this component.
 */
export function ChatComposer({
  value,
  onChange,
  onSend,
  onStop,
  progress,
  loading = false,
  sendWhileLoading = false,
  disabled = false,
  keepPickers = false,
  placeholder = "Send a message…",
  queue,
  longPaste,
  quote,
  attachments,
  toolbar,
  attach,
  tools,
  addItems,
  meter,
  onVoice,
  onCall,
  recording = false,
  effort,
  connectors,
  modes,
  sourceItems,
  selectedSourceIds = [],
  onSourceToggle,
  sourceGroups,
  mentions,
  onMentionsChange,
  commandItems,
  onCommandSelect,
  modelItems,
  selectedModelId,
  onModelChange,
  modelFooter,
  modelAnchorRef,
  dragging: draggingProp,
  onDraggingChange,
  sendDisabled = false,
  onFiles,
  onEditLast,
  allowSendEmpty = false,
  maxRows = 8,
  minRows,
  sourceChips = true,
  menuButtons = true,
  labels,
  sendLabel,
  stopLabel,
  className,
}: ChatComposerProps) {
  const pickersOff = disabled && !keepPickers;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const pendingSelectionRef = useRef<{ value: string; previousValue: string; start: number; end: number } | null>(null);
  const idBase = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const sourceListId = `${idBase}-source-listbox`;
  const commandListId = `${idBase}-command-listbox`;
  const [explicitMenu, setExplicitMenu] = useState<MenuKind | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  // With mentions the textarea holds an inner text, `@Label` put in at each; without them it is the value itself.
  const inner = mentions?.length ? mentionInner(value, mentions) : null;
  const text = inner?.text ?? value;
  const link = useRef<ComposerMentionsLink | null>(null);
  const [linked, setLinked] = useState(false);
  const onLink = useCallback((next: ComposerMentionsLink | null) => { link.current = next; setLinked(!!next); }, []);
  // what an input method is writing, while the value cannot say it
  const [held, setHeld] = useState<string | null>(null);
  // the textarea's own words are not drawn then: the part draws them over it
  const painted = !!inner && linked && link.current?.paint;
  const [selection, setSelection] = useState<Selection>(() => ({ start: text.length, end: text.length }));
  useLayoutEffect(() => {
    const pending = pendingSelectionRef.current;
    if (!pending) return;
    if (text === pending.value) {
      textareaRef.current?.setSelectionRange(pending.start, pending.end);
      pendingSelectionRef.current = null;
    } else if (text !== pending.previousValue) {
      // A newer controlled value superseded the completion before it committed.
      pendingSelectionRef.current = null;
    }
  }, [text]);
  // a mention's own `@` calls nothing
  const masked = inner?.spans.reduce((all, { start, end }) => all.slice(0, start) + "\u0001".repeat(end - start) + all.slice(end), text) ?? text;
  const typed = parseToken(masked, selection.start);
  const token = typed?.kind === "sources" && typed.query.includes(" ") && !stillNames(sourceItems ?? [], typed.query) ? null : typed;
  const tokenMenu = dismissed ? null : token?.kind ?? null;
  const requestedMenu = explicitMenu ?? tokenMenu;
  const hasMenuData = requestedMenu === "sources" ? sourceItems !== undefined
    : requestedMenu === "commands" ? commandItems !== undefined
      : false;
  const menu = disabled || !hasMenuData ? null : requestedMenu;
  const query = menu && token && token.kind === menu && !explicitMenu ? token.query : "";

  const sourceItemsResolved: readonly ChatComposerMenuItem[] = sourceItems ?? [];
  const commandItemsResolved: readonly ChatComposerCommand[] = commandItems ?? [];
  const effortLabel = effort?.options.find((option) => option.value === effort.value)?.label;
  const menuLabels = mergeLabels(DEFAULT_MENU_LABELS, labels);
  const choosable = Boolean(onModelChange);
  // the same list until the models change: not a new one per keystroke or token
  const modelOptions = useMemo(() => (modelItems ?? []).map(({ id, disabled: off, ...item }) => ({ ...item, value: id, disabled: off || !choosable })), [modelItems, choosable]);
  const found = useMemo<TextMenuItem[]>(() => {
    if (menu === "sources") return matchingItems(sourceItemsResolved, query, "sources");
    if (menu === "commands") return matchingItems(commandItemsResolved, query, "commands");
    return [];
  }, [menu, query, sourceItemsResolved, commandItemsResolved]);
  // as they are listed: without a group first, then group by group, the best match of each first
  const menuItems = useMemo(() => {
    if (menu !== "sources") return found;
    const order: (string | undefined)[] = [undefined, ...new Set([...(sourceGroups ?? []).map((group) => group.id), ...sourceItemsResolved.map((item) => item.group)])];
    return [...found].sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
  }, [menu, found, sourceGroups, sourceItemsResolved]);
  const canChoose = useCallback((item: TextMenuItem) => {
    if (item.disabled || item.disabledReason != null) return false;
    if (menu === "sources") return !!onSourceToggle || mentions !== undefined;
    return menu === "commands" && (!!onCommandSelect || (item as ChatComposerCommand).insertText !== undefined);
  }, [menu, onSourceToggle, mentions !== undefined, onCommandSelect]);
  // the arrows also reach a row that says why it cannot be chosen
  const reachable = useMemo(() => menuItems.filter((item) => item.disabledReason != null || canChoose(item)), [menuItems, canChoose]);
  // In a menu opened by typing, the best match is the one Enter and Tab take, as in a terminal. A menu opened by its
  // button waits for the arrows.
  const typedMenu = menu !== null && !explicitMenu;
  const anyIcon = menuItems.some((entry) => entry.icon != null);
  const best = typedMenu ? Math.max(0, reachable.indexOf(found.find(canChoose) ?? found.find((item) => item.disabledReason != null)!)) : -1;
  const at = activeIndex < 0 ? best : activeIndex;
  const activeItem = reachable[at];
  const textListId = menu === "sources" ? sourceListId : commandListId;
  const activeTextOptionId = (menu === "sources" || menu === "commands") && activeItem
    ? `${textListId}-option-${safeId(activeItem.id)}`
    : undefined;
  // The character that only calls a menu is not yet a message.
  const onlyTrigger = !inner && ((value.trim() === "@" && sourceItems !== undefined) || (value.trim() === "/" && commandItems !== undefined));
  const pastes = longPaste?.items ?? [];
  const canSend = !disabled && !sendDisabled && !onlyTrigger && (allowSendEmpty || value.trim().length > 0 || !!inner || pastes.length > 0);
  const sendButtonLabel = labels?.send ?? sendLabel ?? "Send";
  const stopButtonLabel = labels?.stop ?? stopLabel ?? "Stop";
  // nothing written yet: the button that would send begins a live conversation
  const calls = !!onCall && !loading && !canSend && !disabled && value.trim().length === 0;
  const buttonLabel = loading ? stopButtonLabel : calls ? (labels?.call ?? "Start a live conversation") : sendButtonLabel;

  // Where the browser sizes a textarea to its text (`field-sizing: content`) nothing is measured at all. Elsewhere:
  // one write, one read, with the line height read once.
  const lineHeight = useRef(0);
  const resize = useCallback(() => {
    const el = textareaRef.current;
    // asked here, not while rendering: the server would answer differently and the style would not hydrate
    if (!el || sizesItself()) return;
    lineHeight.current ||= parseFloat(getComputedStyle(el).lineHeight) || 20;
    const max = lineHeight.current * maxRows;
    fitHeight(el, max);
  }, [maxRows]);

  useEffect(() => { resize(); }, [text, resize]);
  const hasEffort = !!effort && effort.options.length > 1;
  useEffect(() => { if (hasEffort) StepSlider.preload(); }, [hasEffort]);
  useEffect(() => { if (connectors) ConnectorList.preload(); }, [!!connectors]);
  // The old object when nothing moved, or every keystroke renders the composer twice.
  const moveSelection = useCallback((next: Selection) => setSelection((current) => (current.start === next.start && current.end === next.end ? current : next)), []);
  useEffect(() => {
    setSelection((current) => (current.start <= text.length && current.end <= text.length ? current : { start: Math.min(current.start, text.length), end: Math.min(current.end, text.length) }));
  }, [text]);
  useEffect(() => { setActiveIndex(-1); }, [menu, query]);
  // the arrows move a highlight, not focus, so the list has to be scrolled to it
  useEffect(() => {
    if (activeIndex < 0 || !activeTextOptionId) return;
    const row = document.getElementById(activeTextOptionId);
    const list = row?.closest<HTMLElement>("[role=listbox]");
    if (!row || !list) return;
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
  }, [activeIndex, activeTextOptionId]);
  useEffect(() => {
    if (!disabled) return;
    setExplicitMenu(null);
    setDismissed(true);
  }, [disabled]);
  useEffect(() => {
    if (!menu) return;
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains((event.composedPath()[0] ?? event.target) as Node)) {
        setExplicitMenu(null);
        setDismissed(true);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [menu]);

  /** The textarea's text became `next`. Says what it holds now; null while it is to be left alone. */
  const commit = (next: string, caret: number, inputType?: string, composing?: boolean) => {
    if (mentions !== undefined && link.current) return link.current.change(next, caret, inputType, composing);
    if (inner) return null;
    onChange(next);
    return { text: next, caret };
  };
  /** The caret goes to its place once the new text is in the field. */
  const place = (next: { text: string; caret: number }) => {
    setSelection({ start: next.caret, end: next.caret });
    pendingSelectionRef.current = { value: next.text, previousValue: text, start: next.caret, end: next.caret };
    if (next.text === text) {
      textareaRef.current?.setSelectionRange(next.caret, next.caret);
      pendingSelectionRef.current = null;
    }
  };

  const insertAtToken = (kind: "sources" | "commands", insertion: string, addSourceSpacing = kind === "sources") => {
    const activeToken = token && token.kind === kind ? token : null;
    const before = activeToken ? text.slice(0, activeToken.start) : text.slice(0, selection.start);
    const after = activeToken ? text.slice(tokenEnd(text, activeToken.start, selection.start)) : text.slice(selection.end);
    const separator = addSourceSpacing && !activeToken && before && !/\s$/.test(before) ? " " : "";
    const inserted = addSourceSpacing && insertion && !insertion.endsWith(" ") ? `${insertion} ` : insertion;
    const suffix = addSourceSpacing && inserted.endsWith(" ") && after.startsWith(" ") ? after.slice(1) : after;
    const next = commit(`${before}${separator}${inserted}${suffix}`, before.length + separator.length + inserted.length);
    if (next) place(next);
  };

  const chooseTextItem = (item: TextMenuItem) => {
    if (item.disabled || item.disabledReason != null) return;
    if (menu === "sources") {
      const selected = selectedSourceIds.includes(item.id);
      if (mentions !== undefined) {
        if (!link.current) return;
        // a mention only ever adds: what is selected stays so
        if (!selected) onSourceToggle?.(item.id, true);
        const active = token?.kind === "sources" ? token : null;
        place(link.current.insert(active?.start ?? selection.start, active ? tokenEnd(text, active.start, selection.start) : selection.end, { id: item.id, label: item.label, icon: item.icon }, !active));
      } else {
        if (!onSourceToggle) return;
        onSourceToggle(item.id, !selected);
        insertAtToken("sources", `@${item.label}`);
      }
    } else if (menu === "commands") {
      const command = item as ChatComposerCommand;
      if (onCommandSelect) onCommandSelect(command);
      if (command.insertText !== undefined) insertAtToken("commands", command.insertText, false);
      if (!onCommandSelect && command.insertText === undefined) return;
    }
    setExplicitMenu(null);
    setDismissed(true);
    setActiveIndex(-1);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Some IMEs emit their committed Enter with isComposing=false and keyCode 229.
    if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
    if (menu === "sources" || menu === "commands") {
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && reachable.length) {
        e.preventDefault();
        setActiveIndex((current) => {
          const from = current < 0 ? best : current;
          return e.key === "ArrowDown"
            ? (from + 1) % reachable.length
            : (from < 0 ? reachable.length - 1 : (from + reachable.length - 1) % reachable.length);
        });
        return;
      }
      // typed out in full: choosing it would change nothing, so Enter sends
      const written = menu === "commands" && !!query && activeIndex < 0 && (activeItem as ChatComposerCommand | undefined)?.insertText?.trim().toLowerCase() === `/${query}`;
      if (e.key === "Tab" && !e.shiftKey && activeItem && canChoose(activeItem)) {
        e.preventDefault();
        chooseTextItem(activeItem);
        return;
      }
      if (e.key === "Enter" && !e.shiftKey && !written) {
        e.preventDefault();
        if (activeItem) {
          chooseTextItem(activeItem);
          return;
        }
        if (reachable.length === 1) {
          chooseTextItem(reachable[0]);
        }
        // An open empty/all-disabled menu must never fall through to send.
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setExplicitMenu(null);
        setDismissed(true);
        setActiveIndex(-1);
        return;
      }
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if ((!loading || sendWhileLoading) && canSend) onSend();
    } else if (
      e.key === "ArrowUp" && onEditLast && !disabled && text === "" && !e.shiftKey && !e.altKey && !e.metaKey && !e.ctrlKey
    ) {
      e.preventDefault();
      onEditLast();
    } else if (
      // at the very start there is no character to delete: the last chip goes, one a press
      e.key === "Backspace" && mentions === undefined && onSourceToggle && !disabled && selectedSourceIds.length > 0 && !e.repeat && !e.shiftKey && !e.altKey && !e.metaKey && !e.ctrlKey && e.currentTarget.selectionStart === 0 && e.currentTarget.selectionEnd === 0
    ) {
      e.preventDefault();
      onSourceToggle(selectedSourceIds[selectedSourceIds.length - 1]!, false);
    }
  };

  const [ownDragging, setOwnDragging] = useState(false);
  const dragging = draggingProp ?? ownDragging;
  const dragged = useRef(false);
  const setDragging = (next: boolean) => {
    if (dragged.current === next) return;
    dragged.current = next;
    setOwnDragging(next);
    onDraggingChange?.(next);
  };
  const dragDepth = useRef(0);
  const hasFiles = (event: React.DragEvent) => Boolean(onFiles) && !disabled && Array.from(event.dataTransfer?.types ?? []).includes("Files");
  const onPaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const files = Array.from(event.clipboardData?.files ?? []);
    if (disabled) return;
    if (onFiles && files.length > 0) {
      event.preventDefault();
      onFiles(files);
      return;
    }
    const text = longPaste ? event.clipboardData?.getData("text/plain") ?? "" : "";
    if (!longPaste || text.length <= longPaste.over) return;
    event.preventDefault();
    void extras();
    longPaste.onPaste(text);
  };

  /** A pasted text goes back where the caret is. */
  const putBack = (paste: ChatComposerPaste) => {
    const input = textareaRef.current;
    const start = input?.selectionStart ?? text.length;
    const next = commit(`${text.slice(0, start)}${paste.text}${text.slice(input?.selectionEnd ?? text.length)}`, start + paste.text.length);
    if (!next) return;
    place(next);
    longPaste?.onRemove(paste.id);
    input?.focus();
  };

  const fetchAhead = () => {
    setTipWanted(true);
    if (queue || longPaste || quote) void extras();
  };

  const openMenu = (kind: MenuKind) => {
    if (menu === kind) {
      setExplicitMenu(null);
      setDismissed(true);
      return;
    }
    const input = textareaRef.current;
    if (input) setSelection({ start: input.selectionStart, end: input.selectionEnd });
    setDismissed(false);
    setExplicitMenu(kind);
    setActiveIndex(-1);
    requestAnimationFrame(() => textareaRef.current?.focus());
  };
  // The row stays on one line: connectors, modes and chips fold into the "+" menu first, then `@` and `/`.
  const hasTools = !!tools?.length;
  const activeTools = tools?.filter((tool) => tool.active) ?? [];
  const hasModes = !!modes && modes.options.length > 1;
  const mode = modes?.options.find((option) => option.value === modes.value);
  const connectorsOn = connectors?.items.filter(isConnectorOn) ?? [];
  const hasControls = activeTools.length > 0 || hasModes || !!connectors;
  const hasMenuButtons = menuButtons && (sourceItems !== undefined || commandItems !== undefined);
  const maxFold = Number(hasControls) + Number(hasMenuButtons);
  const rowWidth = useClientWidth(rowRef);
  // the host's own node: a ring of 28px, or a whole model menu whose name changes
  const meterRef = useRef<HTMLSpanElement>(null);
  const meterWidth = useClientWidth(meterRef, !!meter);
  const foldKey = [rowWidth, meterWidth, activeTools.map((tool) => tool.label).join(), hasTools, mode?.label, !!connectors, Math.min(connectorsOn.length, 4), !!attach, hasMenuButtons, !!meter, !!onVoice].join("|");
  const [folded, setFolded] = useState({ key: "", level: 0 });
  const fold = folded.key === foldKey ? folded.level : 0;
  const toolsFolded = hasControls && fold >= 1;
  const menusFolded = hasMenuButtons && fold >= 1 + Number(hasControls);
  // Only a host toolbar may take a second line: its width is its own. Otherwise the model name truncates.
  const mayWrap = !!toolbar && fold >= maxFold;
  useLayoutEffect(() => {
    const row = rowRef.current;
    const left = leftRef.current;
    if (!row || !left || !row.clientWidth || fold >= maxFold) return;
    // the meter as wide as it is; the model's name may be cut, so it counts for a readable part of itself
    const right = 28 + (meter ? Math.max(28, meterRef.current?.offsetWidth ?? 0) + 4 : 0) + (onVoice ? 32 : 0) + (modelItems ? 150 : 0) + (effort ? 80 : 0);
    if (left.scrollWidth + right + 8 > row.clientWidth) setFolded({ key: foldKey, level: fold + 1 });
    // Only what can change a width: without the list this forced a layout on every keystroke.
  }, [foldKey, fold, maxFold, meter, onVoice, !!modelItems, !!effort, toolbar]);

  useIsomorphicLayoutEffect(() => {
    if (modelAnchorRef) modelAnchorRef.current = rootRef.current?.querySelector<HTMLButtonElement>("[data-model-trigger]") ?? null;
  });
  const pickFiles = () => fileRef.current?.click();
  const attachLabel = labels?.attach ?? "Add files";
  const plusLabel = attach ? (labels?.more ?? "Add files and tools") : (labels?.tools ?? "Tools");
  const sourcesButtonLabel = labels?.sourcesButton ?? menuLabels.sources;
  const connectorsLabel = labels?.connectors ?? "Connectors";
  const modesLabel = modes?.label ?? "Permissions";
  // What a button opens stands on that button. `@` and `/` are lists for the text: they stand on the box, at their
  // button where the box has the room.
  const [menuLeft, setMenuLeft] = useState(0);
  /** React also hands the row what happens in the panels it opened; only its own buttons place a panel. */
  const measureOwn = (event: React.SyntheticEvent<HTMLElement>) => {
    if (event.currentTarget.contains(event.target as Node)) measure((event.target as Element).closest("button"));
  };
  const measure = (button: Element | null) => {
    const box = rootRef.current?.getBoundingClientRect();
    if (!box || !button) return;
    const left = button.getBoundingClientRect().left - box.left;
    setMenuLeft(box.width - left >= 320 ? left : 0);
  };
  const [connectorsOpen, setConnectorsOpen] = useState(false);
  const connectorsButton = useRef<HTMLButtonElement>(null);
  const plusButton = useRef<HTMLButtonElement>(null);
  const sendButton = useRef<HTMLButtonElement>(null);
  // Mounted once the composer is pointed at or typed in, so nothing waits on it as a chat first draws.
  const [tipWanted, setTipWanted] = useState(false);
  // A menu row that opens something else says what, and it opens once the menu is gone: focus then goes there.
  const afterMenu = useRef<(() => void) | null>(null);
  // A menu button pressed before the menus are here: its menu opens when they arrive, and focus stays on it.
  const wantedMenu = useRef<"add" | "modes" | null>(null);
  const focusOwed = useRef<"add" | "modes" | null>(null);
  const modesButton = useRef<HTMLButtonElement>(null);
  const holdFocus = (which: "add" | "modes") => (node: HTMLButtonElement | null) => {
    const ref = which === "add" ? plusButton : modesButton;
    ref.current = node;
    if (!node) return;
    if (focusOwed.current === which) { focusOwed.current = null; node.focus(); }
    // React runs this while the button is still in the page, so it can see that it had the focus
    return () => { if (document.activeElement === node) focusOwed.current = which; ref.current = null; };
  };
  // what would open the real trigger; a press counts from the moment it goes down, as theirs does
  const want = (which: "add" | "modes") => ({
    onPointerDown: (event: React.PointerEvent) => { if (event.button === 0) wantedMenu.current = which; },
    onKeyDown: (event: React.KeyboardEvent) => { if (event.key === "ArrowDown") wantedMenu.current = which; },
    onClick: () => { wantedMenu.current = which; },
  });
  const loaded = { onPointerDown: undefined, onKeyDown: undefined, onClick: undefined };
  const modeRows = (M: typeof import("../primitives/dropdown-menu"), compact: boolean) => modes && (
    <M.DropdownMenuRadioGroup value={modes.value} onValueChange={modes.onChange} aria-label={modesLabel}>
      {modes.options.map((option) => (
        <M.DropdownMenuRadioItem key={option.value} value={option.value} data-lines={!compact && option.description != null ? 2 : undefined} className="gap-2 [&_svg]:size-3.5">
          {option.icon && <span aria-hidden className={cn("row-glyph flex shrink-0", option.caution && "text-warning")}>{option.icon}</span>}
          <span className="flex min-w-0 flex-col">
            <span>{option.label}</span>
            {!compact && option.description != null && <span className="whitespace-normal text-2xs font-normal text-muted-foreground">{option.description}</span>}
          </span>
        </M.DropdownMenuRadioItem>
      ))}
    </M.DropdownMenuRadioGroup>
  );
  const hasAdded = !!addItems?.length;
  const hasAddMenu = hasTools || hasAdded || toolsFolded || menusFolded;
  // the menu also holds the permissions once they are folded into it
  const addOff = disabled && !(keepPickers && toolsFolded && hasModes);
  const addTrigger = (
    <TextAction ref={holdFocus("add")} size="md" disabled={addOff} aria-haspopup="menu" aria-expanded={false} aria-label={plusLabel} title={plusLabel} {...want("add")} className={cn(roundClass, "data-[state=open]:bg-selected data-[state=open]:text-foreground", toolsFolded && activeTools.length > 0 && "bg-selected text-foreground")}>
      <Plus aria-hidden />
    </TextAction>
  );
  const addButton = hasAddMenu ? fetched(menus, addTrigger, (M) => (
    <M.DropdownMenu modal={false} defaultOpen={wantedMenu.current === "add"}>
      <M.DropdownMenuTrigger asChild>{React.cloneElement(addTrigger, loaded)}</M.DropdownMenuTrigger>
      <M.DropdownMenuContent side="top" align="start" sideOffset={MENU_GAP} collisionPadding={8} className="min-w-48" onCloseAutoFocus={(event) => { const next = afterMenu.current; afterMenu.current = null; if (next) { event.preventDefault(); next(); } }}>
        {attach && <M.DropdownMenuItem disabled={disabled || !onFiles} onSelect={pickFiles} className="gap-2 [&_svg]:size-3.5"><Paperclip aria-hidden />{attachLabel}</M.DropdownMenuItem>}
        {menusFolded && sourceItems !== undefined && <M.DropdownMenuItem disabled={disabled} onSelect={() => { afterMenu.current = () => { measure(plusButton.current); openMenu("sources"); }; }} className="gap-2 [&_svg]:size-3.5"><AtSign aria-hidden />{sourcesButtonLabel}</M.DropdownMenuItem>}
        {menusFolded && commandItems !== undefined && <M.DropdownMenuItem disabled={disabled} onSelect={() => { afterMenu.current = () => { measure(plusButton.current); openMenu("commands"); }; }} className="gap-2 [&_svg]:size-3.5"><SquareSlash aria-hidden />{menuLabels.commands}</M.DropdownMenuItem>}
        {toolsFolded && connectors && <M.DropdownMenuItem disabled={disabled} onSelect={() => { afterMenu.current = () => setConnectorsOpen(true); }} className="gap-2 [&_svg]:size-3.5"><Plug aria-hidden /><span className="flex-1">{connectorsLabel}</span>{connectorsOn.length > 0 && <span className="text-2xs tabular-nums text-muted-foreground">{connectorsOn.length}</span>}</M.DropdownMenuItem>}
        {hasTools && attach && <M.DropdownMenuSeparator />}
        {tools?.map((tool) => (
          <M.DropdownMenuCheckboxItem key={tool.id} checked={!!tool.active} disabled={disabled || tool.disabled || !tool.onToggle} onCheckedChange={() => tool.onToggle?.()} data-lines={tool.description != null ? 2 : undefined} className={cn("gap-2 [&_svg]:size-3.5", tool.active && "active")}>
            {tool.icon}
            {tool.description != null ? (
              <span className="flex min-w-0 flex-col">
                <span>{tool.label}</span>
                <span className="max-w-64 whitespace-normal text-2xs font-normal text-muted-foreground">{tool.description}</span>
              </span>
            ) : tool.label}
          </M.DropdownMenuCheckboxItem>
        ))}
        {hasAdded && !disabled && (hasTools || attach) && <M.DropdownMenuSeparator />}
        {/* a row the host draws itself cannot be switched off: it is left out */}
        {addItems?.map((item) => ("node" in item ? (disabled ? null : <React.Fragment key={item.id}>{item.node}</React.Fragment>) : (
          <M.DropdownMenuItem key={item.id} disabled={disabled || item.disabled || !item.onSelect} onSelect={item.onSelect} data-lines={item.description != null ? 2 : undefined} className="gap-2 [&_svg]:size-3.5">
            {item.icon}
            <span className="flex min-w-0 flex-col">
              <span>{item.label}</span>
              {item.description != null && <span className="max-w-64 whitespace-normal text-2xs font-normal text-muted-foreground">{item.description}</span>}
            </span>
          </M.DropdownMenuItem>
        )))}
        {toolsFolded && hasModes && <><M.DropdownMenuSeparator /><M.DropdownMenuLabel>{modesLabel}</M.DropdownMenuLabel>{modeRows(M, true)}</>}
      </M.DropdownMenuContent>
    </M.DropdownMenu>
  )) : attach ? (
    <TextAction size="md" disabled={disabled || !onFiles} aria-label={attachLabel} title={attachLabel} onClick={pickFiles} className={roundClass}>
      <Plus aria-hidden />
    </TextAction>
  ) : null;
  const modesTrigger = (
    <TextAction ref={holdFocus("modes")} size="md" disabled={pickersOff} data-yunui="chat-composer-modes" aria-haspopup="menu" aria-expanded={false} aria-label={`${modesLabel}: ${mode?.label ?? ""}`} title={modesLabel} {...want("modes")} className={cn(toolClass, "gap-1.5 px-2 data-[state=open]:bg-selected data-[state=open]:text-foreground")}>
      {mode?.icon && <span aria-hidden className={cn("flex", mode.caution && "text-warning")}>{mode.icon}</span>}
      <span>{mode?.label}</span>
    </TextAction>
  );

  const menuRow = (item: TextMenuItem) => {
    const selected = menu === "sources" && selectedSourceIds.includes(item.id);
    const selectable = canChoose(item);
    const active = activeItem?.id === item.id;
    const explained = item.disabledReason != null;
    return (
      <MenuRow
        id={`${textListId}-option-${safeId(item.id)}`}
        key={item.id}
        item={item}
        descriptionId={`${textListId}-description-${safeId(item.id)}`}
        markBox={anyIcon}
        chosen={selected}
        tabIndex={-1}
        aria-selected={selected}
        aria-disabled={!selectable || undefined}
        data-highlighted={active ? "" : undefined}
        data-active={active || undefined}
        // one that says why is not switched off: it can be pointed at and read
        disabled={(!selectable && !explained) || disabled}
        onClick={() => chooseTextItem(item)}
        onMouseEnter={() => { const index = reachable.findIndex((entry) => entry.id === item.id); if (index >= 0) setActiveIndex(index); }}
      />
    );
  };

  return (
    <div
      data-yunui="chat-composer"
      data-promptbar
      data-dragging={dragging ? "" : undefined}
      ref={rootRef}
      // what may soon be shown is fetched while the hand is on its way
      onPointerEnter={fetchAhead}
      onFocus={fetchAhead}
      onDragEnter={(event) => { if (!hasFiles(event)) return; event.preventDefault(); dragDepth.current += 1; setDragging(true); }}
      onDragOver={(event) => { if (hasFiles(event)) event.preventDefault(); }}
      onDragLeave={(event) => { if (!hasFiles(event)) return; dragDepth.current = Math.max(0, dragDepth.current - 1); if (dragDepth.current === 0) setDragging(false); }}
      onDrop={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        dragDepth.current = 0;
        setDragging(false);
        const files = Array.from(event.dataTransfer.files);
        if (files.length) onFiles?.(files);
      }}
      className={cn("relative isolate flex w-full min-w-0 flex-col overflow-visible rounded-2xl border border-border bg-card p-2.5 transition-[border-color,box-shadow] duration-(--dur-fast) field-focus-within sm:p-3", pickersOff && "opacity-50", dragging && "border-edge", className)}>
      {dragging && (
        <div role="status" data-yunui="chat-composer-drop" className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-2xl border border-dashed border-edge bg-card text-sm font-medium text-foreground">
          {labels?.drop ?? "Drop files to attach"}
        </div>
      )}
      {queue && queue.items.length > 0 && fetched(extras, room(28 + 28 * Math.min(queue.items.length, 3) + (queue.items.length > 3 ? 24 : 0)), ({ ComposerQueue }) => (
        <ComposerQueue queue={queue} labels={labels} disabled={disabled} />
      ))}
      {quote && fetched(extras, room(36), ({ ComposerQuote }) => (
        <ComposerQuote quote={quote} labels={labels} disabled={disabled} onRemove={() => { quote.onRemove(); textareaRef.current?.focus(); }} />
      ))}
      {((sourceChips && selectedSourceIds.length > 0) || attachments || pastes.length > 0) && (
        <div className="flex min-w-0 flex-wrap items-center gap-1.5 px-0.5 pt-0.5">
          {sourceChips && selectedSourceIds.map((id) => {
            const item = sourceItemsResolved.find((source) => source.id === id);
            if (!item) return null;
            return (
              <ChatAttachment
                key={id}
                name={item.label}
                icon={item.icon ?? <AtSign aria-hidden className="size-3.5" />}
                className="max-w-full py-0 pr-1 [&_[title]]:max-w-48"
                actions={(
                  <IconAction label={menuLabels.removeSource(item.label)} disabled={disabled || !onSourceToggle} onClick={() => onSourceToggle?.(id, false)}>
                    <X aria-hidden />
                  </IconAction>
                )}
              />
            );
          })}
          {attachments}
          {pastes.length > 0 && fetched(extras, room(42), ({ ComposerPastes }) => (
            <ComposerPastes pastes={pastes} labels={labels} disabled={disabled} removeLabel={menuLabels.removeSource} onPutBack={putBack} onRemove={(id) => { longPaste?.onRemove(id); textareaRef.current?.focus(); }} />
          ))}
        </div>
      )}

      <div className={cn("min-w-0 px-0.5 pt-1", mentions !== undefined && "relative isolate")}>
        <textarea
          ref={textareaRef}
          value={held ?? text}
          // until the part that keeps the positions right is here
          readOnly={!!inner && !linked}
          onCompositionEnd={held === null ? undefined : (event) => {
            setHeld(null);
            const next = commit(event.currentTarget.value, event.currentTarget.selectionStart);
            if (next) place(next);
          }}
          onChange={(event) => {
            if (pendingSelectionRef.current && event.currentTarget.value !== pendingSelectionRef.current.value) {
              pendingSelectionRef.current = null;
            }
            moveSelection({ start: event.currentTarget.selectionStart, end: event.currentTarget.selectionEnd });
            const typedText = event.currentTarget.value;
            const { inputType, isComposing } = event.nativeEvent as InputEvent;
            const next = commit(typedText, event.currentTarget.selectionStart, inputType, isComposing);
            setHeld(!next && isComposing ? typedText : null);
            // a mention went with what was typed over: the field is written again, and the caret put back
            if (next && next.text !== typedText) place(next);
            setDismissed(false);
            setExplicitMenu(null);
          }}
          onSelect={(event) => moveSelection({ start: event.currentTarget.selectionStart, end: event.currentTarget.selectionEnd })}
          onKeyDown={handleKeyDown}
          onBlur={(event) => {
            // Tab away closes the list; a press on a row leaves focus nowhere in WebKit and must not
            const to = event.relatedTarget as Node | null;
            if ((menu === "sources" || menu === "commands") && to && !rootRef.current?.contains(to)) {
              setExplicitMenu(null);
              setDismissed(true);
            }
          }}
          onPaste={onFiles || longPaste ? onPaste : undefined}
          rows={1}
          disabled={disabled}
          placeholder={placeholder}
          aria-label={menuLabels.prompt}
          aria-autocomplete={menu === "sources" || menu === "commands" ? "list" : undefined}
          aria-controls={menu === "sources" || menu === "commands" ? textListId : undefined}
          aria-activedescendant={activeTextOptionId}
          style={{ ...(minRows ? { minHeight: minRows * 20 + 8 } : undefined), fieldSizing: "content", maxHeight: `min(40vh, ${maxRows * 1.25}rem)` } as React.CSSProperties}
          className={cn("block w-full max-h-[40vh] resize-none bg-transparent px-0 py-1 text-base leading-5 text-foreground placeholder:text-muted-foreground focus:outline-none md:text-sm", !minRows && "min-h-[68px]", disabled && keepPickers && "opacity-50", minRows === 1 && "placeholder:truncate placeholder-shown:overflow-hidden placeholder-shown:text-ellipsis placeholder-shown:whitespace-nowrap", disabled && "cursor-not-allowed",
            painted)}
        />
        {/* after the field: its ref is there when this part arrives, and what it draws lies over the selection */}
        {mentions !== undefined && (
          <Mentions field={textareaRef} value={value} mentions={mentions} onChange={onChange} onMentionsChange={onMentionsChange} onLink={onLink} held={held} className={disabled && keepPickers ? "opacity-50" : undefined} />
        )}
      </div>

      <div ref={rowRef} onPointerDownCapture={measureOwn} onKeyDownCapture={(event) => { if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown" || event.key === "ArrowUp") measureOwn(event); }} className={cn("flex items-center justify-between gap-x-2 gap-y-1 px-0.5 pt-1", mayWrap && "flex-wrap")}>
        <div ref={leftRef} className={cn("flex items-center gap-1", mayWrap ? "min-w-0 flex-wrap" : "shrink-0")}>
          {addButton}
          {hasMenuButtons && !menusFolded && sourceItems !== undefined && (
            <TextAction size="md" disabled={disabled} aria-expanded={menu === "sources"} aria-label={sourcesButtonLabel} title={sourcesButtonLabel} onClick={() => openMenu("sources")} className={cn(roundClass, menu === "sources" && "bg-selected text-foreground")}>
              <AtSign aria-hidden />
            </TextAction>
          )}
          {hasMenuButtons && !menusFolded && commandItems !== undefined && (
            <TextAction size="md" disabled={disabled} aria-expanded={menu === "commands"} aria-label={menuLabels.commands} title={menuLabels.commands} onClick={() => openMenu("commands")} className={cn(roundClass, menu === "commands" && "bg-selected text-foreground")}>
              <SquareSlash aria-hidden />
            </TextAction>
          )}
          {!toolsFolded && connectors && (
            <TextAction ref={connectorsButton} size="md" disabled={disabled} data-yunui="chat-composer-connectors-trigger" aria-haspopup="dialog" aria-expanded={connectorsOpen} aria-label={connectorsOn.length ? `${connectorsLabel}: ${labels?.connectorsOn?.(connectorsOn.length) ?? `${connectorsOn.length} on`}` : connectorsLabel} title={connectorsLabel} onClick={() => setConnectorsOpen((open) => !open)} className={cn(connectorsOn.length ? cn(toolClass, "gap-1 bg-muted-soft px-2") : roundClass, connectorsOpen && "bg-selected text-foreground")}>
              {connectorsOn.length === 0 && <Plug aria-hidden />}
              {connectorsOn.slice(0, 3).map((item) => <span key={item.id} aria-hidden className="flex size-3.5 items-center justify-center yunui-fit">{item.icon ?? <Plug />}</span>)}
              {connectorsOn.length > 3 && <span aria-hidden className="text-2xs tabular-nums">+{connectorsOn.length - 3}</span>}
            </TextAction>
          )}
          {!toolsFolded && hasModes && fetched(menus, modesTrigger, (M) => (
            <M.DropdownMenu modal={false} defaultOpen={wantedMenu.current === "modes"}>
              <M.DropdownMenuTrigger asChild>{React.cloneElement(modesTrigger, loaded)}</M.DropdownMenuTrigger>
              <M.DropdownMenuContent side="top" align="start" sideOffset={MENU_GAP} collisionPadding={8} className="w-72">{modeRows(M, false)}</M.DropdownMenuContent>
            </M.DropdownMenu>
          ))}
          {!toolsFolded && activeTools.map((tool) => (
            <TextAction key={tool.id} size="md" disabled={disabled || tool.disabled || !tool.onToggle} aria-pressed aria-label={tool.label} title={tool.label} onClick={tool.onToggle} className={cn("group/tool gap-1.5 bg-selected px-2 text-foreground", toolClass)}>
              {/* pointed at, the glyph says what a press does */}
              <span aria-hidden className="grid">
                <span className="flex [grid-area:1/1] transition-opacity group-hover/tool:opacity-0">{tool.icon}</span>
                <X className="[grid-area:1/1] opacity-0 transition-opacity group-hover/tool:opacity-100" />
              </span>
              <span>{tool.label}</span>
            </TextAction>
          ))}
          {connectors && (
            <Popover open={connectorsOpen} onOpenChange={setConnectorsOpen}>
              <PopoverAnchor virtualRef={(toolsFolded ? plusButton : connectorsButton) as React.RefObject<HTMLButtonElement>} />
              <PopoverContent
                side="top"
                align="start"
                sideOffset={MENU_GAP}
                collisionPadding={8}
                data-yunui="chat-composer-connectors"
                aria-label={connectorsLabel}
                className="w-72 p-1"
                // its own button closes it with the press that follows
                onInteractOutside={(event) => { if (connectorsButton.current?.contains(event.target as Node)) event.preventDefault(); }}
                onCloseAutoFocus={(event) => { event.preventDefault(); (connectorsButton.current ?? plusButton.current)?.focus(); }}
              >
                <ConnectorList connectors={connectors} labels={labels} />
              </PopoverContent>
            </Popover>
          )}
          {toolbar}
        </div>
        <div className="ml-auto flex min-w-0 max-w-full items-center gap-1">
          {/* as wide as it is, up to what "+", the glyphs and Send leave of the row. A cap from the row alone: a width that
              gave way to its neighbours would change the folding, and the folding it */}
          {meter ? <span ref={meterRef} className="flex shrink-0 items-center [&>*]:min-w-0" style={rowWidth ? { maxWidth: Math.max(28, rowWidth - 32 * (2 + (onVoice ? 1 : 0) + (effort ? 1 : 0)) - 12) } : undefined}>{meter}</span> : null}
          {modelItems !== undefined && (
            <Picker
              variant="ghost"
              size="sm"
              align="end"
              triggerMark="model-trigger"
              side="top"
              dataYunui="chat-composer-models"
              boundaryRef={rootRef}
              aria-label={menuLabels.model}
              options={modelOptions}
              value={modelItems.some((item) => item.id === selectedModelId) ? selectedModelId ?? "" : ""}
              onChange={(id) => onModelChange?.(id)}
              disabled={pickersOff}
              labels={{ placeholder: menuLabels.model, search: menuLabels.searchModels, noResults: modelItems.length ? menuLabels.noMatchingModels : menuLabels.noModels }}
              footer={modelFooter == null ? undefined : (
                // Out to the rows' own edges. The menu closes after the press has reached the host's button: closing on the
                // way down took the button away before its click. What the press opens still takes the focus.
                <div className="-mx-[calc(var(--row-x)+0.25rem)] -my-2 px-1" onClick={(event) => {
                  if ((event.target as Element).closest("button, a")) rootRef.current?.querySelector<HTMLButtonElement>("[data-model-trigger]")?.click();
                }}>
                  {modelFooter}
                </div>
              )}
              className={cn("min-w-0", (menusFolded || toolsFolded) && "[&>button]:gap-1.5 [&>button]:px-2 [&>button>span:first-child:not(:last-of-type)]:hidden [&>button>svg:last-child]:hidden")}
            />
          )}
          {effort && effort.options.length > 1 && (
            <Popover>
              <PopoverTrigger asChild>
                <TextAction size="md" disabled={pickersOff} data-yunui="chat-composer-effort" aria-label={`${effort.label ?? "Effort"}: ${effortLabel ?? ""}`} title={effort.label ?? "Effort"} className={cn(menusFolded || toolsFolded ? roundClass : "gap-1.5 px-2", "data-[state=open]:bg-selected data-[state=open]:text-foreground")}>
                  <Brain aria-hidden />
                  {!(menusFolded || toolsFolded) && <span>{effortLabel}</span>}
                </TextAction>
              </PopoverTrigger>
              <PopoverContent side="top" align="end" sideOffset={MENU_GAP} collisionPadding={8} className="w-64">
                <StepSlider label={effort.label ?? "Effort"} steps={effort.options} value={effort.value} onValueChange={effort.onChange} />
              </PopoverContent>
            </Popover>
          )}
          {onVoice && (
            <TextAction size="md" disabled={disabled} aria-pressed={recording} aria-label={labels?.voice ?? "Voice input"} title={labels?.voice ?? "Voice input"} onClick={onVoice} className={recording ? "gap-1.5 bg-selected px-2.5 text-foreground" : roundClass}>
              {recording ? <><span aria-hidden className="yunui-listening flex h-3.5 items-center gap-[2px]"><i /><i /><i /><i /></span>{labels?.recording ?? "Listening"}</> : <Mic aria-hidden />}
            </TextAction>
          )}
          {/* A follow-up has its own button; Stop keeps its place, so a hand on its way to it never sends. */}
          {loading && sendWhileLoading && canSend ? (
            <button type="button" data-yunui="chat-composer-follow-up" onClick={onSend} aria-label={sendButtonLabel} title={sendButtonLabel} className="flex size-7 shrink-0 items-center justify-center rounded-full bg-selected text-foreground focus-ring transition-colors duration-(--dur-fast) hover:bg-hover active:scale-[0.97]">
              <ArrowUp aria-hidden className="h-4 w-4" />
            </button>
          ) : null}
          {/* One button for both jobs: the arrow lifts out and the stop square scales in on the
              spring, and an optional ring around it fills with the reply's progress. */}
          <span className="relative shrink-0 rounded-full" data-calls={calls || undefined}>
            {loading && progress !== undefined ? <span aria-hidden data-yunui="chat-composer-progress" className="yunui-progress-ring" style={{ ["--p" as string]: Math.min(1, Math.max(0, progress)) }} /> : null}
            <button
              ref={sendButton}
              type="button"
              data-state={loading ? "stop" : calls ? "call" : "send"}
              disabled={loading ? !onStop || disabled : !canSend && !calls}
              onClick={loading ? onStop : calls ? onCall : () => canSend && onSend()}
              aria-label={buttonLabel}
              className={cn(
                "flex size-7 items-center justify-center rounded-full focus-ring transition-[background-color,color,opacity,transform] duration-(--dur-base) ease-(--ease-standard) active:scale-[0.97]",
                loading || canSend || calls ? "bg-primary text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50" : "cursor-not-allowed bg-muted text-muted-foreground",
              )}
            >
              <span aria-hidden className="relative grid h-4 w-4 place-items-center">
                <ArrowUp className={cn("absolute h-4 w-4 transition-[opacity,transform] duration-(--dur-spring) ease-(--ease-spring)", (loading || calls) && "-translate-y-1.5 scale-50 opacity-0")} />
                {onCall && <AudioLines className={cn("absolute h-4 w-4 transition-[opacity,transform] duration-(--dur-spring) ease-(--ease-spring)", !calls && "scale-50 opacity-0")} />}
                <Square className={cn("absolute h-3.5 w-3.5 fill-current transition-[opacity,transform] duration-(--dur-spring) ease-(--ease-spring)", !loading && "scale-50 opacity-0")} />
              </span>
            </button>
            {tipWanted ? (
              <React.Suspense fallback={null}>
                <SendTip
                  anchor={sendButton}
                  open={false}
                  content={(
                    <span className="flex items-center gap-2">
                      {buttonLabel}
                      {!calls && (loading ? labels?.stopShortcut : labels?.sendShortcut ?? "↵") ? <kbd className="font-sans text-2xs opacity-70">{loading ? labels?.stopShortcut : labels?.sendShortcut ?? "↵"}</kbd> : null}
                    </span>
                  )}
                />
              </React.Suspense>
            ) : null}
          </span>
        </div>
      </div>

      {attach && (
        <input
          ref={fileRef}
          type="file"
          hidden
          data-yunui="chat-composer-file"
          accept={typeof attach === "object" ? attach.accept : undefined}
          multiple={typeof attach === "object" ? attach.multiple !== false : true}
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            // the same file picked again must change the value again
            event.target.value = "";
            if (files.length) onFiles?.(files);
          }}
        />
      )}

      {(menu === "sources" || menu === "commands") && (
        <div id={textListId} data-yunui={menu === "sources" ? "chat-composer-source-menu" : "chat-composer-command-menu"} role={menuItems.length ? "listbox" : "status"} aria-label={menu === "sources" ? menuLabels.sources : menuLabels.commands} className={cn(menuPanelClass, "absolute bottom-full left-0 mb-1.5 max-h-72 w-full max-w-md")} style={explicitMenu && menuLeft ? { left: menuLeft, maxWidth: `min(28rem, calc(100% - ${menuLeft}px))` } : undefined}>
          {menuItems.length === 0 ? <StateMessage size="line" title={menu === "sources" ? (query ? menuLabels.noMatchingSources : menuLabels.noSources) : (query ? menuLabels.noMatchingCommands : menuLabels.noCommands)} /> : menuItems.map((item, index) => {
            const group = menu === "sources" ? item.group : undefined;
            if (group === undefined) return menuRow(item);
            if (menuItems[index - 1]?.group === group) return null;
            const headingId = `${textListId}-group-${safeId(group)}`;
            return (
              <div key={`group-${group}`} role="group" aria-labelledby={headingId}>
                <div role="presentation" id={headingId} className={rowHeadingClass}>{sourceGroups?.find((entry) => entry.id === group)?.label ?? group}</div>
                {menuItems.filter((entry) => entry.group === group).map(menuRow)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
