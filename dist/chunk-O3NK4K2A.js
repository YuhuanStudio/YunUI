"use client";
import { ChatAttachment } from './chunk-D7FJDJZY.js';
import { mentionInner } from './chunk-P4IFR3WJ.js';
import { sizesItself, fitHeight } from './chunk-Q63IMTIT.js';
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from './chunk-IJGJL7GF.js';
import { fetched } from './chunk-A2RTK36L.js';
import { onDemand } from './chunk-ZKCJNDIN.js';
import { StateMessage } from './chunk-GA6GKSEF.js';
import { Picker } from './chunk-SUWTBE6Q.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { useClientWidth } from './chunk-LELREKYN.js';
import { panelClass, TextAction, IconAction, rowHeadingClass } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import * as React from 'react';
import { useRef, useId, useState, useCallback, useLayoutEffect, useMemo, useEffect } from 'react';
import { Plus, X, AtSign, SquareSlash, Plug, Brain, Mic, ArrowUp, AudioLines, Square, Paperclip } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var extras = /* @__PURE__ */ onDemand(() => import('./parts/chat/composer-extras.js'));
var menus = /* @__PURE__ */ onDemand(() => import('./parts/primitives/dropdown-menu.js'));
var StepSlider = /* @__PURE__ */ fetched(() => import('./parts/primitives/step-slider.js').then((m) => m.StepSlider), /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "h-12" }));
var ConnectorList = /* @__PURE__ */ fetched(
  () => import('./parts/chat/composer-connectors.js').then((m) => m.ComposerConnectorList),
  /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "h-24" })
);
var Mentions = /* @__PURE__ */ fetched(() => import('./parts/chat/composer-mentions.js').then((m) => m.ComposerMentions));
var SendTip = /* @__PURE__ */ React.lazy(() => import('./parts/primitives/picker-tip.js'));
var isConnectorOn = (item) => (item.status ?? "connected") === "connected" && !!item.enabled;
function Fetched({ from, draw }) {
  const part = React.use(from());
  return part ? /* @__PURE__ */ jsx(Fragment, { children: draw(part) }) : null;
}
var fetched2 = (from, fallback, draw) => /* @__PURE__ */ jsx(React.Suspense, { fallback, children: /* @__PURE__ */ jsx(Fetched, { from, draw }) });
var room = (height) => /* @__PURE__ */ jsx("div", { "aria-hidden": true, style: { height } });
var MENU_GAP = 6;
var toolClass = "[&_svg]:size-3.5";
var roundClass = /* @__PURE__ */ cn(toolClass, "size-7 px-0");
function safeId(value) {
  const points = Array.from(value, (character) => character.codePointAt(0)?.toString(16) ?? "0");
  return `id-${points.join("-") || "empty"}`;
}
var SOURCE_TOKEN = /(^|[\s(\u0001\u3000-\u303f\uff01-\uff0f\uff1a-\uff20\uff3b-\uff40\uff5b-\uff65\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Bopomofo}\p{sc=Hangul}])@([^\s,;!?()[\]{}\u0001]*(?: [^\s,;!?()[\]{}@\u0001]*)*)$/u;
var COMMAND_TOKEN = /(^|[\s(])\/([^\s,;!?()[\]{}\u0001]*)$/;
function parseToken(value, caret) {
  const before = value.slice(0, caret);
  const command = COMMAND_TOKEN.exec(before);
  const match = command ?? SOURCE_TOKEN.exec(before);
  if (!match || match[2].startsWith(" ")) return null;
  return {
    kind: command ? "commands" : "sources",
    start: match.index + match[1].length,
    query: match[2].toLowerCase()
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
  if (item.keywords?.some((word) => word.toLowerCase().includes(q))) return 4;
  return kind === "commands" && typeof item.description === "string" && item.description.toLowerCase().includes(q) ? 5 : -1;
}
function matchingItems(items, query, kind) {
  const q = query.toLowerCase();
  if (!q) return [...items];
  return items.map((item, i) => ({ item, i, rank: matchRank(item, q, kind) })).filter((x) => x.rank >= 0).sort((a, b) => a.rank - b.rank || a.i - b.i).map((x) => x.item);
}
function stillNames(items, query) {
  return !(query.endsWith(" ") && items.some((item) => item.label.toLowerCase() === query.trim())) && matchingItems(items, query, "sources").length > 0;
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
  const why = item.disabledReason;
  const about = why ?? item.description;
  const detail = about != null;
  return /* @__PURE__ */ jsxs(
    "button",
    {
      ref,
      type: "button",
      role: "option",
      "data-no-tap-target": "",
      "aria-label": item.label,
      "aria-describedby": detail ? descriptionId : void 0,
      className: cn("dropdown-item w-full gap-2 text-left disabled:cursor-not-allowed disabled:opacity-50", "min-h-8 py-1", chosen && "active", why != null && "cursor-not-allowed text-muted-foreground", className),
      ...props,
      children: [
        markBox && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex size-5 shrink-0 items-center justify-center overflow-hidden text-muted-foreground yunui-fit", children: item.icon }),
        /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2", children: [
          /* @__PURE__ */ jsx("span", { title: item.label, className: "max-w-full truncate", children: item.label }),
          detail && /* @__PURE__ */ jsx("span", { id: descriptionId, className: "line-clamp-2 min-w-0 whitespace-normal text-xs font-normal text-muted-foreground [overflow-wrap:anywhere]", children: about })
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
  sendWhileLoading = false,
  disabled = false,
  keepPickers = false,
  placeholder = "Send a message\u2026",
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
  className
}) {
  const pickersOff = disabled && !keepPickers;
  const textareaRef = useRef(null);
  const rootRef = useRef(null);
  const fileRef = useRef(null);
  const rowRef = useRef(null);
  const leftRef = useRef(null);
  const pendingSelectionRef = useRef(null);
  const idBase = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const sourceListId = `${idBase}-source-listbox`;
  const commandListId = `${idBase}-command-listbox`;
  const [explicitMenu, setExplicitMenu] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inner = mentions?.length ? mentionInner(value, mentions) : null;
  const text = inner?.text ?? value;
  const link = useRef(null);
  const [linked, setLinked] = useState(false);
  const onLink = useCallback((next) => {
    link.current = next;
    setLinked(!!next);
  }, []);
  const [held, setHeld] = useState(null);
  const painted = !!inner && linked && link.current?.paint;
  const [selection, setSelection] = useState(() => ({ start: text.length, end: text.length }));
  useLayoutEffect(() => {
    const pending = pendingSelectionRef.current;
    if (!pending) return;
    if (text === pending.value) {
      textareaRef.current?.setSelectionRange(pending.start, pending.end);
      pendingSelectionRef.current = null;
    } else if (text !== pending.previousValue) {
      pendingSelectionRef.current = null;
    }
  }, [text]);
  const masked = inner?.spans.reduce((all, { start, end }) => all.slice(0, start) + "".repeat(end - start) + all.slice(end), text) ?? text;
  const typed = parseToken(masked, selection.start);
  const token = typed?.kind === "sources" && typed.query.includes(" ") && !stillNames(sourceItems ?? [], typed.query) ? null : typed;
  const tokenMenu = dismissed ? null : token?.kind ?? null;
  const requestedMenu = explicitMenu ?? tokenMenu;
  const hasMenuData = requestedMenu === "sources" ? sourceItems !== void 0 : requestedMenu === "commands" ? commandItems !== void 0 : false;
  const menu = disabled || !hasMenuData ? null : requestedMenu;
  const query = menu && token && token.kind === menu && !explicitMenu ? token.query : "";
  const sourceItemsResolved = sourceItems ?? [];
  const commandItemsResolved = commandItems ?? [];
  const effortLabel = effort?.options.find((option) => option.value === effort.value)?.label;
  const menuLabels = mergeLabels(DEFAULT_MENU_LABELS, labels);
  const choosable = Boolean(onModelChange);
  const modelOptions = useMemo(() => (modelItems ?? []).map(({ id, disabled: off, ...item }) => ({ ...item, value: id, disabled: off || !choosable })), [modelItems, choosable]);
  const found = useMemo(() => {
    if (menu === "sources") return matchingItems(sourceItemsResolved, query, "sources");
    if (menu === "commands") return matchingItems(commandItemsResolved, query, "commands");
    return [];
  }, [menu, query, sourceItemsResolved, commandItemsResolved]);
  const menuItems = useMemo(() => {
    if (menu !== "sources") return found;
    const order = [void 0, .../* @__PURE__ */ new Set([...(sourceGroups ?? []).map((group) => group.id), ...sourceItemsResolved.map((item) => item.group)])];
    return [...found].sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
  }, [menu, found, sourceGroups, sourceItemsResolved]);
  const canChoose = useCallback((item) => {
    if (item.disabled || item.disabledReason != null) return false;
    if (menu === "sources") return !!onSourceToggle || mentions !== void 0;
    return menu === "commands" && (!!onCommandSelect || item.insertText !== void 0);
  }, [menu, onSourceToggle, mentions !== void 0, onCommandSelect]);
  const reachable = useMemo(() => menuItems.filter((item) => item.disabledReason != null || canChoose(item)), [menuItems, canChoose]);
  const typedMenu = menu !== null && !explicitMenu;
  const anyIcon = menuItems.some((entry) => entry.icon != null);
  const best = typedMenu ? Math.max(0, reachable.indexOf(found.find(canChoose) ?? found.find((item) => item.disabledReason != null))) : -1;
  const at = activeIndex < 0 ? best : activeIndex;
  const activeItem = reachable[at];
  const textListId = menu === "sources" ? sourceListId : commandListId;
  const activeTextOptionId = (menu === "sources" || menu === "commands") && activeItem ? `${textListId}-option-${safeId(activeItem.id)}` : void 0;
  const onlyTrigger = !inner && (value.trim() === "@" && sourceItems !== void 0 || value.trim() === "/" && commandItems !== void 0);
  const pastes = longPaste?.items ?? [];
  const canSend = !disabled && !sendDisabled && !onlyTrigger && (allowSendEmpty || value.trim().length > 0 || !!inner || pastes.length > 0);
  const sendButtonLabel = labels?.send ?? sendLabel ?? "Send";
  const stopButtonLabel = labels?.stop ?? stopLabel ?? "Stop";
  const calls = !!onCall && !loading && !canSend && !disabled && value.trim().length === 0;
  const buttonLabel = loading ? stopButtonLabel : calls ? labels?.call ?? "Start a live conversation" : sendButtonLabel;
  const lineHeight = useRef(0);
  const resize = useCallback(() => {
    const el = textareaRef.current;
    if (!el || sizesItself()) return;
    lineHeight.current ||= parseFloat(getComputedStyle(el).lineHeight) || 20;
    const max = lineHeight.current * maxRows;
    fitHeight(el, max);
  }, [maxRows]);
  useEffect(() => {
    resize();
  }, [text, resize]);
  const hasEffort = !!effort && effort.options.length > 1;
  useEffect(() => {
    if (hasEffort) StepSlider.preload();
  }, [hasEffort]);
  useEffect(() => {
    if (connectors) ConnectorList.preload();
  }, [!!connectors]);
  const moveSelection = useCallback((next) => setSelection((current) => current.start === next.start && current.end === next.end ? current : next), []);
  useEffect(() => {
    setSelection((current) => current.start <= text.length && current.end <= text.length ? current : { start: Math.min(current.start, text.length), end: Math.min(current.end, text.length) });
  }, [text]);
  useEffect(() => {
    setActiveIndex(-1);
  }, [menu, query]);
  useEffect(() => {
    if (activeIndex < 0 || !activeTextOptionId) return;
    const row = document.getElementById(activeTextOptionId);
    const list = row?.closest("[role=listbox]");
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
    const closeOutside = (event) => {
      if (!rootRef.current?.contains(event.composedPath()[0] ?? event.target)) {
        setExplicitMenu(null);
        setDismissed(true);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [menu]);
  const commit = (next, caret, inputType, composing) => {
    if (mentions !== void 0 && link.current) return link.current.change(next, caret, inputType, composing);
    if (inner) return null;
    onChange(next);
    return { text: next, caret };
  };
  const place = (next) => {
    setSelection({ start: next.caret, end: next.caret });
    pendingSelectionRef.current = { value: next.text, previousValue: text, start: next.caret, end: next.caret };
    if (next.text === text) {
      textareaRef.current?.setSelectionRange(next.caret, next.caret);
      pendingSelectionRef.current = null;
    }
  };
  const insertAtToken = (kind, insertion, addSourceSpacing = kind === "sources") => {
    const activeToken = token && token.kind === kind ? token : null;
    const before = activeToken ? text.slice(0, activeToken.start) : text.slice(0, selection.start);
    const after = activeToken ? text.slice(tokenEnd(text, activeToken.start, selection.start)) : text.slice(selection.end);
    const separator = addSourceSpacing && !activeToken && before && !/\s$/.test(before) ? " " : "";
    const inserted = addSourceSpacing && insertion && !insertion.endsWith(" ") ? `${insertion} ` : insertion;
    const suffix = addSourceSpacing && inserted.endsWith(" ") && after.startsWith(" ") ? after.slice(1) : after;
    const next = commit(`${before}${separator}${inserted}${suffix}`, before.length + separator.length + inserted.length);
    if (next) place(next);
  };
  const chooseTextItem = (item) => {
    if (item.disabled || item.disabledReason != null) return;
    if (menu === "sources") {
      const selected = selectedSourceIds.includes(item.id);
      if (mentions !== void 0) {
        if (!link.current) return;
        if (!selected) onSourceToggle?.(item.id, true);
        const active = token?.kind === "sources" ? token : null;
        place(link.current.insert(active?.start ?? selection.start, active ? tokenEnd(text, active.start, selection.start) : selection.end, { id: item.id, label: item.label, icon: item.icon }, !active));
      } else {
        if (!onSourceToggle) return;
        onSourceToggle(item.id, !selected);
        insertAtToken("sources", `@${item.label}`);
      }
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
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && reachable.length) {
        e.preventDefault();
        setActiveIndex((current) => {
          const from = current < 0 ? best : current;
          return e.key === "ArrowDown" ? (from + 1) % reachable.length : from < 0 ? reachable.length - 1 : (from + reachable.length - 1) % reachable.length;
        });
        return;
      }
      const written = menu === "commands" && !!query && activeIndex < 0 && activeItem?.insertText?.trim().toLowerCase() === `/${query}`;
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
    } else if (e.key === "ArrowUp" && onEditLast && !disabled && text === "" && !e.shiftKey && !e.altKey && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      onEditLast();
    } else if (
      // at the very start there is no character to delete: the last chip goes, one a press
      e.key === "Backspace" && mentions === void 0 && onSourceToggle && !disabled && selectedSourceIds.length > 0 && !e.repeat && !e.shiftKey && !e.altKey && !e.metaKey && !e.ctrlKey && e.currentTarget.selectionStart === 0 && e.currentTarget.selectionEnd === 0
    ) {
      e.preventDefault();
      onSourceToggle(selectedSourceIds[selectedSourceIds.length - 1], false);
    }
  };
  const [ownDragging, setOwnDragging] = useState(false);
  const dragging = draggingProp ?? ownDragging;
  const dragged = useRef(false);
  const setDragging = (next) => {
    if (dragged.current === next) return;
    dragged.current = next;
    setOwnDragging(next);
    onDraggingChange?.(next);
  };
  const dragDepth = useRef(0);
  const hasFiles = (event) => Boolean(onFiles) && !disabled && Array.from(event.dataTransfer?.types ?? []).includes("Files");
  const onPaste = (event) => {
    const files = Array.from(event.clipboardData?.files ?? []);
    if (disabled) return;
    if (onFiles && files.length > 0) {
      event.preventDefault();
      onFiles(files);
      return;
    }
    const text2 = longPaste ? event.clipboardData?.getData("text/plain") ?? "" : "";
    if (!longPaste || text2.length <= longPaste.over) return;
    event.preventDefault();
    void extras();
    longPaste.onPaste(text2);
  };
  const putBack = (paste) => {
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
  const openMenu = (kind) => {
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
  const hasTools = !!tools?.length;
  const activeTools = tools?.filter((tool) => tool.active) ?? [];
  const hasModes = !!modes && modes.options.length > 1;
  const mode = modes?.options.find((option) => option.value === modes.value);
  const connectorsOn = connectors?.items.filter(isConnectorOn) ?? [];
  const hasControls = activeTools.length > 0 || hasModes || !!connectors;
  const hasMenuButtons = menuButtons && (sourceItems !== void 0 || commandItems !== void 0);
  const maxFold = Number(hasControls) + Number(hasMenuButtons);
  const rowWidth = useClientWidth(rowRef);
  const meterRef = useRef(null);
  const meterWidth = useClientWidth(meterRef, !!meter);
  const foldKey = [rowWidth, meterWidth, activeTools.map((tool) => tool.label).join(), hasTools, mode?.label, !!connectors, Math.min(connectorsOn.length, 4), !!attach, hasMenuButtons, !!meter, !!onVoice].join("|");
  const [folded, setFolded] = useState({ key: "", level: 0 });
  const fold = folded.key === foldKey ? folded.level : 0;
  const toolsFolded = hasControls && fold >= 1;
  const menusFolded = hasMenuButtons && fold >= 1 + Number(hasControls);
  const mayWrap = !!toolbar && fold >= maxFold;
  useLayoutEffect(() => {
    const row = rowRef.current;
    const left = leftRef.current;
    if (!row || !left || !row.clientWidth || fold >= maxFold) return;
    const right = 28 + (meter ? Math.max(28, meterRef.current?.offsetWidth ?? 0) + 4 : 0) + (onVoice ? 32 : 0) + (modelItems ? 150 : 0) + (effort ? 80 : 0);
    if (left.scrollWidth + right + 8 > row.clientWidth) setFolded({ key: foldKey, level: fold + 1 });
  }, [foldKey, fold, maxFold, meter, onVoice, !!modelItems, !!effort, toolbar]);
  useIsomorphicLayoutEffect(() => {
    if (modelAnchorRef) modelAnchorRef.current = rootRef.current?.querySelector("[data-model-trigger]") ?? null;
  });
  const pickFiles = () => fileRef.current?.click();
  const attachLabel = labels?.attach ?? "Add files";
  const plusLabel = attach ? labels?.more ?? "Add files and tools" : labels?.tools ?? "Tools";
  const sourcesButtonLabel = labels?.sourcesButton ?? menuLabels.sources;
  const connectorsLabel = labels?.connectors ?? "Connectors";
  const modesLabel = modes?.label ?? "Permissions";
  const [menuLeft, setMenuLeft] = useState(0);
  const measureOwn = (event) => {
    if (event.currentTarget.contains(event.target)) measure(event.target.closest("button"));
  };
  const measure = (button) => {
    const box = rootRef.current?.getBoundingClientRect();
    if (!box || !button) return;
    const left = button.getBoundingClientRect().left - box.left;
    setMenuLeft(box.width - left >= 320 ? left : 0);
  };
  const [connectorsOpen, setConnectorsOpen] = useState(false);
  const connectorsButton = useRef(null);
  const plusButton = useRef(null);
  const sendButton = useRef(null);
  const [tipWanted, setTipWanted] = useState(false);
  const afterMenu = useRef(null);
  const wantedMenu = useRef(null);
  const focusOwed = useRef(null);
  const modesButton = useRef(null);
  const holdFocus = (which) => (node) => {
    const ref = which === "add" ? plusButton : modesButton;
    ref.current = node;
    if (!node) return;
    if (focusOwed.current === which) {
      focusOwed.current = null;
      node.focus();
    }
    return () => {
      if (document.activeElement === node) focusOwed.current = which;
      ref.current = null;
    };
  };
  const want = (which) => ({
    onPointerDown: (event) => {
      if (event.button === 0) wantedMenu.current = which;
    },
    onKeyDown: (event) => {
      if (event.key === "ArrowDown") wantedMenu.current = which;
    },
    onClick: () => {
      wantedMenu.current = which;
    }
  });
  const loaded = { onPointerDown: void 0, onKeyDown: void 0, onClick: void 0 };
  const modeRows = (M, compact) => modes && /* @__PURE__ */ jsx(M.DropdownMenuRadioGroup, { value: modes.value, onValueChange: modes.onChange, "aria-label": modesLabel, children: modes.options.map((option) => /* @__PURE__ */ jsxs(M.DropdownMenuRadioItem, { value: option.value, "data-lines": !compact && option.description != null ? 2 : void 0, className: "gap-2 [&_svg]:size-3.5", children: [
    option.icon && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("row-glyph flex shrink-0", option.caution && "text-warning"), children: option.icon }),
    /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-col", children: [
      /* @__PURE__ */ jsx("span", { children: option.label }),
      !compact && option.description != null && /* @__PURE__ */ jsx("span", { className: "whitespace-normal text-2xs font-normal text-muted-foreground", children: option.description })
    ] })
  ] }, option.value)) });
  const hasAdded = !!addItems?.length;
  const hasAddMenu = hasTools || hasAdded || toolsFolded || menusFolded;
  const addOff = disabled && !(keepPickers && toolsFolded && hasModes);
  const addTrigger = /* @__PURE__ */ jsx(TextAction, { ref: holdFocus("add"), size: "md", disabled: addOff, "aria-haspopup": "menu", "aria-expanded": false, "aria-label": plusLabel, title: plusLabel, ...want("add"), className: cn(roundClass, "data-[state=open]:bg-selected data-[state=open]:text-foreground", toolsFolded && activeTools.length > 0 && "bg-selected text-foreground"), children: /* @__PURE__ */ jsx(Plus, { "aria-hidden": true }) });
  const addButton = hasAddMenu ? fetched2(menus, addTrigger, (M) => /* @__PURE__ */ jsxs(M.DropdownMenu, { modal: false, defaultOpen: wantedMenu.current === "add", children: [
    /* @__PURE__ */ jsx(M.DropdownMenuTrigger, { asChild: true, children: React.cloneElement(addTrigger, loaded) }),
    /* @__PURE__ */ jsxs(M.DropdownMenuContent, { side: "top", align: "start", sideOffset: MENU_GAP, collisionPadding: 8, className: "min-w-48", onCloseAutoFocus: (event) => {
      const next = afterMenu.current;
      afterMenu.current = null;
      if (next) {
        event.preventDefault();
        next();
      }
    }, children: [
      attach && /* @__PURE__ */ jsxs(M.DropdownMenuItem, { disabled: disabled || !onFiles, onSelect: pickFiles, className: "gap-2 [&_svg]:size-3.5", children: [
        /* @__PURE__ */ jsx(Paperclip, { "aria-hidden": true }),
        attachLabel
      ] }),
      menusFolded && sourceItems !== void 0 && /* @__PURE__ */ jsxs(M.DropdownMenuItem, { disabled, onSelect: () => {
        afterMenu.current = () => {
          measure(plusButton.current);
          openMenu("sources");
        };
      }, className: "gap-2 [&_svg]:size-3.5", children: [
        /* @__PURE__ */ jsx(AtSign, { "aria-hidden": true }),
        sourcesButtonLabel
      ] }),
      menusFolded && commandItems !== void 0 && /* @__PURE__ */ jsxs(M.DropdownMenuItem, { disabled, onSelect: () => {
        afterMenu.current = () => {
          measure(plusButton.current);
          openMenu("commands");
        };
      }, className: "gap-2 [&_svg]:size-3.5", children: [
        /* @__PURE__ */ jsx(SquareSlash, { "aria-hidden": true }),
        menuLabels.commands
      ] }),
      toolsFolded && connectors && /* @__PURE__ */ jsxs(M.DropdownMenuItem, { disabled, onSelect: () => {
        afterMenu.current = () => setConnectorsOpen(true);
      }, className: "gap-2 [&_svg]:size-3.5", children: [
        /* @__PURE__ */ jsx(Plug, { "aria-hidden": true }),
        /* @__PURE__ */ jsx("span", { className: "flex-1", children: connectorsLabel }),
        connectorsOn.length > 0 && /* @__PURE__ */ jsx("span", { className: "text-2xs tabular-nums text-muted-foreground", children: connectorsOn.length })
      ] }),
      hasTools && attach && /* @__PURE__ */ jsx(M.DropdownMenuSeparator, {}),
      tools?.map((tool) => /* @__PURE__ */ jsxs(M.DropdownMenuCheckboxItem, { checked: !!tool.active, disabled: disabled || tool.disabled || !tool.onToggle, onCheckedChange: () => tool.onToggle?.(), "data-lines": tool.description != null ? 2 : void 0, className: cn("gap-2 [&_svg]:size-3.5", tool.active && "active"), children: [
        tool.icon,
        tool.description != null ? /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-col", children: [
          /* @__PURE__ */ jsx("span", { children: tool.label }),
          /* @__PURE__ */ jsx("span", { className: "max-w-64 whitespace-normal text-2xs font-normal text-muted-foreground", children: tool.description })
        ] }) : tool.label
      ] }, tool.id)),
      hasAdded && !disabled && (hasTools || attach) && /* @__PURE__ */ jsx(M.DropdownMenuSeparator, {}),
      addItems?.map((item) => "node" in item ? disabled ? null : /* @__PURE__ */ jsx(React.Fragment, { children: item.node }, item.id) : /* @__PURE__ */ jsxs(M.DropdownMenuItem, { disabled: disabled || item.disabled || !item.onSelect, onSelect: item.onSelect, "data-lines": item.description != null ? 2 : void 0, className: "gap-2 [&_svg]:size-3.5", children: [
        item.icon,
        /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-col", children: [
          /* @__PURE__ */ jsx("span", { children: item.label }),
          item.description != null && /* @__PURE__ */ jsx("span", { className: "max-w-64 whitespace-normal text-2xs font-normal text-muted-foreground", children: item.description })
        ] })
      ] }, item.id)),
      toolsFolded && hasModes && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(M.DropdownMenuSeparator, {}),
        /* @__PURE__ */ jsx(M.DropdownMenuLabel, { children: modesLabel }),
        modeRows(M, true)
      ] })
    ] })
  ] })) : attach ? /* @__PURE__ */ jsx(TextAction, { size: "md", disabled: disabled || !onFiles, "aria-label": attachLabel, title: attachLabel, onClick: pickFiles, className: roundClass, children: /* @__PURE__ */ jsx(Plus, { "aria-hidden": true }) }) : null;
  const modesTrigger = /* @__PURE__ */ jsxs(TextAction, { ref: holdFocus("modes"), size: "md", disabled: pickersOff, "data-yunui": "chat-composer-modes", "aria-haspopup": "menu", "aria-expanded": false, "aria-label": `${modesLabel}: ${mode?.label ?? ""}`, title: modesLabel, ...want("modes"), className: cn(toolClass, "gap-1.5 px-2 data-[state=open]:bg-selected data-[state=open]:text-foreground"), children: [
    mode?.icon && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("flex", mode.caution && "text-warning"), children: mode.icon }),
    /* @__PURE__ */ jsx("span", { children: mode?.label })
  ] });
  const menuRow = (item) => {
    const selected = menu === "sources" && selectedSourceIds.includes(item.id);
    const selectable = canChoose(item);
    const active = activeItem?.id === item.id;
    const explained = item.disabledReason != null;
    return /* @__PURE__ */ jsx(
      MenuRow,
      {
        id: `${textListId}-option-${safeId(item.id)}`,
        item,
        descriptionId: `${textListId}-description-${safeId(item.id)}`,
        markBox: anyIcon,
        chosen: selected,
        tabIndex: -1,
        "aria-selected": selected,
        "aria-disabled": !selectable || void 0,
        "data-highlighted": active ? "" : void 0,
        "data-active": active || void 0,
        disabled: !selectable && !explained || disabled,
        onClick: () => chooseTextItem(item),
        onMouseEnter: () => {
          const index = reachable.findIndex((entry) => entry.id === item.id);
          if (index >= 0) setActiveIndex(index);
        }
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
      onPointerEnter: fetchAhead,
      onFocus: fetchAhead,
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
      className: cn("relative isolate flex w-full min-w-0 flex-col overflow-visible rounded-2xl border border-border bg-card p-2.5 transition-[border-color,box-shadow] duration-(--dur-fast) field-focus-within sm:p-3", pickersOff && "opacity-50", dragging && "border-edge", className),
      children: [
        dragging && /* @__PURE__ */ jsx("div", { role: "status", "data-yunui": "chat-composer-drop", className: "pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-2xl border border-dashed border-edge bg-card text-sm font-medium text-foreground", children: labels?.drop ?? "Drop files to attach" }),
        queue && queue.items.length > 0 && fetched2(extras, room(28 + 28 * Math.min(queue.items.length, 3) + (queue.items.length > 3 ? 24 : 0)), ({ ComposerQueue }) => /* @__PURE__ */ jsx(ComposerQueue, { queue, labels, disabled })),
        quote && fetched2(extras, room(36), ({ ComposerQuote }) => /* @__PURE__ */ jsx(ComposerQuote, { quote, labels, disabled, onRemove: () => {
          quote.onRemove();
          textareaRef.current?.focus();
        } })),
        (sourceChips && selectedSourceIds.length > 0 || attachments || pastes.length > 0) && /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-wrap items-center gap-1.5 px-0.5 pt-0.5", children: [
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
          attachments,
          pastes.length > 0 && fetched2(extras, room(42), ({ ComposerPastes }) => /* @__PURE__ */ jsx(ComposerPastes, { pastes, labels, disabled, removeLabel: menuLabels.removeSource, onPutBack: putBack, onRemove: (id) => {
            longPaste?.onRemove(id);
            textareaRef.current?.focus();
          } }))
        ] }),
        /* @__PURE__ */ jsxs("div", { className: cn("min-w-0 px-0.5 pt-1", mentions !== void 0 && "relative isolate"), children: [
          /* @__PURE__ */ jsx(
            "textarea",
            {
              ref: textareaRef,
              value: held ?? text,
              readOnly: !!inner && !linked,
              onCompositionEnd: held === null ? void 0 : (event) => {
                setHeld(null);
                const next = commit(event.currentTarget.value, event.currentTarget.selectionStart);
                if (next) place(next);
              },
              onChange: (event) => {
                if (pendingSelectionRef.current && event.currentTarget.value !== pendingSelectionRef.current.value) {
                  pendingSelectionRef.current = null;
                }
                moveSelection({ start: event.currentTarget.selectionStart, end: event.currentTarget.selectionEnd });
                const typedText = event.currentTarget.value;
                const { inputType, isComposing } = event.nativeEvent;
                const next = commit(typedText, event.currentTarget.selectionStart, inputType, isComposing);
                setHeld(!next && isComposing ? typedText : null);
                if (next && next.text !== typedText) place(next);
                setDismissed(false);
                setExplicitMenu(null);
              },
              onSelect: (event) => moveSelection({ start: event.currentTarget.selectionStart, end: event.currentTarget.selectionEnd }),
              onKeyDown: handleKeyDown,
              onBlur: (event) => {
                const to = event.relatedTarget;
                if ((menu === "sources" || menu === "commands") && to && !rootRef.current?.contains(to)) {
                  setExplicitMenu(null);
                  setDismissed(true);
                }
              },
              onPaste: onFiles || longPaste ? onPaste : void 0,
              rows: 1,
              disabled,
              placeholder,
              "aria-label": menuLabels.prompt,
              "aria-autocomplete": menu === "sources" || menu === "commands" ? "list" : void 0,
              "aria-controls": menu === "sources" || menu === "commands" ? textListId : void 0,
              "aria-activedescendant": activeTextOptionId,
              style: { ...minRows ? { minHeight: minRows * 20 + 8 } : void 0, fieldSizing: "content", maxHeight: `min(40vh, ${maxRows * 1.25}rem)` },
              className: cn(
                "block w-full max-h-[40vh] resize-none bg-transparent px-0 py-1 text-base leading-5 text-foreground placeholder:text-muted-foreground focus:outline-none md:text-sm",
                !minRows && "min-h-[68px]",
                disabled && keepPickers && "opacity-50",
                minRows === 1 && "placeholder:truncate placeholder-shown:overflow-hidden placeholder-shown:text-ellipsis placeholder-shown:whitespace-nowrap",
                disabled && "cursor-not-allowed",
                painted
              )
            }
          ),
          mentions !== void 0 && /* @__PURE__ */ jsx(Mentions, { field: textareaRef, value, mentions, onChange, onMentionsChange, onLink, held, className: disabled && keepPickers ? "opacity-50" : void 0 })
        ] }),
        /* @__PURE__ */ jsxs("div", { ref: rowRef, onPointerDownCapture: measureOwn, onKeyDownCapture: (event) => {
          if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown" || event.key === "ArrowUp") measureOwn(event);
        }, className: cn("flex items-center justify-between gap-x-2 gap-y-1 px-0.5 pt-1", mayWrap && "flex-wrap"), children: [
          /* @__PURE__ */ jsxs("div", { ref: leftRef, className: cn("flex items-center gap-1", mayWrap ? "min-w-0 flex-wrap" : "shrink-0"), children: [
            addButton,
            hasMenuButtons && !menusFolded && sourceItems !== void 0 && /* @__PURE__ */ jsx(TextAction, { size: "md", disabled, "aria-expanded": menu === "sources", "aria-label": sourcesButtonLabel, title: sourcesButtonLabel, onClick: () => openMenu("sources"), className: cn(roundClass, menu === "sources" && "bg-selected text-foreground"), children: /* @__PURE__ */ jsx(AtSign, { "aria-hidden": true }) }),
            hasMenuButtons && !menusFolded && commandItems !== void 0 && /* @__PURE__ */ jsx(TextAction, { size: "md", disabled, "aria-expanded": menu === "commands", "aria-label": menuLabels.commands, title: menuLabels.commands, onClick: () => openMenu("commands"), className: cn(roundClass, menu === "commands" && "bg-selected text-foreground"), children: /* @__PURE__ */ jsx(SquareSlash, { "aria-hidden": true }) }),
            !toolsFolded && connectors && /* @__PURE__ */ jsxs(TextAction, { ref: connectorsButton, size: "md", disabled, "data-yunui": "chat-composer-connectors-trigger", "aria-haspopup": "dialog", "aria-expanded": connectorsOpen, "aria-label": connectorsOn.length ? `${connectorsLabel}: ${labels?.connectorsOn?.(connectorsOn.length) ?? `${connectorsOn.length} on`}` : connectorsLabel, title: connectorsLabel, onClick: () => setConnectorsOpen((open) => !open), className: cn(connectorsOn.length ? cn(toolClass, "gap-1 bg-muted-soft px-2") : roundClass, connectorsOpen && "bg-selected text-foreground"), children: [
              connectorsOn.length === 0 && /* @__PURE__ */ jsx(Plug, { "aria-hidden": true }),
              connectorsOn.slice(0, 3).map((item) => /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex size-3.5 items-center justify-center yunui-fit", children: item.icon ?? /* @__PURE__ */ jsx(Plug, {}) }, item.id)),
              connectorsOn.length > 3 && /* @__PURE__ */ jsxs("span", { "aria-hidden": true, className: "text-2xs tabular-nums", children: [
                "+",
                connectorsOn.length - 3
              ] })
            ] }),
            !toolsFolded && hasModes && fetched2(menus, modesTrigger, (M) => /* @__PURE__ */ jsxs(M.DropdownMenu, { modal: false, defaultOpen: wantedMenu.current === "modes", children: [
              /* @__PURE__ */ jsx(M.DropdownMenuTrigger, { asChild: true, children: React.cloneElement(modesTrigger, loaded) }),
              /* @__PURE__ */ jsx(M.DropdownMenuContent, { side: "top", align: "start", sideOffset: MENU_GAP, collisionPadding: 8, className: "w-72", children: modeRows(M, false) })
            ] })),
            !toolsFolded && activeTools.map((tool) => /* @__PURE__ */ jsxs(TextAction, { size: "md", disabled: disabled || tool.disabled || !tool.onToggle, "aria-pressed": true, "aria-label": tool.label, title: tool.label, onClick: tool.onToggle, className: cn("group/tool gap-1.5 bg-selected px-2 text-foreground", toolClass), children: [
              /* @__PURE__ */ jsxs("span", { "aria-hidden": true, className: "grid", children: [
                /* @__PURE__ */ jsx("span", { className: "flex [grid-area:1/1] transition-opacity group-hover/tool:opacity-0", children: tool.icon }),
                /* @__PURE__ */ jsx(X, { className: "[grid-area:1/1] opacity-0 transition-opacity group-hover/tool:opacity-100" })
              ] }),
              /* @__PURE__ */ jsx("span", { children: tool.label })
            ] }, tool.id)),
            connectors && /* @__PURE__ */ jsxs(Popover, { open: connectorsOpen, onOpenChange: setConnectorsOpen, children: [
              /* @__PURE__ */ jsx(PopoverAnchor, { virtualRef: toolsFolded ? plusButton : connectorsButton }),
              /* @__PURE__ */ jsx(
                PopoverContent,
                {
                  side: "top",
                  align: "start",
                  sideOffset: MENU_GAP,
                  collisionPadding: 8,
                  "data-yunui": "chat-composer-connectors",
                  "aria-label": connectorsLabel,
                  className: "w-72 p-1",
                  onInteractOutside: (event) => {
                    if (connectorsButton.current?.contains(event.target)) event.preventDefault();
                  },
                  onCloseAutoFocus: (event) => {
                    event.preventDefault();
                    (connectorsButton.current ?? plusButton.current)?.focus();
                  },
                  children: /* @__PURE__ */ jsx(ConnectorList, { connectors, labels })
                }
              )
            ] }),
            toolbar
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "ml-auto flex min-w-0 max-w-full items-center gap-1", children: [
            meter ? /* @__PURE__ */ jsx("span", { ref: meterRef, className: "flex shrink-0 items-center [&>*]:min-w-0", style: rowWidth ? { maxWidth: Math.max(28, rowWidth - 32 * (2 + (onVoice ? 1 : 0) + (effort ? 1 : 0)) - 12) } : void 0, children: meter }) : null,
            modelItems !== void 0 && /* @__PURE__ */ jsx(
              Picker,
              {
                variant: "ghost",
                size: "sm",
                align: "end",
                triggerMark: "model-trigger",
                side: "top",
                dataYunui: "chat-composer-models",
                boundaryRef: rootRef,
                "aria-label": menuLabels.model,
                options: modelOptions,
                value: modelItems.some((item) => item.id === selectedModelId) ? selectedModelId ?? "" : "",
                onChange: (id) => onModelChange?.(id),
                disabled: pickersOff,
                labels: { placeholder: menuLabels.model, search: menuLabels.searchModels, noResults: modelItems.length ? menuLabels.noMatchingModels : menuLabels.noModels },
                footer: modelFooter == null ? void 0 : (
                  // Out to the rows' own edges. The menu closes after the press has reached the host's button: closing on the
                  // way down took the button away before its click. What the press opens still takes the focus.
                  /* @__PURE__ */ jsx("div", { className: "-mx-[calc(var(--row-x)+0.25rem)] -my-2 px-1", onClick: (event) => {
                    if (event.target.closest("button, a")) rootRef.current?.querySelector("[data-model-trigger]")?.click();
                  }, children: modelFooter })
                ),
                className: cn("min-w-0", (menusFolded || toolsFolded) && "[&>button]:gap-1.5 [&>button]:px-2 [&>button>span:first-child:not(:last-of-type)]:hidden [&>button>svg:last-child]:hidden")
              }
            ),
            effort && effort.options.length > 1 && /* @__PURE__ */ jsxs(Popover, { children: [
              /* @__PURE__ */ jsx(PopoverTrigger, { asChild: true, children: /* @__PURE__ */ jsxs(TextAction, { size: "md", disabled: pickersOff, "data-yunui": "chat-composer-effort", "aria-label": `${effort.label ?? "Effort"}: ${effortLabel ?? ""}`, title: effort.label ?? "Effort", className: cn(menusFolded || toolsFolded ? roundClass : "gap-1.5 px-2", "data-[state=open]:bg-selected data-[state=open]:text-foreground"), children: [
                /* @__PURE__ */ jsx(Brain, { "aria-hidden": true }),
                !(menusFolded || toolsFolded) && /* @__PURE__ */ jsx("span", { children: effortLabel })
              ] }) }),
              /* @__PURE__ */ jsx(PopoverContent, { side: "top", align: "end", sideOffset: MENU_GAP, collisionPadding: 8, className: "w-64", children: /* @__PURE__ */ jsx(StepSlider, { label: effort.label ?? "Effort", steps: effort.options, value: effort.value, onValueChange: effort.onChange }) })
            ] }),
            onVoice && /* @__PURE__ */ jsx(TextAction, { size: "md", disabled, "aria-pressed": recording, "aria-label": labels?.voice ?? "Voice input", title: labels?.voice ?? "Voice input", onClick: onVoice, className: recording ? "gap-1.5 bg-selected px-2.5 text-foreground" : roundClass, children: recording ? /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsxs("span", { "aria-hidden": true, className: "yunui-listening flex h-3.5 items-center gap-[2px]", children: [
                /* @__PURE__ */ jsx("i", {}),
                /* @__PURE__ */ jsx("i", {}),
                /* @__PURE__ */ jsx("i", {}),
                /* @__PURE__ */ jsx("i", {})
              ] }),
              labels?.recording ?? "Listening"
            ] }) : /* @__PURE__ */ jsx(Mic, { "aria-hidden": true }) }),
            loading && sendWhileLoading && canSend ? /* @__PURE__ */ jsx("button", { type: "button", "data-yunui": "chat-composer-follow-up", onClick: onSend, "aria-label": sendButtonLabel, title: sendButtonLabel, className: "flex size-7 shrink-0 items-center justify-center rounded-full bg-selected text-foreground focus-ring transition-colors duration-(--dur-fast) hover:bg-hover active:scale-[0.97]", children: /* @__PURE__ */ jsx(ArrowUp, { "aria-hidden": true, className: "h-4 w-4" }) }) : null,
            /* @__PURE__ */ jsxs("span", { className: "relative shrink-0 rounded-full", "data-calls": calls || void 0, children: [
              loading && progress !== void 0 ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, "data-yunui": "chat-composer-progress", className: "yunui-progress-ring", style: { ["--p"]: Math.min(1, Math.max(0, progress)) } }) : null,
              /* @__PURE__ */ jsx(
                "button",
                {
                  ref: sendButton,
                  type: "button",
                  "data-state": loading ? "stop" : calls ? "call" : "send",
                  disabled: loading ? !onStop || disabled : !canSend && !calls,
                  onClick: loading ? onStop : calls ? onCall : () => canSend && onSend(),
                  "aria-label": buttonLabel,
                  className: cn(
                    "flex size-7 items-center justify-center rounded-full focus-ring transition-[background-color,color,opacity,transform] duration-(--dur-base) ease-(--ease-standard) active:scale-[0.97]",
                    loading || canSend || calls ? "bg-primary text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50" : "cursor-not-allowed bg-muted text-muted-foreground"
                  ),
                  children: /* @__PURE__ */ jsxs("span", { "aria-hidden": true, className: "relative grid h-4 w-4 place-items-center", children: [
                    /* @__PURE__ */ jsx(ArrowUp, { className: cn("absolute h-4 w-4 transition-[opacity,transform] duration-(--dur-spring) ease-(--ease-spring)", (loading || calls) && "-translate-y-1.5 scale-50 opacity-0") }),
                    onCall && /* @__PURE__ */ jsx(AudioLines, { className: cn("absolute h-4 w-4 transition-[opacity,transform] duration-(--dur-spring) ease-(--ease-spring)", !calls && "scale-50 opacity-0") }),
                    /* @__PURE__ */ jsx(Square, { className: cn("absolute h-3.5 w-3.5 fill-current transition-[opacity,transform] duration-(--dur-spring) ease-(--ease-spring)", !loading && "scale-50 opacity-0") })
                  ] })
                }
              ),
              tipWanted ? /* @__PURE__ */ jsx(React.Suspense, { fallback: null, children: /* @__PURE__ */ jsx(
                SendTip,
                {
                  anchor: sendButton,
                  open: false,
                  content: /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-2", children: [
                    buttonLabel,
                    !calls && (loading ? labels?.stopShortcut : labels?.sendShortcut ?? "\u21B5") ? /* @__PURE__ */ jsx("kbd", { className: "font-sans text-2xs opacity-70", children: loading ? labels?.stopShortcut : labels?.sendShortcut ?? "\u21B5" }) : null
                  ] })
                }
              ) }) : null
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
        (menu === "sources" || menu === "commands") && /* @__PURE__ */ jsx("div", { id: textListId, "data-yunui": menu === "sources" ? "chat-composer-source-menu" : "chat-composer-command-menu", role: menuItems.length ? "listbox" : "status", "aria-label": menu === "sources" ? menuLabels.sources : menuLabels.commands, className: cn(menuPanelClass, "absolute bottom-full left-0 mb-1.5 max-h-72 w-full max-w-md"), style: explicitMenu && menuLeft ? { left: menuLeft, maxWidth: `min(28rem, calc(100% - ${menuLeft}px))` } : void 0, children: menuItems.length === 0 ? /* @__PURE__ */ jsx(StateMessage, { size: "line", title: menu === "sources" ? query ? menuLabels.noMatchingSources : menuLabels.noSources : query ? menuLabels.noMatchingCommands : menuLabels.noCommands }) : menuItems.map((item, index) => {
          const group = menu === "sources" ? item.group : void 0;
          if (group === void 0) return menuRow(item);
          if (menuItems[index - 1]?.group === group) return null;
          const headingId = `${textListId}-group-${safeId(group)}`;
          return /* @__PURE__ */ jsxs("div", { role: "group", "aria-labelledby": headingId, children: [
            /* @__PURE__ */ jsx("div", { role: "presentation", id: headingId, className: rowHeadingClass, children: sourceGroups?.find((entry) => entry.id === group)?.label ?? group }),
            menuItems.filter((entry) => entry.group === group).map(menuRow)
          ] }, `group-${group}`);
        }) })
      ]
    }
  );
}

export { ChatComposer };
//# sourceMappingURL=chunk-O3NK4K2A.js.map
//# sourceMappingURL=chunk-O3NK4K2A.js.map