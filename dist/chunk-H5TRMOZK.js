"use client";
import { FloatingPanel } from './chunk-ZIQOKLU6.js';
import { cn } from './chunk-HB7CGNBN.js';
import { useRef, useId, useState, useLayoutEffect, useMemo, useCallback, useEffect } from 'react';
import { X, AtSign, Command, ChevronDown, ArrowUp, Square, Check } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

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

export { ChatComposer };
//# sourceMappingURL=chunk-H5TRMOZK.js.map
//# sourceMappingURL=chunk-H5TRMOZK.js.map