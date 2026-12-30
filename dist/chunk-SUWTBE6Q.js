"use client";
import { TagField, TagChip, TagReasons } from './chunk-PNQ2HGK6.js';
import { LIST_SPLIT, takeTags } from './chunk-HI6OCI2Q.js';
import { canWindow, useShownBlocks, toBlocks, RowBlock } from './chunk-N7EHUB5B.js';
import { useFieldControl, FieldContext } from './chunk-L7S3OPDA.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { sameNode } from './chunk-SPWF3RB2.js';
import { SpinnerGlyph } from './chunk-VPG4NJSG.js';
import { FloatingPanel } from './chunk-U766DGQ3.js';
import { useDismissOnOutside, useLayerEscape, useClientWidth } from './chunk-LELREKYN.js';
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { panelClass, IconAction, fieldTriggerClass, searchFieldClass, searchRowClass, TextAction, rowHeadingClass, Chevron } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { lazy, memo, useMemo, useState, useRef, useId, useEffect, useLayoutEffect, useCallback, Suspense } from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Plus, PinOff, Pin, X, Search, ListFilter } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var LABELS = {
  placeholder: "Select\u2026",
  search: "Search\u2026",
  clearSearch: "Clear search",
  filters: "Filters",
  clearFilters: "Clear filters",
  groups: "Source",
  pinned: "Pinned",
  pin: "Pin",
  unpin: "Unpin",
  noResults: "No results",
  selectedCount: (n) => `${n} selected`,
  clear: "Clear",
  clearAll: "Clear all",
  maxReached: "Maximum reached",
  addAnother: "Add another",
  removeChip: (label) => `Remove ${label}`,
  moreCount: (n) => `+${n}`,
  create: (text) => `Use \u201C${text}\u201D`,
  notAllowed: "Not allowed"
};
var PickerTip = /* @__PURE__ */ lazy(() => import('./parts/primitives/picker-tip.js'));
var NONE = [];
var rowDomId = (uid, value) => `${uid}-opt-${Array.from(value, (c) => c.codePointAt(0).toString(16)).join("-")}`;
var focusRing = "focus-ring";
var miniButton = /* @__PURE__ */ cn("inline-flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-hover hover:text-foreground", focusRing);
var pickerPanelClass = /* @__PURE__ */ cn(panelClass, "flex flex-col motion-pop");
function Picker(props) {
  if (props.multiple && props.allowCustom && !props.options.length && !props.onSearch && !props.loading) {
    const { allowCustom, labels, size = "md", disabled = false, clearable = false } = props;
    const L = mergeLabels(LABELS, labels);
    return /* @__PURE__ */ jsx(
      TagField,
      {
        ...props,
        size,
        disabled,
        clearable,
        allow: typeof allowCustom === "function" ? allowCustom : () => true,
        labels: L,
        placeholder: labels?.placeholder ?? "Type and press Enter"
      }
    );
  }
  return /* @__PURE__ */ jsx(ListPicker, { ...props });
}
function ListPicker(props) {
  const {
    options,
    searchable = "auto",
    onSearch,
    searchDebounceMs = 250,
    loading = false,
    onLoadMore,
    hasMore = false,
    allowCustom = false,
    filters,
    pinned,
    onTogglePin,
    header,
    footer,
    resetKey,
    variant = "field",
    size = "md",
    align = "start",
    clearable = false,
    showDescription = false,
    tooltip = false,
    disabled = false,
    labels,
    id,
    className,
    dataYunui = "picker-panel",
    triggerMark,
    boundaryRef,
    side,
    multiple,
    max,
    maxChips = 3,
    allowRepeat = false
  } = props;
  const L = mergeLabels(LABELS, labels);
  const emptyIsOption = !props.multiple && props.value === "" && options.some((o) => o.value === "");
  const values = useMemo(
    () => props.multiple ? props.value : props.value || emptyIsOption ? [props.value] : [],
    [props.multiple, props.value, emptyIsOption]
  );
  const selected = useMemo(() => new Set(values), [values]);
  const atMax = !!multiple && max != null && values.length >= max;
  const remote = !!onSearch;
  const showSearch = remote || !!allowCustom || !!filters?.length || (searchable === "auto" ? options.length > 8 : searchable);
  const [openState, setOpen] = useState(false);
  const isOpen = openState && !disabled;
  const listed = isOpen ? options : NONE;
  const byValue = useMemo(() => new Map((isOpen ? options : options.filter((o) => selected.has(o.value))).map((o) => [o.value, o])), [isOpen, options, selected]);
  const grouped = listed.some((o) => o.group);
  const panelWidth = props.panelWidth ?? (grouped || variant === "ghost" ? "auto" : "anchor");
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState(null);
  const [active, setActive] = useState([]);
  const [cursor, setCursor] = useState(-1);
  const [refused, setRefused] = useState([]);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const ownerRef = useRef(null);
  const rowButtons = !!onTogglePin || allowRepeat;
  const listboxEl = () => (rowButtons ? ownerRef : listRef).current;
  const panelRef = useRef(null);
  const filterRef = useRef(null);
  const insideRefs = useMemo(() => [panelRef, filterRef], []);
  const uid = useId();
  const listId = `${uid}-list`;
  const rowId = (value) => rowDomId(uid, value);
  useEffect(() => {
    setQuery("");
    setActive([]);
    setGroup(null);
  }, [resetKey]);
  const close = (refocus = true) => {
    setOpen(false);
    if (!multiple) setQuery("");
    if (refocus) triggerRef.current?.focus();
  };
  useDismissOnOutside(isOpen, () => close(false), rootRef, { escape: false, extraRefs: insideRefs });
  useLayerEscape(isOpen, () => {
    setOpen(false);
    setQuery("");
    triggerRef.current?.focus();
  }, (e) => !!e.target?.closest?.("[data-yunui=picker-filter-menu]"));
  const onSearchRef = useRef(onSearch);
  onSearchRef.current = onSearch;
  const asked = useRef(false);
  useEffect(() => {
    if (!remote) return;
    if (!asked.current) {
      asked.current = true;
      return;
    }
    const timer = setTimeout(() => onSearchRef.current?.(query), searchDebounceMs);
    return () => clearTimeout(timer);
  }, [query, remote, searchDebounceMs]);
  const groups = useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    for (const o of listed) {
      if (!o.group) continue;
      const g = map.get(o.group) ?? { label: o.groupLabel ?? o.group, icon: void 0, count: 0 };
      g.icon ??= o.groupIcon;
      g.count += 1;
      map.set(o.group, g);
    }
    return map;
  }, [listed]);
  const visible = useMemo(() => {
    const q = remote ? "" : query.trim().toLowerCase();
    const on = filters?.filter((f) => active.includes(f.key)) ?? [];
    return listed.filter((o) => (!q || `${o.label} ${o.value} ${o.searchText ?? ""} ${o.group ?? ""} ${o.groupLabel ?? ""}`.toLowerCase().includes(q)) && (!group || o.group === group) && on.every((f) => f.match(o)));
  }, [listed, query, remote, filters, active, group]);
  const sections = useMemo(() => {
    const pins = new Set(pinned ?? []);
    const top = visible.filter((o) => pins.has(o.value));
    const rest = /* @__PURE__ */ new Map();
    for (const o of visible) {
      if (pins.has(o.value)) continue;
      const key = o.group ?? "";
      const rows = rest.get(key);
      if (rows) rows.push(o);
      else rest.set(key, [o]);
    }
    return { top, rest: [...rest] };
  }, [visible, pinned]);
  const flat = useMemo(() => [...sections.top, ...sections.rest.flatMap(([, rows]) => rows)], [sections]);
  const blocked = (o) => !!o.disabled || atMax && !selected.has(o.value);
  const enabled = flat.filter((o) => !blocked(o));
  const activeValue = enabled[cursor]?.value;
  const typed = query.trim();
  const custom = isOpen && !!allowCustom && !!typed && !options.some((o) => o.value.toLowerCase() === typed.toLowerCase() || o.label.toLowerCase() === typed.toLowerCase()) && (typeof allowCustom !== "function" || allowCustom(typed));
  const typedWrong = custom && props.validate ? props.validate(typed) || "" : "";
  const emit = (next, change) => {
    if (props.multiple) props.onChange(next, change);
    else props.onChange(next[0] ?? "");
  };
  const add = (value) => emit([...values, value], { type: "add", id: value, index: values.length });
  const removeAt = (index) => emit(values.filter((_, i) => i !== index), { type: "remove", id: values[index], index });
  const clearAll = () => emit([], { type: "clear" });
  const pick = (value) => {
    const option = byValue.get(value);
    if (option && blocked(option)) return;
    if (!multiple) {
      emit([value], { type: "add", id: value, index: 0 });
      close();
    } else if (selected.has(value)) {
      const next = values.filter((v) => v !== value);
      emit(next, { type: values.length - next.length > 1 ? "remove-all" : "remove", id: value, index: values.indexOf(value) });
    } else if (!atMax) add(value);
  };
  const enabledKey = enabled.map((o) => o.value).join("\0");
  useEffect(() => {
    if (!isOpen || showSearch) return setCursor(-1);
    const at = enabled.findIndex((o) => selected.has(o.value));
    setCursor(at >= 0 ? at : 0);
  }, [isOpen, query, group, active, enabledKey, showSearch]);
  const firstSelected = values[0];
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      (showSearch ? inputRef.current : listboxEl())?.focus({ preventScroll: true });
      if (firstSelected !== void 0 && !sections.top.length) listRef.current?.querySelector(`[data-model-id="${CSS.escape(firstSelected)}"]`)?.scrollIntoView?.({ block: "nearest" });
    }, 0);
    return () => clearTimeout(timer);
  }, [isOpen]);
  const moved = useRef(false);
  useEffect(() => {
    if (!isOpen) moved.current = false;
  }, [isOpen]);
  useEffect(() => {
    if (!isOpen || !activeValue || sections.top.length && !moved.current) return;
    listRef.current?.querySelector(`[data-model-id="${CSS.escape(activeValue)}"]`)?.scrollIntoView?.({ block: "nearest" });
  }, [activeValue, isOpen]);
  const onKeyDown = (e) => {
    if (disabled || isComposingKey(e)) return;
    const onList = e.target === listboxEl();
    if (!onList && e.target !== inputRef.current && e.target !== triggerRef.current) return;
    const last = enabled.length - 1;
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        moved.current = true;
        return setCursor((i) => Math.min(i + 1, last));
      case "ArrowUp":
        e.preventDefault();
        moved.current = true;
        return setCursor((i) => i < 0 ? last : Math.max(i - 1, 0));
      // In a text box these move the caret, unless a row is already highlighted.
      case "Home":
        if (!showSearch || cursor >= 0) {
          e.preventDefault();
          moved.current = true;
          setCursor(0);
        }
        return;
      case "End":
        if (!showSearch || cursor >= 0) {
          e.preventDefault();
          moved.current = true;
          setCursor(last);
        }
        return;
      case "Enter": {
        e.preventDefault();
        const row2 = enabled[cursor];
        if (row2) pick(row2.value);
        else if (custom && !typedWrong) pick(typed);
        else if (enabled[0]) pick(enabled[0].value);
        return;
      }
      case " ":
        if ((!showSearch || !query) && enabled[cursor]) {
          e.preventDefault();
          pick(enabled[cursor].value);
        }
        return;
      case "Backspace":
        if (multiple && showSearch && !query && values.length) removeAt(values.length - 1);
        return;
      case "Tab":
        if (onList && !e.defaultPrevented && (panelWidth === "anchor" || !panelRef.current?.querySelector("button:not([disabled]):not([tabindex='-1']),input"))) triggerRef.current?.focus();
        if (panelWidth === "anchor") setOpen(false);
    }
  };
  const onPaste = (e) => {
    if (!multiple || !allowCustom) return;
    const split = props.split ?? LIST_SPLIT;
    const text = e.clipboardData.getData("text");
    if (!split || !split.test(text.trim())) return;
    e.preventDefault();
    const named = new Map(options.flatMap((o) => [[o.label.toLowerCase(), o.value], [o.value.toLowerCase(), o.value]]));
    const taken = takeTags(text.split(split).map((part) => named.get(part.trim().toLowerCase()) ?? part).join("\n"), {
      values,
      split: /\n/,
      max,
      full: L.maxReached,
      validate: (value) => {
        if (named.has(value.toLowerCase())) return byValue.get(value)?.disabled ? L.notAllowed : "";
        return typeof allowCustom === "function" && !allowCustom(value) && L.notAllowed || props.validate?.(value);
      }
    });
    if (taken.added.length) emit([...values, ...taken.added], { type: "paste", ids: taken.added, index: values.length });
    setQuery(taken.rest);
    setRefused(taken.refused);
  };
  const pinFocus = useRef(null);
  useEffect(() => {
    const wanted = pinFocus.current;
    if (!wanted || wanted.source.isConnected) return;
    pinFocus.current = null;
    if (document.activeElement === document.body) listRef.current?.querySelector(`button[data-pin-id="${rowId(wanted.value)}"]`)?.focus();
  }, [pinned, isOpen]);
  const windowed = canWindow(visible.length);
  const [shownBlocks, setShownBlock] = useShownBlocks();
  const position = useMemo(() => windowed ? new Map(flat.map((o, i) => [o.value, i + 1])) : null, [windowed, flat]);
  const inDocument = windowed ? [...sections.top, ...sections.rest.flatMap(([, rows]) => toBlocks(rows).filter((b) => shownBlocks.has(b[0].value)).flat())] : flat;
  const addAgain = (value) => {
    if (!atMax) add(value);
  };
  const latest = useRef({ pick, onTogglePin, addAgain });
  useLayoutEffect(() => {
    latest.current = { pick, onTogglePin, addAgain };
  });
  const addRow = useCallback((value) => latest.current.addAgain(value), []);
  const selectRow = useCallback((value) => latest.current.pick(value), []);
  const pinRow = useCallback((value, source) => {
    pinFocus.current = document.activeElement === source ? { value, source } : null;
    latest.current.onTogglePin?.(value);
  }, []);
  const row = (o, isPinned = false) => /* @__PURE__ */ jsx(
    PickerRow,
    {
      option: o,
      domId: rowId(o.value),
      position: position?.get(o.value),
      total: position ? flat.length : void 0,
      selected: selected.has(o.value),
      active: o.value === activeValue,
      disabled: blocked(o),
      onSelect: selectRow,
      onPin: onTogglePin ? pinRow : void 0,
      pinned: isPinned,
      pinLabel: isPinned ? L.unpin : L.pin,
      times: allowRepeat && selected.has(o.value) ? values.filter((v) => v === o.value).length : void 0,
      onAdd: allowRepeat && selected.has(o.value) ? addRow : void 0,
      addLabel: L.addAnother,
      addDisabled: atMax,
      context: [isPinned && L.pinned, o.group && (o.groupLabel ?? o.group)].filter(Boolean).join(", ") || void 0
    },
    o.value
  );
  const filterable = (filters?.length ?? 0) > 0 || groups.size > 1 && options.length > 8;
  const single = multiple ? void 0 : byValue.get(values[0]) ?? (values[0] ? { value: values[0], label: values[0] } : void 0);
  const toggle = () => !disabled && setOpen((o) => !o);
  const canClear = clearable && !!single && single.value !== "";
  const highlightedId = activeValue ? rowId(activeValue) : void 0;
  const control = useFieldControl({ id });
  const inField = control.field;
  const fieldAria = inField ? {
    "aria-labelledby": props["aria-label"] ? void 0 : `${inField.labelId} ${control.id}`,
    "aria-describedby": control.describedBy,
    "aria-invalid": inField.invalid || void 0,
    "aria-required": inField.required || void 0
  } : void 0;
  const triggerId = inField ? control.id : id;
  const triggerAria = {
    ...fieldAria,
    "aria-haspopup": "listbox",
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? listId : void 0
  };
  const field = cn(
    fieldTriggerClass(size, variant, isOpen),
    inField?.invalid && "border border-(--error) hover:border-(--error)",
    disabled && "pointer-events-none opacity-50"
  );
  const listbox = {
    id: listId,
    role: "listbox",
    ...inField && !props["aria-label"] ? { "aria-labelledby": inField.labelId } : { "aria-label": props["aria-label"] ?? L.placeholder },
    "aria-multiselectable": multiple || void 0,
    "aria-activedescendant": showSearch ? void 0 : highlightedId,
    tabIndex: -1,
    "aria-owns": inDocument.length || custom ? [...inDocument.map((o) => rowId(o.value)), ...custom ? [`${uid}-custom`] : []].join(" ") : `${uid}-empty`
  };
  const chevron = /* @__PURE__ */ jsx(Chevron, { open: isOpen });
  const tipText = tooltip === true ? single?.description : tooltip;
  const tip = tooltip === true ? single && /* @__PURE__ */ jsxs(Fragment, { children: [
    single.label,
    single.description != null && /* @__PURE__ */ jsx("span", { className: "block opacity-80", children: single.description })
  ] }) : tooltip;
  const chipsRef = useRef(null);
  const measured = !!multiple && variant === "field";
  const chipRoom = useClientWidth(chipsRef, measured);
  let shownChips = Math.max(0, Math.min(maxChips, values.length));
  const needs = (n) => n * CHIP_FLOOR + Math.max(0, n - 1) * CHIP_GAP + (n < values.length ? CHIP_GAP + MORE_ROOM : 0);
  while (chipRoom > 0 && shownChips > 0 && needs(shownChips) > chipRoom) shownChips -= 1;
  return /* @__PURE__ */ jsxs("div", { ref: rootRef, className: cn("relative", variant === "ghost" ? "w-fit max-w-full" : "w-full", className), onKeyDown, children: [
    multiple ? /* @__PURE__ */ jsxs("div", { "data-yunui": "picker-field", onClick: toggle, className: cn(field, "cursor-pointer gap-1 pr-1.5", values.length > 0 && "pl-1.5", "field-focus-within"), children: [
      /* @__PURE__ */ jsxs("span", { ref: chipsRef, className: "flex min-w-0 flex-1 items-center gap-1 overflow-hidden", children: [
        values.length === 0 && /* @__PURE__ */ jsx("span", { className: "truncate text-muted-foreground", children: L.placeholder }),
        values.slice(0, shownChips).map((value, index) => {
          const o = byValue.get(value);
          const label = o?.label ?? value;
          const nth = allowRepeat ? values.slice(0, index).filter((v) => v === value).length : 0;
          return /* @__PURE__ */ jsx(
            TagChip,
            {
              value,
              label,
              icon: o?.icon && /* @__PURE__ */ jsx(Mark, { children: o.icon }),
              size,
              disabled,
              wrong: !o && props.validate?.(value),
              removeLabel: L.removeChip(nth ? `${label} (${nth + 1})` : label),
              onRemove: () => allowRepeat ? removeAt(index) : emit(values.filter((v) => v !== value), { type: "remove", id: value, index }),
              className: label.length > 10 ? "min-w-24 shrink" : "shrink-0"
            },
            nth ? `${value}\0${nth}` : value
          );
        }),
        values.length > shownChips && /* @__PURE__ */ jsx("span", { title: values.slice(shownChips).map((v) => byValue.get(v)?.label ?? v).join(", "), className: "shrink-0 px-1 text-xs tabular-nums text-muted-foreground", children: L.moreCount(values.length - shownChips) })
      ] }),
      clearable && values.length > 0 && /* @__PURE__ */ jsx(IconAction, { label: L.clearAll, disabled, className: cn(isOpen && "invisible"), onClick: (e) => {
        e.stopPropagation();
        clearAll();
      }, children: /* @__PURE__ */ jsx(X, { size: 13, "aria-hidden": true }) }),
      /* @__PURE__ */ jsx(
        "button",
        {
          ref: triggerRef,
          id: triggerId,
          type: "button",
          disabled,
          onClick: (e) => {
            e.stopPropagation();
            toggle();
          },
          "aria-label": values.length ? `${props["aria-label"] ?? L.placeholder} (${L.selectedCount(values.length)})` : props["aria-label"] ?? L.placeholder,
          ...triggerAria,
          className: cn(miniButton, "hover:bg-transparent"),
          children: chevron
        }
      )
    ] }) : props.trigger ? props.trigger({ ref: (node) => {
      triggerRef.current = node;
    }, open: isOpen, disabled, onClick: toggle, "aria-haspopup": "listbox", "aria-expanded": isOpen, "aria-controls": isOpen ? listId : void 0 }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("button", { ref: triggerRef, id: triggerId, type: "button", disabled, onClick: toggle, "aria-label": props["aria-label"] && (single ? `${props["aria-label"]}: ${single.label}` : props["aria-label"]), ...triggerMark ? { [`data-${triggerMark}`]: "" } : void 0, ...triggerAria, "aria-description": tooltip && typeof tipText === "string" ? tipText : void 0, className: cn(field, focusRing, canClear && "pr-9"), children: [
        single?.icon && /* @__PURE__ */ jsx(Mark, { children: single.icon }),
        showDescription && single?.description != null ? (
          // the name keeps its room; what follows takes what is left and never widens the field (contain)
          /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-1 items-baseline gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "max-w-full shrink-0 truncate font-medium", children: single.label }),
            /* @__PURE__ */ jsx("span", { "data-yunui": "picker-description", className: "min-w-0 flex-1 truncate text-muted-foreground", style: { contain: "inline-size" }, children: single.description })
          ] })
        ) : /* @__PURE__ */ jsx("span", { className: cn("min-w-0 flex-1 truncate", single ? "font-medium" : "text-muted-foreground"), children: single?.label ?? L.placeholder }),
        !canClear && chevron
      ] }),
      tooltip && tip ? /* @__PURE__ */ jsx(Suspense, { fallback: null, children: /* @__PURE__ */ jsx(PickerTip, { anchor: triggerRef, content: tip, open: isOpen }) }) : null,
      canClear && !disabled && /* @__PURE__ */ jsx(IconAction, { label: L.clear, onClick: () => {
        clearAll();
        triggerRef.current?.focus();
      }, className: "absolute right-1.5 top-1/2 -translate-y-1/2", children: /* @__PURE__ */ jsx(X, { size: 13, "aria-hidden": true }) })
    ] }),
    isOpen && /* @__PURE__ */ jsx(FieldContext.Provider, { value: null, children: /* @__PURE__ */ jsxs(
      FloatingPanel,
      {
        ref: panelRef,
        anchorRef: rootRef,
        align,
        boundaryRef,
        side,
        matchWidth: panelWidth === "anchor",
        tabExits: panelWidth === "anchor",
        maxHeightLimit: "min(26rem, calc(100dvh - 5rem))",
        "data-yunui": dataYunui,
        className: cn(pickerPanelClass, panelWidth === "auto" && (grouped ? "w-88 max-w-[calc(100vw-1rem)]" : "w-max min-w-44 max-w-80")),
        children: [
          header != null && /* @__PURE__ */ jsx("div", { className: "shrink-0 p-1.5 pb-0", children: header }),
          showSearch && /* @__PURE__ */ jsxs("div", { className: cn(searchRowClass, "mx-1.5 mt-1.5"), children: [
            /* @__PURE__ */ jsx(Search, { size: 14, "aria-hidden": true, className: "shrink-0 text-muted-foreground" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                ref: inputRef,
                value: query,
                onChange: (e) => {
                  setQuery(e.target.value);
                  if (refused.length) setRefused([]);
                },
                onPaste,
                placeholder: L.search,
                "aria-label": L.search,
                role: "combobox",
                "aria-autocomplete": "list",
                "aria-expanded": true,
                "aria-controls": listId,
                "aria-activedescendant": highlightedId,
                autoComplete: "off",
                spellCheck: false,
                className: searchFieldClass
              }
            ),
            loading ? /* @__PURE__ */ jsx("span", { className: "inline-flex size-6 items-center justify-center text-muted-foreground", children: /* @__PURE__ */ jsx(SpinnerGlyph, { size: 14 }) }) : query && /* @__PURE__ */ jsx(IconAction, { label: L.clearSearch, onClick: () => {
              setQuery("");
              inputRef.current?.focus();
            }, children: /* @__PURE__ */ jsx(X, { size: 13, "aria-hidden": true }) }),
            filterable && /* @__PURE__ */ jsx(
              FilterMenu,
              {
                menuRef: filterRef,
                filters: filters ?? [],
                active,
                onToggle: (key) => setActive((now) => now.includes(key) ? now.filter((k) => k !== key) : [...now, key]),
                groups,
                group,
                onGroup: (key) => setGroup((now) => now === key ? null : key),
                onClear: () => {
                  setActive([]);
                  setGroup(null);
                },
                labels: L
              }
            )
          ] }),
          multiple && allowCustom && /* @__PURE__ */ jsx("div", { className: "shrink-0 px-3 empty:hidden [&:not(:has(p))]:sr-only", children: /* @__PURE__ */ jsx(TagReasons, { id: `${uid}-reasons`, refused }) }),
          /* @__PURE__ */ jsxs(
            "div",
            {
              ref: listRef,
              ...rowButtons ? void 0 : listbox,
              onMouseMove: () => showSearch && setCursor((i) => i === -1 ? i : -1),
              onScroll: (e) => {
                const el = e.currentTarget;
                if (onLoadMore && hasMore && !loading && el.scrollHeight - el.scrollTop - el.clientHeight < 48) onLoadMore();
              },
              style: windowed ? { overflowAnchor: "none" } : void 0,
              className: "yunui-soft-edges min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 py-2 outline-none [scrollbar-width:thin]",
              children: [
                rowButtons && /* @__PURE__ */ jsx("div", { ref: ownerRef, ...listbox, className: "outline-none" }),
                sections.top.length > 0 && /* @__PURE__ */ jsx(Section, { title: L.pinned, still: true, children: sections.top.map((o) => row(o, true)) }),
                sections.rest.map(([key, rows], at) => /* @__PURE__ */ jsx(Section, { title: key && groups.size + (sections.top.length ? 1 : 0) > 1 ? groups.get(key)?.label : void 0, children: windowed ? toBlocks(rows).map((block, index) => /* @__PURE__ */ jsx(
                  RowBlock,
                  {
                    listRef,
                    count: block.length,
                    keep: at === 0 && index === 0 || block.some((o) => o.value === activeValue || o.value === firstSelected),
                    onShown: (shown) => setShownBlock(block[0].value, shown),
                    children: () => block.map((o) => row(o))
                  },
                  block[0].value
                )) : rows.map((o) => row(o)) }, key)),
                custom && /* @__PURE__ */ jsxs("button", { type: "button", role: "option", "aria-selected": "false", "aria-disabled": typedWrong ? true : void 0, id: `${uid}-custom`, onClick: () => !typedWrong && pick(typed), className: cn("dropdown-item min-h-8 w-full gap-2 text-left", "focus-ring-inset"), children: [
                  /* @__PURE__ */ jsx(Mark, { children: /* @__PURE__ */ jsx(Plus, { size: 14, "aria-hidden": true }) }),
                  /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: L.create(typed) }),
                  typedWrong && /* @__PURE__ */ jsx("span", { className: "max-w-1/2 shrink-0 truncate text-xs text-error", children: typedWrong })
                ] }),
                visible.length === 0 && !custom && !loading && /* @__PURE__ */ jsx("div", { id: `${uid}-empty`, role: "option", "aria-disabled": "true", "aria-selected": "false", className: "px-3 py-6 text-center text-ui text-muted-foreground", children: L.noResults }),
                loading && /* @__PURE__ */ jsx("div", { className: "flex justify-center py-3 text-muted-foreground", children: /* @__PURE__ */ jsx(SpinnerGlyph, { size: 14 }) })
              ]
            }
          ),
          typeof footer === "function" ? visible.length > 0 && /* @__PURE__ */ jsx("div", { className: "shrink-0 px-[calc(var(--row-x)+0.25rem)] pb-2.5 pt-0.5 text-xs text-muted-foreground", children: footer(visible.length) }) : footer != null && /* @__PURE__ */ jsx("div", { "data-yunui": "picker-foot", className: "shrink-0 px-[calc(var(--row-x)+0.25rem)] pb-3 pt-1", children: footer }),
          multiple && /* @__PURE__ */ jsxs("div", { "data-yunui": "picker-footer", className: "flex h-9 shrink-0 items-center gap-2 px-[calc(var(--row-x)+0.25rem)] text-xs text-muted-foreground", children: [
            /* @__PURE__ */ jsx("span", { role: "status", className: "tabular-nums", children: L.selectedCount(values.length) }),
            atMax && /* @__PURE__ */ jsx("span", { className: "truncate", children: L.maxReached }),
            values.length > 0 && /* @__PURE__ */ jsx(TextAction, { onClick: clearAll, className: "ml-auto", children: L.clear })
          ] })
        ]
      }
    ) })
  ] });
}
var CHIP_FLOOR = 96;
var CHIP_GAP = 4;
var MORE_ROOM = 24;
function Mark({ children }) {
  return /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "flex size-5 shrink-0 items-center justify-center overflow-hidden text-muted-foreground yunui-fit", children });
}
function Section({ title, still, children }) {
  return /* @__PURE__ */ jsxs("div", { role: "presentation", className: "[&+&]:mt-1", children: [
    title && /* @__PURE__ */ jsx("div", { "aria-hidden": "true", "data-yunui": "picker-heading", className: cn(rowHeadingClass, "bg-popover", !still && "sticky -top-1 z-10"), children: /* @__PURE__ */ jsx("span", { className: "truncate", children: title }) }),
    children
  ] });
}
var PickerRow = /* @__PURE__ */ memo(function PickerRow2({ option, domId, selected, active, disabled, onSelect, onPin, pinned, pinLabel, times, onAdd, addLabel, addDisabled, position, total, context }) {
  const detail = option.description != null && option.description !== false && option.description !== "";
  const marks = option.marks && /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center gap-1 text-muted-foreground [&_*]:text-current [&_svg]:size-3", children: option.marks });
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "presentation",
      "data-model-id": option.value,
      "data-highlighted": active ? "" : void 0,
      "data-lines": detail ? 2 : void 0,
      "data-pinned": onPin && pinned ? "" : void 0,
      onClick: disabled ? void 0 : () => onSelect(option.value),
      className: cn(
        // The bar at the left, its hover and its chosen state are the house menu row's.
        "dropdown-item group/row py-0",
        // the pin row sets its own right side: it widens while the pin is out
        onPin && "yunui-pin-row",
        // the pin's room is kept: making it on hover would slide this button out from under the pointer
        onPin && onAdd && "pr-9!",
        selected && "active",
        disabled ? "pointer-events-none cursor-default opacity-50" : "cursor-pointer"
      ),
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            id: domId,
            role: "option",
            "aria-selected": !!selected,
            "aria-disabled": disabled || void 0,
            "aria-posinset": position,
            "aria-setsize": total,
            "aria-description": context,
            className: cn("flex min-w-0 flex-1 items-center gap-2", detail ? "min-h-11 py-1" : "min-h-8 py-1"),
            children: [
              option.icon && /* @__PURE__ */ jsx(Mark, { children: option.icon }),
              /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 items-center gap-2", children: [
                  /* @__PURE__ */ jsx("span", { title: option.label, className: cn("min-w-0 flex-1 truncate text-ui"), children: option.label }),
                  !detail && marks,
                  times !== void 0 && times > 1 && /* @__PURE__ */ jsxs("span", { className: "shrink-0 text-xs tabular-nums text-soft", children: [
                    "\xD7",
                    times
                  ] }),
                  option.meta != null && option.meta !== false && /* @__PURE__ */ jsx("span", { className: "shrink-0 whitespace-nowrap text-xs font-normal tabular-nums text-soft [&_*]:text-xs", children: option.meta })
                ] }),
                detail && /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 items-center gap-2", children: [
                  /* @__PURE__ */ jsx("span", { className: "flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden whitespace-nowrap text-2xs font-normal text-muted-foreground yunui-meta-line [mask-image:linear-gradient(to_right,#000_calc(100%_-_1rem),transparent)]", children: typeof option.description === "string" ? /* @__PURE__ */ jsx("span", { children: option.description }) : option.description }),
                  marks
                ] })
              ] })
            ]
          }
        ),
        onAdd && /* @__PURE__ */ jsx(
          IconAction,
          {
            label: addLabel ?? "",
            "data-add": "",
            "aria-disabled": addDisabled || void 0,
            "aria-describedby": domId,
            onClick: (e) => {
              e.stopPropagation();
              onAdd(option.value);
            },
            className: "shrink-0 aria-disabled:opacity-40",
            children: /* @__PURE__ */ jsx(Plus, { "aria-hidden": true })
          }
        ),
        onPin && /* @__PURE__ */ jsx(
          IconAction,
          {
            label: pinLabel ?? "",
            "data-pin": "",
            "data-pin-id": domId,
            "aria-pressed": !!pinned,
            "aria-describedby": domId,
            onClick: (e) => {
              e.stopPropagation();
              onPin(option.value, e.currentTarget);
            },
            className: "absolute right-1.5 top-1/2 -translate-y-1/2",
            children: pinned ? /* @__PURE__ */ jsx(PinOff, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Pin, { "aria-hidden": true })
          }
        )
      ]
    }
  );
}, (before, after) => Object.keys(after).every((key) => key === "option" ? sameNode(before.option, after.option) : Object.is(before[key], after[key])) && Object.keys(before).length === Object.keys(after).length);
function FilterMenu({ menuRef, filters, active, onToggle, groups, group, onGroup, onClear, labels: L }) {
  const count = active.length + (group ? 1 : 0);
  const item = (key, on, toggle, text, mark, trailing) => /* @__PURE__ */ jsxs("button", { type: "button", "aria-pressed": on, onClick: toggle, className: cn("dropdown-item h-8 w-full gap-2 text-left", on && "active", "focus-ring-inset"), children: [
    mark && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex size-4 shrink-0 items-center justify-center overflow-hidden [&_*]:text-current", children: mark }),
    /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate [&_svg]:text-current", children: text }),
    trailing
  ] }, key);
  return /* @__PURE__ */ jsxs(PopoverPrimitive.Root, { children: [
    /* @__PURE__ */ jsx(PopoverPrimitive.Trigger, { asChild: true, children: /* @__PURE__ */ jsx(IconAction, { size: "md", label: count ? `${L.filters} (${count})` : L.filters, className: cn(count > 0 && "bg-selected text-foreground"), children: /* @__PURE__ */ jsx(ListFilter, { size: 14, "aria-hidden": true }) }) }),
    /* @__PURE__ */ jsx(PopoverPrimitive.Portal, { children: /* @__PURE__ */ jsxs(PopoverPrimitive.Content, { ref: menuRef, align: "end", sideOffset: 6, collisionPadding: 8, "data-yunui": "picker-filter-menu", className: cn(pickerPanelClass, "max-h-(--radix-popover-content-available-height) w-56 origin-(--radix-popover-content-transform-origin) outline-none"), children: [
      /* @__PURE__ */ jsxs("div", { className: "min-h-0 overflow-y-auto overscroll-contain p-1 [scrollbar-width:thin]", children: [
        filters.map((f) => item(f.key, active.includes(f.key), () => onToggle(f.key), f.title ?? f.node ?? f.key, f.title ? f.node : void 0)),
        groups.size > 1 && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("div", { className: cn(rowHeadingClass, filters.length > 0 && "mt-2"), children: L.groups }),
          [...groups].map(([key, g]) => item(`group:${key}`, group === key, () => onGroup(key), g.label, g.icon, /* @__PURE__ */ jsx("span", { className: "shrink-0 text-2xs tabular-nums text-muted-foreground", children: g.count })))
        ] })
      ] }),
      count > 0 && /* @__PURE__ */ jsx("div", { className: "shrink-0 p-1 pt-0", children: item("clear", false, onClear, L.clearFilters) })
    ] }) })
  ] });
}

export { Picker, PickerRow, rowDomId };
//# sourceMappingURL=chunk-SUWTBE6Q.js.map
//# sourceMappingURL=chunk-SUWTBE6Q.js.map