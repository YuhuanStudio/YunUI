"use client";

import * as React from "react";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AtSign, ArrowUp, Check, ChevronDown, Command as CommandIcon, Square, X } from "lucide-react";
import { cn } from "../lib/cn";
import { FloatingPanel } from "../lib/floating-panel";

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
  removeSource?: (label: string) => string;
}

export interface ChatComposerLabels extends ChatComposerMenuLabels {
  /** Send button. @defaultValue "Send" */
  send?: string;
  /** Stop-generating button. @defaultValue "Stop" */
  stop?: string;
  /** The line shown over the composer while files are dragged onto it. @defaultValue "Drop files to attach" */
  drop?: string;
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

type MenuKind = "sources" | "commands" | "models";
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
  removeSource: (label) => `Remove ${label}`,
};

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
  const enabledModels = modelItemsResolved.filter((item) => !item.disabled && !!onModelChange && !disabled);
  const groupedModels = useMemo(() => {
    const groups = new Map<string, { key: string; label: string; items: ChatComposerModel[] }>();
    for (const item of modelItemsResolved) {
      const key = item.group ?? "";
      const label = item.groupLabel ?? item.group ?? "";
      const group = groups.get(key) ?? { key, label, items: [] };
      group.items.push(item);
      groups.set(key, group);
    }
    return Array.from(groups.values());
  }, [modelItemsResolved]);
  const [activeModelId, setActiveModelId] = useState<string | null>(null);
  const menuLabels = {
    prompt: labels?.prompt ?? DEFAULT_MENU_LABELS.prompt,
    sources: labels?.sources ?? DEFAULT_MENU_LABELS.sources,
    commands: labels?.commands ?? DEFAULT_MENU_LABELS.commands,
    model: labels?.model ?? DEFAULT_MENU_LABELS.model,
    noSources: labels?.noSources ?? DEFAULT_MENU_LABELS.noSources,
    noCommands: labels?.noCommands ?? DEFAULT_MENU_LABELS.noCommands,
    noModels: labels?.noModels ?? DEFAULT_MENU_LABELS.noModels,
    noMatchingSources: labels?.noMatchingSources ?? DEFAULT_MENU_LABELS.noMatchingSources,
    noMatchingCommands: labels?.noMatchingCommands ?? DEFAULT_MENU_LABELS.noMatchingCommands,
    removeSource: labels?.removeSource ?? DEFAULT_MENU_LABELS.removeSource,
  };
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
  useEffect(() => { if (menu !== "models") setActiveModelId(null); }, [menu]);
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
    else requestAnimationFrame(() => focusModelIndex(0));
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
      closeModelMenu();
    }
  };
  const onModelMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeModelMenu();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      moveModelFocus(activeModelId, event.key === "ArrowDown" ? 1 : -1);
    }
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
  const renderModelOption = (item: ChatComposerModel) => {
    const unavailable = item.disabled || !onModelChange;
    const optionId = `${modelListId}-option-${safeId(item.id)}`;
    const descriptionId = item.description != null ? `${modelListId}-description-${safeId(item.id)}` : undefined;
    return (
      <button
        ref={(element) => { modelOptionRefs.current[item.id] = element; }}
        id={optionId}
        key={item.id}
        type="button"
        role="option"
        aria-label={item.label}
        aria-describedby={descriptionId}
        tabIndex={unavailable ? -1 : (activeModelId === item.id || (activeModelId === null && item.id === selectedModelId) ? 0 : -1)}
        aria-selected={item.id === selectedModelId}
        aria-disabled={unavailable || undefined}
        disabled={unavailable || disabled}
        onFocus={() => setActiveModelId(item.id)}
        onClick={() => { if (unavailable || disabled) return; onModelChange?.(item.id); closeModelMenu(); }}
        className={cn("relative z-10 flex min-h-8 w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] text-foreground transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50", item.id === selectedModelId && "bg-muted/70")}
      >
        {item.icon}
        <span className="min-w-0 flex-1">
          <span className="block truncate">{item.label}</span>
          {item.description != null && <span id={descriptionId} className="block truncate text-xs text-(--text-secondary)">{item.description}</span>}
        </span>
        {item.id === selectedModelId && <Check size={14} />}
      </button>
    );
  };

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
      className={cn("relative isolate flex w-full min-w-0 flex-col overflow-visible rounded-[22px] border border-border bg-card p-2.5 shadow-sm transition-colors focus-within:border-border-strong sm:p-3.5", disabled && "opacity-60", dragging && "border-(--border-strong)", className)}>
      {dragging && (
        <div role="status" data-yunui="chat-composer-drop" className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-[22px] border border-dashed border-(--border-strong) bg-card/95 text-sm font-medium text-foreground">
          {labels?.drop ?? "Drop files to attach"}
        </div>
      )}
      {((sourceChips && selectedSourceIds.length > 0) || attachments) && (
        <div className="flex flex-wrap gap-1.5 px-0.5 pt-0.5">
          {sourceChips && selectedSourceIds.map((id) => {
            const item = sourceItemsResolved.find((source) => source.id === id);
            if (!item) return null;
            return (
              <span key={id} className="inline-flex h-6.5 max-w-full items-center gap-1.5 rounded-md bg-muted px-1.5 py-1 text-xs text-muted-foreground">
                {item.icon}<span className="max-w-48 truncate">{item.label}</span>
                <button type="button" disabled={disabled || !onSourceToggle} aria-label={menuLabels.removeSource(item.label)} onClick={() => onSourceToggle?.(id, false)} className="-my-1 flex size-5 items-center justify-center rounded-sm hover:bg-muted-foreground/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X size={12}/></button>
              </span>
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
          onPaste={onFiles ? onPaste : undefined}
          rows={1}
          disabled={disabled}
          placeholder={placeholder}
          aria-label={menuLabels.prompt}
          aria-autocomplete={menu === "sources" || menu === "commands" ? "list" : undefined}
          aria-controls={menu === "sources" || menu === "commands" ? textListId : undefined}
          aria-activedescendant={activeTextOptionId}
          style={minRows ? { minHeight: minRows * 20 + 8 } : undefined}
          className={cn("block w-full max-h-[40vh] resize-none bg-transparent px-0 py-1 text-base leading-5 text-foreground placeholder:text-muted-foreground/70 focus:outline-none md:text-sm", !minRows && "min-h-[68px]", disabled && "cursor-not-allowed")}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-0.5 pt-1">
        <div className="flex min-w-0 flex-wrap items-center gap-1">
          {toolbar}
          {menuButtons && sourceItems !== undefined && (
            <button type="button" disabled={disabled} aria-expanded={menu === "sources"} aria-label={menuLabels.sources} onClick={() => openMenu("sources")} className={cn("inline-flex h-7 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50", menu === "sources" && "bg-muted text-foreground")}>
              <AtSign size={14}/>{menuLabels.sources}
            </button>
          )}
          {menuButtons && commandItems !== undefined && (
            <button type="button" disabled={disabled} aria-expanded={menu === "commands"} aria-label={menuLabels.commands} onClick={() => openMenu("commands")} className={cn("inline-flex h-7 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50", menu === "commands" && "bg-muted text-foreground")}>
              <CommandIcon size={14}/>{menuLabels.commands}
            </button>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {modelItems !== undefined && (
            <div ref={modelAnchorRef} className="relative">
              <button ref={modelTriggerRef} data-model-trigger type="button" disabled={disabled} aria-expanded={menu === "models"} aria-controls={menu === "models" ? modelListId : undefined} aria-haspopup={modelItems.length ? "listbox" : undefined} aria-label={menuLabels.model} onClick={() => openMenu("models")} onKeyDown={onModelTriggerKeyDown} className={cn("inline-flex h-7 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50", menu === "models" && "bg-muted text-foreground")}>
                {selectedModels?.icon != null && <span className="flex shrink-0 items-center justify-center">{selectedModels.icon}</span>}{selectedModels?.label ?? menuLabels.model}<ChevronDown size={12}/>
              </button>
              {menu === "models" && (
                <FloatingPanel ref={modelMenuRef} anchorRef={modelAnchorRef} boundaryRef={rootRef} align="end" maxHeightLimit="18rem" id={modelListId} role={modelItems.length ? "listbox" : "status"} aria-label={menuLabels.model} onKeyDown={onModelMenuKeyDown} onBlurCapture={onModelMenuBlur} className="z-50 w-64 max-w-[calc(100vw-1rem)] overflow-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg">
                  {modelItems.length === 0 ? <div className="px-3 py-2 text-xs text-muted-foreground">{menuLabels.noModels}</div> : groupedModels.map((group) => (
                    <div key={group.key || "ungrouped"} role="group" aria-label={group.label || menuLabels.model}>
                      {group.label && <div className="px-2.5 pb-1 pt-2 text-[11px] font-medium text-muted-foreground">{group.label}</div>}
                      {group.items.map(renderModelOption)}
                    </div>
                  ))}
                </FloatingPanel>
              )}
            </div>
          )}
          {/* One button for both jobs: the arrow lifts out and the stop square scales in on the
              spring, and an optional ring around it fills with the reply's progress. */}
          <span className="relative shrink-0">
            {loading && progress !== undefined ? <span aria-hidden data-yunui="chat-composer-progress" className="yunui-progress-ring" style={{ ["--p" as string]: Math.min(1, Math.max(0, progress)) }} /> : null}
            <button
              type="button"
              data-state={loading ? "stop" : "send"}
              disabled={loading ? !onStop || disabled : !canSend}
              onClick={loading ? onStop : () => canSend && onSend()}
              aria-label={loading ? stopButtonLabel : sendButtonLabel}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-lg transition-[background-color,color,opacity,transform] duration-(--dur-base) ease-(--ease-standard) active:scale-[0.97]",
                loading || canSend ? "bg-foreground text-background hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50" : "cursor-not-allowed bg-muted text-muted-foreground",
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

      {(menu === "sources" || menu === "commands") && (
        <div id={textListId} data-yunui={menu === "sources" ? "chat-composer-source-menu" : "chat-composer-command-menu"} role={menuItems.length ? "listbox" : "status"} aria-label={menu === "sources" ? menuLabels.sources : menuLabels.commands} className="absolute inset-x-0 bottom-full z-50 mb-2 max-h-72 overflow-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg">
          {menuItems.length === 0 ? <div className="px-3 py-2 text-xs text-(--text-secondary)">{menu === "sources" ? (query ? menuLabels.noMatchingSources : menuLabels.noSources) : (query ? menuLabels.noMatchingCommands : menuLabels.noCommands)}</div> : menuItems.map((item) => {
            const selected = menu === "sources" && selectedSourceIds.includes(item.id);
            const selectable = !item.disabled && (menu === "sources" ? !!onSourceToggle : (!!onCommandSelect || (item as ChatComposerCommand).insertText !== undefined));
            const active = activeItem?.id === item.id;
            const descriptionId = item.description != null ? `${textListId}-description-${safeId(item.id)}` : undefined;
            return (
              <button id={`${textListId}-option-${safeId(item.id)}`} key={item.id} type="button" role="option" aria-label={item.label} aria-describedby={descriptionId} tabIndex={-1} aria-selected={selected} aria-disabled={!selectable || undefined} data-active={active || undefined} disabled={!selectable || disabled} onClick={() => chooseTextItem(item)} onMouseEnter={() => { const index=selectableItems.findIndex((entry)=>entry.id===item.id); if(index>=0)setActiveIndex(index); }} className={cn("relative z-10 flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[12.5px] text-foreground transition-colors hover:bg-muted/70 disabled:cursor-not-allowed disabled:opacity-50", active && "bg-muted/70")}>
                <span className="flex h-5 w-5 shrink-0 items-center justify-center text-muted-foreground">{item.icon}</span><span className="max-w-[45%] shrink-0 truncate font-medium">{item.label}</span>{item.description != null ? <span id={descriptionId} className="line-clamp-2 min-w-0 flex-1 text-right text-xs leading-snug text-muted-foreground">{item.description}</span> : <span className="flex-1" />}{selected && <Check size={14} className="shrink-0 text-primary"/>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
