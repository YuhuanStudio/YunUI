"use client";
import { ChatAttachment } from './chunk-THIS4KGW.js';
import { Segmented } from './chunk-XJE5NAQ3.js';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuCheckboxItem } from './chunk-6DOAXVV4.js';
import { StateMessage } from './chunk-USTLOWT6.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { FloatingPanel } from './chunk-OLIBZDKN.js';
import { panelClass, TextAction, IconAction, rowHeadingClass } from './chunk-4JOKVHAR.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { useRef, useId, useState, useLayoutEffect, useMemo, useCallback, useEffect } from 'react';
import { Plus, AtSign, Command, X, ChevronDown, Search, AudioLines, Mic, ArrowUp, Square } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var toolClass = "[&_svg]:size-3.5";
var roundClass = /* @__PURE__ */ cn(toolClass, "size-7 px-0");
function safeId(value) {
  const points = Array.from(value, (character) => character.codePointAt(0)?.toString(16) ?? "0");
  return `id-${points.join("-") || "empty"}`;
}
function parseToken(value, caret) {
  const match = /(^|[\s(])([@/])([^\s,;!?()[\]{}]*)$/.exec(value.slice(0, caret));
  if (!match) return null;
  return {
    kind: match[2] === "@" ? "sources" : "commands",
    start: match.index + match[1].length,
    query: match[3].toLowerCase()
  };
}
function tokenEnd(value, start, caret) {
  let end = caret;
  while (end < value.length && /[\p{L}\p{N}._-]/u.test(value[end])) end += 1;
  return Math.max(start + 1, end);
}
function matchRank(item, q, kind) {
  const names = [item.label, item.id].map((n) => (kind === "commands" ? n.replace(/^\/+/, "") : n).toLowerCase());
  if (names.includes(q)) return 0;
  if (names.some((n) => n.startsWith(q))) return 1;
  if (names.some((n) => n.split(/[\s:_./-]+/).some((w) => w.startsWith(q)))) return 2;
  if (names.some((n) => n.includes(q))) return 3;
  return kind === "commands" && typeof item.description === "string" && item.description.toLowerCase().includes(q) ? 4 : -1;
}
function matchingItems(items, query, kind) {
  const q = query.toLowerCase();
  if (!q) return [...items];
  return items.map((item, i) => ({ item, i, rank: matchRank(item, q, kind) })).filter((x) => x.rank >= 0).sort((a, b) => a.rank - b.rank || a.i - b.i).map((x) => x.item);
}
var DEFAULT_MENU_LABELS = {
  prompt: "Message prompt",
  sources: "Sources",
  commands: "Commands",
  model: "Select a model",
  noSources: "No sources available",
  noCommands: "No commands available",
  noModels: "No models available",
  noMatchingSources: "No matching sources",
  noMatchingCommands: "No matching commands",
  searchModels: "Search models\u2026",
  noMatchingModels: "No matching models",
  removeSource: (label) => `Remove ${label}`
};
var menuPanelClass = /* @__PURE__ */ cn(panelClass, "motion-pop overflow-y-auto overscroll-contain p-1");
var MenuRow = /* @__PURE__ */ React.forwardRef(function MenuRow2({ item, descriptionId, markBox, chosen, className, ...props }, ref) {
  const { meta, marks } = item;
  const detail = item.description != null || marks != null;
  return /* @__PURE__ */ jsxs(
    "button",
    {
      ref,
      type: "button",
      role: "option",
      "data-no-tap-target": "",
      "aria-label": item.label,
      "aria-describedby": detail ? descriptionId : void 0,
      "data-lines": detail ? 2 : void 0,
      className: cn("dropdown-item w-full gap-2 pr-2 text-left disabled:cursor-not-allowed disabled:opacity-50", detail ? "min-h-11 py-1" : "min-h-8 py-1", chosen && "active", className),
      ...props,
      children: [
        markBox && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex size-5 shrink-0 items-center justify-center overflow-hidden text-muted-foreground [&>*]:max-h-5 [&>*]:max-w-5", children: item.icon }),
        /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-1 flex-col", children: [
          /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { title: item.label, className: "min-w-0 flex-1 truncate", children: item.label }),
            meta != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-2xs font-normal tabular-nums text-muted-foreground", children: meta })
          ] }),
          detail && /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { id: descriptionId, className: "line-clamp-2 min-w-0 flex-1 whitespace-normal text-2xs font-normal text-muted-foreground [overflow-wrap:anywhere]", children: item.description }),
            marks != null && /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center gap-1 text-muted-foreground [&_svg]:size-3", children: marks })
          ] })
        ] })
      ]
    }
  );
});
function ChatComposer({
  value,
  onChange,
  onSend,
  onStop,
  progress,
  loading = false,
  disabled = false,
  placeholder = "Send a message\u2026",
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
  className
}) {
  const textareaRef = useRef(null);
  const rootRef = useRef(null);
  const modelTriggerRef = useRef(null);
  const modelMenuRef = useRef(null);
  const pressedInModelMenu = useRef(false);
  const modelAnchorRef = useRef(null);
  const modelSearchRef = useRef(null);
  const fileRef = useRef(null);
  const rowRef = useRef(null);
  const leftRef = useRef(null);
  const modelOptionRefs = useRef({});
  const pendingSelectionRef = useRef(null);
  const idBase = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const sourceListId = `${idBase}-source-listbox`;
  const commandListId = `${idBase}-command-listbox`;
  const modelListId = `${idBase}-model-listbox`;
  const [explicitMenu, setExplicitMenu] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [selection, setSelection] = useState(() => ({ start: value.length, end: value.length }));
  useLayoutEffect(() => {
    const pending = pendingSelectionRef.current;
    if (!pending) return;
    if (value === pending.value) {
      textareaRef.current?.setSelectionRange(pending.start, pending.end);
      pendingSelectionRef.current = null;
    } else if (value !== pending.previousValue) {
      pendingSelectionRef.current = null;
    }
  }, [value]);
  const token = parseToken(value, selection.start);
  const tokenMenu = dismissed ? null : token?.kind ?? null;
  const requestedMenu = explicitMenu ?? tokenMenu;
  const hasMenuData = requestedMenu === "sources" ? sourceItems !== void 0 : requestedMenu === "commands" ? commandItems !== void 0 : requestedMenu === "models" ? modelItems !== void 0 : false;
  const menu = disabled || !hasMenuData ? null : requestedMenu;
  const query = menu && token && token.kind === menu && !explicitMenu ? token.query : "";
  const sourceItemsResolved = sourceItems ?? [];
  const commandItemsResolved = commandItems ?? [];
  const modelItemsResolved = modelItems ?? [];
  const [modelQuery, setModelQuery] = useState("");
  const searchableModels = modelItemsResolved.length > 8;
  const effortLabel = effort?.options.find((option) => option.value === effort.value)?.label;
  const groupedModels = useMemo(() => {
    const groups = /* @__PURE__ */ new Map();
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
  const [activeModelId, setActiveModelId] = useState(null);
  const menuLabels = mergeLabels(DEFAULT_MENU_LABELS, labels);
  const menuItems = useMemo(() => {
    if (menu === "sources") return matchingItems(sourceItemsResolved, query, "sources");
    if (menu === "commands") return matchingItems(commandItemsResolved, query, "commands");
    return [];
  }, [menu, query, sourceItemsResolved, commandItemsResolved]);
  const selectableItems = useMemo(() => menuItems.filter((item) => {
    if (item.disabled) return false;
    if (menu === "sources") return !!onSourceToggle;
    if (menu === "commands") {
      const command = item;
      return !!onCommandSelect || command.insertText !== void 0;
    }
    return false;
  }), [menuItems, menu, onSourceToggle, onCommandSelect]);
  const activeItem = selectableItems[activeIndex < 0 && query ? 0 : activeIndex];
  const textListId = menu === "sources" ? sourceListId : commandListId;
  const activeTextOptionId = (menu === "sources" || menu === "commands") && activeItem ? `${textListId}-option-${safeId(activeItem.id)}` : void 0;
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
  useEffect(() => {
    resize();
  }, [value, resize]);
  useEffect(() => {
    setSelection((current) => ({
      start: Math.min(current.start, value.length),
      end: Math.min(current.end, value.length)
    }));
  }, [value]);
  useEffect(() => {
    setActiveIndex(-1);
  }, [menu, query]);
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
    const closeOutside = (event) => {
      pressedInModelMenu.current = !!modelMenuRef.current?.contains(event.target);
      if (!rootRef.current?.contains(event.target) && !modelMenuRef.current?.contains(event.target)) {
        setExplicitMenu(null);
        setDismissed(true);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [menu]);
  const insertAtToken = (kind, insertion, addSourceSpacing = kind === "sources") => {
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
  const chooseTextItem = (item) => {
    if (item.disabled) return;
    if (menu === "sources") {
      if (!onSourceToggle) return;
      const selected = selectedSourceIds.includes(item.id);
      onSourceToggle(item.id, !selected);
      insertAtToken("sources", `@${item.label}`);
    } else if (menu === "commands") {
      const command = item;
      if (onCommandSelect) onCommandSelect(command);
      if (command.insertText !== void 0) insertAtToken("commands", command.insertText, false);
      if (!onCommandSelect && command.insertText === void 0) return;
    }
    setExplicitMenu(null);
    setDismissed(true);
    setActiveIndex(-1);
    textareaRef.current?.focus();
  };
  const handleKeyDown = (e) => {
    if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
    if (menu === "sources" || menu === "commands") {
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && selectableItems.length) {
        e.preventDefault();
        setActiveIndex((current) => e.key === "ArrowDown" ? ((current < 0 && query ? 0 : current) + 1) % selectableItems.length : current < 0 ? selectableItems.length - 1 : (current + selectableItems.length - 1) % selectableItems.length);
        return;
      }
      const typed = menu === "commands" && !!query && activeIndex < 0 && activeItem?.insertText?.trim().toLowerCase() === `/${query}`;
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
    } else if (e.key === "ArrowUp" && onEditLast && !disabled && value === "" && !e.shiftKey && !e.altKey && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      onEditLast();
    }
  };
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  const hasFiles = (event) => Boolean(onFiles) && !disabled && Array.from(event.dataTransfer?.types ?? []).includes("Files");
  const onPaste = (event) => {
    const files = Array.from(event.clipboardData?.files ?? []);
    if (!onFiles || disabled || files.length === 0) return;
    event.preventDefault();
    onFiles(files);
  };
  const openMenu = (kind) => {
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
    else requestAnimationFrame(() => searchableModels ? modelSearchRef.current?.focus() : focusModelIndex(0));
  };
  const closeModelMenu = () => {
    setExplicitMenu(null);
    setDismissed(true);
    setActiveIndex(-1);
    requestAnimationFrame(() => modelTriggerRef.current?.focus());
  };
  const focusModelIndex = (index) => {
    const item = enabledModels[index];
    if (!item) return;
    setActiveModelId(item.id);
    requestAnimationFrame(() => modelOptionRefs.current[item.id]?.focus());
  };
  const moveModelFocus = (currentId, direction) => {
    if (!enabledModels.length) return;
    const currentIndex = enabledModels.findIndex((item) => item.id === currentId);
    const nextIndex = currentIndex < 0 ? direction === 1 ? 0 : enabledModels.length - 1 : (currentIndex + direction + enabledModels.length) % enabledModels.length;
    focusModelIndex(nextIndex);
  };
  const onModelTriggerKeyDown = (event) => {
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
  const onModelMenuKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeModelMenu();
      return;
    }
    const target = event.target;
    const inSearch = target === modelSearchRef.current;
    if (inSearch && event.key === "Enter") {
      event.preventDefault();
      const first = enabledModels[0];
      if (first && !event.nativeEvent.isComposing) {
        onModelChange?.(first.id);
        closeModelMenu();
      }
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" || !(inSearch || target.getAttribute("role") === "option")) return;
    event.preventDefault();
    const down = event.key === "ArrowDown";
    const at = enabledModels.findIndex((item) => item.id === activeModelId);
    if (inSearch) focusModelIndex(down ? 0 : enabledModels.length - 1);
    else if (searchableModels && at === (down ? enabledModels.length - 1 : 0)) modelSearchRef.current?.focus();
    else moveModelFocus(activeModelId, down ? 1 : -1);
  };
  const onModelMenuBlur = (event) => {
    const to = event.relatedTarget;
    if (event.currentTarget.contains(to)) return;
    if (to === null && pressedInModelMenu.current) {
      const left = event.target;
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
  const renderModelOption = (item) => {
    const unavailable = item.disabled || !onModelChange;
    return /* @__PURE__ */ jsx(
      MenuRow,
      {
        ref: (element) => {
          modelOptionRefs.current[item.id] = element;
        },
        id: `${modelListId}-option-${safeId(item.id)}`,
        item,
        descriptionId: `${modelListId}-description-${safeId(item.id)}`,
        markBox: modelMarkBox,
        chosen: item.id === selectedModelId,
        tabIndex: !unavailable && item.id === tabModelId ? 0 : -1,
        "aria-selected": item.id === selectedModelId,
        "aria-disabled": unavailable || void 0,
        disabled: unavailable || disabled,
        onFocus: () => setActiveModelId(item.id),
        onClick: () => {
          if (unavailable || disabled) return;
          onModelChange?.(item.id);
          closeModelMenu();
        }
      },
      item.id
    );
  };
  const hasTools = !!tools?.length;
  const hasMenuButtons = menuButtons && (sourceItems !== void 0 || commandItems !== void 0);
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
    const right = 28 + (meter ? 32 : 0) + (onVoice ? 32 : 0) + (modelItems ? effort ? 190 : 150 : 0);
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
  const keepPromptFocus = useRef(false);
  const addClass = cn(roundClass, toolsFolded && tools?.some((tool) => tool.active) && "bg-selected text-foreground");
  const addButton = toolsFolded || menusFolded ? /* @__PURE__ */ jsxs(DropdownMenu, { modal: false, children: [
    /* @__PURE__ */ jsx(DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ jsx(TextAction, { size: "md", disabled, "aria-label": attach ? labels?.more ?? "Add files and tools" : labels?.tools ?? "Tools", title: attach ? labels?.more ?? "Add files and tools" : labels?.tools ?? "Tools", className: addClass, children: /* @__PURE__ */ jsx(Plus, { "aria-hidden": true }) }) }),
    /* @__PURE__ */ jsxs(DropdownMenuContent, { side: "top", align: "start", className: "min-w-48", onCloseAutoFocus: (event) => {
      if (keepPromptFocus.current) event.preventDefault();
      keepPromptFocus.current = false;
    }, children: [
      attach && /* @__PURE__ */ jsxs(DropdownMenuItem, { disabled: !onFiles, onSelect: pickFiles, className: "gap-2 [&_svg]:size-3.5", children: [
        /* @__PURE__ */ jsx(Plus, { "aria-hidden": true }),
        attachLabel
      ] }),
      toolsFolded && tools.map((tool) => /* @__PURE__ */ jsxs(DropdownMenuCheckboxItem, { checked: !!tool.active, disabled: tool.disabled || !tool.onToggle, onCheckedChange: () => tool.onToggle?.(), className: cn("gap-2 [&_svg]:size-3.5", tool.active && "active"), children: [
        tool.icon,
        tool.label
      ] }, tool.id)),
      menusFolded && sourceItems !== void 0 && /* @__PURE__ */ jsxs(DropdownMenuItem, { onSelect: () => {
        keepPromptFocus.current = true;
        openMenu("sources");
      }, className: "gap-2 [&_svg]:size-3.5", children: [
        /* @__PURE__ */ jsx(AtSign, { "aria-hidden": true }),
        menuLabels.sources
      ] }),
      menusFolded && commandItems !== void 0 && /* @__PURE__ */ jsxs(DropdownMenuItem, { onSelect: () => {
        keepPromptFocus.current = true;
        openMenu("commands");
      }, className: "gap-2 [&_svg]:size-3.5", children: [
        /* @__PURE__ */ jsx(Command, { "aria-hidden": true }),
        menuLabels.commands
      ] })
    ] })
  ] }) : attach ? /* @__PURE__ */ jsx(TextAction, { size: "md", disabled: disabled || !onFiles, "aria-label": attachLabel, title: attachLabel, onClick: pickFiles, className: roundClass, children: /* @__PURE__ */ jsx(Plus, { "aria-hidden": true }) }) : null;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-yunui": "chat-composer",
      "data-promptbar": true,
      "data-dragging": dragging ? "" : void 0,
      ref: rootRef,
      onDragEnter: (event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        dragDepth.current += 1;
        setDragging(true);
      },
      onDragOver: (event) => {
        if (hasFiles(event)) event.preventDefault();
      },
      onDragLeave: (event) => {
        if (!hasFiles(event)) return;
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (dragDepth.current === 0) setDragging(false);
      },
      onDrop: (event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        dragDepth.current = 0;
        setDragging(false);
        const files = Array.from(event.dataTransfer.files);
        if (files.length) onFiles?.(files);
      },
      className: cn("relative isolate flex w-full min-w-0 flex-col overflow-visible rounded-2xl border border-border bg-card p-2.5 transition-[border-color,box-shadow] duration-(--dur-fast) field-focus-within sm:p-3", disabled && "opacity-50", dragging && "border-edge", className),
      children: [
        dragging && /* @__PURE__ */ jsx("div", { role: "status", "data-yunui": "chat-composer-drop", className: "pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-2xl border border-dashed border-edge bg-card text-sm font-medium text-foreground", children: labels?.drop ?? "Drop files to attach" }),
        (sourceChips && selectedSourceIds.length > 0 || attachments) && /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-wrap items-center gap-1.5 px-0.5 pt-0.5", children: [
          sourceChips && selectedSourceIds.map((id) => {
            const item = sourceItemsResolved.find((source) => source.id === id);
            if (!item) return null;
            return /* @__PURE__ */ jsx(
              ChatAttachment,
              {
                name: item.label,
                icon: item.icon ?? /* @__PURE__ */ jsx(AtSign, { "aria-hidden": true, className: "size-3.5" }),
                className: "max-w-full py-0 pr-1 [&_[title]]:max-w-48",
                actions: /* @__PURE__ */ jsx(IconAction, { label: menuLabels.removeSource(item.label), disabled: disabled || !onSourceToggle, onClick: () => onSourceToggle?.(id, false), children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
              },
              id
            );
          }),
          attachments
        ] }),
        /* @__PURE__ */ jsx("div", { className: "min-w-0 px-0.5 pt-1", children: /* @__PURE__ */ jsx(
          "textarea",
          {
            ref: textareaRef,
            value,
            onChange: (event) => {
              if (pendingSelectionRef.current && event.currentTarget.value !== pendingSelectionRef.current.value) {
                pendingSelectionRef.current = null;
              }
              setSelection({ start: event.currentTarget.selectionStart, end: event.currentTarget.selectionEnd });
              onChange(event.target.value);
              setDismissed(false);
              setExplicitMenu(null);
            },
            onSelect: (event) => setSelection({ start: event.currentTarget.selectionStart, end: event.currentTarget.selectionEnd }),
            onKeyDown: handleKeyDown,
            onBlur: (event) => {
              const to = event.relatedTarget;
              if ((menu === "sources" || menu === "commands") && to && !rootRef.current?.contains(to)) {
                setExplicitMenu(null);
                setDismissed(true);
              }
            },
            onPaste: onFiles ? onPaste : void 0,
            rows: 1,
            disabled,
            placeholder,
            "aria-label": menuLabels.prompt,
            "aria-autocomplete": menu === "sources" || menu === "commands" ? "list" : void 0,
            "aria-controls": menu === "sources" || menu === "commands" ? textListId : void 0,
            "aria-activedescendant": activeTextOptionId,
            style: minRows ? { minHeight: minRows * 20 + 8 } : void 0,
            className: cn("block w-full max-h-[40vh] resize-none bg-transparent px-0 py-1 text-base leading-5 text-foreground placeholder:text-muted-foreground focus:outline-none md:text-sm", !minRows && "min-h-[68px]", disabled && "cursor-not-allowed")
          }
        ) }),
        /* @__PURE__ */ jsxs("div", { ref: rowRef, className: cn("flex items-center justify-between gap-x-2 gap-y-1 px-0.5 pt-1", fold >= maxFold && "flex-wrap"), children: [
          /* @__PURE__ */ jsxs("div", { ref: leftRef, className: cn("flex items-center gap-1", fold >= maxFold ? "min-w-0 flex-wrap" : "shrink-0"), children: [
            addButton,
            hasMenuButtons && !menusFolded && sourceItems !== void 0 && /* @__PURE__ */ jsx(TextAction, { size: "md", disabled, "aria-expanded": menu === "sources", "aria-label": menuLabels.sources, title: menuLabels.sources, onClick: () => openMenu("sources"), className: cn(roundClass, menu === "sources" && "bg-selected text-foreground"), children: /* @__PURE__ */ jsx(AtSign, { "aria-hidden": true }) }),
            hasMenuButtons && !menusFolded && commandItems !== void 0 && /* @__PURE__ */ jsx(TextAction, { size: "md", disabled, "aria-expanded": menu === "commands", "aria-label": menuLabels.commands, title: menuLabels.commands, onClick: () => openMenu("commands"), className: cn(roundClass, menu === "commands" && "bg-selected text-foreground"), children: /* @__PURE__ */ jsx(Command, { "aria-hidden": true }) }),
            !toolsFolded && tools?.map((tool) => /* @__PURE__ */ jsxs(TextAction, { size: "md", disabled: disabled || tool.disabled || !tool.onToggle, "aria-pressed": !!tool.active, "aria-label": tool.label, title: tool.label, onClick: tool.onToggle, className: tool.active ? cn(toolClass, "bg-selected text-foreground") : roundClass, children: [
              /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "contents", children: tool.icon }),
              tool.active && /* @__PURE__ */ jsx("span", { children: tool.label })
            ] }, tool.id)),
            toolbar
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "ml-auto flex min-w-0 max-w-full items-center gap-1", children: [
            meter,
            modelItems !== void 0 && /* @__PURE__ */ jsxs("div", { ref: modelAnchorRef, className: "relative min-w-0", children: [
              /* @__PURE__ */ jsxs(TextAction, { ref: modelTriggerRef, size: "md", "data-model-trigger": "", disabled, "aria-expanded": menu === "models", "aria-controls": menu === "models" ? modelListId : void 0, "aria-haspopup": modelItems.length ? searchableModels || effort ? "dialog" : "listbox" : void 0, "aria-label": effortLabel ? [`${menuLabels.model}: ${selectedModels?.label ?? ""}`, effortLabel].join(" \xB7 ") : menuLabels.model, title: [selectedModels?.label, effortLabel].filter(Boolean).join(" \xB7 ") || void 0, onClick: () => openMenu("models"), onKeyDown: onModelTriggerKeyDown, className: cn(toolClass, "min-w-0 max-w-full shrink", menu === "models" && "bg-selected text-foreground"), children: [
                selectedModels?.icon != null && /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center justify-center", children: selectedModels.icon }),
                /* @__PURE__ */ jsx("span", { className: "min-w-0 max-w-40 truncate", children: selectedModels?.label ?? menuLabels.model }),
                effortLabel && !menusFolded && !toolsFolded && /* @__PURE__ */ jsxs("span", { className: "shrink-0 font-normal", children: [
                  "\xB7 ",
                  effortLabel
                ] }),
                /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": true, className: "shrink-0" })
              ] }),
              menu === "models" && /* @__PURE__ */ jsxs(FloatingPanel, { ref: modelMenuRef, anchorRef: modelAnchorRef, boundaryRef: rootRef, align: "end", maxHeightLimit: "24rem", id: modelListId, role: searchableModels || effort ? "dialog" : void 0, "aria-label": searchableModels || effort ? menuLabels.model : void 0, onKeyDown: onModelMenuKeyDown, onBlurCapture: onModelMenuBlur, className: cn(panelClass, "motion-pop flex w-72 max-w-[calc(100vw-1rem)] flex-col"), children: [
                searchableModels && /* @__PURE__ */ jsxs("div", { className: "flex h-10 shrink-0 items-center gap-2 border-b border-hairline px-3", children: [
                  /* @__PURE__ */ jsx(Search, { size: 14, "aria-hidden": true, className: "shrink-0 text-muted-foreground" }),
                  /* @__PURE__ */ jsx("input", { ref: modelSearchRef, type: "text", value: modelQuery, onChange: (event) => {
                    setModelQuery(event.target.value);
                    setActiveModelId(null);
                  }, placeholder: menuLabels.searchModels, "aria-label": menuLabels.searchModels, autoComplete: "off", spellCheck: false, className: "h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-ui" })
                ] }),
                /* @__PURE__ */ jsx("div", { role: enabledModels.length || groupedModels.length ? "listbox" : "status", "aria-label": menuLabels.model, className: "min-h-0 flex-1 overflow-y-auto overscroll-contain p-1", children: groupedModels.length === 0 ? /* @__PURE__ */ jsx(StateMessage, { size: "line", title: modelItems.length ? menuLabels.noMatchingModels : menuLabels.noModels }) : groupedModels.map((group) => /* @__PURE__ */ jsxs("div", { role: "group", "aria-label": group.label || menuLabels.model, children: [
                  group.label && /* @__PURE__ */ jsx("div", { className: rowHeadingClass, children: group.label }),
                  group.items.map(renderModelOption)
                ] }, group.key || "ungrouped")) }),
                effort && /* @__PURE__ */ jsxs("div", { "data-yunui": "chat-composer-effort", className: "shrink-0 border-t border-hairline p-2", children: [
                  /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "px-1 pb-1 text-2xs font-medium text-muted-foreground", children: effort.label ?? "Effort" }),
                  /* @__PURE__ */ jsx(Segmented, { fill: true, "aria-label": effort.label ?? "Effort", options: [...effort.options], value: effort.value, onChange: effort.onChange })
                ] })
              ] })
            ] }),
            onVoice && /* @__PURE__ */ jsx(TextAction, { size: "md", disabled, "aria-pressed": recording, "aria-label": labels?.voice ?? "Voice input", title: labels?.voice ?? "Voice input", onClick: onVoice, className: cn(roundClass, recording && "bg-selected text-foreground"), children: recording ? /* @__PURE__ */ jsx(AudioLines, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Mic, { "aria-hidden": true }) }),
            /* @__PURE__ */ jsxs("span", { className: "relative shrink-0 rounded-full", children: [
              loading && progress !== void 0 ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, "data-yunui": "chat-composer-progress", className: "yunui-progress-ring", style: { ["--p"]: Math.min(1, Math.max(0, progress)) } }) : null,
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  "data-state": loading ? "stop" : "send",
                  disabled: loading ? !onStop || disabled : !canSend,
                  onClick: loading ? onStop : () => canSend && onSend(),
                  "aria-label": loading ? stopButtonLabel : sendButtonLabel,
                  className: cn(
                    "flex size-7 items-center justify-center rounded-full focus-ring transition-[background-color,color,opacity,transform] duration-(--dur-base) ease-(--ease-standard) active:scale-[0.97]",
                    loading || canSend ? "bg-primary text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50" : "cursor-not-allowed bg-muted text-muted-foreground"
                  ),
                  children: /* @__PURE__ */ jsxs("span", { "aria-hidden": true, className: "relative grid h-4 w-4 place-items-center", children: [
                    /* @__PURE__ */ jsx(ArrowUp, { className: cn("absolute h-4 w-4 transition-[opacity,transform] duration-(--dur-spring) ease-(--ease-spring)", loading && "-translate-y-1.5 scale-50 opacity-0") }),
                    /* @__PURE__ */ jsx(Square, { className: cn("absolute h-3.5 w-3.5 fill-current transition-[opacity,transform] duration-(--dur-spring) ease-(--ease-spring)", !loading && "scale-50 opacity-0") })
                  ] })
                }
              )
            ] })
          ] })
        ] }),
        attach && /* @__PURE__ */ jsx(
          "input",
          {
            ref: fileRef,
            type: "file",
            hidden: true,
            "data-yunui": "chat-composer-file",
            accept: typeof attach === "object" ? attach.accept : void 0,
            multiple: typeof attach === "object" ? attach.multiple !== false : true,
            onChange: (event) => {
              const files = Array.from(event.target.files ?? []);
              event.target.value = "";
              if (files.length) onFiles?.(files);
            }
          }
        ),
        (menu === "sources" || menu === "commands") && /* @__PURE__ */ jsx("div", { id: textListId, "data-yunui": menu === "sources" ? "chat-composer-source-menu" : "chat-composer-command-menu", role: menuItems.length ? "listbox" : "status", "aria-label": menu === "sources" ? menuLabels.sources : menuLabels.commands, className: cn(menuPanelClass, "absolute inset-x-0 bottom-full mb-2 max-h-72"), children: menuItems.length === 0 ? /* @__PURE__ */ jsx(StateMessage, { size: "line", title: menu === "sources" ? query ? menuLabels.noMatchingSources : menuLabels.noSources : query ? menuLabels.noMatchingCommands : menuLabels.noCommands }) : menuItems.map((item) => {
          const selected = menu === "sources" && selectedSourceIds.includes(item.id);
          const selectable = !item.disabled && (menu === "sources" ? !!onSourceToggle : !!onCommandSelect || item.insertText !== void 0);
          const active = activeItem?.id === item.id;
          return /* @__PURE__ */ jsx(
            MenuRow,
            {
              id: `${textListId}-option-${safeId(item.id)}`,
              item,
              descriptionId: `${textListId}-description-${safeId(item.id)}`,
              markBox: menuItems.some((entry) => entry.icon != null),
              chosen: selected,
              tabIndex: -1,
              "aria-selected": selected,
              "aria-disabled": !selectable || void 0,
              "data-highlighted": active ? "" : void 0,
              "data-active": active || void 0,
              disabled: !selectable || disabled,
              onClick: () => chooseTextItem(item),
              onMouseEnter: () => {
                const index = selectableItems.findIndex((entry) => entry.id === item.id);
                if (index >= 0) setActiveIndex(index);
              }
            },
            item.id
          );
        }) })
      ]
    }
  );
}

export { ChatComposer };
//# sourceMappingURL=chunk-BOBNY7BP.js.map
//# sourceMappingURL=chunk-BOBNY7BP.js.map