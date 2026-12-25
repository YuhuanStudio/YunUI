"use client";

import * as React from "react";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AtSign, ArrowUp, AudioLines, ChevronDown, Command as CommandIcon, Mic, Plus, Search, Square, X } from "lucide-react";
import { cn } from "../lib/cn";
import { FloatingPanel } from "../lib/floating-panel";
import { mergeLabels } from "../lib/merge-labels";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../primitives/dropdown-menu";
import { IconAction, panelClass, rowHeadingClass, TextAction } from "../primitives/parts";
import { Segmented } from "../primitives/segmented";
import { StateMessage } from "../primitives/state-message";
import { ChatAttachment } from "./chat-attachment";

/** A host-owned item shown in the Composer's source or model menu. */
export interface ChatComposerMenuItem {
  /** Stable host identifier; callbacks return this id rather than the display label. */
  id: string;
  label: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
}

/** A host command. If present, `insertText` is inserted verbatim at the active slash token or caret. */
export interface ChatComposerCommand extends ChatComposerMenuItem {
  /** Exact insertion text; whitespace/newlines are not inferred or rewritten. */
  insertText?: string;
}

/** A host-owned model row, optionally grouped with other models. */
export interface ChatComposerModel extends ChatComposerMenuItem {
  group?: string;
  groupLabel?: string;
  /** Short trailing text on the first line: context size, price. */
  meta?: React.ReactNode;
  /** Small capability glyphs on the second line. */
  marks?: React.ReactNode;
}

/** A switch beside the attach button: web search, research, code. */
export interface ChatComposerTool {
  id: string;
  /** Accessible name and tooltip; also shown beside the glyph while on. */
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  /** Without it the tool is disabled. */
  onToggle?: () => void;
  disabled?: boolean;
}

/** How hard the model should think, chosen at the foot of the model menu and named in its trigger. */
export interface ChatComposerEffort {
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
  /** @defaultValue "Effort" */
  label?: string;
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

export interface ChatComposerLabels extends ChatComposerMenuLabels {
  /** Send button. @defaultValue "Send" */
  send?: string;
  /** Stop-generating button. @defaultValue "Stop" */
  stop?: string;
  /** The line shown over the composer while files are dragged onto it. @defaultValue "Drop files to attach" */
  drop?: string;
  /** Attach button, and the first row of the folded menu. @defaultValue "Add files" */
  attach?: string;
  /** The same button once tools are folded into it. @defaultValue "Add files and tools" */
  more?: string;
  /** That button when there is no attach. @defaultValue "Tools" */
  tools?: string;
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
  disabled?: boolean;
  placeholder?: string;
  /** Attachment chips / previews, rendered above the textarea. The host owns the content and its actions. */
  attachments?: React.ReactNode;
  /** Left-aligned host controls, after the attach, `@`, `/` and tool buttons. */
  toolbar?: React.ReactNode;
  /** Draws an attach button that opens a file picker and hands the files to `onFiles`. `multiple` defaults to true. */
  attach?: boolean | { accept?: string; multiple?: boolean };
  /** Switches beside the attach button. They fold into its menu when the composer is too narrow for one line. */
  tools?: readonly ChatComposerTool[];
  /** Drawn before the model trigger, e.g. a context usage ring. */
  meter?: React.ReactNode;
  /** Draws a microphone button. */
  onVoice?: () => void;
  recording?: boolean;
  /** Reasoning effort, chosen at the foot of the model menu. Needs `modelItems`. */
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

type MenuKind = "sources" | "commands" | "models";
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
function parseToken(value: string, caret: number): Token | null {
  const match = /(^|[\s(])([@/])([^\s,;!?()[\]{}]*)$/.exec(value.slice(0, caret));
  if (!match) return null;
  return {
    kind: match[2] === "@" ? "sources" : "commands",
    start: match.index + match[1].length,
    query: match[3].toLowerCase(),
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
  return kind === "commands" && typeof item.description === "string" && item.description.toLowerCase().includes(q) ? 4 : -1;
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

/** The one panel of the source, command and model menus. */
const menuPanelClass = cn(panelClass, "motion-pop overflow-y-auto overscroll-contain p-1");

/** The one row of those menus: a fixed mark box, the name, and up to two lines about it underneath. */
const MenuRow = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & {
  item: ChatComposerMenuItem;
  descriptionId: string;
  /** Keep the mark's room on a row without one, so names in one list line up. */
  markBox: boolean;
  chosen: boolean;
}>(function MenuRow({ item, descriptionId, markBox, chosen, className, ...props }, ref) {
  const { meta, marks } = item as ChatComposerModel;
  const detail = item.description != null || marks != null;
  return (
    <button
      ref={ref}
      type="button"
      role="option"
      // already a tall row: the phone's enlarged target would overflow the list and give it a scrollbar
      data-no-tap-target=""
      aria-label={item.label}
      aria-describedby={detail ? descriptionId : undefined}
      data-lines={detail ? 2 : undefined}
      className={cn("dropdown-item w-full gap-2 pr-2 text-left disabled:cursor-not-allowed disabled:opacity-50", detail ? "min-h-11 py-1" : "min-h-8 py-1", chosen && "active", className)}
      {...props}
    >
      {markBox && <span aria-hidden className="flex size-5 shrink-0 items-center justify-center overflow-hidden text-muted-foreground [&>*]:max-h-5 [&>*]:max-w-5">{item.icon}</span>}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-center gap-2">
          <span title={item.label} className="min-w-0 flex-1 truncate">{item.label}</span>
          {meta != null && <span className="shrink-0 text-2xs font-normal tabular-nums text-muted-foreground">{meta}</span>}
        </span>
        {detail && (
          <span className="flex min-w-0 items-center gap-2">
            <span id={descriptionId} className="line-clamp-2 min-w-0 flex-1 whitespace-normal text-2xs font-normal text-muted-foreground [overflow-wrap:anywhere]">{item.description}</span>
            {marks != null && <span className="flex shrink-0 items-center gap-1 text-muted-foreground [&_svg]:size-3">{marks}</span>}
          </span>
        )}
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
  disabled = false,
  placeholder = "Send a message…",
  attachments,
  toolbar,
  attach,
  tools,
  meter,
  onVoice,
  recording = false,
  effort,
  sourceItems,
  selectedSourceIds = [],
  onSourceToggle,
  commandItems,
  onCommandSelect,
  modelItems,
  selectedModelId,
  onModelChange,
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
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const modelTriggerRef = useRef<HTMLButtonElement>(null);
  const modelMenuRef = useRef<HTMLDivElement>(null);
  // WebKit does not focus a button it clicks: pressing an option blurs the focused one with nowhere to go
  // (relatedTarget null). That is still a press inside the menu, not focus leaving it, so the menu stays.
  const pressedInModelMenu = useRef(false);
  const modelAnchorRef = useRef<HTMLDivElement>(null);
  const modelSearchRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const modelOptionRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pendingSelectionRef = useRef<{ value: string; previousValue: string; start: number; end: number } | null>(null);
  const idBase = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const sourceListId = `${idBase}-source-listbox`;
  const commandListId = `${idBase}-command-listbox`;
  const modelListId = `${idBase}-model-listbox`;
  const [explicitMenu, setExplicitMenu] = useState<MenuKind | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [selection, setSelection] = useState<Selection>(() => ({ start: value.length, end: value.length }));
  useLayoutEffect(() => {
    const pending = pendingSelectionRef.current;
    if (!pending) return;
    if (value === pending.value) {
      textareaRef.current?.setSelectionRange(pending.start, pending.end);
      pendingSelectionRef.current = null;
    } else if (value !== pending.previousValue) {
      // A newer controlled value superseded the completion before it committed.
      pendingSelectionRef.current = null;
    }
  }, [value]);
  const token = parseToken(value, selection.start);
  const tokenMenu = dismissed ? null : token?.kind ?? null;
  const requestedMenu = explicitMenu ?? tokenMenu;
  const hasMenuData = requestedMenu === "sources" ? sourceItems !== undefined
    : requestedMenu === "commands" ? commandItems !== undefined
      : requestedMenu === "models" ? modelItems !== undefined
        : false;
  const menu = disabled || !hasMenuData ? null : requestedMenu;
  const query = menu && token && token.kind === menu && !explicitMenu ? token.query : "";

  const sourceItemsResolved: readonly ChatComposerMenuItem[] = sourceItems ?? [];
  const commandItemsResolved: readonly ChatComposerCommand[] = commandItems ?? [];
  const modelItemsResolved: readonly ChatComposerModel[] = modelItems ?? [];
  const [modelQuery, setModelQuery] = useState("");
  const searchableModels = modelItemsResolved.length > 8;
  const effortLabel = effort?.options.find((option) => option.value === effort.value)?.label;
  const groupedModels = useMemo(() => {
    const groups = new Map<string, { key: string; label: string; items: ChatComposerModel[] }>();
    const q = searchableModels ? modelQuery.trim().toLowerCase() : "";
    for (const item of modelItemsResolved) {
      const text = [item.label, item.id, item.groupLabel ?? item.group, typeof item.description === "string" ? item.description : ""].join(" ");
      if (q && !text.toLowerCase().includes(q)) continue;
      const key = item.group ?? "";
      const label = item.groupLabel ?? item.group ?? "";
      const group = groups.get(key) ?? { key, label, items: [] };
      group.items.push(item);
      groups.set(key, group);
    }
    return Array.from(groups.values());
  }, [modelItemsResolved, modelQuery, searchableModels]);
  const shownModels = new Set(groupedModels.flatMap((group) => group.items));
  const enabledModels = modelItemsResolved.filter((item) => shownModels.has(item) && !item.disabled && !!onModelChange && !disabled);
  const [activeModelId, setActiveModelId] = useState<string | null>(null);
  const menuLabels = mergeLabels(DEFAULT_MENU_LABELS, labels);
  const menuItems = useMemo<TextMenuItem[]>(() => {
    if (menu === "sources") return matchingItems(sourceItemsResolved, query, "sources");
    if (menu === "commands") return matchingItems(commandItemsResolved, query, "commands");
    return [];
  }, [menu, query, sourceItemsResolved, commandItemsResolved]);
  const selectableItems = useMemo(() => menuItems.filter((item) => {
    if (item.disabled) return false;
    if (menu === "sources") return !!onSourceToggle;
    if (menu === "commands") {
      const command = item as ChatComposerCommand;
      return !!onCommandSelect || command.insertText !== undefined;
    }
    return false;
  }), [menuItems, menu, onSourceToggle, onCommandSelect]);
  // while a name is being typed the best match is the one Enter and Tab take, as in a terminal
  const activeItem = selectableItems[activeIndex < 0 && query ? 0 : activeIndex];
  const textListId = menu === "sources" ? sourceListId : commandListId;
  const activeTextOptionId = (menu === "sources" || menu === "commands") && activeItem
    ? `${textListId}-option-${safeId(activeItem.id)}`
    : undefined;
  const selectedModels = modelItemsResolved.find((item) => item.id === selectedModelId);
  const canSend = !disabled && !sendDisabled && (allowSendEmpty || value.trim().length > 0);
  const sendButtonLabel = labels?.send ?? sendLabel ?? "Send";
  const stopButtonLabel = labels?.stop ?? stopLabel ?? "Stop";

  const resize = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 20;
    const max = lineHeight * maxRows;
    el.style.height = `${Math.min(el.scrollHeight, max)}px`;
    el.style.overflowY = el.scrollHeight > max ? "auto" : "hidden";
  }, [maxRows]);

  useEffect(() => { resize(); }, [value, resize]);
  useEffect(() => {
    setSelection((current) => ({
      start: Math.min(current.start, value.length),
      end: Math.min(current.end, value.length),
    }));
  }, [value]);
  useEffect(() => { setActiveIndex(-1); }, [menu, query]);
  // the arrows move a highlight, not focus, so the list has to be scrolled to it
  useEffect(() => {
    if (activeIndex < 0 || !activeTextOptionId) return;
    const row = document.getElementById(activeTextOptionId);
    const list = row?.parentElement;
    if (!row || !list) return;
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
  }, [activeIndex, activeTextOptionId]);
  useEffect(() => {
    if (menu === "models") return;
    setActiveModelId(null);
    setModelQuery("");
  }, [menu]);
  useEffect(() => {
    if (!disabled) return;
    setExplicitMenu(null);
    setDismissed(true);
  }, [disabled]);
  useEffect(() => {
    if (!menu) return;
    const closeOutside = (event: PointerEvent) => {
      pressedInModelMenu.current = !!modelMenuRef.current?.contains(event.target as Node);
      if (!rootRef.current?.contains(event.target as Node) && !modelMenuRef.current?.contains(event.target as Node)) {
        setExplicitMenu(null);
        setDismissed(true);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [menu]);

  const insertAtToken = (kind: "sources" | "commands", insertion: string, addSourceSpacing = kind === "sources") => {
    const activeToken = token && token.kind === kind ? token : null;
    const before = activeToken ? value.slice(0, activeToken.start) : value.slice(0, selection.start);
    const after = activeToken ? value.slice(tokenEnd(value, activeToken.start, selection.start)) : value.slice(selection.end);
    const separator = addSourceSpacing && !activeToken && before && !/\s$/.test(before) ? " " : "";
    const inserted = addSourceSpacing && insertion && !insertion.endsWith(" ") ? `${insertion} ` : insertion;
    const suffix = addSourceSpacing && inserted.endsWith(" ") && after.startsWith(" ") ? after.slice(1) : after;
    const nextValue = `${before}${separator}${inserted}${suffix}`;
    const caret = before.length + separator.length + inserted.length;
    setSelection({ start: caret, end: caret });
    pendingSelectionRef.current = { value: nextValue, previousValue: value, start: caret, end: caret };
    onChange(nextValue);
    if (nextValue === value) {
      textareaRef.current?.setSelectionRange(caret, caret);
      pendingSelectionRef.current = null;
    }
  };

  const chooseTextItem = (item: TextMenuItem) => {
    if (item.disabled) return;
    if (menu === "sources") {
      if (!onSourceToggle) return;
      const selected = selectedSourceIds.includes(item.id);
      onSourceToggle(item.id, !selected);
      insertAtToken("sources", `@${item.label}`);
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
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && selectableItems.length) {
        e.preventDefault();
        setActiveIndex((current) => e.key === "ArrowDown"
          ? ((current < 0 && query ? 0 : current) + 1) % selectableItems.length
          : (current < 0 ? selectableItems.length - 1 : (current + selectableItems.length - 1) % selectableItems.length));
        return;
      }
      // typed out in full: choosing it would change nothing, so Enter sends
      const typed = menu === "commands" && !!query && activeIndex < 0 && (activeItem as ChatComposerCommand | undefined)?.insertText?.trim().toLowerCase() === `/${query}`;
      if (e.key === "Tab" && !e.shiftKey && activeItem) {
        e.preventDefault();
        chooseTextItem(activeItem);
        return;
      }
      if (e.key === "Enter" && !e.shiftKey && !typed) {
        e.preventDefault();
        if (activeItem) {
          chooseTextItem(activeItem);
          return;
        }
        if (selectableItems.length === 1) {
          chooseTextItem(selectableItems[0]);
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
      if (!loading && canSend) onSend();
    } else if (
      e.key === "ArrowUp" && onEditLast && !disabled && value === "" && !e.shiftKey && !e.altKey && !e.metaKey && !e.ctrlKey
    ) {
      e.preventDefault();
      onEditLast();
    }
  };

  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  const hasFiles = (event: React.DragEvent) => Boolean(onFiles) && !disabled && Array.from(event.dataTransfer?.types ?? []).includes("Files");
  const onPaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const files = Array.from(event.clipboardData?.files ?? []);
    if (!onFiles || disabled || files.length === 0) return;
    event.preventDefault();
    onFiles(files);
  };

  const openMenu = (kind: MenuKind) => {
    if (menu === kind) {
      if (kind === "models") closeModelMenu();
      else {
        setExplicitMenu(null);
        setDismissed(true);
      }
      return;
    }
    const input = textareaRef.current;
    if (input) setSelection({ start: input.selectionStart, end: input.selectionEnd });
    setDismissed(false);
    setExplicitMenu(kind);
    setActiveIndex(-1);
    if (kind !== "models") requestAnimationFrame(() => textareaRef.current?.focus());
    else requestAnimationFrame(() => (searchableModels ? modelSearchRef.current?.focus() : focusModelIndex(0)));
  };
  const closeModelMenu = () => {
    setExplicitMenu(null);
    setDismissed(true);
    setActiveIndex(-1);
    requestAnimationFrame(() => modelTriggerRef.current?.focus());
  };

  const focusModelIndex = (index: number) => {
    const item = enabledModels[index];
    if (!item) return;
    setActiveModelId(item.id);
    requestAnimationFrame(() => modelOptionRefs.current[item.id]?.focus());
  };

  const moveModelFocus = (currentId: string | null, direction: 1 | -1) => {
    if (!enabledModels.length) return;
    const currentIndex = enabledModels.findIndex((item) => item.id === currentId);
    const nextIndex = currentIndex < 0
      ? (direction === 1 ? 0 : enabledModels.length - 1)
      : (currentIndex + direction + enabledModels.length) % enabledModels.length;
    focusModelIndex(nextIndex);
  };

  const onModelTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && menu !== "models") {
      event.preventDefault();
      openMenu("models");
      if (event.key === "ArrowUp") requestAnimationFrame(() => focusModelIndex(enabledModels.length - 1));
    } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && menu === "models") {
      event.preventDefault();
      moveModelFocus(activeModelId, event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Escape" && menu === "models") {
      event.preventDefault();
      event.stopPropagation();
      closeModelMenu();
    }
  };
  const onModelMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeModelMenu();
      return;
    }
    const target = event.target as HTMLElement;
    const inSearch = target === modelSearchRef.current;
    if (inSearch && event.key === "Enter") {
      event.preventDefault();
      const first = enabledModels[0];
      if (first && !event.nativeEvent.isComposing) { onModelChange?.(first.id); closeModelMenu(); }
      return;
    }
    if ((event.key !== "ArrowDown" && event.key !== "ArrowUp") || !(inSearch || target.getAttribute("role") === "option")) return;
    event.preventDefault();
    const down = event.key === "ArrowDown";
    const at = enabledModels.findIndex((item) => item.id === activeModelId);
    if (inSearch) focusModelIndex(down ? 0 : enabledModels.length - 1);
    else if (searchableModels && at === (down ? enabledModels.length - 1 : 0)) modelSearchRef.current?.focus();
    else moveModelFocus(activeModelId, down ? 1 : -1);
  };
  const onModelMenuBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    const to = event.relatedTarget as Node | null;
    if (event.currentTarget.contains(to)) return;
    if (to === null && pressedInModelMenu.current) {
      // a press inside that left focus nowhere (WebKit, or a label / the scrollbar): keep the menu, and put focus
      // back on the option it left so the keys (arrows, Escape) still reach the menu
      const left = event.target as HTMLElement;
      requestAnimationFrame(() => {
        if (left.isConnected && (document.activeElement === document.body || document.activeElement === null)) left.focus({ preventScroll: true });
      });
      return;
    }
    setExplicitMenu(null);
    setDismissed(true);
  };
  const modelMarkBox = modelItemsResolved.some((item) => item.icon != null);
  const tabModelId = [activeModelId, selectedModelId].find((id) => enabledModels.some((item) => item.id === id)) ?? enabledModels[0]?.id;
  const renderModelOption = (item: ChatComposerModel) => {
    const unavailable = item.disabled || !onModelChange;
    return (
      <MenuRow
        ref={(element) => { modelOptionRefs.current[item.id] = element; }}
        id={`${modelListId}-option-${safeId(item.id)}`}
        key={item.id}
        item={item}
        descriptionId={`${modelListId}-description-${safeId(item.id)}`}
        markBox={modelMarkBox}
        chosen={item.id === selectedModelId}
        tabIndex={!unavailable && item.id === tabModelId ? 0 : -1}
        aria-selected={item.id === selectedModelId}
        aria-disabled={unavailable || undefined}
        disabled={unavailable || disabled}
        onFocus={() => setActiveModelId(item.id)}
        onClick={() => { if (unavailable || disabled) return; onModelChange?.(item.id); closeModelMenu(); }}
      />
    );
  };

  // The row stays on one line: tools fold into the attach menu first, then `@` and `/`.
  const hasTools = !!tools?.length;
  const hasMenuButtons = menuButtons && (sourceItems !== undefined || commandItems !== undefined);
  const maxFold = Number(hasTools) + Number(hasMenuButtons);
  const [rowWidth, setRowWidth] = useState(0);
  const foldKey = [rowWidth, tools?.map((tool) => `${tool.id}:${tool.label}:${!!tool.active}`).join(), !!attach, hasMenuButtons, !!meter, !!onVoice].join("|");
  const [folded, setFolded] = useState({ key: "", level: 0 });
  const fold = folded.key === foldKey ? folded.level : 0;
  const toolsFolded = hasTools && fold >= 1;
  const menusFolded = hasMenuButtons && fold >= 1 + Number(hasTools);
  useLayoutEffect(() => {
    const row = rowRef.current;
    const left = leftRef.current;
    if (!row || !left || !row.clientWidth || fold >= maxFold) return;
    const right = 28 + (meter ? 32 : 0) + (onVoice ? 32 : 0) + (modelItems ? (effort ? 190 : 150) : 0);
    if (left.scrollWidth + right + 8 > row.clientWidth) setFolded({ key: foldKey, level: fold + 1 });
  });
  useEffect(() => {
    const row = rowRef.current;
    if (!row || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setRowWidth(row.clientWidth));
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  const pickFiles = () => fileRef.current?.click();
  const attachLabel = labels?.attach ?? "Add files";
  // A menu row that opens `@` or `/` hands focus to the prompt, not back to the button.
  const keepPromptFocus = useRef(false);
  const addClass = cn(roundClass, toolsFolded && tools?.some((tool) => tool.active) && "bg-selected text-foreground");
  const addButton = toolsFolded || menusFolded ? (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <TextAction size="md" disabled={disabled} aria-label={attach ? (labels?.more ?? "Add files and tools") : (labels?.tools ?? "Tools")} title={attach ? (labels?.more ?? "Add files and tools") : (labels?.tools ?? "Tools")} className={addClass}>
          <Plus aria-hidden />
        </TextAction>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="min-w-48" onCloseAutoFocus={(event) => { if (keepPromptFocus.current) event.preventDefault(); keepPromptFocus.current = false; }}>
        {attach && <DropdownMenuItem disabled={!onFiles} onSelect={pickFiles} className="gap-2 [&_svg]:size-3.5"><Plus aria-hidden />{attachLabel}</DropdownMenuItem>}
        {toolsFolded && tools!.map((tool) => (
          <DropdownMenuCheckboxItem key={tool.id} checked={!!tool.active} disabled={tool.disabled || !tool.onToggle} onCheckedChange={() => tool.onToggle?.()} className={cn("gap-2 [&_svg]:size-3.5", tool.active && "active")}>
            {tool.icon}{tool.label}
          </DropdownMenuCheckboxItem>
        ))}
        {menusFolded && sourceItems !== undefined && <DropdownMenuItem onSelect={() => { keepPromptFocus.current = true; openMenu("sources"); }} className="gap-2 [&_svg]:size-3.5"><AtSign aria-hidden />{menuLabels.sources}</DropdownMenuItem>}
        {menusFolded && commandItems !== undefined && <DropdownMenuItem onSelect={() => { keepPromptFocus.current = true; openMenu("commands"); }} className="gap-2 [&_svg]:size-3.5"><CommandIcon aria-hidden />{menuLabels.commands}</DropdownMenuItem>}
      </DropdownMenuContent>
    </DropdownMenu>
  ) : attach ? (
    <TextAction size="md" disabled={disabled || !onFiles} aria-label={attachLabel} title={attachLabel} onClick={pickFiles} className={roundClass}>
      <Plus aria-hidden />
    </TextAction>
  ) : null;

  return (
    <div
      data-yunui="chat-composer"
      data-promptbar
      data-dragging={dragging ? "" : undefined}
      ref={rootRef}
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
      className={cn("relative isolate flex w-full min-w-0 flex-col overflow-visible rounded-2xl border border-border bg-card p-2.5 transition-[border-color,box-shadow] duration-(--dur-fast) field-focus-within sm:p-3", disabled && "opacity-50", dragging && "border-edge", className)}>
      {dragging && (
        <div role="status" data-yunui="chat-composer-drop" className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-2xl border border-dashed border-edge bg-card text-sm font-medium text-foreground">
          {labels?.drop ?? "Drop files to attach"}
        </div>
      )}
      {((sourceChips && selectedSourceIds.length > 0) || attachments) && (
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
        </div>
      )}

      <div className="min-w-0 px-0.5 pt-1">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => {
            if (pendingSelectionRef.current && event.currentTarget.value !== pendingSelectionRef.current.value) {
              pendingSelectionRef.current = null;
            }
            setSelection({ start: event.currentTarget.selectionStart, end: event.currentTarget.selectionEnd });
            onChange(event.target.value);
            setDismissed(false);
            setExplicitMenu(null);
          }}
          onSelect={(event) => setSelection({ start: event.currentTarget.selectionStart, end: event.currentTarget.selectionEnd })}
          onKeyDown={handleKeyDown}
          onBlur={(event) => {
            // Tab away closes the list; a press on a row leaves focus nowhere in WebKit and must not
            const to = event.relatedTarget as Node | null;
            if ((menu === "sources" || menu === "commands") && to && !rootRef.current?.contains(to)) {
              setExplicitMenu(null);
              setDismissed(true);
            }
          }}
          onPaste={onFiles ? onPaste : undefined}
          rows={1}
          disabled={disabled}
          placeholder={placeholder}
          aria-label={menuLabels.prompt}
          aria-autocomplete={menu === "sources" || menu === "commands" ? "list" : undefined}
          aria-controls={menu === "sources" || menu === "commands" ? textListId : undefined}
          aria-activedescendant={activeTextOptionId}
          style={minRows ? { minHeight: minRows * 20 + 8 } : undefined}
          className={cn("block w-full max-h-[40vh] resize-none bg-transparent px-0 py-1 text-base leading-5 text-foreground placeholder:text-muted-foreground focus:outline-none md:text-sm", !minRows && "min-h-[68px]", disabled && "cursor-not-allowed")}
        />
      </div>

      <div ref={rowRef} className={cn("flex items-center justify-between gap-x-2 gap-y-1 px-0.5 pt-1", fold >= maxFold && "flex-wrap")}>
        <div ref={leftRef} className={cn("flex items-center gap-1", fold >= maxFold ? "min-w-0 flex-wrap" : "shrink-0")}>
          {addButton}
          {hasMenuButtons && !menusFolded && sourceItems !== undefined && (
            <TextAction size="md" disabled={disabled} aria-expanded={menu === "sources"} aria-label={menuLabels.sources} title={menuLabels.sources} onClick={() => openMenu("sources")} className={cn(roundClass, menu === "sources" && "bg-selected text-foreground")}>
              <AtSign aria-hidden />
            </TextAction>
          )}
          {hasMenuButtons && !menusFolded && commandItems !== undefined && (
            <TextAction size="md" disabled={disabled} aria-expanded={menu === "commands"} aria-label={menuLabels.commands} title={menuLabels.commands} onClick={() => openMenu("commands")} className={cn(roundClass, menu === "commands" && "bg-selected text-foreground")}>
              <CommandIcon aria-hidden />
            </TextAction>
          )}
          {!toolsFolded && tools?.map((tool) => (
            <TextAction key={tool.id} size="md" disabled={disabled || tool.disabled || !tool.onToggle} aria-pressed={!!tool.active} aria-label={tool.label} title={tool.label} onClick={tool.onToggle} className={tool.active ? cn(toolClass, "bg-selected text-foreground") : roundClass}>
              <span aria-hidden className="contents">{tool.icon}</span>
              {tool.active && <span>{tool.label}</span>}
            </TextAction>
          ))}
          {toolbar}
        </div>
        <div className="ml-auto flex min-w-0 max-w-full items-center gap-1">
          {meter}
          {modelItems !== undefined && (
            <div ref={modelAnchorRef} className="relative min-w-0">
              <TextAction ref={modelTriggerRef} size="md" data-model-trigger="" disabled={disabled} aria-expanded={menu === "models"} aria-controls={menu === "models" ? modelListId : undefined} aria-haspopup={modelItems.length ? (searchableModels || effort ? "dialog" : "listbox") : undefined} aria-label={effortLabel ? [`${menuLabels.model}: ${selectedModels?.label ?? ""}`, effortLabel].join(" · ") : menuLabels.model} title={[selectedModels?.label, effortLabel].filter(Boolean).join(" · ") || undefined} onClick={() => openMenu("models")} onKeyDown={onModelTriggerKeyDown} className={cn(toolClass, "min-w-0 max-w-full shrink", menu === "models" && "bg-selected text-foreground")}>
                {selectedModels?.icon != null && <span className="flex shrink-0 items-center justify-center">{selectedModels.icon}</span>}<span className="min-w-0 max-w-40 truncate">{selectedModels?.label ?? menuLabels.model}</span>{effortLabel && !menusFolded && !toolsFolded && <span className="shrink-0 font-normal">· {effortLabel}</span>}<ChevronDown aria-hidden className="shrink-0" />
              </TextAction>
              {menu === "models" && (
                <FloatingPanel ref={modelMenuRef} anchorRef={modelAnchorRef} boundaryRef={rootRef} align="end" maxHeightLimit="24rem" id={modelListId} role={searchableModels || effort ? "dialog" : undefined} aria-label={searchableModels || effort ? menuLabels.model : undefined} onKeyDown={onModelMenuKeyDown} onBlurCapture={onModelMenuBlur} className={cn(panelClass, "motion-pop flex w-72 max-w-[calc(100vw-1rem)] flex-col")}>
                  {searchableModels && (
                    <div className="flex h-10 shrink-0 items-center gap-2 border-b border-hairline px-3">
                      <Search size={14} aria-hidden className="shrink-0 text-muted-foreground" />
                      <input ref={modelSearchRef} type="text" value={modelQuery} onChange={(event) => { setModelQuery(event.target.value); setActiveModelId(null); }} placeholder={menuLabels.searchModels} aria-label={menuLabels.searchModels} autoComplete="off" spellCheck={false} className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-ui" />
                    </div>
                  )}
                  <div role={enabledModels.length || groupedModels.length ? "listbox" : "status"} aria-label={menuLabels.model} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1">
                    {groupedModels.length === 0 ? <StateMessage size="line" title={modelItems.length ? menuLabels.noMatchingModels : menuLabels.noModels} /> : groupedModels.map((group) => (
                      <div key={group.key || "ungrouped"} role="group" aria-label={group.label || menuLabels.model}>
                        {group.label && <div className={rowHeadingClass}>{group.label}</div>}
                        {group.items.map(renderModelOption)}
                      </div>
                    ))}
                  </div>
                  {effort && (
                    <div data-yunui="chat-composer-effort" className="shrink-0 border-t border-hairline p-2">
                      <div aria-hidden className="px-1 pb-1 text-2xs font-medium text-muted-foreground">{effort.label ?? "Effort"}</div>
                      <Segmented fill aria-label={effort.label ?? "Effort"} options={[...effort.options]} value={effort.value} onChange={effort.onChange} />
                    </div>
                  )}
                </FloatingPanel>
              )}
            </div>
          )}
          {onVoice && (
            <TextAction size="md" disabled={disabled} aria-pressed={recording} aria-label={labels?.voice ?? "Voice input"} title={labels?.voice ?? "Voice input"} onClick={onVoice} className={cn(roundClass, recording && "bg-selected text-foreground")}>
              {recording ? <AudioLines aria-hidden /> : <Mic aria-hidden />}
            </TextAction>
          )}
          {/* One button for both jobs: the arrow lifts out and the stop square scales in on the
              spring, and an optional ring around it fills with the reply's progress. */}
          <span className="relative shrink-0 rounded-full">
            {loading && progress !== undefined ? <span aria-hidden data-yunui="chat-composer-progress" className="yunui-progress-ring" style={{ ["--p" as string]: Math.min(1, Math.max(0, progress)) }} /> : null}
            <button
              type="button"
              data-state={loading ? "stop" : "send"}
              disabled={loading ? !onStop || disabled : !canSend}
              onClick={loading ? onStop : () => canSend && onSend()}
              aria-label={loading ? stopButtonLabel : sendButtonLabel}
              className={cn(
                "flex size-7 items-center justify-center rounded-full focus-ring transition-[background-color,color,opacity,transform] duration-(--dur-base) ease-(--ease-standard) active:scale-[0.97]",
                loading || canSend ? "bg-primary text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50" : "cursor-not-allowed bg-muted text-muted-foreground",
              )}
            >
              <span aria-hidden className="relative grid h-4 w-4 place-items-center">
                <ArrowUp className={cn("absolute h-4 w-4 transition-[opacity,transform] duration-(--dur-spring) ease-(--ease-spring)", loading && "-translate-y-1.5 scale-50 opacity-0")} />
                <Square className={cn("absolute h-3.5 w-3.5 fill-current transition-[opacity,transform] duration-(--dur-spring) ease-(--ease-spring)", !loading && "scale-50 opacity-0")} />
              </span>
            </button>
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
        <div id={textListId} data-yunui={menu === "sources" ? "chat-composer-source-menu" : "chat-composer-command-menu"} role={menuItems.length ? "listbox" : "status"} aria-label={menu === "sources" ? menuLabels.sources : menuLabels.commands} className={cn(menuPanelClass, "absolute inset-x-0 bottom-full mb-2 max-h-72")}>
          {menuItems.length === 0 ? <StateMessage size="line" title={menu === "sources" ? (query ? menuLabels.noMatchingSources : menuLabels.noSources) : (query ? menuLabels.noMatchingCommands : menuLabels.noCommands)} /> : menuItems.map((item) => {
            const selected = menu === "sources" && selectedSourceIds.includes(item.id);
            const selectable = !item.disabled && (menu === "sources" ? !!onSourceToggle : (!!onCommandSelect || (item as ChatComposerCommand).insertText !== undefined));
            const active = activeItem?.id === item.id;
            return (
              <MenuRow
                id={`${textListId}-option-${safeId(item.id)}`}
                key={item.id}
                item={item}
                descriptionId={`${textListId}-description-${safeId(item.id)}`}
                markBox={menuItems.some((entry) => entry.icon != null)}
                chosen={selected}
                tabIndex={-1}
                aria-selected={selected}
                aria-disabled={!selectable || undefined}
                data-highlighted={active ? "" : undefined}
                data-active={active || undefined}
                disabled={!selectable || disabled}
                onClick={() => chooseTextItem(item)}
                onMouseEnter={() => { const index = selectableItems.findIndex((entry) => entry.id === item.id); if (index >= 0) setActiveIndex(index); }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
