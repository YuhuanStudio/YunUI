"use client";
import { mergeLabels } from './chunk-GRUB2GXF.js';
import { cn } from './chunk-VSS7ASN2.js';
import { memo, useState, useId, useRef, useMemo, useCallback, useEffect, useLayoutEffect } from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Check, Pin, ChevronDown, X, Search, Filter } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
var WIDE_PANEL_PX = 340;
var WIDE_TRIGGER_PX = 224;
function useElementWidth(ref) {
  const [width, setWidth] = useState(0);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setWidth(Math.round(el.getBoundingClientRect().width));
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  });
  return width;
}
var rowDomId = (prefix, id) => `${prefix}-opt-${Array.from(id, (char) => char.codePointAt(0).toString(16)).join("-")}`;
var PICKER_CONTENT_STYLE = {
  width: "clamp(18rem, var(--radix-popover-trigger-width), 28rem)",
  maxWidth: "calc(100vw - 1rem)",
  maxHeight: "max(14rem, min(26rem, var(--radix-popover-content-available-height)))"
};
function PickerPanel({
  options,
  selected,
  multi,
  atMax,
  onPick,
  pinned,
  onTogglePin,
  filters,
  labels: L,
  renderHeader,
  renderFooter,
  footer,
  onBackspaceEmpty,
  resetKey,
  onEscape,
  idPrefix,
  dataYunui
}) {
  const listboxId = `${idPrefix}-listbox`;
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const panelRef = useRef(null);
  const [search, setSearch] = useState("");
  const [activeFilters, setActiveFilters] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const panelWidth = useElementWidth(panelRef);
  const wide = panelWidth === 0 || panelWidth >= WIDE_PANEL_PX;
  const domId = useCallback((id) => rowDomId(idPrefix, id), [idPrefix]);
  useEffect(() => {
    setSearch("");
    setActiveFilters([]);
  }, [resetKey]);
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
    const t = setTimeout(() => {
      const first = options.find((o) => selected.has(o.id));
      if (first && listRef.current) {
        listRef.current.querySelector(`[data-model-id="${CSS.escape(first.id)}"]`)?.scrollIntoView({ block: "nearest" });
      }
    }, 50);
    return () => clearTimeout(t);
  }, []);
  const pinnedSet = useMemo(() => new Set(pinned ?? []), [pinned]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const active = filters?.filter((f) => activeFilters.includes(f.key)) ?? [];
    return options.filter((o) => {
      if (q && !`${o.label} ${o.searchText ?? ""} ${o.group}`.toLowerCase().includes(q)) return false;
      return active.every((f) => f.match(o));
    });
  }, [options, search, activeFilters, filters]);
  const { pinnedList, groups } = useMemo(() => {
    const pinnedOut = [];
    const map = /* @__PURE__ */ new Map();
    for (const o of filtered) {
      if (pinnedSet.has(o.id)) {
        pinnedOut.push(o);
        continue;
      }
      let g = map.get(o.group);
      if (!g) {
        g = { key: o.group, label: o.groupLabel ?? o.group, icon: o.groupIcon, options: [] };
        map.set(o.group, g);
      }
      if (o.groupLabel) g.label = o.groupLabel;
      if (o.groupIcon && !g.icon) g.icon = o.groupIcon;
      g.options.push(o);
    }
    return { pinnedList: pinnedOut, groups: [...map.values()] };
  }, [filtered, pinnedSet]);
  const flat = useMemo(() => [...pinnedList, ...groups.flatMap((g) => g.options)], [pinnedList, groups]);
  const navigable = useMemo(
    () => flat.filter((o) => !o.disabled && !(multi && atMax && !selected.has(o.id))),
    [flat, multi, atMax, selected]
  );
  useEffect(() => {
    setActiveIndex(-1);
  }, [search, activeFilters, navigable.length]);
  const activeId = navigable[activeIndex]?.id;
  useEffect(() => {
    if (!activeId || !listRef.current) return;
    listRef.current.querySelector(`[data-model-id="${CSS.escape(activeId)}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);
  const pinFocusRef = useRef(null);
  useEffect(() => {
    const request = pinFocusRef.current;
    if (!request) return;
    if (request.source.isConnected) return;
    pinFocusRef.current = null;
    if (document.activeElement === document.body) {
      listRef.current?.querySelector(`button[data-pin-id="${domId(request.id)}"]`)?.focus();
    }
  }, [pinned, domId]);
  const togglePin = (id, source) => {
    pinFocusRef.current = document.activeElement === source ? { id, source } : null;
    onTogglePin?.(id);
  };
  const move = (to) => {
    if (!navigable.length) return;
    setActiveIndex((i) => to(i, navigable.length));
  };
  const onSearchKeyDown = (e) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        move((i, n) => Math.min(i + 1, n - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        move((i, n) => i < 0 ? n - 1 : Math.max(i - 1, 0));
        break;
      case "PageDown":
        e.preventDefault();
        move((i, n) => Math.min(Math.max(i, 0) + 8, n - 1));
        break;
      case "PageUp":
        e.preventDefault();
        move((i) => Math.max(i - 8, 0));
        break;
      case "Home":
        if (search === "") {
          e.preventDefault();
          move(() => 0);
        }
        break;
      case "End":
        if (search === "") {
          e.preventDefault();
          move((_, n) => n - 1);
        }
        break;
      case "Enter": {
        e.preventDefault();
        const o = navigable[activeIndex] ?? (!multi || search.trim() ? navigable[0] : void 0);
        if (o) onPick(o.id);
        break;
      }
      case " ":
        if (multi && activeIndex >= 0 && search === "") {
          e.preventDefault();
          const o = navigable[activeIndex];
          if (o) onPick(o.id);
        }
        break;
      case "Backspace":
        if (multi && search === "" && onBackspaceEmpty) {
          e.preventDefault();
          onBackspaceEmpty();
        }
        break;
      case "Escape":
        e.preventDefault();
        onEscape();
        break;
    }
  };
  const toggleFilter = (key) => setActiveFilters((p) => p.includes(key) ? p.filter((k) => k !== key) : [...p, key]);
  const hasFilters = !!filters && filters.length > 0;
  const menuFilters = hasFilters;
  const rowProps = (o, isPinned) => ({
    domId: domId(o.id),
    option: o,
    active: o.id === activeId,
    selected: selected.has(o.id),
    blocked: !!multi && !!atMax && !selected.has(o.id),
    multi,
    wide,
    pinned: isPinned,
    isPinnable: !!onTogglePin,
    pinLabel: L.pin,
    unpinLabel: L.unpin,
    pinnedLabel: L.pinned,
    onSelect: () => onPick(o.id),
    onTogglePin: (source) => togglePin(o.id, source)
  });
  const iconBtn = "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return /* @__PURE__ */ jsxs("div", { ref: panelRef, "data-yunui": dataYunui, className: "flex min-h-0 flex-1 flex-col", children: [
    renderHeader && /* @__PURE__ */ jsx("div", { className: "border-b border-border/60 p-2", children: renderHeader() }),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 border-b border-border/60 px-3", children: [
      /* @__PURE__ */ jsx(Search, { size: 15, "aria-hidden": "true", className: "shrink-0 text-muted-foreground" }),
      /* @__PURE__ */ jsx(
        "input",
        {
          ref: inputRef,
          value: search,
          onChange: (e) => setSearch(e.target.value),
          onKeyDown: onSearchKeyDown,
          placeholder: L.search,
          "aria-label": L.search,
          role: "combobox",
          "aria-expanded": "true",
          "aria-haspopup": "listbox",
          "aria-autocomplete": "list",
          "aria-controls": listboxId,
          "aria-activedescendant": activeId != null ? domId(activeId) : void 0,
          autoComplete: "off",
          spellCheck: false,
          className: "h-11 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground md:text-sm"
        }
      ),
      search && /* @__PURE__ */ jsx("button", { type: "button", onClick: () => {
        setSearch("");
        inputRef.current?.focus();
      }, title: L.clearSearch, "aria-label": L.clearSearch, className: iconBtn, children: /* @__PURE__ */ jsx(X, { size: 13, "aria-hidden": "true" }) }),
      menuFilters && /* @__PURE__ */ jsx(FilterMenu, { filters, active: activeFilters, onToggle: toggleFilter, onClear: () => setActiveFilters([]), labels: L })
    ] }),
    menuFilters && activeFilters.length > 0 && /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-1 border-b border-border/60 px-2.5 py-1.5", children: [
      filters.filter((f) => activeFilters.includes(f.key)).map((f) => /* @__PURE__ */ jsx(FilterChip, { filter: f, on: true, onToggle: () => toggleFilter(f.key) }, f.key)),
      /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setActiveFilters([]), className: "ml-auto inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-xs text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring", children: [
        /* @__PURE__ */ jsx(X, { size: 11, "aria-hidden": "true" }),
        L.clearFilters
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { ref: listRef, className: "min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain pb-1", children: [
      /* @__PURE__ */ jsx(
        "div",
        {
          id: listboxId,
          role: "listbox",
          "aria-label": L.placeholder,
          "aria-multiselectable": multi || void 0,
          "aria-owns": flat.length ? flat.map((o) => domId(o.id)).join(" ") : `${listboxId}-empty`
        }
      ),
      pinnedList.length > 0 && /* @__PURE__ */ jsxs("div", { role: "presentation", children: [
        /* @__PURE__ */ jsx(GroupHeader, { icon: /* @__PURE__ */ jsx(Pin, { size: 11, "aria-hidden": "true" }), label: L.pinned, count: pinnedList.length }),
        pinnedList.map((o) => /* @__PURE__ */ jsx(PickerRow, { ...rowProps(o, true) }, o.id))
      ] }),
      groups.map((g) => /* @__PURE__ */ jsxs("div", { role: "presentation", children: [
        /* @__PURE__ */ jsx(GroupHeader, { icon: g.icon, label: g.label, count: g.options.length }),
        g.options.map((o) => /* @__PURE__ */ jsx(PickerRow, { ...rowProps(o, false) }, o.id))
      ] }, g.key)),
      filtered.length === 0 && /* @__PURE__ */ jsxs("div", { id: `${listboxId}-empty`, role: "option", "aria-disabled": "true", "aria-selected": "false", className: "flex flex-col items-center gap-2 px-4 py-9 text-center text-muted-foreground", children: [
        /* @__PURE__ */ jsx(Search, { size: 20, "aria-hidden": "true", className: "opacity-40" }),
        /* @__PURE__ */ jsx("p", { className: "text-sm", children: L.noResults })
      ] })
    ] }),
    renderFooter && filtered.length > 0 && /* @__PURE__ */ jsx("div", { className: "border-t border-border/60 px-3 py-2 text-xs text-muted-foreground", children: renderFooter(filtered.length) }),
    footer ? /* @__PURE__ */ jsxs("div", { "data-yunui": "model-multi-select-footer", className: "flex items-center gap-2 border-t border-border/60 bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground", children: [
      /* @__PURE__ */ jsxs("span", { role: "status", "aria-live": "polite", className: "tabular-nums", children: [
        footer.status,
        /* @__PURE__ */ jsx("span", { className: "sr-only", children: `, ${L.resultCount(filtered.length)}` })
      ] }),
      footer.note && /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate text-warning", children: footer.note }),
      footer.actions && /* @__PURE__ */ jsx("span", { className: "ml-auto flex shrink-0 items-center gap-1", children: footer.actions })
    ] }) : /* @__PURE__ */ jsx("span", { role: "status", "aria-live": "polite", className: "sr-only", children: L.resultCount(filtered.length) })
  ] });
}
function GroupHeader({ icon, label, count }) {
  return /* @__PURE__ */ jsxs("div", { "aria-hidden": "true", className: "sticky top-0 z-10 flex h-7 items-center gap-1.5 bg-popover px-3 text-xs font-medium text-muted-foreground", children: [
    icon && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "inline-flex shrink-0 items-center [&>*]:max-h-3.5 [&>*]:max-w-3.5", children: icon }),
    /* @__PURE__ */ jsx("span", { className: "truncate", children: label }),
    /* @__PURE__ */ jsx("span", { className: "tabular-nums font-normal opacity-70", children: count })
  ] });
}
function FilterChip({ filter, on, onToggle }) {
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      title: filter.title,
      "aria-label": filter.title,
      "aria-pressed": on,
      onClick: onToggle,
      className: cn(
        "inline-flex h-6 shrink-0 items-center gap-1 rounded-md border px-1.5 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
        on ? "border-primary/40 bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
      ),
      children: [
        /* @__PURE__ */ jsx("span", { className: "inline-flex items-center [&>*]:max-h-3.5", children: filter.node }),
        filter.title && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: filter.title })
      ]
    }
  );
}
function FilterMenu({
  filters,
  active,
  onToggle,
  onClear,
  labels: L
}) {
  return /* @__PURE__ */ jsxs(PopoverPrimitive.Root, { children: [
    /* @__PURE__ */ jsx(PopoverPrimitive.Trigger, { asChild: true, children: /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        title: L.filters,
        "aria-label": active.length ? `${L.filters} (${active.length})` : L.filters,
        className: cn(
          "relative inline-flex size-7 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
          active.length ? "text-foreground" : "text-muted-foreground"
        ),
        children: [
          /* @__PURE__ */ jsx(Filter, { size: 14, "aria-hidden": "true" }),
          active.length > 0 && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "absolute -right-0.5 -top-0.5 inline-flex min-w-3.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium leading-3.5 text-primary-foreground tabular-nums", children: active.length })
        ]
      }
    ) }),
    /* @__PURE__ */ jsx(PopoverPrimitive.Portal, { children: /* @__PURE__ */ jsxs(
      PopoverPrimitive.Content,
      {
        align: "end",
        sideOffset: 6,
        collisionPadding: 8,
        "data-yunui": "model-picker-filter-menu",
        className: "yunui-pop-in z-50 w-52 origin-(--radix-popover-content-transform-origin) rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg shadow-black/5 outline-none",
        children: [
          filters.map((f) => {
            const on = active.includes(f.key);
            return /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                "aria-pressed": on,
                onClick: () => onToggle(f.key),
                className: "flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left text-sm outline-none transition-colors hover:bg-foreground/5 focus-visible:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring",
                children: [
                  /* @__PURE__ */ jsx("span", { className: "inline-flex size-4 shrink-0 items-center justify-center [&>*]:max-h-4 [&>*]:max-w-4", children: f.node }),
                  /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: f.title ?? f.key }),
                  on && /* @__PURE__ */ jsx(Check, { size: 14, "aria-hidden": "true", className: "shrink-0 text-primary" })
                ]
              },
              f.key
            );
          }),
          active.length > 0 && /* @__PURE__ */ jsxs("button", { type: "button", onClick: onClear, className: "mt-1 flex h-8 w-full items-center gap-2 rounded-lg border-t border-border/60 px-2 text-left text-xs text-muted-foreground outline-none transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring", children: [
            /* @__PURE__ */ jsx(X, { size: 12, "aria-hidden": "true" }),
            L.clearFilters
          ] })
        ]
      }
    ) })
  ] });
}
var PickerRow = memo(function PickerRow2({
  option,
  selected,
  active,
  blocked,
  multi,
  wide,
  domId,
  pinned,
  isPinnable,
  pinLabel,
  unpinLabel,
  pinnedLabel,
  onSelect,
  onTogglePin
}) {
  const dead = option.disabled || blocked;
  const detail = option.detail != null && option.detail !== false ? /* @__PURE__ */ jsx(
    "div",
    {
      style: wide ? { flexShrink: 4 } : void 0,
      className: cn("min-w-0 truncate font-mono text-xs text-muted-foreground", wide ? "ml-auto max-w-[55%] text-right" : "w-full"),
      children: option.detail
    }
  ) : null;
  const nameLine = /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-1.5", children: [
    /* @__PURE__ */ jsx("span", { className: "truncate text-sm font-medium", children: option.label }),
    option.badges != null && option.badges !== false && /* @__PURE__ */ jsx("span", { className: "inline-flex shrink-0 items-center gap-1 opacity-60", children: option.badges })
  ] });
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-model-id": option.id,
      role: "presentation",
      onClick: dead ? void 0 : onSelect,
      style: { scrollMarginTop: "1.75rem" },
      className: cn(
        "group relative mx-1 flex items-center gap-1 rounded-lg px-2 transition-colors",
        dead ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        selected && "bg-primary/10",
        // Pointer hover and keyboard highlight stay distinct: hover is a light wash,
        // the keyboard row gets a stronger fill plus an inset ring.
        !dead && !active && "hover:bg-foreground/5",
        active && "bg-foreground/10 ring-1 ring-inset ring-ring/60"
      ),
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            id: domId,
            role: "option",
            "aria-selected": selected,
            "aria-description": `${pinned ? `${pinnedLabel}, ` : ""}${option.groupLabel ?? option.group}`,
            "aria-disabled": dead || void 0,
            className: cn("flex min-w-0 flex-1 items-center gap-2.5 py-1.5", wide ? "min-h-8" : "min-h-9"),
            children: [
              option.icon != null && option.icon !== false && /* @__PURE__ */ jsx("span", { className: "inline-flex size-6 shrink-0 items-center justify-center [&>*]:max-h-full [&>*]:max-w-full", children: option.icon }),
              wide ? /* @__PURE__ */ jsxs(Fragment, { children: [
                nameLine,
                detail
              ] }) : /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-col", children: [
                nameLine,
                detail
              ] }),
              option.meta != null && option.meta !== false && /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1 text-xs text-muted-foreground", children: option.meta }),
              /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "inline-flex size-4 shrink-0 items-center justify-center text-primary", children: selected && /* @__PURE__ */ jsx(Check, { size: 15, strokeWidth: 2.5 }) })
            ]
          }
        ),
        isPinnable && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            "data-pin-id": domId,
            "aria-pressed": pinned,
            "aria-describedby": domId,
            "aria-label": pinned ? unpinLabel : pinLabel,
            onClick: (e) => {
              e.stopPropagation();
              onTogglePin(e.currentTarget);
            },
            className: cn(
              "inline-flex size-6 shrink-0 items-center justify-center rounded-md outline-none transition-[color,background-color,opacity] focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring hover:bg-foreground/10 hover:text-foreground",
              pinned ? "text-foreground opacity-100" : "text-muted-foreground opacity-0 group-hover:opacity-100 max-lg:opacity-60"
            ),
            children: /* @__PURE__ */ jsx(Pin, { size: 13, "aria-hidden": "true", className: pinned ? "fill-current" : "" })
          }
        )
      ]
    }
  );
});
function PickerContent({
  align,
  rootRef,
  ariaLabel,
  dataYunui,
  children
}) {
  return /* @__PURE__ */ jsx(PopoverPrimitive.Portal, { children: /* @__PURE__ */ jsx(
    PopoverPrimitive.Content,
    {
      side: "bottom",
      align,
      sideOffset: 6,
      collisionPadding: 8,
      avoidCollisions: false,
      "aria-label": ariaLabel,
      "data-yunui": dataYunui,
      style: PICKER_CONTENT_STYLE,
      onOpenAutoFocus: (e) => e.preventDefault(),
      onInteractOutside: (e) => {
        const t = e.target;
        if (t && rootRef.current?.contains(t)) e.preventDefault();
      },
      className: "yunui-pop-in z-50 flex origin-(--radix-popover-content-transform-origin) flex-col overflow-hidden rounded-xl border border-border bg-popover text-sm text-popover-foreground shadow-lg shadow-black/5 outline-none",
      children
    }
  ) });
}
var DEFAULT_LABELS = {
  placeholder: "Select a model",
  search: "Search models\u2026",
  clearSearch: "Clear",
  clearFilters: "Clear filters",
  all: "All",
  filters: "Filters",
  pinned: "Pinned",
  noResults: "No models found",
  pin: "Pin",
  unpin: "Unpin",
  resultCount: (n) => `${n} results`
};
function ModelSelect({
  options,
  value,
  onChange,
  className,
  labels,
  pinned,
  onTogglePin,
  filters,
  renderFooter,
  renderHeader,
  filterResetKey,
  align = "start"
}) {
  const L = mergeLabels(DEFAULT_LABELS, labels);
  const [open, setOpen] = useState(false);
  const idPrefix = `yunui-ms-${useId()}`;
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const triggerWidth = useElementWidth(rootRef);
  const selected = options.find((o) => o.id === value);
  const selectedSet = useMemo(() => new Set(value ? [value] : []), [value]);
  const pickerLabels = L;
  const pick = (id) => {
    const option = options.find((o) => o.id === id);
    if (!option || option.disabled) return;
    onChange(id);
    setOpen(false);
  };
  const showId = selected?.detail != null && selected.detail !== false && triggerWidth >= WIDE_TRIGGER_PX;
  return (
    // Fixed-width root so the trigger doesn't grow/shrink as the selected
    // label changes; override the width via `className`.
    /* @__PURE__ */ jsx("div", { ref: rootRef, className: cn("relative w-64", className), children: /* @__PURE__ */ jsxs(PopoverPrimitive.Root, { open, onOpenChange: setOpen, children: [
      /* @__PURE__ */ jsx(PopoverPrimitive.Trigger, { asChild: true, children: /* @__PURE__ */ jsxs(
        "button",
        {
          ref: triggerRef,
          type: "button",
          "aria-haspopup": "listbox",
          className: cn(
            "flex h-9 w-full items-center gap-2 rounded-lg border bg-card px-2.5 text-left text-sm outline-none transition-[color,background-color,border-color,box-shadow] duration-(--dur-fast) ease-(--ease-standard) focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            open ? "border-ring/60 ring-2 ring-ring/25" : "border-border hover:border-ring"
          ),
          children: [
            selected ? /* @__PURE__ */ jsxs(Fragment, { children: [
              selected.icon != null && selected.icon !== false && /* @__PURE__ */ jsx("span", { className: "inline-flex size-5 shrink-0 items-center justify-center [&>*]:max-h-full [&>*]:max-w-full", children: selected.icon }),
              /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate font-medium", children: selected.label }),
              showId && /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground", children: selected.detail }),
              !showId && /* @__PURE__ */ jsx("span", { className: "flex-1" })
            ] }) : /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate text-muted-foreground", children: L.placeholder }),
            /* @__PURE__ */ jsx(ChevronDown, { size: 14, "aria-hidden": "true", className: cn("shrink-0 text-muted-foreground transition-transform", open && "rotate-180") })
          ]
        }
      ) }),
      /* @__PURE__ */ jsx(PickerContent, { align, rootRef, ariaLabel: L.placeholder, dataYunui: "model-select-panel", children: /* @__PURE__ */ jsx(
        PickerPanel,
        {
          options,
          selected: selectedSet,
          multi: false,
          onPick: pick,
          pinned,
          onTogglePin,
          filters,
          labels: pickerLabels,
          renderHeader,
          renderFooter,
          resetKey: filterResetKey,
          onEscape: () => setOpen(false),
          idPrefix,
          dataYunui: "model-select-body"
        }
      ) })
    ] }) })
  );
}
var DEFAULT_LABELS2 = {
  placeholder: "Select models",
  search: "Search models\u2026",
  clearSearch: "Clear",
  clearFilters: "Clear filters",
  all: "All",
  filters: "Filters",
  pinned: "Pinned",
  noResults: "No models found",
  pin: "Pin",
  unpin: "Unpin",
  selectedCount: (n) => `${n} selected`,
  clear: "Clear",
  maxReached: "Maximum reached",
  removeChip: (label) => `Remove ${label}`,
  moreCount: (n) => `+${n}`,
  clearAll: "Clear all",
  resultCount: (n) => `${n} results`
};
function ModelMultiSelect({
  options,
  value,
  onChange,
  className,
  labels,
  pinned,
  onTogglePin,
  filters,
  max,
  maxChips = 3,
  renderFooter,
  renderHeader,
  align = "start",
  disabled
}) {
  const L = mergeLabels(DEFAULT_LABELS2, labels);
  const [isOpen, setIsOpen] = useState(false);
  const open = isOpen && !disabled;
  const idPrefix = `yunui-mms-${useId()}`;
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const valueSet = useMemo(() => new Set(value), [value]);
  const atMax = max != null && value.length >= max;
  const byId = useMemo(() => new Map(options.map((o) => [o.id, o])), [options]);
  const toggle = (id) => {
    const option = byId.get(id);
    if (!option || option.disabled) return;
    if (valueSet.has(id)) onChange(value.filter((v) => v !== id));
    else if (!atMax) onChange([...value, id]);
  };
  const remove = (id) => onChange(value.filter((v) => v !== id));
  const shown = value.slice(0, Math.max(0, maxChips));
  const hidden = value.slice(shown.length);
  return /* @__PURE__ */ jsx("div", { ref: rootRef, className: cn("relative w-64", className), children: /* @__PURE__ */ jsxs(PopoverPrimitive.Root, { open, onOpenChange: setIsOpen, children: [
    /* @__PURE__ */ jsx(PopoverPrimitive.Anchor, { asChild: true, children: /* @__PURE__ */ jsxs(
      "div",
      {
        "data-yunui": "model-multi-select-trigger",
        onClick: () => !disabled && setIsOpen((o) => !o),
        className: cn(
          "flex min-h-9 w-full cursor-pointer items-center gap-1 rounded-lg border bg-card py-1 pl-1.5 pr-1 text-sm transition-[color,background-color,border-color,box-shadow] duration-(--dur-fast) ease-(--ease-standard) focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
          open ? "border-ring/60 ring-2 ring-ring/25" : "border-border hover:border-ring",
          disabled && "pointer-events-none cursor-default opacity-60"
        ),
        children: [
          /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-nowrap items-center gap-1 overflow-hidden", children: [
            shown.map((id) => {
              const o = byId.get(id);
              const label = o?.label ?? id;
              return /* @__PURE__ */ jsxs("span", { "data-yunui": "model-multi-select-chip", className: "inline-flex h-6 min-w-0 max-w-full shrink items-center gap-1 rounded-md bg-muted pl-1.5 pr-0.5 text-xs font-medium", children: [
                o?.icon != null && o.icon !== false && /* @__PURE__ */ jsx("span", { className: "inline-flex size-4 shrink-0 items-center justify-center [&>*]:max-h-full [&>*]:max-w-full", children: o.icon }),
                /* @__PURE__ */ jsx("span", { className: "min-w-0 max-w-36 truncate", children: label }),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    disabled,
                    onClick: (e) => {
                      e.stopPropagation();
                      remove(id);
                    },
                    "aria-label": L.removeChip(label),
                    className: "inline-flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    children: /* @__PURE__ */ jsx(X, { size: 11, "aria-hidden": "true" })
                  }
                )
              ] }, id);
            }),
            hidden.length > 0 && /* @__PURE__ */ jsx(
              "span",
              {
                "data-yunui": "model-multi-select-more",
                title: hidden.map((id) => byId.get(id)?.label ?? id).join(", "),
                className: "inline-flex h-6 shrink-0 items-center rounded-md bg-muted px-1.5 text-xs font-medium tabular-nums text-muted-foreground",
                children: L.moreCount(hidden.length)
              }
            ),
            value.length === 0 && /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate px-1 text-muted-foreground", children: L.placeholder })
          ] }),
          value.length > 0 && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              disabled,
              onClick: (e) => {
                e.stopPropagation();
                onChange([]);
              },
              title: L.clearAll,
              "aria-label": L.clearAll,
              className: "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
              children: /* @__PURE__ */ jsx(X, { size: 13, "aria-hidden": "true" })
            }
          ),
          /* @__PURE__ */ jsx(PopoverPrimitive.Trigger, { asChild: true, children: /* @__PURE__ */ jsx(
            "button",
            {
              ref: triggerRef,
              type: "button",
              disabled,
              onClick: (e) => e.stopPropagation(),
              "aria-haspopup": "listbox",
              "aria-label": value.length > 0 ? `${L.placeholder} (${L.selectedCount(value.length)})` : L.placeholder,
              className: "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
              children: /* @__PURE__ */ jsx(ChevronDown, { size: 14, "aria-hidden": "true", className: cn("transition-transform", open && "rotate-180") })
            }
          ) })
        ]
      }
    ) }),
    /* @__PURE__ */ jsx(PickerContent, { align, rootRef, ariaLabel: L.placeholder, dataYunui: "model-multi-select-panel", children: /* @__PURE__ */ jsx(
      PickerPanel,
      {
        options,
        selected: valueSet,
        multi: true,
        atMax,
        onPick: toggle,
        pinned,
        onTogglePin,
        filters,
        labels: L,
        renderHeader,
        renderFooter,
        footer: {
          status: L.selectedCount(value.length),
          note: atMax ? L.maxReached : void 0,
          actions: value.length > 0 ? /* @__PURE__ */ jsx("button", { type: "button", onClick: () => onChange([]), className: "rounded-md px-1.5 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring", children: L.clear }) : void 0
        },
        onBackspaceEmpty: value.length > 0 ? () => onChange(value.slice(0, -1)) : void 0,
        onEscape: () => setIsOpen(false),
        idPrefix,
        dataYunui: "model-multi-select-body"
      }
    ) })
  ] }) });
}

export { ModelMultiSelect, ModelSelect };
//# sourceMappingURL=pickers.js.map
//# sourceMappingURL=pickers.js.map