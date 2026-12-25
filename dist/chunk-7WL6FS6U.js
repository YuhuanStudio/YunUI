"use client";
import { Avatar, AvatarFallback, Button, TooltipProvider, Tooltip, TooltipTrigger, IconButton, TooltipContent, Badge } from './chunk-K5ATTQT7.js';
import { mergeLabels } from './chunk-GRUB2GXF.js';
import { FloatingPanel } from './chunk-GXUE57DC.js';
import { useYunUI } from './chunk-GWD5W5F5.js';
import { cn } from './chunk-VSS7ASN2.js';
import * as React from 'react';
import { useRef, useId, useState, useLayoutEffect, useMemo, useCallback, useEffect, Fragment as Fragment$1 } from 'react';
import { X, AtSign, Command, ChevronDown, ArrowUp, Square, Check, Sparkles, User, ChevronLeft, ChevronRight, Pencil, ArrowDown, Globe, Info } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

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
  removeSource: (label) => `Remove ${label}`
};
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
  const enabledModels = modelItemsResolved.filter((item) => !item.disabled && !!onModelChange && !disabled);
  const groupedModels = useMemo(() => {
    const groups = /* @__PURE__ */ new Map();
    for (const item of modelItemsResolved) {
      const key = item.group ?? "";
      const label = item.groupLabel ?? item.group ?? "";
      const group = groups.get(key) ?? { key, label, items: [] };
      group.items.push(item);
      groups.set(key, group);
    }
    return Array.from(groups.values());
  }, [modelItemsResolved]);
  const [activeModelId, setActiveModelId] = useState(null);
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
    removeSource: labels?.removeSource ?? DEFAULT_MENU_LABELS.removeSource
  };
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
    if (menu !== "models") setActiveModelId(null);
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
    else requestAnimationFrame(() => focusModelIndex(0));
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
      closeModelMenu();
    }
  };
  const onModelMenuKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeModelMenu();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      moveModelFocus(activeModelId, event.key === "ArrowDown" ? 1 : -1);
    }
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
  const renderModelOption = (item) => {
    const unavailable = item.disabled || !onModelChange;
    const optionId = `${modelListId}-option-${safeId(item.id)}`;
    const descriptionId = item.description != null ? `${modelListId}-description-${safeId(item.id)}` : void 0;
    return /* @__PURE__ */ jsxs(
      "button",
      {
        ref: (element) => {
          modelOptionRefs.current[item.id] = element;
        },
        id: optionId,
        type: "button",
        role: "option",
        "aria-label": item.label,
        "aria-describedby": descriptionId,
        tabIndex: unavailable ? -1 : activeModelId === item.id || activeModelId === null && item.id === selectedModelId ? 0 : -1,
        "aria-selected": item.id === selectedModelId,
        "aria-disabled": unavailable || void 0,
        disabled: unavailable || disabled,
        onFocus: () => setActiveModelId(item.id),
        onClick: () => {
          if (unavailable || disabled) return;
          onModelChange?.(item.id);
          closeModelMenu();
        },
        className: cn("relative z-10 flex min-h-8 w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] text-foreground transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50", item.id === selectedModelId && "bg-muted/70"),
        children: [
          item.icon,
          /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsx("span", { className: "block truncate", children: item.label }),
            item.description != null && /* @__PURE__ */ jsx("span", { id: descriptionId, className: "block truncate text-xs text-(--text-secondary)", children: item.description })
          ] }),
          item.id === selectedModelId && /* @__PURE__ */ jsx(Check, { size: 14 })
        ]
      },
      item.id
    );
  };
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
      className: cn("relative isolate flex w-full min-w-0 flex-col overflow-visible rounded-[22px] border border-border bg-card p-2.5 shadow-sm transition-colors focus-within:border-border-strong sm:p-3.5", disabled && "opacity-60", dragging && "border-(--border-strong)", className),
      children: [
        dragging && /* @__PURE__ */ jsx("div", { role: "status", "data-yunui": "chat-composer-drop", className: "pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-[22px] border border-dashed border-(--border-strong) bg-card/95 text-sm font-medium text-foreground", children: labels?.drop ?? "Drop files to attach" }),
        (sourceChips && selectedSourceIds.length > 0 || attachments) && /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-1.5 px-0.5 pt-0.5", children: [
          sourceChips && selectedSourceIds.map((id) => {
            const item = sourceItemsResolved.find((source) => source.id === id);
            if (!item) return null;
            return /* @__PURE__ */ jsxs("span", { className: "inline-flex h-6.5 max-w-full items-center gap-1.5 rounded-md bg-muted px-1.5 py-1 text-xs text-muted-foreground", children: [
              item.icon,
              /* @__PURE__ */ jsx("span", { className: "max-w-48 truncate", children: item.label }),
              /* @__PURE__ */ jsx("button", { type: "button", disabled: disabled || !onSourceToggle, "aria-label": menuLabels.removeSource(item.label), onClick: () => onSourceToggle?.(id, false), className: "-my-1 flex size-5 items-center justify-center rounded-sm hover:bg-muted-foreground/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", children: /* @__PURE__ */ jsx(X, { size: 12 }) })
            ] }, id);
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
            onPaste: onFiles ? onPaste : void 0,
            rows: 1,
            disabled,
            placeholder,
            "aria-label": menuLabels.prompt,
            "aria-autocomplete": menu === "sources" || menu === "commands" ? "list" : void 0,
            "aria-controls": menu === "sources" || menu === "commands" ? textListId : void 0,
            "aria-activedescendant": activeTextOptionId,
            style: minRows ? { minHeight: minRows * 20 + 8 } : void 0,
            className: cn("block w-full max-h-[40vh] resize-none bg-transparent px-0 py-1 text-base leading-5 text-foreground placeholder:text-muted-foreground/70 focus:outline-none md:text-sm", !minRows && "min-h-[68px]", disabled && "cursor-not-allowed")
          }
        ) }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-0.5 pt-1", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-wrap items-center gap-1", children: [
            toolbar,
            menuButtons && sourceItems !== void 0 && /* @__PURE__ */ jsxs("button", { type: "button", disabled, "aria-expanded": menu === "sources", "aria-label": menuLabels.sources, onClick: () => openMenu("sources"), className: cn("inline-flex h-7 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50", menu === "sources" && "bg-muted text-foreground"), children: [
              /* @__PURE__ */ jsx(AtSign, { size: 14 }),
              menuLabels.sources
            ] }),
            menuButtons && commandItems !== void 0 && /* @__PURE__ */ jsxs("button", { type: "button", disabled, "aria-expanded": menu === "commands", "aria-label": menuLabels.commands, onClick: () => openMenu("commands"), className: cn("inline-flex h-7 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50", menu === "commands" && "bg-muted text-foreground"), children: [
              /* @__PURE__ */ jsx(Command, { size: 14 }),
              menuLabels.commands
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex shrink-0 items-center gap-1", children: [
            modelItems !== void 0 && /* @__PURE__ */ jsxs("div", { ref: modelAnchorRef, className: "relative", children: [
              /* @__PURE__ */ jsxs("button", { ref: modelTriggerRef, "data-model-trigger": true, type: "button", disabled, "aria-expanded": menu === "models", "aria-controls": menu === "models" ? modelListId : void 0, "aria-haspopup": modelItems.length ? "listbox" : void 0, "aria-label": menuLabels.model, onClick: () => openMenu("models"), onKeyDown: onModelTriggerKeyDown, className: cn("inline-flex h-7 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50", menu === "models" && "bg-muted text-foreground"), children: [
                selectedModels?.icon != null && /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center justify-center", children: selectedModels.icon }),
                selectedModels?.label ?? menuLabels.model,
                /* @__PURE__ */ jsx(ChevronDown, { size: 12 })
              ] }),
              menu === "models" && /* @__PURE__ */ jsx(FloatingPanel, { ref: modelMenuRef, anchorRef: modelAnchorRef, boundaryRef: rootRef, align: "end", maxHeightLimit: "18rem", id: modelListId, role: modelItems.length ? "listbox" : "status", "aria-label": menuLabels.model, onKeyDown: onModelMenuKeyDown, onBlurCapture: onModelMenuBlur, className: "z-50 w-64 max-w-[calc(100vw-1rem)] overflow-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg", children: modelItems.length === 0 ? /* @__PURE__ */ jsx("div", { className: "px-3 py-2 text-xs text-muted-foreground", children: menuLabels.noModels }) : groupedModels.map((group) => /* @__PURE__ */ jsxs("div", { role: "group", "aria-label": group.label || menuLabels.model, children: [
                group.label && /* @__PURE__ */ jsx("div", { className: "px-2.5 pb-1 pt-2 text-[11px] font-medium text-muted-foreground", children: group.label }),
                group.items.map(renderModelOption)
              ] }, group.key || "ungrouped")) })
            ] }),
            /* @__PURE__ */ jsxs("span", { className: "relative shrink-0", children: [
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
                    "flex h-7 w-7 items-center justify-center rounded-lg transition-[background-color,color,opacity,transform] duration-(--dur-base) ease-(--ease-standard) active:scale-[0.97]",
                    loading || canSend ? "bg-foreground text-background hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50" : "cursor-not-allowed bg-muted text-muted-foreground"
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
        (menu === "sources" || menu === "commands") && /* @__PURE__ */ jsx("div", { id: textListId, "data-yunui": menu === "sources" ? "chat-composer-source-menu" : "chat-composer-command-menu", role: menuItems.length ? "listbox" : "status", "aria-label": menu === "sources" ? menuLabels.sources : menuLabels.commands, className: "absolute inset-x-0 bottom-full z-50 mb-2 max-h-72 overflow-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg", children: menuItems.length === 0 ? /* @__PURE__ */ jsx("div", { className: "px-3 py-2 text-xs text-(--text-secondary)", children: menu === "sources" ? query ? menuLabels.noMatchingSources : menuLabels.noSources : query ? menuLabels.noMatchingCommands : menuLabels.noCommands }) : menuItems.map((item) => {
          const selected = menu === "sources" && selectedSourceIds.includes(item.id);
          const selectable = !item.disabled && (menu === "sources" ? !!onSourceToggle : !!onCommandSelect || item.insertText !== void 0);
          const active = activeItem?.id === item.id;
          const descriptionId = item.description != null ? `${textListId}-description-${safeId(item.id)}` : void 0;
          return /* @__PURE__ */ jsxs("button", { id: `${textListId}-option-${safeId(item.id)}`, type: "button", role: "option", "aria-label": item.label, "aria-describedby": descriptionId, tabIndex: -1, "aria-selected": selected, "aria-disabled": !selectable || void 0, "data-active": active || void 0, disabled: !selectable || disabled, onClick: () => chooseTextItem(item), onMouseEnter: () => {
            const index = selectableItems.findIndex((entry) => entry.id === item.id);
            if (index >= 0) setActiveIndex(index);
          }, className: cn("relative z-10 flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[12.5px] text-foreground transition-colors hover:bg-muted/70 disabled:cursor-not-allowed disabled:opacity-50", active && "bg-muted/70"), children: [
            /* @__PURE__ */ jsx("span", { className: "flex h-5 w-5 shrink-0 items-center justify-center text-muted-foreground", children: item.icon }),
            /* @__PURE__ */ jsx("span", { className: "max-w-[45%] shrink-0 truncate font-medium", children: item.label }),
            item.description != null ? /* @__PURE__ */ jsx("span", { id: descriptionId, className: "line-clamp-2 min-w-0 flex-1 text-right text-xs leading-snug text-muted-foreground", children: item.description }) : /* @__PURE__ */ jsx("span", { className: "flex-1" }),
            selected && /* @__PURE__ */ jsx(Check, { size: 14, className: "shrink-0 text-primary" })
          ] }, item.id);
        }) })
      ]
    }
  );
}
var roleDefaults = {
  user: {
    label: "You",
    icon: User,
    wrap: "bg-muted",
    icn: "text-muted-foreground"
  },
  assistant: {
    label: "Assistant",
    icon: Sparkles,
    wrap: "bg-transparent",
    icn: "text-primary"
  },
  system: {
    label: "System",
    icon: Sparkles,
    wrap: "bg-muted",
    icn: "text-muted-foreground"
  }
};
function ChatMessage({
  role,
  name,
  avatar,
  timestamp,
  badges,
  actions,
  footer,
  className,
  children,
  density = "comfortable",
  variant = "default"
}) {
  const cfg = roleDefaults[role] ?? roleDefaults.assistant;
  const Icon = cfg.icon;
  const isUser = role === "user";
  if (!isUser && variant === "inline") {
    return /* @__PURE__ */ jsxs("div", { "data-yunui": "chat-message", "data-role": role, "data-variant": "inline", className: cn("mx-auto flex w-full max-w-[820px] items-center gap-1.5 py-1 pl-[38px] text-xs text-muted-foreground", className), children: [
      avatar !== null && /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center", children: avatar ?? /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, className: "size-3.5" }) }),
      /* @__PURE__ */ jsx("div", { className: "min-w-0 [overflow-wrap:anywhere]", children })
    ] });
  }
  if (!isUser && variant === "note") {
    return /* @__PURE__ */ jsxs("div", { "data-yunui": "chat-message", "data-role": role, "data-variant": "note", className: cn("mx-auto my-2 flex w-full max-w-[820px] flex-col gap-1.5 rounded-xl border border-border/60 bg-muted/30 px-3 py-2.5 text-[13px]", className), children: [
      (avatar !== null || badges || timestamp != null) && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-xs text-muted-foreground", children: [
        avatar !== null && /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center", children: avatar ?? /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, className: "size-3.5 text-primary" }) }),
        badges,
        timestamp != null && /* @__PURE__ */ jsx("span", { className: "ml-auto shrink-0 whitespace-nowrap text-[11px]", children: timestamp })
      ] }),
      children != null && /* @__PURE__ */ jsx("div", { className: "min-w-0 [overflow-wrap:anywhere]", children }),
      footer,
      actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-1.5", children: actions })
    ] });
  }
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-yunui": "chat-message",
      "data-role": role,
      className: cn(
        "group min-w-0",
        isUser ? density === "compact" ? "flex justify-end py-1.5" : "flex justify-end py-2.5" : density === "compact" ? "mx-auto flex w-full max-w-[820px] gap-2.5 py-3" : "mx-auto flex w-full max-w-[820px] gap-3 py-5",
        className
      ),
      children: isUser ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 max-w-[560px] flex-col items-end gap-1.5", children: [
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 max-w-full rounded-xl bg-muted px-3.5 py-2 text-[13px] leading-[1.5] text-foreground has-[[data-yunui=message-editor]_textarea:focus-visible]:ring-2 has-[[data-yunui=message-editor]_textarea:focus-visible]:ring-ring", children: [
            (name != null || badges || timestamp != null) && /* @__PURE__ */ jsxs("div", { className: "mb-1 flex min-w-0 items-center justify-end gap-2 text-[10.5px] leading-4 text-muted-foreground", children: [
              name != null && /* @__PURE__ */ jsx("span", { className: "truncate font-medium", children: name }),
              badges && /* @__PURE__ */ jsx("span", { className: "flex min-w-0 items-center gap-1", children: badges }),
              timestamp != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 whitespace-nowrap", children: timestamp })
            ] }),
            children != null && /* @__PURE__ */ jsx("div", { className: "min-w-0 [overflow-wrap:anywhere]", children }),
            footer
          ] }),
          actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center justify-end gap-1.5 text-xs text-muted-foreground", children: actions })
        ] }),
        avatar != null && /* @__PURE__ */ jsx("div", { className: "mt-1 shrink-0", children: avatar })
      ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { className: "mt-0.5 shrink-0", children: avatar ?? (role === "assistant" ? /* @__PURE__ */ jsx("div", { className: "flex h-7 w-7 items-center justify-center rounded-[9px] bg-foreground text-background shadow-sm", children: /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, className: "h-3.5 w-3.5 text-background" }) }) : /* @__PURE__ */ jsx(Avatar, { className: "h-7 w-7", children: /* @__PURE__ */ jsx(AvatarFallback, { className: "border border-border/70 bg-muted/70", children: /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, className: cn("h-3.5 w-3.5", cfg.icn) }) }) })) }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1 space-y-2 text-sm leading-relaxed text-foreground", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex min-h-6 items-start justify-between gap-2", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-start gap-x-2", children: [
              /* @__PURE__ */ jsx("div", { className: "shrink-0 text-[13px] font-semibold leading-6 text-foreground", children: name ?? cfg.label }),
              badges && /* @__PURE__ */ jsx("div", { className: "flex min-h-6 min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 text-xs", children: badges })
            ] }),
            timestamp != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 whitespace-nowrap text-[11px] leading-6 text-muted-foreground", children: timestamp })
          ] }),
          children != null && /* @__PURE__ */ jsx("div", { className: "min-w-0 [overflow-wrap:anywhere]", children }),
          footer,
          actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-1.5 pt-1 text-xs text-muted-foreground", children: actions })
        ] })
      ] })
    }
  );
}
var iconButton = "inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40";
function MessageVersions({ index, count, onChange, disabled = false, labels, className }) {
  if (count < 2) return null;
  const at = Math.min(Math.max(index, 0), count - 1);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "group",
      "aria-label": labels?.group ?? "Message versions",
      "data-yunui": "message-versions",
      className: cn("inline-flex items-center gap-0.5 text-xs text-muted-foreground", className),
      children: [
        /* @__PURE__ */ jsx("button", { type: "button", className: iconButton, disabled: disabled || at === 0, "aria-label": labels?.previous ?? "Previous version", onClick: () => onChange(at - 1), children: /* @__PURE__ */ jsx(ChevronLeft, { "aria-hidden": true, size: 14 }) }),
        /* @__PURE__ */ jsxs("span", { className: "min-w-8 text-center tabular-nums", "aria-live": "polite", children: [
          at + 1,
          " / ",
          count
        ] }),
        /* @__PURE__ */ jsx("button", { type: "button", className: iconButton, disabled: disabled || at === count - 1, "aria-label": labels?.next ?? "Next version", onClick: () => onChange(at + 1), children: /* @__PURE__ */ jsx(ChevronRight, { "aria-hidden": true, size: 14 }) })
      ]
    }
  );
}
function MessageEditor({ value, onSubmit, onCancel, labels, className }) {
  const [text, setText] = React.useState(value);
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, window.innerHeight * 0.4)}px`;
  }, [text]);
  const canSave = text.trim() !== "" && text.trim() !== value.trim();
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "message-editor", className: cn("flex w-[min(32rem,calc(100vw-5rem))] max-w-full flex-col gap-2", className), children: [
    /* @__PURE__ */ jsx(
      "textarea",
      {
        ref,
        value: text,
        rows: 1,
        "aria-label": labels?.field ?? "Edit message",
        onChange: (event) => setText(event.target.value),
        onKeyDown: (event) => {
          if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            onCancel();
          } else if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && canSave) {
            event.preventDefault();
            onSubmit(text.trim());
          }
        },
        className: "block max-h-[40vh] min-h-[44px] w-full resize-none bg-transparent text-[13px] leading-[1.5] text-foreground focus:outline-none"
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "flex justify-end gap-1.5", children: [
      /* @__PURE__ */ jsx(Button, { size: "sm", variant: "ghost", type: "button", onClick: onCancel, children: labels?.cancel ?? "Cancel" }),
      /* @__PURE__ */ jsx(Button, { size: "sm", type: "button", disabled: !canSave, onClick: () => onSubmit(text.trim()), children: labels?.save ?? "Save and send" })
    ] })
  ] });
}
function MessageEditButton({ label = "Edit message", className, ...props }) {
  return /* @__PURE__ */ jsx("button", { type: "button", "aria-label": label, title: label, "data-yunui": "message-edit-button", className: cn(iconButton, className), ...props, children: /* @__PURE__ */ jsx(Pencil, { "aria-hidden": true, size: 13 }) });
}
function ChatMessageList({
  children,
  empty,
  autoScroll = true,
  stickThreshold = 120,
  jumpToLatestLabel = "Jump to latest",
  className
}) {
  const scrollRef = useRef(null);
  const stickRef = useRef(true);
  const lastTopRef = useRef(0);
  const frameRef = useRef(0);
  const [away, setAway] = useState(false);
  const hasChildren = React.Children.count(children) > 0;
  const atBottom = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight <= stickThreshold;
  }, [stickThreshold]);
  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const movedUp = el.scrollTop < lastTopRef.current - 2;
    lastTopRef.current = el.scrollTop;
    if (movedUp || !stickRef.current) stickRef.current = atBottom();
    setAway((prev) => prev === !stickRef.current ? prev : !stickRef.current);
  }, [atBottom]);
  const follow = useCallback(() => {
    const el = scrollRef.current;
    if (!el || frameRef.current) return;
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const step = () => {
      frameRef.current = 0;
      if (!stickRef.current) return;
      const target = el.scrollHeight - el.clientHeight;
      const dist = target - el.scrollTop;
      if (dist < 1) return;
      const next = reduce || dist < 2 ? target : el.scrollTop + Math.max(1, dist * 0.22);
      el.scrollTop = next;
      lastTopRef.current = el.scrollTop;
      if (next < target) frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
  }, []);
  useEffect(() => {
    if (!autoScroll) return;
    const el = scrollRef.current;
    if (!el) return;
    if (stickRef.current) {
      el.scrollTop = el.scrollHeight;
      lastTopRef.current = el.scrollTop;
    }
    const observer = new ResizeObserver(() => {
      if (stickRef.current) follow();
    });
    observer.observe(el);
    const inner = el.firstElementChild;
    if (inner) observer.observe(inner);
    return () => {
      observer.disconnect();
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    };
  }, [autoScroll, hasChildren, follow]);
  const jumpToLatest = () => {
    const el = scrollRef.current;
    if (!el) return;
    stickRef.current = true;
    setAway(false);
    follow();
  };
  return /* @__PURE__ */ jsxs("div", { className: "relative flex min-h-0 flex-1 flex-col", children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: scrollRef,
        "data-scroll-container": "true",
        onScroll: handleScroll,
        className: cn("relative flex-1 overflow-y-auto", className),
        children: hasChildren ? /* @__PURE__ */ jsx("div", { children }) : empty && /* @__PURE__ */ jsx("div", { className: "h-full flex items-center justify-center", children: empty })
      }
    ),
    autoScroll && hasChildren ? /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        onClick: jumpToLatest,
        tabIndex: away ? 0 : -1,
        "aria-hidden": !away,
        "data-yunui": "jump-to-latest",
        "data-visible": away,
        className: "absolute bottom-3 left-1/2 inline-flex h-8 -translate-x-1/2 items-center gap-1.5 rounded-full border border-border bg-popover px-3 text-[12px] text-foreground shadow-md transition-[opacity,transform] duration-(--dur-spring) ease-(--ease-spring) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[visible=false]:pointer-events-none data-[visible=false]:translate-y-2 data-[visible=false]:opacity-0",
        children: [
          /* @__PURE__ */ jsx(ArrowDown, { "aria-hidden": true, className: "h-3.5 w-3.5" }),
          jumpToLatestLabel
        ]
      }
    ) : null
  ] });
}
var DEFAULT_LABELS = {
  header: "Retrieved context",
  empty: "No retrieved context was supplied.",
  include: "Include",
  exclude: "Exclude",
  openSource: (source) => `Open ${source}`
};
var BADGE_TONE = {
  neutral: "bg-muted text-muted-foreground",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  destructive: "bg-error-soft text-error"
};
function siteName(domain) {
  const host = domain.trim().toLowerCase().replace(/^[a-z]+:\/\//, "").split(/[/:?#]/)[0].replace(/\.$/, "");
  if (!host || /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes("[") || !host.includes(".")) return "";
  const labels = host.split(".");
  const twoPart = labels.length >= 3 && labels.at(-1).length === 2 && /^(co|com|edu|ac|gov|org|net|or|ne|go)$/.test(labels.at(-2));
  return labels[labels.length - (twoPart ? 3 : 2)] ?? "";
}
var SAFE_CHAT_BASE = "https://yunui.invalid";
function encodeChatId(value) {
  const points = Array.from(value, (character) => character.codePointAt(0).toString(16));
  return points.length ? points.join("-") : "empty";
}
function getSafeChatHref(value) {
  if (!value || /[\u0000-\u001f\u007f]/.test(value) || !value.trim()) return void 0;
  const href = value.trim();
  try {
    const parsed = new URL(href, SAFE_CHAT_BASE);
    if (!["http:", "https:", "mailto:", "tel:"].includes(parsed.protocol)) return void 0;
    const external = (parsed.protocol === "http:" || parsed.protocol === "https:") && parsed.origin !== SAFE_CHAT_BASE;
    return { href, external };
  } catch {
    return void 0;
  }
}
function getSafeChatImage(value) {
  if (!value || /[\u0000-\u001f\u007f]/.test(value) || !value.trim()) return void 0;
  const image = value.trim();
  try {
    const parsed = new URL(image, SAFE_CHAT_BASE);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? image : void 0;
  } catch {
    return void 0;
  }
}
function ContextCards({
  chunks,
  density = "comfortable",
  showHeader = true,
  labels,
  className,
  onSourceOpen,
  onSelectionChange,
  ...props
}) {
  const baseId = useId();
  const { Link } = useYunUI();
  const copy = mergeLabels(DEFAULT_LABELS, labels);
  const compact = density === "compact";
  const count = labels?.count ?? `${chunks.length} ${chunks.length === 1 ? "source" : "sources"}`;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "context-cards", className: cn("flex w-full max-w-[380px] flex-col gap-2", className), ...props, children: [
    showHeader ? /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 px-0.5", children: [
      /* @__PURE__ */ jsx("h3", { className: "text-[13px] font-semibold text-foreground", children: copy.header }),
      /* @__PURE__ */ jsx("span", { className: "inline-flex min-h-5 items-center rounded-md bg-muted px-1.5 text-[11.5px] font-medium text-muted-foreground shadow-sm tabular-nums", children: count })
    ] }) : null,
    chunks.length === 0 ? /* @__PURE__ */ jsx("p", { className: "rounded-xl bg-muted/60 px-3 py-2 text-[12px] text-muted-foreground", children: copy.empty }) : chunks.map((chunk) => {
      const titleId = `${baseId}-chunk-${encodeChatId(chunk.id)}`;
      const safeHref = getSafeChatHref(chunk.href);
      const badgeTone = BADGE_TONE[chunk.badgeTone ?? "neutral"];
      const siteInitial = chunk.domain ? (Array.from(siteName(chunk.domain))[0] ?? "").toUpperCase() : "";
      const mark = chunk.badge ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("inline-flex h-3.5 min-w-3.5 shrink-0 items-center justify-center whitespace-nowrap rounded-[4px] px-0.5 text-[7px] font-bold", badgeTone), children: chunk.badge }) : chunk.domain ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-tile text-[9px] font-semibold leading-none text-muted-foreground", children: siteInitial || /* @__PURE__ */ jsx(Globe, { className: "size-2.5" }) }) : null;
      const sourceContent = /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsxs("span", { className: cn("inline-flex h-6 items-center gap-1.5 rounded-full bg-muted px-2 text-[12px] font-medium text-foreground shadow-sm transition-colors hover:bg-muted/80"), children: [
        mark,
        /* @__PURE__ */ jsx("span", { className: "max-w-[220px] truncate", children: chunk.source }),
        /* @__PURE__ */ jsx("svg", { width: "9", height: "9", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ jsx("path", { d: "M7 17L17 7M7 7h10v10" }) })
      ] }) });
      return /* @__PURE__ */ jsxs("article", { "aria-labelledby": titleId, "data-selected": chunk.selected ? "true" : void 0, className: cn("overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm", chunk.selected && "ring-1 ring-ring"), children: [
        /* @__PURE__ */ jsxs("div", { className: cn("flex items-center gap-2.5 px-3", compact ? "min-h-9 pt-2" : "min-h-10 border-b border-border py-2"), children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("flex shrink-0 items-center justify-center rounded-lg bg-tile text-muted-foreground [&_svg]:size-3.5", compact ? "size-6" : "size-7"), children: chunk.icon ?? /* @__PURE__ */ jsx("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", children: /* @__PURE__ */ jsx("path", { d: "M4 6h16M4 12h16M4 18h10" }) }) }),
          /* @__PURE__ */ jsx("span", { id: titleId, className: "min-w-0 truncate text-[13px] font-medium text-foreground", children: chunk.title }),
          chunk.chars != null ? /* @__PURE__ */ jsx("span", { className: "ml-auto shrink-0 text-[12px] text-muted-foreground tabular-nums", children: chunk.chars }) : null
        ] }),
        /* @__PURE__ */ jsx("div", { className: cn("px-3 text-[12.5px] leading-relaxed text-muted-foreground", compact ? "pt-0.5 pb-1 " : "pt-2 pb-1"), children: compact ? /* @__PURE__ */ jsx("div", { className: "line-clamp-2", children: chunk.body }) : chunk.body }),
        /* @__PURE__ */ jsxs("div", { className: cn("flex min-w-0 items-center gap-2 px-3", compact ? "pb-2" : "pb-3"), children: [
          safeHref ? /* @__PURE__ */ jsx(Link, { href: safeHref.href, target: safeHref.external ? "_blank" : void 0, rel: safeHref.external ? "noopener noreferrer" : void 0, onClick: () => onSourceOpen?.(chunk), "aria-label": copy.openSource(chunk.source), className: "inline-flex min-w-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", children: sourceContent }) : onSourceOpen ? /* @__PURE__ */ jsx("button", { type: "button", "aria-label": copy.openSource(chunk.source), onClick: () => onSourceOpen(chunk), className: "inline-flex min-w-0 rounded-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", children: sourceContent }) : /* @__PURE__ */ jsx("span", { className: "inline-flex min-w-0", children: sourceContent }),
          onSelectionChange ? /* @__PURE__ */ jsx("button", { type: "button", "aria-pressed": Boolean(chunk.selected), "aria-label": `${chunk.selected ? copy.exclude : copy.include} ${chunk.source}`, onClick: () => onSelectionChange(chunk.id, !chunk.selected), className: "ml-auto min-h-7 shrink-0 rounded-md px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", children: chunk.selected ? copy.exclude : copy.include }) : null,
          chunk.actions ? /* @__PURE__ */ jsx("div", { className: "ml-auto flex shrink-0 items-center gap-0.5", children: chunk.actions }) : null
        ] })
      ] }, chunk.id);
    })
  ] });
}
function SourceFavicon({ src, size = 16, round = false, className }) {
  const { Image } = useYunUI();
  const [failed, setFailed] = useState();
  const image = getSafeChatImage(src);
  const tile = cn("shrink-0 bg-muted", round ? "rounded-full" : "rounded-[4px]", className);
  return image && failed !== image ? /* @__PURE__ */ jsx(Image, { src: image, alt: "", width: size, height: size, className: cn("source-avatar", tile), style: { width: size, height: size }, onError: () => setFailed(image) }) : /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("inline-flex items-center justify-center text-muted-foreground", tile), style: { width: size, height: size }, children: /* @__PURE__ */ jsx(Globe, { style: { width: size * 0.7, height: size * 0.7 } }) });
}
function ChatSources({
  sources,
  open,
  defaultOpen = false,
  onOpenChange,
  labels,
  leading,
  className,
  ...props
}) {
  const baseId = useId();
  const { Link } = useYunUI();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  if (sources.length === 0) return null;
  const controlled = open !== void 0;
  const isOpen = controlled ? open : internalOpen;
  const canChange = !controlled || Boolean(onOpenChange);
  const unit = labels?.sources ?? (sources.length === 1 ? "source" : "sources");
  const summary = labels?.summary ?? `${sources.length} ${unit}`;
  const iconed = sources.filter((source) => getSafeChatImage(source.image)).slice(0, 4);
  const toggleId = `${baseId}-toggle`;
  const listId = `${baseId}-list`;
  const toggle = () => {
    if (!canChange) return;
    if (!controlled) setInternalOpen(!isOpen);
    onOpenChange?.(!isOpen);
  };
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "chat-sources", className: cn("w-full", className), ...props, children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground", children: [
      leading,
      /* @__PURE__ */ jsxs(
        "button",
        {
          id: toggleId,
          type: "button",
          "aria-expanded": isOpen,
          "aria-controls": listId,
          disabled: !canChange,
          onClick: toggle,
          className: "flex min-h-7 items-center gap-1.5 rounded-md px-1.5 text-left text-[12px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
          children: [
            /* @__PURE__ */ jsx("span", { className: "flex -space-x-1", children: iconed.length > 0 ? iconed.map((source) => /* @__PURE__ */ jsx(SourceFavicon, { src: source.image, size: 16, round: true, className: "ring-2 ring-background" }, source.id)) : /* @__PURE__ */ jsx(SourceFavicon, { round: true, size: 16 }) }),
            /* @__PURE__ */ jsx("span", { children: summary }),
            /* @__PURE__ */ jsx("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", className: cn("transition-transform", isOpen && "rotate-180"), children: /* @__PURE__ */ jsx("path", { d: "m6 9 6 6 6-6" }) })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsx(
      "div",
      {
        id: listId,
        role: "region",
        "aria-labelledby": toggleId,
        "aria-hidden": !isOpen,
        inert: !isOpen,
        className: "grid transition-[grid-template-rows,opacity] duration-(--dur-slow)",
        style: { gridTemplateRows: isOpen ? "1fr" : "0fr", opacity: isOpen ? 1 : 0, transitionTimingFunction: "var(--ease-standard)" },
        children: /* @__PURE__ */ jsx("div", { className: "overflow-hidden", children: /* @__PURE__ */ jsx("ol", { className: "mt-1 flex flex-col", children: sources.map((source) => {
          const safeHref = getSafeChatHref(source.href);
          const row = /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx(SourceFavicon, { src: source.image, size: 16 }),
            /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-[13px] text-foreground", children: source.name }),
            source.domain ? /* @__PURE__ */ jsx("span", { className: "ml-auto shrink-0 pl-3 text-[12px] text-muted-foreground", children: source.domain }) : null
          ] });
          const rowClass = "flex min-h-9 items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors";
          return /* @__PURE__ */ jsx("li", { children: safeHref ? /* @__PURE__ */ jsx(Link, { href: safeHref.href, target: safeHref.external ? "_blank" : void 0, rel: safeHref.external ? "noopener noreferrer" : void 0, className: cn(rowClass, "hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"), children: row }) : /* @__PURE__ */ jsx("div", { className: rowClass, children: row }) }, source.id);
        }) }) })
      }
    )
  ] });
}
function nextRevealEnd(text, from, words, flush) {
  let i = from;
  let completed = from;
  let taken = 0;
  const n = text.length;
  while (i < n && taken < words) {
    if (isWideChar(text.charCodeAt(i))) {
      i++;
      completed = i;
      taken += 0.5;
      continue;
    }
    while (i < n && !/\s/.test(text[i]) && !isWideChar(text.charCodeAt(i))) i++;
    if (i >= n) return flush ? n : completed;
    if (isWideChar(text.charCodeAt(i))) {
      completed = i;
      taken++;
      continue;
    }
    while (i < n && /\s/.test(text[i])) i++;
    completed = i;
    taken++;
  }
  return completed;
}
function isWideChar(code) {
  return code >= 11904 && code <= 40959 || code >= 44032 && code <= 55215 || code >= 63744 && code <= 64255 || code >= 65280 && code <= 65519;
}
function useStreamReveal(text, { active, intervalMs = 34, wordsPerCommit = 3, drainMs = 480, holdMs = 140 }) {
  const [end, setEnd] = useState(active ? 0 : text.length);
  const state = useRef({ end: active ? 0 : text.length, text, changedAt: 0, lastCommit: 0 });
  useEffect(() => {
    const s = state.current;
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (!text.startsWith(s.text.slice(0, Math.min(s.end, s.text.length))) || text.length < s.end) {
      s.end = text.length;
      s.text = text;
      setEnd(text.length);
      return;
    }
    if (text !== s.text) s.changedAt = now;
    s.text = text;
    if (!active) {
      if (s.end !== text.length) {
        s.end = text.length;
        setEnd(text.length);
      }
      return;
    }
    let raf = 0;
    const tick = (t) => {
      raf = 0;
      const cur = state.current;
      if (cur.end >= cur.text.length) return;
      if (t - cur.lastCommit >= intervalMs) {
        const backlog = cur.text.slice(cur.end);
        const backlogWords = (backlog.match(/[^\s\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]+/g) ?? []).length + (backlog.match(/[\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/g) ?? []).length / 2;
        const perTick = Math.max(wordsPerCommit, Math.ceil(backlogWords / Math.max(1, drainMs / intervalMs)));
        const idle = t - cur.changedAt >= holdMs;
        const next = nextRevealEnd(cur.text, cur.end, perTick, idle);
        if (next > cur.end) {
          cur.end = next;
          cur.lastCommit = t;
          setEnd(next);
        }
      }
      if (cur.end < cur.text.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [text, active, intervalMs, wordsPerCommit, drainMs, holdMs]);
  return active ? text.slice(0, Math.min(end, text.length)) : text;
}
function formatTokenCount(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(2)}K`;
  return `${n}`;
}
var compactNumber = formatTokenCount;
function formatCostUsd(usd, digits = 4) {
  return usd == null ? "\u2014" : `$${usd.toFixed(digits)}`;
}
var has = (n) => n != null && Number.isFinite(n);
var defaultFormat = (v, digits) => v.toLocaleString(void 0, { minimumFractionDigits: digits, maximumFractionDigits: digits });
function reducedMotion() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
var LIVE_READING_INTERVAL_MS = 240;
function LiveReading({ text }) {
  const el = useRef(null);
  const last = useRef(0);
  const pending = useRef(null);
  const timer = useRef(null);
  const widest = useRef(0);
  const draw = (s) => {
    last.current = Date.now();
    if (!el.current) return;
    el.current.textContent = s;
    if (s.length > widest.current) {
      widest.current = s.length;
      el.current.style.minWidth = `${s.length}ch`;
    }
  };
  useLayoutEffect(() => {
    const wait = LIVE_READING_INTERVAL_MS - (Date.now() - last.current);
    if (wait <= 0 || reducedMotion()) {
      if (timer.current != null) clearTimeout(timer.current);
      timer.current = null;
      draw(text);
      return;
    }
    pending.current = text;
    if (timer.current == null)
      timer.current = setTimeout(() => {
        timer.current = null;
        if (pending.current != null) draw(pending.current);
        pending.current = null;
      }, wait);
  }, [text]);
  useLayoutEffect(
    () => () => {
      if (timer.current != null) clearTimeout(timer.current);
    },
    []
  );
  return /* @__PURE__ */ jsx(
    "span",
    {
      ref: el,
      "data-live-reading": "",
      className: "inline-block text-right tabular-nums"
    }
  );
}
function GenerationStats({
  tokens,
  inputTokens,
  outputTokens,
  tokensPerSecond,
  latencyMs,
  ttftMs,
  firstTokenMs,
  cachedTokens,
  promptTokens,
  model,
  costUsd,
  compact,
  thinkMs,
  estimated,
  variant = "chips",
  live = false,
  waitingLabel,
  details,
  detailsNote,
  detailsLabel,
  formatNumber = defaultFormat,
  labels,
  formatLatency,
  formatCost,
  className
}) {
  const out = has(outputTokens) ? outputTokens : has(tokens) ? tokens : void 0;
  const speed = tokensPerSecond === null ? void 0 : tokensPerSecond ?? (out && latencyMs && latencyMs > 0 ? out / latencyMs * 1e3 : void 0);
  const ms = (v) => formatLatency ? formatLatency(v) : `${Math.round(v)} ${labels?.latency ?? "ms"}`;
  const usd = (v) => formatCost ? formatCost(v) : `$${v.toFixed(4)}`;
  if (out == null && !has(inputTokens) && speed == null && !has(latencyMs) && !has(ttftMs) && !has(firstTokenMs) && !has(cachedTokens) && !has(promptTokens) && !model && !has(costUsd) && !live) return null;
  const cacheText = has(cachedTokens) ? `${compactNumber(cachedTokens)}${has(promptTokens) ? ` / ${compactNumber(promptTokens)}` : ""}` : null;
  if (compact) {
    const rows = [];
    if (model) rows.push([labels?.model ?? "Model", model]);
    if (has(inputTokens)) rows.push([labels?.inputTokens ?? "Input", `${compactNumber(inputTokens)} ${labels?.tokens ?? "tokens"}`]);
    if (has(promptTokens) && !has(cachedTokens)) rows.push([labels?.prompt ?? "Prompt", `${compactNumber(promptTokens)} ${labels?.tokens ?? "tokens"}`]);
    if (cacheText) rows.push([labels?.cached ?? "Cached", cacheText]);
    if (out != null) rows.push([labels?.outputTokens ?? "Output", `${estimated ? "~" : ""}${compactNumber(out)} ${labels?.tokens ?? "tokens"}`]);
    if (speed != null && Number.isFinite(speed)) rows.push([labels?.speed ?? "tok/s", speed.toFixed(1)]);
    if (has(latencyMs)) rows.push([labels?.latency ?? "Latency", ms(latencyMs)]);
    if (has(ttftMs)) rows.push([labels?.ttft ?? "TTFT", ms(ttftMs)]);
    if (has(firstTokenMs)) rows.push([labels?.firstToken ?? "First token", ms(firstTokenMs)]);
    if (has(costUsd)) rows.push([labels?.cost ?? "Cost", usd(costUsd)]);
    return /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 180, children: /* @__PURE__ */ jsxs(Tooltip, { children: [
      /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: /* @__PURE__ */ jsx(
        IconButton,
        {
          "data-yunui": "generation-stats",
          "data-compact": true,
          size: "sm",
          tooltip: false,
          label: labels?.details ?? "Generation details",
          icon: /* @__PURE__ */ jsx(Info, { "aria-hidden": true, className: "size-[15px]" }),
          className: cn("size-7", className)
        }
      ) }),
      /* @__PURE__ */ jsx(TooltipContent, { side: "top", align: "start", sideOffset: 8, className: "w-max max-w-[min(280px,calc(100vw-24px))] rounded-xl border border-border bg-popover px-3 py-2 text-popover-foreground shadow-lg shadow-black/5", children: /* @__PURE__ */ jsx("dl", { className: "grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[11.5px] leading-4", children: rows.map(([k, v]) => /* @__PURE__ */ jsxs("div", { className: "contents", children: [
        /* @__PURE__ */ jsx("dt", { className: "text-(--text-tertiary)", children: k }),
        /* @__PURE__ */ jsx("dd", { className: "min-w-0 break-words text-right font-medium tabular-nums", children: v })
      ] }, k)) }) })
    ] }) });
  }
  if (variant === "inline") {
    const s = labels?.seconds ?? "s";
    const sec = (v, digits = 1) => formatLatency ? formatLatency(v) : `${formatNumber(v / 1e3, digits)} ${s}`;
    const reading = (text) => live ? /* @__PURE__ */ jsx(LiveReading, { text }) : text;
    const input = has(promptTokens) ? promptTokens : inputTokens;
    const firstMs = has(ttftMs) ? ttftMs : firstTokenMs;
    const parts = [];
    if (model) parts.push(model);
    if (has(thinkMs) && thinkMs >= 100 && !live)
      parts.push(`${labels?.think ?? "Thought"} ${sec(thinkMs)}`);
    if (has(input))
      parts.push(`${labels?.in ?? "In"} ${formatNumber(input, 0)}`);
    if (has(out) && out > 0)
      parts.push(
        /* @__PURE__ */ jsxs(Fragment, { children: [
          labels?.out ?? "Out",
          " ",
          estimated ? "~" : "",
          reading(formatNumber(out, 0))
        ] })
      );
    if (speed != null && Number.isFinite(speed))
      parts.push(
        /* @__PURE__ */ jsxs(Fragment, { children: [
          reading(formatNumber(speed, 1)),
          " ",
          labels?.speed ?? "tok/s"
        ] })
      );
    if (has(firstMs))
      parts.push(
        `${has(ttftMs) ? labels?.ttft ?? "TTFT" : labels?.firstToken ?? "First token"} ${firstMs < 1e3 && !formatLatency ? `${formatNumber(firstMs, 0)} ${labels?.latency ?? "ms"}` : sec(firstMs, 2)}`
      );
    if (has(latencyMs)) parts.push(reading(sec(latencyMs)));
    if (has(costUsd)) parts.push(usd(costUsd));
    const row = /* @__PURE__ */ jsxs(
      "span",
      {
        "data-generation-stats": "",
        tabIndex: details?.length ? 0 : void 0,
        role: details?.length ? "group" : void 0,
        "aria-label": details?.length ? detailsLabel : void 0,
        className: cn(
          "inline-flex min-w-0 flex-wrap items-center gap-x-1.5 rounded-sm text-xs font-normal tabular-nums text-muted-foreground",
          className
        ),
        children: [
          live && !has(firstMs) && waitingLabel != null && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx("span", { children: waitingLabel }),
            parts.length > 0 && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\xB7" })
          ] }),
          parts.map((part, i) => /* @__PURE__ */ jsxs(Fragment$1, { children: [
            i > 0 && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\xB7" }),
            /* @__PURE__ */ jsx("span", { className: "whitespace-nowrap", children: part })
          ] }, i))
        ]
      }
    );
    if (!details?.length) return row;
    return /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 200, children: /* @__PURE__ */ jsxs(Tooltip, { children: [
      /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: row }),
      /* @__PURE__ */ jsxs(TooltipContent, { side: "bottom", align: "start", className: "space-y-1 text-xs tabular-nums", children: [
        details.map((d, i) => /* @__PURE__ */ jsxs("div", { className: "flex justify-between gap-6", children: [
          /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: d.label }),
          /* @__PURE__ */ jsx("span", { children: d.value })
        ] }, i)),
        detailsNote != null && /* @__PURE__ */ jsx("div", { className: "text-muted-foreground", children: detailsNote })
      ] })
    ] }) });
  }
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "generation-stats", className: cn("flex flex-wrap items-center gap-1.5", className), children: [
    model ? /* @__PURE__ */ jsx(Badge, { children: model }) : null,
    has(inputTokens) && /* @__PURE__ */ jsxs(Badge, { children: [
      compactNumber(inputTokens),
      " ",
      labels?.inputTokens ?? "in"
    ] }),
    has(promptTokens) && !has(cachedTokens) && /* @__PURE__ */ jsxs(Badge, { children: [
      compactNumber(promptTokens),
      " ",
      labels?.prompt ?? "prompt"
    ] }),
    cacheText && /* @__PURE__ */ jsxs(Badge, { children: [
      cacheText,
      " ",
      labels?.cached ?? "cached"
    ] }),
    out != null && /* @__PURE__ */ jsxs(Badge, { children: [
      estimated ? "~" : "",
      compactNumber(out),
      " ",
      labels?.tokens ?? "tokens"
    ] }),
    speed != null && Number.isFinite(speed) && /* @__PURE__ */ jsxs(Badge, { children: [
      speed.toFixed(1),
      " ",
      labels?.speed ?? "tok/s"
    ] }),
    has(ttftMs) && /* @__PURE__ */ jsxs(Badge, { children: [
      labels?.ttft ?? "TTFT",
      " ",
      ms(ttftMs)
    ] }),
    has(latencyMs) && /* @__PURE__ */ jsx(Badge, { children: ms(latencyMs) }),
    has(firstTokenMs) && /* @__PURE__ */ jsxs(Badge, { children: [
      labels?.firstToken ?? "First token",
      " ",
      ms(firstTokenMs)
    ] }),
    has(costUsd) && /* @__PURE__ */ jsx(Badge, { children: usd(costUsd) })
  ] });
}

export { ChatComposer, ChatMessage, ChatMessageList, ChatSources, ContextCards, GenerationStats, LIVE_READING_INTERVAL_MS, MessageEditButton, MessageEditor, MessageVersions, SourceFavicon, encodeChatId, formatCostUsd, formatTokenCount, getSafeChatHref, getSafeChatImage, nextRevealEnd, siteName, useStreamReveal };
//# sourceMappingURL=chunk-7WL6FS6U.js.map
//# sourceMappingURL=chunk-7WL6FS6U.js.map