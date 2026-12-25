"use client";
import { canWindow, useShownBlocks, toBlocks, RowBlock } from './chunk-LTQQXCG3.js';
import { HScrollRow } from './chunk-7WVTP43S.js';
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { useDismissOnOutside } from './chunk-PCTRXDER.js';
import { FloatingPanel } from './chunk-ZIQOKLU6.js';
import { cn } from './chunk-HB7CGNBN.js';
import { memo, useState, useId, useEffect, useRef, useMemo } from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Check, Pin, Search, X, Sparkles, Filter } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function PickerShell({
  options,
  selected,
  multi,
  atMax,
  onPick,
  className,
  labels: L,
  pinned,
  onTogglePin,
  filters,
  renderHeader,
  renderFooter,
  footer,
  filterResetKey,
  align = "start",
  disabled,
  onBackspaceEmpty,
  idPrefix,
  dataYunui,
  renderTrigger
}) {
  const [isOpenState, setIsOpen] = useState(false);
  const isOpen = isOpenState && !disabled;
  const instanceId = useId();
  const listboxId = `${idPrefix}-listbox`;
  const [search, setSearch] = useState("");
  const [activeGroup, setActiveGroup] = useState(null);
  const [activeFilters, setActiveFilters] = useState([]);
  useEffect(() => {
    setSearch("");
    setActiveFilters([]);
    setActiveGroup(null);
  }, [filterResetKey]);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  useEffect(() => {
    if (!isOpen) return;
    const onEscape = (event) => {
      if (event.key !== "Escape" || isComposingKey(event)) return;
      if (event.target?.closest?.("[data-yunui=model-picker-filter-menu]")) return;
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      requestAnimationFrame(() => triggerRef.current?.focus());
    };
    window.addEventListener("keydown", onEscape, true);
    return () => window.removeEventListener("keydown", onEscape, true);
  }, [isOpen]);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const panelRef = useRef(null);
  const pinFocusRef = useRef(null);
  const rowDomId = (id) => `${idPrefix}-${instanceId}-opt-${Array.from(id, (char) => char.codePointAt(0).toString(16)).join("-")}`;
  useEffect(() => {
    const request = pinFocusRef.current;
    if (!request) return;
    if (!isOpen) {
      pinFocusRef.current = null;
      return;
    }
    if (request.source.isConnected) return;
    pinFocusRef.current = null;
    if (document.activeElement === document.body) {
      listRef.current?.querySelector(`button[data-pin-id="${rowDomId(request.id)}"]`)?.focus();
    }
  }, [pinned, isOpen]);
  const togglePin = (id, source) => {
    pinFocusRef.current = document.activeElement === source ? { id, source } : null;
    onTogglePin?.(id);
  };
  const insideRefs = useMemo(() => [panelRef], []);
  const pinnedSet = useMemo(() => new Set(pinned ?? []), [pinned]);
  useDismissOnOutside(isOpen, () => setIsOpen(false), rootRef, { escape: false, extraRefs: insideRefs });
  const firstSelected = useMemo(() => [...selected][0], [selected]);
  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => {
      inputRef.current?.focus();
      if (firstSelected && listRef.current) {
        const el = listRef.current.querySelector(`[data-model-id="${CSS.escape(firstSelected)}"]`);
        el?.scrollIntoView({ block: "nearest" });
      }
    }, 50);
    return () => clearTimeout(t);
  }, [isOpen]);
  const groups = useMemo(() => {
    const counts = /* @__PURE__ */ Object.create(null);
    for (const o of options) counts[o.group] = (counts[o.group] || 0) + 1;
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([g]) => g);
  }, [options]);
  const groupLabel = useMemo(() => {
    const m = /* @__PURE__ */ Object.create(null);
    for (const o of options) if (o.groupLabel) m[o.group] = o.groupLabel;
    return m;
  }, [options]);
  const groupIcon = useMemo(() => {
    const m = /* @__PURE__ */ Object.create(null);
    for (const o of options) if (o.groupIcon && !(o.group in m)) m[o.group] = o.groupIcon;
    return m;
  }, [options]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return options.filter((o) => {
      if (q) {
        const hay = `${o.label} ${o.searchText ?? ""} ${o.group}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (activeGroup && o.group !== activeGroup) return false;
      if (activeFilters.length && filters) {
        const fs = filters.filter((f) => activeFilters.includes(f.key));
        if (!fs.every((f) => f.match(o))) return false;
      }
      return true;
    });
  }, [options, search, activeGroup, activeFilters, filters]);
  const pinnedList = useMemo(() => filtered.filter((o) => pinnedSet.has(o.id)), [filtered, pinnedSet]);
  const grouped = useMemo(() => {
    const acc = /* @__PURE__ */ Object.create(null);
    for (const o of filtered) {
      if (pinnedSet.has(o.id)) continue;
      (acc[o.group] ??= []).push(o);
    }
    return acc;
  }, [filtered, pinnedSet]);
  const onWheel = (e) => {
    const el = e.currentTarget;
    const atTop = el.scrollTop <= 1;
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
    if (atTop && e.deltaY < 0 || atBottom && e.deltaY > 0) e.preventDefault();
  };
  const closeAndRestoreFocus = () => {
    setIsOpen(false);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };
  const flatOptions = useMemo(() => {
    const out = [...pinnedList];
    for (const opts of Object.values(grouped)) out.push(...opts);
    return out;
  }, [pinnedList, grouped]);
  const isBlocked = (o) => !!o.disabled || multi && !!atMax && !selected.has(o.id);
  const enabledOptions = useMemo(
    () => flatOptions.filter((o) => !o.disabled && !(multi && atMax && !selected.has(o.id))),
    [flatOptions, multi, atMax, selected]
  );
  const select = (id) => {
    const option = options.find((item) => item.id === id);
    if (!option || isBlocked(option)) return;
    onPick(id);
    if (!multi) closeAndRestoreFocus();
  };
  const [activeIndex, setActiveIndex] = useState(-1);
  const enabledKey = enabledOptions.map((o) => o.id).join("\0");
  useEffect(() => {
    setActiveIndex(-1);
  }, [isOpen, search, activeGroup, activeFilters, enabledKey]);
  const clearActiveOnPointer = () => setActiveIndex((i) => i === -1 ? i : -1);
  useEffect(() => {
    const id = enabledOptions[activeIndex]?.id;
    if (!isOpen || !id || !listRef.current) return;
    listRef.current.querySelector(`[data-model-id="${CSS.escape(id)}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, isOpen, enabledOptions]);
  const activeId = enabledOptions[activeIndex]?.id;
  const onSearchKeyDown = (e) => {
    if (isComposingKey(e)) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, enabledOptions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => i < 0 ? enabledOptions.length - 1 : Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const o = enabledOptions[activeIndex] ?? enabledOptions[0];
      if (o) select(o.id);
    } else if (e.key === " " && !search && activeIndex >= 0) {
      e.preventDefault();
      const o = enabledOptions[activeIndex];
      if (o) select(o.id);
    } else if (e.key === "Backspace" && !search && onBackspaceEmpty) {
      onBackspaceEmpty();
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeAndRestoreFocus();
    }
  };
  const toggleFilter = (key) => setActiveFilters((p) => p.includes(key) ? p.filter((k) => k !== key) : [...p, key]);
  const hasFilters = !!filters && filters.length > 0;
  const windowed = canWindow(filtered.length);
  const [shownBlocks, setShownBlock] = useShownBlocks();
  const position = useMemo(
    () => windowed ? new Map(flatOptions.map((o, i) => [o.id, i + 1])) : null,
    [windowed, flatOptions]
  );
  const mountedOptions = windowed ? [...pinnedList, ...Object.values(grouped).flatMap((opts) => toBlocks(opts).filter((b) => shownBlocks.has(b[0].id)).flat())] : flatOptions;
  const rowProps = (o, isPinned) => ({
    domId: rowDomId(o.id),
    position: position?.get(o.id),
    total: position ? flatOptions.length : void 0,
    active: o.id === activeId,
    option: o,
    selected: selected.has(o.id),
    blocked: isBlocked(o),
    pinned: isPinned,
    isPinnable: !!onTogglePin,
    pinLabel: L.pin,
    unpinLabel: L.unpin,
    pinnedLabel: L.pinned,
    onSelect: () => select(o.id),
    onTogglePin: (source) => togglePin(o.id, source)
  });
  return (
    // Fixed-width root so the trigger doesn't grow/shrink as the selected
    // label changes; override the width via `className`.
    /* @__PURE__ */ jsxs("div", { ref: rootRef, className: cn("relative w-64", className), children: [
      renderTrigger({ isOpen, setIsOpen, triggerRef, listboxId }),
      isOpen && /* @__PURE__ */ jsxs(
        FloatingPanel,
        {
          ref: panelRef,
          anchorRef: rootRef,
          align: align === "end" ? "end" : "start",
          maxHeightLimit: "min(32rem, calc(100dvh - 7rem))",
          "data-yunui": dataYunui,
          className: "z-50 w-96 max-w-[calc(100vw-1rem)] yunui-pop-in flex flex-col bg-popover border border-border rounded-2xl shadow-lg shadow-black/5 text-popover-foreground overflow-hidden",
          children: [
            renderHeader && /* @__PURE__ */ jsx("div", { className: "p-2.5 border-b border-border/50", children: renderHeader() }),
            /* @__PURE__ */ jsxs("div", { className: "p-2.5 border-b border-border/50 flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsxs("div", { className: "relative flex-1 min-w-0", children: [
                /* @__PURE__ */ jsx(Search, { size: 15, className: "absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" }),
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
                    "aria-expanded": isOpen,
                    "aria-controls": listboxId,
                    "aria-activedescendant": activeId != null ? rowDomId(activeId) : void 0,
                    className: "w-full pl-9 pr-8 py-2 text-base md:text-sm bg-muted/50 border border-transparent rounded-xl outline-none focus:border-ring focus:bg-background transition-colors"
                  }
                ),
                search && /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setSearch(""), title: L.clearSearch, "aria-label": L.clearSearch, className: "absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-0.5 min-w-6 min-h-6 inline-flex items-center justify-center rounded-md hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring", children: /* @__PURE__ */ jsx(X, { size: 13 }) })
              ] }),
              hasFilters && /* @__PURE__ */ jsx(FilterMenu, { filters, active: activeFilters, onToggle: toggleFilter, onClear: () => setActiveFilters([]), labels: L })
            ] }),
            groups.length > 1 && /* @__PURE__ */ jsx("div", { className: "border-b border-border/50", children: /* @__PURE__ */ jsx(HScrollRow, { children: /* @__PURE__ */ jsxs("div", { className: "flex gap-1 px-2.5 pt-2 pb-2.5 w-max", children: [
              /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setActiveGroup(null), "aria-pressed": !activeGroup, className: cn("px-2.5 py-1.5 text-xs rounded-lg font-medium transition-colors whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring", !activeGroup ? "bg-foreground text-background" : "bg-muted text-(--text-secondary) hover:bg-muted/80"), children: [
                L.all,
                " (",
                options.length,
                ")"
              ] }),
              groups.map((g) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setActiveGroup((c) => c === g ? null : g), "aria-pressed": activeGroup === g, className: cn("px-2.5 py-1.5 text-xs rounded-lg font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring", activeGroup === g ? "bg-foreground text-background" : "bg-muted text-(--text-secondary) hover:bg-muted/80"), children: [
                /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "inline-flex", children: groupIcon[g] }),
                groupLabel[g] ?? g
              ] }, g))
            ] }) }) }),
            /* @__PURE__ */ jsxs(
              "div",
              {
                ref: listRef,
                onWheel,
                onMouseMove: clearActiveOnPointer,
                style: windowed ? { overflowAnchor: "none" } : void 0,
                className: "flex-1 min-h-0 max-h-96 overflow-y-auto overscroll-contain",
                children: [
                  /* @__PURE__ */ jsx("div", { id: listboxId, role: "listbox", "aria-multiselectable": multi || void 0, "aria-label": L.placeholder, "aria-owns": flatOptions.length ? mountedOptions.map((option) => rowDomId(option.id)).join(" ") : `${listboxId}-empty` }),
                  pinnedList.length > 0 && /* @__PURE__ */ jsxs("div", { role: "presentation", className: "px-1.5 py-1.5 border-b border-border/40", children: [
                    /* @__PURE__ */ jsxs("div", { "aria-hidden": "true", className: "text-[10px] font-medium text-(--text-secondary) uppercase tracking-wide px-2 mb-1 flex items-center gap-1", children: [
                      /* @__PURE__ */ jsx(Pin, { size: 9 }),
                      " ",
                      L.pinned
                    ] }),
                    pinnedList.map((o) => /* @__PURE__ */ jsx(PickerRow, { ...rowProps(o, true) }, o.id))
                  ] }),
                  /* @__PURE__ */ jsx("div", { role: "presentation", className: "px-1.5 py-1.5", children: Object.entries(grouped).map(([g, opts], groupIndex) => /* @__PURE__ */ jsxs("div", { role: "presentation", className: "mb-3 last:mb-0", children: [
                    /* @__PURE__ */ jsx("div", { "aria-hidden": "true", className: "sticky top-0 z-10 pt-1 pb-1.5", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 rounded-xl bg-muted px-3 py-2", children: [
                      groupIcon[g],
                      /* @__PURE__ */ jsx("span", { className: "text-xs font-semibold text-(--text-secondary)", children: groupLabel[g] ?? g }),
                      /* @__PURE__ */ jsx("span", { className: "ml-auto shrink-0 min-w-5 text-center text-[10px] font-semibold tabular-nums text-(--text-secondary) bg-foreground/10 px-1.5 py-0.5 rounded-md", children: opts.length })
                    ] }) }),
                    windowed ? toBlocks(opts).map((block, index) => /* @__PURE__ */ jsx(
                      RowBlock,
                      {
                        listRef,
                        count: block.length,
                        keep: groupIndex === 0 && index === 0 || block.some((o) => o.id === activeId || o.id === firstSelected),
                        onShown: (shown) => setShownBlock(block[0].id, shown),
                        children: () => block.map((o) => /* @__PURE__ */ jsx(PickerRow, { ...rowProps(o, false) }, o.id))
                      },
                      block[0].id
                    )) : opts.map((o) => /* @__PURE__ */ jsx(PickerRow, { ...rowProps(o, false) }, o.id))
                  ] }, g)) }),
                  filtered.length === 0 && /* @__PURE__ */ jsxs("div", { id: `${listboxId}-empty`, role: "option", "aria-disabled": "true", "aria-selected": "false", className: "py-12 text-center text-muted-foreground", children: [
                    /* @__PURE__ */ jsx(Sparkles, { size: 28, className: "mx-auto mb-3 opacity-40" }),
                    /* @__PURE__ */ jsx("p", { className: "text-sm", children: L.noResults })
                  ] })
                ]
              }
            ),
            renderFooter && filtered.length > 0 && /* @__PURE__ */ jsx("div", { className: "border-t border-border/50 px-3 py-2 bg-muted/30 text-xs text-(--text-secondary)", children: renderFooter(filtered.length) }),
            footer && /* @__PURE__ */ jsxs("div", { "data-yunui": "model-picker-footer", className: "border-t border-border/50 px-3 py-2 bg-muted/30 text-xs text-(--text-secondary) flex items-center gap-2", children: [
              /* @__PURE__ */ jsx("span", { role: "status", className: "tabular-nums", children: footer.status }),
              footer.note && /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: footer.note }),
              /* @__PURE__ */ jsx("span", { className: "ml-auto", children: footer.actions })
            ] })
          ]
        }
      )
    ] })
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
          "relative inline-flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring",
          active.length ? "text-foreground bg-foreground/10" : "text-muted-foreground"
        ),
        children: [
          /* @__PURE__ */ jsx(Filter, { size: 15, "aria-hidden": "true" }),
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
                className: "flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left text-sm outline-none transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
                children: [
                  /* @__PURE__ */ jsx("span", { className: "inline-flex size-4 shrink-0 items-center justify-center [&>*]:max-h-4 [&>*]:max-w-4", children: f.node }),
                  /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: f.title ?? f.key }),
                  on && /* @__PURE__ */ jsx(Check, { size: 14, "aria-hidden": "true", className: "shrink-0 text-primary" })
                ]
              },
              f.key
            );
          }),
          active.length > 0 && /* @__PURE__ */ jsxs("button", { type: "button", onClick: onClear, className: "mt-1 flex h-8 w-full items-center gap-2 rounded-lg border-t border-border/60 px-2 text-left text-xs text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring", children: [
            /* @__PURE__ */ jsx(X, { size: 12, "aria-hidden": "true" }),
            L.clearFilters
          ] })
        ]
      }
    ) })
  ] });
}
var PickerRow = /* @__PURE__ */ memo(function PickerRow2({
  option,
  selected,
  active,
  blocked,
  domId,
  position,
  total,
  pinned,
  isPinnable,
  onSelect,
  onTogglePin,
  pinLabel,
  unpinLabel,
  pinnedLabel
}) {
  const dead = !!option.disabled || blocked;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-model-id": option.id,
      role: "presentation",
      onClick: dead ? void 0 : onSelect,
      className: cn(
        "relative flex items-center gap-3 px-3 py-2.5 rounded-xl group transition-colors",
        dead ? "cursor-default opacity-50" : "cursor-pointer",
        // A clear gray fill on both states (selected solid, hover lighter)
        // — the bar's opacity then tells selected from merely-hovered.
        selected ? "bg-muted" : !dead && "hover:bg-muted",
        // keyboard highlight (arrow-key navigation)
        active && "bg-muted ring-2 ring-ring/40"
      ),
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            id: domId,
            role: "option",
            "aria-selected": selected,
            "aria-posinset": position,
            "aria-setsize": total,
            "aria-description": `${pinned ? `${pinnedLabel}, ` : ""}${option.groupLabel ?? option.group}`,
            "aria-disabled": dead || void 0,
            className: "flex flex-1 min-w-0 items-center gap-3 self-stretch",
            children: [
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: { left: "5px" },
                  className: cn(
                    "absolute top-1/2 w-1 h-6 rounded-full bg-primary transition-[opacity,transform] duration-(--dur-fast) ease-(--ease-standard) -translate-y-1/2",
                    selected ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-1.5 group-hover:opacity-50 group-hover:translate-x-0"
                  )
                }
              ),
              option.icon,
              /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
                  /* @__PURE__ */ jsx("span", { className: "min-w-0 font-medium break-words", children: option.label }),
                  option.badges
                ] }),
                option.detail
              ] }),
              option.meta && /* @__PURE__ */ jsx("div", { className: "flex items-center gap-1 shrink-0", children: option.meta }),
              selected && /* @__PURE__ */ jsx(Check, { size: 14, "aria-hidden": "true", "data-yunui": "model-picker-check", className: "-ml-2 shrink-0 text-foreground" })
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
            onClick: (e) => {
              e.stopPropagation();
              onTogglePin(e.currentTarget);
            },
            className: cn(
              "p-1.5 rounded-md transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) shrink-0 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100 outline-none focus-visible:ring-2 focus-visible:ring-ring",
              pinned ? "text-foreground opacity-100 hover:bg-muted/50" : "text-(--text-secondary) hover:text-foreground hover:bg-muted/50"
            ),
            "aria-label": pinned ? unpinLabel : pinLabel,
            children: /* @__PURE__ */ jsx(Pin, { size: 14, className: pinned ? "fill-current" : "" })
          }
        )
      ]
    }
  );
});

export { PickerShell };
//# sourceMappingURL=chunk-R2F7WRL2.js.map
//# sourceMappingURL=chunk-R2F7WRL2.js.map