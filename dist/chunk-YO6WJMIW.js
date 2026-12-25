"use client";
import { Sparkline, monotonePath } from './chunk-AVXIR7ZQ.js';
import { YUNUI_PALETTES } from './chunk-J2FHO24F.js';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent, Tabs, TabsList, TabsTrigger, Spinner, ScrollFade } from './chunk-K5ATTQT7.js';
import { isComposingKey } from './chunk-GSE44BC6.js';
import { useDismissOnOutside, FloatingPanel, usePresence } from './chunk-GXUE57DC.js';
import { useYunUI } from './chunk-GWD5W5F5.js';
import { cn } from './chunk-VSS7ASN2.js';
import * as React7 from 'react';
import { createContext, forwardRef, useState, useEffect, useRef, useMemo, useId, useLayoutEffect, useContext, useCallback } from 'react';
import { ChevronDown, Search, Loader2, X, ArrowRight, AlertTriangle, Info, AlertCircle, CheckCircle2 } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import * as Primitive from '@radix-ui/react-collapsible';
import * as ScrollAreaPrimitive from '@radix-ui/react-scroll-area';
import { flushSync, createPortal } from 'react-dom';
import { Toaster as Toaster$1, toast as toast$1 } from 'sonner';

function CustomSelect({
  options,
  value,
  onChange,
  placeholder,
  searchable = false,
  className = "",
  disabled = false,
  onSearch,
  searchDebounceMs = 250,
  loading = false,
  onLoadMore,
  hasMore = false
}) {
  const t = useYunUI().useT("common.select");
  const resolvedPlaceholder = placeholder || t("placeholder");
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [highlighted, setHighlighted] = useState(-1);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const panelRef = useRef(null);
  const insideRefs = useMemo(() => [panelRef], []);
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;
  const optionId = (i) => `${baseId}-opt-${i}`;
  const remote = typeof onSearch === "function";
  const showSearch = searchable || remote;
  const selectedOption = options.find((o) => o.value === value);
  const filteredOptions = !remote && searchQuery ? options.filter(
    (o) => o.label.toLowerCase().includes(searchQuery.toLowerCase()) || o.value.toLowerCase().includes(searchQuery.toLowerCase())
  ) : options;
  const onSearchRef = useRef(onSearch);
  onSearchRef.current = onSearch;
  const didDebounceMountRef = useRef(false);
  useEffect(() => {
    if (!remote) return;
    if (!didDebounceMountRef.current) {
      didDebounceMountRef.current = true;
      return;
    }
    const id = setTimeout(() => onSearchRef.current?.(searchQuery), searchDebounceMs);
    return () => clearTimeout(id);
  }, [searchQuery, remote, searchDebounceMs]);
  useDismissOnOutside(
    isOpen,
    () => {
      setIsOpen(false);
      setSearchQuery("");
    },
    containerRef,
    { escape: false, extraRefs: insideRefs }
  );
  useEffect(() => {
    if (!isOpen) return;
    if (showSearch && inputRef.current) inputRef.current.focus();
    else triggerRef.current?.focus();
  }, [isOpen, showSearch]);
  useEffect(() => {
    if (isOpen) {
      const sel = filteredOptions.findIndex((o) => o.value === value);
      setHighlighted(sel >= 0 ? sel : 0);
    } else {
      setHighlighted(-1);
    }
  }, [isOpen]);
  useEffect(() => {
    if (highlighted >= filteredOptions.length) setHighlighted(filteredOptions.length - 1);
  }, [filteredOptions.length, highlighted]);
  useEffect(() => {
    if (!isOpen || highlighted < 0 || !listRef.current) return;
    listRef.current.querySelector(`#${CSS.escape(optionId(highlighted))}`)?.scrollIntoView({ block: "nearest" });
  }, [highlighted, isOpen]);
  const open = () => !disabled && setIsOpen(true);
  const close = () => {
    setIsOpen(false);
    setSearchQuery("");
    triggerRef.current?.focus();
  };
  const handleSelect = (optionValue) => {
    onChange(optionValue);
    setIsOpen(false);
    setSearchQuery("");
    triggerRef.current?.focus();
  };
  const handleListScroll = () => {
    if (!onLoadMore || !hasMore || loading) return;
    const el = listRef.current;
    if (el && el.scrollHeight - el.scrollTop - el.clientHeight < 48) onLoadMore();
  };
  const handleKeyDown = (e) => {
    if (disabled || isComposingKey(e)) return;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!isOpen) return open();
        setHighlighted((h) => Math.min(h + 1, filteredOptions.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!isOpen) return open();
        setHighlighted((h) => Math.max(h - 1, 0));
        break;
      case "Home":
        if (isOpen) {
          e.preventDefault();
          setHighlighted(0);
        }
        break;
      case "End":
        if (isOpen) {
          e.preventDefault();
          setHighlighted(filteredOptions.length - 1);
        }
        break;
      case "Enter":
        if (isOpen && filteredOptions[highlighted]) {
          e.preventDefault();
          handleSelect(filteredOptions[highlighted].value);
        } else if (!isOpen) {
          e.preventDefault();
          open();
        }
        break;
      case " ":
        if (!isOpen && !showSearch) {
          e.preventDefault();
          open();
        }
        break;
      case "Escape":
        if (isOpen) {
          e.preventDefault();
          close();
        }
        break;
      case "Tab":
        if (isOpen) setIsOpen(false);
        break;
    }
  };
  return /* @__PURE__ */ jsxs("div", { ref: containerRef, className: `relative ${className}`, onKeyDown: handleKeyDown, children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        ref: triggerRef,
        type: "button",
        onClick: () => !disabled && setIsOpen(!isOpen),
        disabled,
        "aria-haspopup": "listbox",
        "aria-expanded": isOpen,
        "aria-controls": isOpen ? listboxId : void 0,
        "aria-activedescendant": isOpen && !searchable && highlighted >= 0 ? optionId(highlighted) : void 0,
        className: `
                    w-full flex items-center justify-between gap-2 px-3 py-2
                    rounded-xl border border-(--border-default) bg-(--bg-elevated)
                    hover:border-(--border-strong) hover:bg-(--bg-hover)
                    transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) text-sm
                    ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                    ${isOpen ? "border-primary ring-2 ring-primary/20" : ""}
                `,
        children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 flex-1 min-w-0", children: [
            selectedOption?.icon && /* @__PURE__ */ jsx("span", { className: "shrink-0", children: selectedOption.icon }),
            /* @__PURE__ */ jsx("span", { className: `truncate ${!selectedOption ? "text-muted-foreground" : ""}`, children: selectedOption ? selectedOption.label : resolvedPlaceholder })
          ] }),
          /* @__PURE__ */ jsx(
            ChevronDown,
            {
              size: 16,
              className: `shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`
            }
          )
        ]
      }
    ),
    isOpen && /* @__PURE__ */ jsxs(
      FloatingPanel,
      {
        ref: panelRef,
        anchorRef: containerRef,
        matchWidth: true,
        tabExits: true,
        className: `
                    z-50
                    rounded-2xl border border-border
                    bg-popover text-popover-foreground
                    shadow-lg shadow-black/5
                    max-h-64 overflow-hidden flex flex-col
                    motion-pop
                `,
        children: [
          showSearch && /* @__PURE__ */ jsx("div", { className: "px-2.5 pb-2 pt-1.5 border-b border-(--border-subtle)", children: /* @__PURE__ */ jsxs("div", { className: "relative", children: [
            /* @__PURE__ */ jsx(Search, { size: 14, className: "absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                ref: inputRef,
                type: "text",
                role: "combobox",
                "aria-expanded": isOpen,
                "aria-controls": listboxId,
                "aria-activedescendant": highlighted >= 0 ? optionId(highlighted) : void 0,
                "aria-autocomplete": "list",
                value: searchQuery,
                onChange: (e) => setSearchQuery(e.target.value),
                placeholder: t("search"),
                "aria-label": t("search"),
                className: "w-full pl-9 pr-8 py-1.5 text-base md:text-sm rounded-lg\n                                        bg-(--bg-muted) border border-transparent\n                                        focus:border-primary focus:outline-none focus:bg-(--bg-elevated) transition-colors"
              }
            ),
            loading ? /* @__PURE__ */ jsx(
              Loader2,
              {
                size: 14,
                "aria-hidden": true,
                className: "absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground animate-spin"
              }
            ) : searchQuery && /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setSearchQuery(""),
                "aria-label": t("clearSearch"),
                className: "absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded-md hover:bg-(--bg-hover)",
                title: t("clearSearch"),
                children: /* @__PURE__ */ jsx(X, { size: 12 })
              }
            )
          ] }) }),
          /* @__PURE__ */ jsxs(
            "div",
            {
              ref: listRef,
              role: "listbox",
              id: listboxId,
              onScroll: handleListScroll,
              className: "flex-1 min-h-0 max-h-52 overflow-y-auto overscroll-contain p-1",
              children: [
                filteredOptions.length === 0 ? loading ? /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center px-3 py-3 text-muted-foreground", children: /* @__PURE__ */ jsx(Loader2, { size: 16, "aria-hidden": true, className: "animate-spin" }) }) : /* @__PURE__ */ jsx("div", { className: "px-3 py-2 text-sm text-muted-foreground text-center whitespace-nowrap", children: t("noOptions") }) : filteredOptions.map((option, i) => {
                  const isSelected = option.value === value;
                  const isHigh = i === highlighted;
                  return /* @__PURE__ */ jsxs(
                    "button",
                    {
                      id: optionId(i),
                      type: "button",
                      role: "option",
                      "aria-selected": isSelected,
                      "data-highlighted": isHigh ? "" : void 0,
                      onClick: () => handleSelect(option.value),
                      onMouseEnter: () => setHighlighted(i),
                      className: `dropdown-item w-full text-left outline-none ${isSelected ? "active" : ""}`,
                      children: [
                        option.icon && /* @__PURE__ */ jsx("span", { className: "shrink-0 w-5 h-5 flex items-center justify-center", children: option.icon }),
                        /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
                          /* @__PURE__ */ jsx("div", { className: "truncate", children: option.label }),
                          option.description && /* @__PURE__ */ jsx("div", { className: "text-xs font-normal text-muted-foreground truncate", children: option.description })
                        ] })
                      ]
                    },
                    option.value
                  );
                }),
                loading && filteredOptions.length > 0 && /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center py-2 text-muted-foreground", children: /* @__PURE__ */ jsx(Loader2, { size: 16, "aria-hidden": true, className: "animate-spin" }) })
              ]
            }
          )
        ]
      }
    )
  ] });
}

// src/lib/balanced-breaks.ts
function balancedBreaks(widths, maxWidth, spacing, balanced) {
  const pack = (perLine) => {
    const lines = [];
    let current = [];
    let width = 0;
    for (let index = 0; index < widths.length; index += 1) {
      const advance = current.length === 0 ? widths[index] : widths[index] + spacing;
      const full = perLine !== null && current.length >= perLine;
      if (current.length > 0 && (full || width + advance > maxWidth)) {
        lines.push(current);
        current = [index];
        width = widths[index];
        continue;
      }
      current.push(index);
      width += advance;
    }
    if (current.length > 0) lines.push(current);
    return lines;
  };
  const greedy = pack(null);
  if (!balanced || greedy.length <= 1) return greedy;
  const even = pack(Math.ceil(widths.length / greedy.length));
  return even.length <= greedy.length ? even : greedy;
}
var GAP = 4;
function SegmentedSelect({
  options,
  value,
  onChange,
  className,
  disabled = false,
  wrap = false,
  fill = false
}) {
  const balance = wrap || fill;
  const containerRef = useRef(null);
  const measureRef = useRef(null);
  const [lines, setLines] = useState(null);
  const signature = options.map((opt) => `${String(opt.value)}\0${opt.label}`).join("");
  useLayoutEffect(() => {
    if (!balance) return;
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) return;
    const compute = () => {
      const available = container.getBoundingClientRect().width;
      const widths = Array.from(measure.children, (child) => child.getBoundingClientRect().width);
      if (!(available > 0) || widths.some((w) => !(w > 0))) {
        setLines(null);
        return;
      }
      const next = balancedBreaks(widths, available, GAP, true);
      setLines((prev) => prev && JSON.stringify(prev) === JSON.stringify(next) ? prev : next);
    };
    compute();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", compute);
      return () => window.removeEventListener("resize", compute);
    }
    const observer = new ResizeObserver(compute);
    observer.observe(container);
    return () => observer.disconnect();
  }, [balance, signature]);
  const renderOption = (opt, shared) => {
    const Icon = opt.icon;
    return /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        onClick: () => !disabled && onChange(opt.value),
        disabled,
        "aria-pressed": value === opt.value,
        title: opt.desc,
        className: cn(
          "inline-flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium border border-border rounded-lg whitespace-nowrap transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) ease cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
          value === opt.value ? (
            // Same language as .btn-primary: a full-strength foreground outline. The
            // previous accent-subtle fill matched the unselected muted fill in every
            // theme (identical in light), so the current choice was invisible.
            "text-foreground border-foreground bg-foreground/[0.06] shadow-xs hover:bg-foreground/10"
          ) : "text-muted-foreground border-(--border-default) bg-muted/50 hover:text-foreground hover:border-(--border-strong) hover:bg-muted",
          disabled && "opacity-50 cursor-not-allowed pointer-events-none",
          shared && "min-w-0"
        ),
        children: [
          Icon && /* @__PURE__ */ jsx(Icon, { size: 14 }),
          opt.label
        ]
      },
      String(opt.value)
    );
  };
  if (!balance) {
    return /* @__PURE__ */ jsx("div", { className: cn("flex gap-1 flex-wrap", className), children: options.map((opt) => renderOption(opt)) });
  }
  const ghost = /* @__PURE__ */ jsx(
    "div",
    {
      ref: measureRef,
      "aria-hidden": "true",
      "data-yunui": "segmented-measure",
      className: "pointer-events-none invisible absolute left-0 top-0 flex h-0 overflow-hidden",
      children: options.map((opt) => {
        const Icon = opt.icon;
        return /* @__PURE__ */ jsxs(
          "span",
          {
            className: "inline-flex shrink-0 items-center justify-center gap-2 border px-3 py-1.5 text-xs font-medium whitespace-nowrap",
            children: [
              Icon && /* @__PURE__ */ jsx(Icon, { size: 14 }),
              opt.label
            ]
          },
          String(opt.value)
        );
      })
    }
  );
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: containerRef,
      "data-yunui": "segmented-select",
      "data-layout": fill ? "fill" : "wrap",
      className: cn("relative flex flex-col gap-1.5", className),
      children: [
        ghost,
        (lines ?? [options.map((_, i) => i)]).map((line) => /* @__PURE__ */ jsx(
          "div",
          {
            "data-line": "",
            className: cn(lines === null ? "flex flex-wrap gap-1" : fill ? "grid gap-1" : "flex gap-1"),
            style: lines !== null && fill ? { gridTemplateColumns: `repeat(${line.length}, minmax(0, 1fr))` } : void 0,
            children: line.map((i) => renderOption(options[i], fill))
          },
          line.join("-")
        ))
      ]
    }
  );
}
function SegmentedMultiSelect({
  options,
  value,
  onChange,
  label,
  className,
  disabled = false
}) {
  return /* @__PURE__ */ jsx("div", { role: "group", "aria-label": label, className: cn("flex gap-1 flex-wrap", className), children: options.map((opt) => {
    const on = value.includes(opt.value);
    return /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        onClick: () => !disabled && onChange(on ? value.filter((v) => v !== opt.value) : [...value, opt.value]),
        disabled,
        "aria-pressed": on,
        title: opt.desc,
        className: cn(
          "inline-flex min-w-9 items-center justify-center gap-2 px-2.5 py-1.5 text-xs font-medium border rounded-lg whitespace-nowrap transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
          on ? "text-foreground border-foreground bg-foreground/[0.06] shadow-xs hover:bg-foreground/10" : "text-muted-foreground border-(--border-default) bg-muted/50 hover:text-foreground hover:border-(--border-strong) hover:bg-muted",
          disabled && "opacity-50 cursor-not-allowed pointer-events-none"
        ),
        children: [
          opt.icon && /* @__PURE__ */ jsx(opt.icon, { size: 14 }),
          opt.label
        ]
      },
      String(opt.value)
    );
  }) });
}
var Toolbar = React7.forwardRef(
  ({ label, variant = "floating", orientation = "horizontal", className, onKeyDown, children, ...props }, ref) => {
    const onKey = (e) => {
      onKeyDown?.(e);
      if (e.defaultPrevented) return;
      const next = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
      const prev = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";
      if (![next, prev, "Home", "End"].includes(e.key)) return;
      const items = Array.from(
        e.currentTarget.querySelectorAll("button:not([disabled]), [role=button]:not([aria-disabled=true]), a[href]")
      );
      const at = items.indexOf(document.activeElement);
      if (at < 0) return;
      e.preventDefault();
      const to = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : (at + (e.key === next ? 1 : -1) + items.length) % items.length;
      items[to]?.focus();
    };
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref,
        role: "toolbar",
        "aria-label": label,
        "aria-orientation": orientation,
        onKeyDown: onKey,
        className: cn(
          "flex items-center gap-0.5",
          orientation === "vertical" && "flex-col",
          // 4px + 36px items + 4px = 44px: the house control height for floating bars
          variant === "floating" && "h-11 rounded-full border border-border bg-background/80 px-1 shadow-md backdrop-blur-xl",
          variant === "floating" && orientation === "vertical" && "h-auto w-11 px-0 py-1",
          className
        ),
        ...props,
        children
      }
    );
  }
);
Toolbar.displayName = "Toolbar";
var ToolbarItem = React7.forwardRef(
  ({ icon, label, showLabel = false, pressed, emphasis = false, tooltipSide = "top", className, type, children, ...props }, ref) => {
    const button = /* @__PURE__ */ jsxs(
      "button",
      {
        ref,
        type: type ?? "button",
        "aria-label": showLabel ? void 0 : label,
        "aria-pressed": pressed,
        className: cn(
          "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full text-sm font-medium whitespace-nowrap outline-none transition-colors duration-(--dur-fast) ease-(--ease-standard)",
          "focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
          showLabel || children ? "px-3.5" : "w-9",
          emphasis ? "bg-foreground text-background hover:bg-foreground/90" : pressed ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
          "[&_svg]:size-[18px] [&_svg]:shrink-0",
          className
        ),
        ...props,
        children: [
          icon,
          showLabel && /* @__PURE__ */ jsx("span", { children: label }),
          children
        ]
      }
    );
    if (showLabel || children) return button;
    return /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 300, children: /* @__PURE__ */ jsxs(Tooltip, { children: [
      /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: button }),
      /* @__PURE__ */ jsx(TooltipContent, { side: tooltipSide, children: label })
    ] }) });
  }
);
ToolbarItem.displayName = "ToolbarItem";
var ChoiceCard = React7.forwardRef(
  ({ selected = false, media, title, description, className, type, ...props }, ref) => /* @__PURE__ */ jsxs(
    "button",
    {
      ref,
      type: type ?? "button",
      "aria-pressed": selected,
      className: cn(
        "card card-interactive group block h-full w-full overflow-hidden p-0 text-left outline-none",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        selected && "border-foreground",
        className
      ),
      ...props,
      children: [
        media != null && /* @__PURE__ */ jsx("span", { className: "block overflow-hidden bg-muted/50 [&>img]:block [&>img]:w-full", children: media }),
        /* @__PURE__ */ jsxs("span", { className: "block px-3 py-2", children: [
          /* @__PURE__ */ jsx("span", { className: "line-clamp-2 text-sm font-medium text-foreground", children: title }),
          description != null && /* @__PURE__ */ jsx("span", { className: "mt-0.5 line-clamp-2 text-xs text-muted-foreground", children: description })
        ] })
      ]
    }
  )
);
ChoiceCard.displayName = "ChoiceCard";
function PaletteSwatches({ value, onChange, palettes = YUNUI_PALETTES, label, names, size = "md", className }) {
  const refs = React7.useRef([]);
  const current = Math.max(0, palettes.findIndex((p) => p === value));
  const move = (to) => {
    const i = (to + palettes.length) % palettes.length;
    onChange(palettes[i]);
    refs.current[i]?.focus();
  };
  return /* @__PURE__ */ jsx("div", { role: "radiogroup", "aria-label": label, className: cn("flex flex-wrap gap-2", className), children: palettes.map((p, i) => {
    const on = p === value;
    return /* @__PURE__ */ jsx(
      "button",
      {
        ref: (el) => {
          refs.current[i] = el;
        },
        type: "button",
        role: "radio",
        "aria-checked": on,
        "aria-label": names?.[p] ?? p,
        title: names?.[p] ?? p,
        tabIndex: i === current ? 0 : -1,
        onClick: () => onChange(p),
        onKeyDown: (e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowDown") e.preventDefault(), move(i + 1);
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") e.preventDefault(), move(i - 1);
        },
        className: cn(
          "shrink-0 rounded-full border-2 transition-transform duration-(--dur-fast) ease-(--ease-standard) outline-none hover:scale-110",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          size === "sm" ? "size-5" : "size-6",
          on ? "scale-110 border-foreground" : "border-border"
        ),
        style: { background: `var(--scheme-${p}-600)` }
      },
      p
    );
  }) });
}
function SegmentedTray({
  options,
  value,
  onChange,
  className,
  "aria-label": ariaLabel,
  fillOnPhone = false
}) {
  return /* @__PURE__ */ jsx(Tabs, { value, onValueChange: (v) => onChange(v), className: cn(fillOnPhone && "max-sm:w-full", className), children: /* @__PURE__ */ jsx(
    TabsList,
    {
      indicator: true,
      "aria-label": ariaLabel,
      "data-yunui": "segmented-tray",
      className: cn("h-8 flex-wrap gap-0.5 rounded-lg bg-(--tray-track,var(--bg-elevated)) p-0.5 max-sm:h-10", fillOnPhone && "max-sm:w-full"),
      children: options.map(({ value: v, label, icon: Icon }) => /* @__PURE__ */ jsxs(
        TabsTrigger,
        {
          value: v,
          "aria-controls": void 0,
          className: cn(
            "h-7 gap-1.5 rounded-md px-2.5 py-0 text-xs max-sm:h-9",
            fillOnPhone && "max-sm:flex-1",
            "data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none",
            "data-[state=inactive]:text-muted-foreground"
          ),
          children: [
            Icon && /* @__PURE__ */ jsx(Icon, { size: 13 }),
            label
          ]
        },
        v
      ))
    }
  ) });
}

// src/live/hug-core.ts
var WidthRatchet = class {
  current = null;
  below = false;
  since = 0;
  peak = 0;
  hold;
  shrunkAt = -Infinity;
  holdMs;
  tol;
  /** Room smaller than this is not given back: sub-pixel and font-load noise, not a digit. */
  shrinkTol;
  constructor(holdMs = 6e3, tol = 0.5, shrinkTol = tol) {
    this.holdMs = holdMs;
    this.hold = holdMs;
    this.tol = tol;
    this.shrinkTol = shrinkTol;
  }
  get width() {
    return this.current;
  }
  /** Feed the content's natural width; returns the width the box should have now. */
  observe(natural, now) {
    if (this.current == null || natural > this.current + this.tol) {
      if (this.current != null) {
        const since = now - this.shrunkAt;
        if (since < this.hold)
          this.hold = Math.min(this.hold * 2, this.holdMs * 8);
        else if (since > this.hold * 4) this.hold = this.holdMs;
      }
      this.current = natural;
      this.below = false;
      return natural;
    }
    if (natural >= this.current - this.shrinkTol) {
      this.below = false;
      return this.current;
    }
    if (!this.below) {
      this.below = true;
      this.since = now;
      this.peak = natural;
    } else this.peak = Math.max(this.peak, natural);
    return this.settle(now);
  }
  /** Apply a pending shrink whose hold has run out; returns the width to use. */
  settle(now) {
    if (this.current != null && this.below && now - this.since >= this.hold) {
      this.current = this.peak;
      this.shrunkAt = now;
      this.below = false;
    }
    return this.current ?? 0;
  }
  /** Milliseconds until a pending shrink is due, or null when nothing is waiting. */
  dueIn(now) {
    return this.below ? Math.max(0, this.since + this.hold - now) : null;
  }
};
var Hugged = createContext(false);
function HugWidth({ children, holdMs = 6e3, align, className }) {
  const nested = useContext(Hugged);
  const outer = useRef(null);
  const inner = useRef(null);
  useLayoutEffect(() => {
    const box = outer.current;
    const content = inner.current;
    if (nested || !box || !content || typeof ResizeObserver === "undefined") return;
    const ratchet = new WidthRatchet(holdMs, 0.5, 1.5);
    let timer = null;
    const apply = (w) => {
      box.style.width = `${w}px`;
    };
    const arm = (now) => {
      if (timer != null) clearTimeout(timer);
      timer = null;
      const due = ratchet.dueIn(now);
      if (due != null)
        timer = setTimeout(() => {
          const t = performance.now();
          apply(ratchet.settle(t));
          arm(t);
        }, due + 5);
    };
    const measure = () => {
      const now = performance.now();
      const natural = Math.ceil(content.getBoundingClientRect().width * 4) / 4;
      apply(ratchet.observe(natural, now));
      arm(now);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => {
      observer.disconnect();
      if (timer != null) clearTimeout(timer);
    };
  }, [holdMs, nested]);
  return /* @__PURE__ */ jsx("span", { ref: outer, "data-yunui": "hug-width", className: cn("inline-block overflow-x-clip", align === "right" && "text-right", className), children: /* @__PURE__ */ jsx("span", { ref: inner, "data-hug-natural": "", className: "inline-block whitespace-nowrap", children: /* @__PURE__ */ jsx(Hugged.Provider, { value: true, children }) }) });
}
var NUMBER = /(\d[\d.,]*\d|\d)/;
function HeldText({ text, holdMs = 8e3 }) {
  const parts = text.split(NUMBER);
  if (parts.length === 1) return /* @__PURE__ */ jsx(Fragment, { children: text });
  const shape = text.replace(new RegExp(NUMBER, "g"), "#");
  let n = 0;
  return /* @__PURE__ */ jsx(Fragment, { children: parts.map(
    (part, i) => i % 2 === 0 ? part : /* @__PURE__ */ jsx(HugWidth, { align: "right", holdMs, className: "tabular-nums", children: part }, `${shape}|${n++}`)
  ) });
}

// src/live/readout-core.ts
var READOUT_MS = 240;
var Readout = class {
  last = -Infinity;
  pending = null;
  minMs;
  constructor(minMs = READOUT_MS) {
    this.minMs = minMs;
  }
  /** A new sample: the value to draw now, or null when it has to wait (see `dueIn`). */
  offer(value, now) {
    if (now - this.last >= this.minMs) {
      this.last = now;
      this.pending = null;
      return value;
    }
    this.pending = { value };
    return null;
  }
  /** Draw immediately and restart the interval (another request, another phase). */
  jump(value, now) {
    this.last = now;
    this.pending = null;
    return value;
  }
  /** The waiting sample, once its interval is over. */
  flush(now) {
    if (!this.pending || now - this.last < this.minMs) return null;
    const { value } = this.pending;
    this.pending = null;
    this.last = now;
    return value;
  }
  /** Milliseconds until the waiting sample may be drawn, or null when none is waiting. */
  dueIn(now) {
    return this.pending ? Math.max(0, this.last + this.minMs - now) : null;
  }
};

// src/live/ticker.ts
var browserClock = {
  now: () => performance.now(),
  request: (cb) => requestAnimationFrame(cb),
  cancel: (id) => cancelAnimationFrame(id)
};
var Ticker = class {
  subs = /* @__PURE__ */ new Set();
  id = null;
  clock;
  constructor(clock = browserClock) {
    this.clock = clock;
  }
  get size() {
    return this.subs.size;
  }
  get running() {
    return this.id !== null;
  }
  subscribe(fn) {
    this.subs.add(fn);
    if (this.id === null) this.id = this.clock.request(this.frame);
    return () => {
      this.subs.delete(fn);
    };
  }
  frame = (t) => {
    this.id = null;
    if (!this.subs.size) return;
    for (const fn of [...this.subs]) fn(t);
    if (this.subs.size) this.id = this.clock.request(this.frame);
  };
};
var ticker = new Ticker();
var reducedMotion = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function LiveNumber({ value, digits = 0, jumpKey, format: format2, locale, emptyText = "\u2014", intervalMs, className }) {
  const el = useRef(null);
  const readout = useRef(new Readout(intervalMs));
  const key = useRef(jumpKey);
  const shown = useRef(void 0);
  const timer = useRef(null);
  const draw = (v) => {
    shown.current = v;
    if (el.current)
      el.current.textContent = v == null ? emptyText : format2 ? format2(v) : v.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  };
  const stop = () => {
    if (timer.current != null) clearTimeout(timer.current);
    timer.current = null;
  };
  useLayoutEffect(() => {
    const now = performance.now();
    if (value == null || reducedMotion() || key.current !== jumpKey || value === shown.current) {
      key.current = jumpKey;
      stop();
      draw(readout.current.jump(value, now));
      return;
    }
    const v = readout.current.offer(value, now);
    if (v != null) {
      stop();
      draw(v);
      return;
    }
    const fire = () => {
      timer.current = null;
      const t = performance.now();
      const next = readout.current.flush(t);
      if (next != null) draw(next);
      else {
        const wait = readout.current.dueIn(t);
        if (wait != null) timer.current = setTimeout(fire, wait);
      }
    };
    if (timer.current == null) timer.current = setTimeout(fire, readout.current.dueIn(now) ?? 0);
  }, [value, jumpKey, digits, locale]);
  useLayoutEffect(() => stop, []);
  return /* @__PURE__ */ jsx(HugWidth, { align: "right", holdMs: 8e3, children: /* @__PURE__ */ jsx("span", { ref: el, "data-yunui": "live-number", className: cn("tabular-nums", className) }) });
}
function scrollParent(el) {
  for (let p = el?.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if (o === "auto" || o === "scroll") return p;
  }
  return null;
}
function StableHeight({
  watch,
  className,
  panelsClassName,
  children
}) {
  const outer = useRef(null);
  const inner = useRef(null);
  const first = useRef(true);
  const [min, setMin] = useState(0);
  const previous = useRef(0);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setMin(previous.current);
  }, [watch]);
  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      previous.current = el.getBoundingClientRect().height;
    });
    ro.observe(el);
    previous.current = el.getBoundingClientRect().height;
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (!min) return;
    const sp = scrollParent(outer.current);
    if (!sp) return;
    const check = () => {
      const natural = inner.current;
      const box = outer.current;
      if (!natural || !box) return;
      const bottom = natural.getBoundingClientRect().bottom - sp.getBoundingClientRect().top + sp.scrollTop;
      if (sp.scrollTop + sp.clientHeight <= bottom) setMin(0);
    };
    sp.addEventListener("scroll", check, { passive: true });
    return () => sp.removeEventListener("scroll", check);
  }, [min]);
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref: outer,
      "data-yunui": "stable-height",
      className,
      style: min ? { minHeight: min } : void 0,
      children: /* @__PURE__ */ jsx("div", { ref: inner, className: panelsClassName, children })
    }
  );
}

// src/live/burst-core.ts
var BurstGovernor = class {
  asks = [];
  windowMs;
  max;
  constructor(windowMs = 2e3, max = 2) {
    this.windowMs = windowMs;
    this.max = max;
  }
  /** May an animation start now? */
  permit(now) {
    this.asks = this.asks.filter((t) => now - t < this.windowMs);
    const calm = this.asks.length < this.max;
    this.asks.push(now);
    return calm;
  }
};
var governor = new BurstGovernor();
var mayAnimate = () => !reducedMotion() && governor.permit(performance.now());
function Presence({ show, exitMs = 120, adaptive = false, className, children }) {
  const [mounted, setMounted] = useState(show);
  const [prev, setPrev] = useState(show);
  const [still, setStill] = useState(false);
  if (prev !== show) {
    setPrev(show);
    setStill(adaptive && !mayAnimate());
  }
  const last = useRef(children);
  if (show) last.current = children;
  useEffect(() => {
    if (show) {
      setMounted(true);
      return;
    }
    if (reducedMotion() || still) {
      setMounted(false);
      return;
    }
    const id = setTimeout(() => setMounted(false), exitMs);
    return () => clearTimeout(id);
  }, [show, exitMs, still]);
  if (!show && (!mounted || still)) return null;
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-yunui": "presence",
      "data-state": show ? "open" : "closing",
      className: cn(show ? still ? "" : "motion-enter" : "motion-exit pointer-events-none", className),
      children: last.current
    }
  );
}
function SkeletonSwap({ ready, skeleton, children, className }) {
  const hadSkeleton = useRef(!ready);
  const [skeletonGone, setSkeletonGone] = useState(ready);
  if (!ready) {
    hadSkeleton.current = true;
    if (skeletonGone) setSkeletonGone(false);
  }
  if (!hadSkeleton.current) return /* @__PURE__ */ jsx(Fragment, { children });
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "skeleton-swap", "data-swap": ready ? "ready" : "loading", className: cn("grid", className), children: [
    !skeletonGone && /* @__PURE__ */ jsx(
      "div",
      {
        "aria-hidden": "true",
        style: { gridArea: "1 / 1" },
        className: ready ? "motion-exit pointer-events-none" : void 0,
        onAnimationEnd: () => ready && setSkeletonGone(true),
        children: skeleton
      }
    ),
    ready && /* @__PURE__ */ jsx("div", { style: { gridArea: "1 / 1" }, className: "motion-enter min-w-0", children })
  ] });
}

// src/live/bar-core.ts
var clamp01 = (k) => k < 0 ? 0 : k > 1 ? 1 : k;
var BarModel = class {
  sample;
  sampleAt;
  drawn;
  lastFrame;
  settle;
  /** `settle`: the time constant (s) with which the drawn value closes on the latest sample. */
  constructor(value, now, settle = 0.06) {
    this.sample = this.drawn = clamp01(value);
    this.sampleAt = this.lastFrame = now;
    this.settle = settle;
  }
  /** A new real sample at `now` (ms). */
  push(value, now) {
    this.sample = clamp01(value);
    this.sampleAt = now;
    if (this.drawn > this.sample) this.drawn = this.sample;
  }
  /** Another request or phase: show `value` at once. */
  reset(value, now) {
    this.sample = this.drawn = clamp01(value);
    this.sampleAt = this.lastFrame = now;
  }
  /** The fraction to draw at frame time `now`: the latest sample, eased toward, never past. */
  frame(now) {
    const dt = Math.max(0, (now - this.lastFrame) / 1e3);
    this.lastFrame = now;
    if (this.sample > this.drawn) {
      const k = 1 - Math.exp(-dt / this.settle);
      this.drawn = Math.min(
        this.sample,
        this.drawn + (this.sample - this.drawn) * k
      );
    }
    return this.drawn;
  }
  get settled() {
    return Math.abs(this.drawn - this.sample) < 5e-4;
  }
};
var TONE_VAR = {
  accent: "var(--color-accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  info: "var(--info)",
  neutral: "var(--color-muted-foreground)"
};
function LiveBar({ fixed = [], live, tone = "accent", resetKey, label, liveLabel, valueText: valueText2, height = 8, className }) {
  const fill = useRef(null);
  const model = useRef(null);
  const key = useRef(resetKey);
  const off = useRef(null);
  const offset = Math.min(1, fixed.reduce((a, f) => a + Math.max(0, f.fraction), 0));
  const room = Math.max(0, 1 - offset);
  const target = Math.min(room, Math.max(0, live));
  useLayoutEffect(() => {
    const paint2 = (frac) => {
      if (fill.current) fill.current.style.transform = `translateX(${offset * 100}%) scaleX(${frac})`;
    };
    const stop = () => {
      off.current?.();
      off.current = null;
    };
    const now = performance.now();
    if (!model.current) model.current = new BarModel(target, now);
    const m = model.current;
    if (reducedMotion() || key.current !== resetKey) {
      key.current = resetKey;
      stop();
      m.reset(target, now);
      paint2(target);
      return;
    }
    m.push(target, now);
    paint2(m.frame(now));
    if (!off.current)
      off.current = ticker.subscribe((t) => {
        paint2(Math.min(room, m.frame(t)));
        if (m.settled) stop();
      });
  }, [target, offset, resetKey]);
  useLayoutEffect(
    () => () => {
      off.current?.();
      off.current = null;
    },
    []
  );
  const filled = Math.round((offset + target) * 100);
  const tip = fixed.filter((f) => f.label && f.fraction > 0).map((f) => f.label).concat(liveLabel && target > 0 ? [liveLabel] : []).join(" \xB7 ");
  let at = 0;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "progressbar",
      "aria-label": label,
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuenow": filled,
      "aria-valuetext": valueText2,
      title: tip || valueText2,
      "data-yunui": "live-bar",
      className: cn("relative w-full overflow-hidden rounded-full bg-muted", className),
      style: { height },
      children: [
        fixed.map((f, i) => {
          const w = Math.min(1 - at, Math.max(0, f.fraction));
          const left = at;
          at += w;
          return w > 0 ? /* @__PURE__ */ jsx(
            "span",
            {
              "data-tone": f.tone ?? "neutral",
              className: "absolute inset-y-0 left-0 w-full origin-left",
              style: { backgroundColor: TONE_VAR[f.tone ?? "neutral"], transform: `translateX(${left * 100}%) scaleX(${w})` }
            },
            i
          ) : null;
        }),
        /* @__PURE__ */ jsx(
          "span",
          {
            ref: fill,
            "data-tone": tone,
            className: "absolute inset-y-0 left-0 w-full origin-left will-change-transform",
            style: { backgroundColor: TONE_VAR[tone], transform: "scaleX(0)" }
          }
        )
      ]
    }
  );
}

// src/live/spark-core.ts
function sparkGeometry(points, windowMs, width, height, max) {
  if (points.length < 2) return null;
  const newest = points[points.length - 1].t;
  const kept = points.filter((p) => p.t >= newest - windowMs);
  if (kept.length < 2) return null;
  const top = max ?? Math.max(1, ...kept.map((p) => p.v));
  const pxPerMs = width / windowMs;
  const pad = 1;
  const y = (v) => pad + (height - 2 * pad) * (1 - Math.min(1, Math.max(0, v / top)));
  const x = (t) => (t - newest) * pxPerMs;
  const fmt = (n) => Math.round(n * 100) / 100;
  const pts = kept.map((p) => `${fmt(x(p.t))},${fmt(y(p.v))}`);
  const full = "M" + pts.join("L");
  const line = "M" + pts.slice(0, -1).join("L");
  const first = x(kept[0].t);
  const area = `${full}L0,${height}L${fmt(first)},${height}Z`;
  const prev = kept[kept.length - 2];
  const last = kept[kept.length - 1];
  const tail = `M${fmt(x(prev.t))},${fmt(y(prev.v))}L0,${fmt(y(last.v))}`;
  return { line, area, tail, pxPerMs, max: top };
}
var slide = (ageMs, pxPerMs) => -Math.max(0, ageMs) * pxPerMs;
var TONE_VAR2 = {
  accent: "var(--color-accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  info: "var(--info)",
  neutral: "var(--color-muted-foreground)"
};
function LiveSparkline({ points, windowMs = 6e4, width = 160, height = 32, tone = "accent", area = false, max, label, className }) {
  const gid = useId();
  const g = useRef(null);
  const newest = points.length ? points[points.length - 1].t : 0;
  const geo = useMemo(
    () => sparkGeometry(points, windowMs, width, height, max),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [newest, points.length, windowMs, width, height, max]
  );
  const pxPerMs = geo?.pxPerMs ?? 0;
  useLayoutEffect(() => {
    if (!geo) return;
    const place = (shift) => {
      if (g.current) g.current.style.transform = `translateX(${(width + shift).toFixed(2)}px)`;
    };
    place(0);
    if (reducedMotion()) return;
    const born = performance.now() - Math.max(0, Date.now() - newest);
    return ticker.subscribe((now) => place(slide(now - born, pxPerMs)));
  }, [newest, geo, width, pxPerMs]);
  if (!geo) return null;
  const color = TONE_VAR2[tone];
  return /* @__PURE__ */ jsxs("svg", { role: "img", "aria-label": label, viewBox: `0 0 ${width} ${height}`, preserveAspectRatio: "none", className, "data-yunui": "live-sparkline", children: [
    area && /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", { id: gid, x1: "0", y1: "0", x2: "0", y2: "1", children: [
      /* @__PURE__ */ jsx("stop", { offset: "0%", stopColor: color, stopOpacity: 0.08 }),
      /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: color, stopOpacity: 0 })
    ] }) }),
    /* @__PURE__ */ jsxs("g", { ref: g, children: [
      area && /* @__PURE__ */ jsx("path", { d: geo.area, fill: `url(#${gid})`, stroke: "none" }),
      /* @__PURE__ */ jsx("path", { d: geo.line, fill: "none", stroke: color, strokeWidth: 1.25, strokeLinejoin: "round", strokeLinecap: "round", vectorEffect: "non-scaling-stroke" }),
      /* @__PURE__ */ jsx("path", { d: geo.tail, fill: "none", stroke: color, strokeWidth: 1.25, strokeLinecap: "round", vectorEffect: "non-scaling-stroke" }, newest)
    ] })
  ] });
}
function UnitValue({ value, unit, className, ...rest }) {
  return /* @__PURE__ */ jsxs("span", { "data-yunui": "unit-value", className: cn("tabular-nums", className), ...rest, children: [
    value,
    unit ? /* @__PURE__ */ jsxs("span", { className: "text-xs font-normal text-muted-foreground", children: [
      " ",
      unit
    ] }) : null
  ] });
}
function useSlidingPill(selector, deps) {
  const containerRef = useRef(null);
  const pillRef = useRef(null);
  const placed = useRef(false);
  useLayoutEffect(() => {
    const container = containerRef.current;
    const pill = pillRef.current;
    if (!container || !pill) return;
    const place = (animate) => {
      const el = container.querySelector(selector);
      if (!el) {
        pill.style.setProperty("--pill-o", "0");
        return;
      }
      if (!animate || !placed.current) pill.dataset.ready = "false";
      pill.style.setProperty("--pill-x", `${el.offsetLeft}px`);
      pill.style.setProperty("--pill-y", `${el.offsetTop}px`);
      pill.style.setProperty("--pill-w", `${el.offsetWidth}px`);
      pill.style.setProperty("--pill-h", `${el.offsetHeight}px`);
      pill.style.setProperty("--pill-o", "1");
      if (pill.dataset.ready === "false") {
        void pill.offsetWidth;
        requestAnimationFrame(() => {
          pill.dataset.ready = "true";
        });
      }
      placed.current = true;
    };
    place(true);
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => place(false));
    ro.observe(container);
    return () => ro.disconnect();
  }, [selector, ...deps]);
  return { containerRef, pillRef };
}
function NavTabs({ tabs, activeKey, onChange, className = "", ariaLabel }) {
  const { Link } = useYunUI();
  const { containerRef, pillRef } = useSlidingPill(".nav-tab.active", [activeKey, tabs.length]);
  return /* @__PURE__ */ jsx("div", { className, children: /* @__PURE__ */ jsxs("nav", { ref: containerRef, className: "yunui-nav-tabs-slide relative flex items-center gap-1 overflow-x-auto overflow-y-hidden overscroll-x-contain", "aria-label": ariaLabel, children: [
    /* @__PURE__ */ jsx("span", { ref: pillRef, "aria-hidden": "true", className: "yunui-slider-pill is-nav-underline", "data-ready": "false" }),
    tabs.map((tab) => {
      const active = tab.key === activeKey;
      const cls = `nav-tab ${active ? "active" : ""}`;
      return tab.href ? /* @__PURE__ */ jsx(Link, { href: tab.href, className: cls, "aria-current": active ? "page" : void 0, children: tab.label }, tab.key) : /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: () => onChange?.(tab.key),
          className: cls,
          "aria-current": active ? "true" : void 0,
          children: tab.label
        },
        tab.key
      );
    })
  ] }) });
}
function NavItem({ label, icon, href, onClick, active = false, expanded, chevron, depth = 0, className }) {
  const { Link } = useYunUI();
  const cls = cn("nav-item w-full text-left", active && "active", className);
  const style = depth > 0 ? { "--nav-depth": depth } : void 0;
  const content = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: "nav-state-indicator", "data-active": active ? "true" : "false", "aria-hidden": "true" }),
    icon,
    /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: label }),
    chevron && /* @__PURE__ */ jsx("span", { className: "ml-auto flex shrink-0 items-center", children: chevron })
  ] });
  if (href) {
    return /* @__PURE__ */ jsx(Link, { href, className: cls, style, "aria-current": active ? "page" : void 0, "aria-expanded": expanded, children: content });
  }
  return /* @__PURE__ */ jsx(
    "button",
    {
      type: "button",
      onClick,
      className: cls,
      style,
      "aria-current": active ? "true" : void 0,
      "aria-expanded": expanded,
      children: content
    }
  );
}
var ListItem = React7.forwardRef(
  ({ className, asChild, children, ...props }, ref) => {
    const classes = cn("dropdown-item w-full justify-start text-left hover:bg-muted", className);
    if (asChild && React7.isValidElement(children)) {
      return React7.cloneElement(children, {
        className: cn(classes, children.props.className)
      });
    }
    return /* @__PURE__ */ jsx("button", { ref, type: "button", className: classes, ...props, children });
  }
);
ListItem.displayName = "ListItem";
function EmptyValue({ label, why, className, ...rest }) {
  const description = why ?? (typeof label === "string" ? label : void 0);
  return /* @__PURE__ */ jsx(
    "span",
    {
      "data-yunui": "empty-value",
      title: description,
      className: cn("text-sm font-normal text-muted-foreground", className),
      ...rest,
      children: label
    }
  );
}
function ShinyButton({
  children,
  className,
  href,
  onClick
}) {
  const { Link } = useYunUI();
  const ButtonContent = /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "group relative flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-(--text-primary) px-8 py-3 font-semibold text-background transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) hover:ring-2 hover:ring-(--accent) hover:ring-offset-2 hover:ring-offset-background",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs("span", { className: "relative z-10 flex items-center gap-2", children: [
          children,
          /* @__PURE__ */ jsx(ArrowRight, { className: "h-4 w-4 transition-transform group-hover:translate-x-1" })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "absolute inset-0 block animate-shimmer bg-linear-to-r from-transparent via-(--text-primary)/10 to-transparent bg-size-[200%_100%]" })
      ]
    }
  );
  const focusCls = "rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2 focus-visible:ring-offset-background";
  if (href) {
    return /* @__PURE__ */ jsx(Link, { href, onClick, className: focusCls, children: ButtonContent });
  }
  return /* @__PURE__ */ jsx("button", { type: "button", onClick, className: focusCls, children: ButtonContent });
}
var VARIANT = { secondary: "btn-secondary", ghost: "btn-ghost", outline: "btn-outline", destructive: "btn-red" };
var SIZE = { sm: "btn-sm", md: "", lg: "btn-lg" };
var HoldButton = React7.forwardRef(
  ({ onHold, duration = 3e3, variant = "secondary", size = "md", className, children, disabled, ...props }, ref) => {
    const [holding, setHolding] = React7.useState(false);
    const timer = React7.useRef(null);
    const fire = React7.useRef(onHold);
    fire.current = onHold;
    const stop = React7.useCallback(() => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      setHolding(false);
    }, []);
    const start = React7.useCallback(() => {
      if (disabled || timer.current) return;
      setHolding(true);
      timer.current = setTimeout(() => {
        timer.current = null;
        setHolding(false);
        fire.current();
      }, duration);
    }, [disabled, duration]);
    React7.useEffect(() => stop, [stop]);
    return /* @__PURE__ */ jsxs(
      "button",
      {
        ref,
        type: "button",
        disabled,
        "data-holding": holding || void 0,
        className: cn("btn relative overflow-hidden select-none touch-none", VARIANT[variant], SIZE[size], className),
        onPointerDown: (e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          start();
        },
        onPointerUp: stop,
        onPointerCancel: stop,
        onLostPointerCapture: stop,
        onKeyDown: (e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            start();
          }
        },
        onKeyUp: (e) => (e.key === " " || e.key === "Enter") && stop(),
        onBlur: stop,
        onContextMenu: (e) => e.preventDefault(),
        ...props,
        children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              "aria-hidden": true,
              className: "pointer-events-none absolute inset-y-0 left-0 bg-current opacity-15 motion-reduce:transition-none",
              style: {
                width: holding ? "100%" : "0%",
                transition: holding ? `width ${duration}ms linear` : "width 150ms ease-out"
              }
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "relative inline-flex items-center gap-2", children })
        ]
      }
    );
  }
);
HoldButton.displayName = "HoldButton";
var INSET = 14;
var CELL = 4;
var PITCH = 5;
var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
var noise = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
var reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
function paint(canvas, m, last, now, still) {
  const ctx = canvas.getContext?.("2d");
  if (!ctx) return;
  const { clientWidth: w, clientHeight: h } = canvas;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const [cw, ch] = [Math.round(w * dpr), Math.round(h * dpr)];
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw;
    canvas.height = ch;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const strength = clamp(m.x / last, 0, 1);
  const at = (x) => INSET + (w - INSET * 2) * x / last;
  const knob = at(m.x);
  const end = strength > 0.01 ? knob + INSET : 0;
  const rows = Math.floor(h / PITCH);
  const top = (h - rows * PITCH + (PITCH - CELL)) / 2;
  const ink = getComputedStyle(canvas).color;
  const stir = Math.min(0.35, Math.abs(m.v) * 0.05);
  const age = m.wave && !still ? (now - m.wave.at) / 620 : 1;
  const front = m.wave && age < 1 ? { x: at(m.wave.x), r: (1 - (1 - age) ** 2) * w * (0.28 + 0.55 * m.wave.power), a: (1 - age) * (0.35 + 0.65 * m.wave.power) } : null;
  const band = strength > 0.99 && !still ? now / 2400 % 1.5 * w : -1;
  for (const inside of [true, false]) {
    if (inside ? !end : !front) continue;
    ctx.save();
    ctx.beginPath();
    if (inside) ctx.roundRect?.(0, 0, end, h, h / 2);
    else ctx.rect(end, 0, w - end, h);
    ctx.clip();
    for (let c = 0; c * PITCH < w; c++) {
      const x = c * PITCH + 0.5;
      if (inside ? x >= end : x + CELL <= end) continue;
      const near = end ? clamp((x + CELL) / end, 0, 1) : 0;
      for (let r = 0; r < rows; r++) {
        const seed = noise(c, r);
        let lit = 0;
        if (inside) {
          const flicker = 0.5 + 0.5 * Math.sin(now / (420 + 620 * noise(r, c)) + seed * 6.28);
          lit = near * (0.35 + 0.65 * strength) - seed * 0.75 + flicker * 0.32 + stir;
          if (band >= 0) lit += Math.max(0, 1 - Math.abs(x - band) / 26) * 0.5;
        }
        if (front) {
          const d = Math.hypot(x - front.x, top + r * PITCH - h / 2);
          lit += Math.max(0, 1 - Math.abs(d - front.r) / 16) * front.a * (0.45 + seed * 0.75);
        }
        if (lit <= 0.02) continue;
        ctx.globalAlpha = Math.min(inside ? 0.68 : 0.75, lit * 0.8);
        ctx.fillStyle = inside ? "#fff" : ink;
        ctx.fillRect(x, top + r * PITCH, CELL, CELL);
      }
    }
    ctx.restore();
  }
}
function StepSlider({ label, steps, value, onValueChange, disabled, className }) {
  const last = Math.max(1, steps.length - 1);
  const at = Math.max(
    0,
    steps.findIndex((s) => s.value === value)
  );
  const [preview, setPreview] = React7.useState(null);
  const [over, setOver] = React7.useState(null);
  const shown = preview ?? at;
  const from = React7.useRef(shown);
  const rise = shown >= from.current;
  React7.useEffect(() => {
    from.current = shown;
  }, [shown]);
  const root = React7.useRef(null);
  const canvas = React7.useRef(null);
  const m = React7.useRef({ x: at, to: at, v: 0, dragging: false, over: 0, wave: null }).current;
  const frame = React7.useRef(0);
  const clock = React7.useRef({ last: 0, drawn: 0 }).current;
  const write = React7.useCallback(() => {
    const el = root.current;
    if (!el) return;
    const speed = Math.min(1, Math.abs(m.v) / 14);
    const pull = Math.abs(m.over);
    el.style.setProperty("--p", String(clamp(m.x / last, 0, 1)));
    el.style.setProperty("--sx", String(1 + speed * 0.32 + pull * 0.12));
    el.style.setProperty("--sy", String(1 - speed * 0.16 - pull * 0.08));
    el.style.setProperty("--pull", String(m.over));
  }, [last, m]);
  const tick = React7.useCallback(
    (now) => {
      const dt = Math.min(0.032, (now - (clock.last || now)) / 1e3);
      clock.last = now;
      const [k, c] = m.dragging ? [900, 52] : [420, 27];
      m.v += ((m.to - m.x) * k - m.v * c) * dt;
      m.x += m.v * dt;
      if (!m.dragging) m.over += -m.over * Math.min(1, dt * 14);
      const moving = m.dragging || Math.abs(m.to - m.x) > 1e-3 || Math.abs(m.v) > 0.01 || Math.abs(m.over) > 4e-3;
      if (!moving) {
        m.x = m.to;
        m.v = 0;
        m.over = 0;
      }
      write();
      const waving = !!m.wave && now - m.wave.at < 620;
      if (canvas.current && (moving || waving || now - clock.drawn > 48)) {
        clock.drawn = now;
        paint(canvas.current, m, last, now, false);
      }
      frame.current = moving || waving || m.x > 0 ? requestAnimationFrame(tick) : 0;
      if (!frame.current) clock.last = 0;
    },
    [clock, last, m, write]
  );
  const run = React7.useCallback(() => {
    if (reduced()) {
      m.x = m.to;
      m.v = 0;
      m.over = 0;
      write();
      if (canvas.current) paint(canvas.current, m, last, 1200, true);
    } else if (!frame.current) frame.current = requestAnimationFrame(tick);
  }, [last, m, tick, write]);
  React7.useLayoutEffect(() => {
    if (!m.dragging) m.to = at;
    run();
  }, [at, m, run]);
  React7.useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    []
  );
  const wave = (i) => {
    m.wave = { x: i, at: typeof performance === "undefined" ? 0 : performance.now(), power: i / last };
  };
  const choose = (i) => {
    const next = steps[i];
    if (!next) return;
    m.to = i;
    if (i !== at) {
      wave(i);
      onValueChange(next.value);
    }
    run();
  };
  const place = (clientX) => {
    const r = root.current.getBoundingClientRect();
    return (clientX - r.left - INSET) / Math.max(1, r.width - INSET * 2) * last;
  };
  const grab = React7.useRef(null);
  const follow = (clientX) => {
    const raw = place(clientX);
    const held = clamp(raw, 0, last);
    const near = Math.round(held);
    const off = held - near;
    m.to = near + Math.sign(off) * 0.5 * (Math.abs(off) * 2) ** 1.7;
    m.over = raw === held ? 0 : Math.sign(raw - held) * (1 - 1 / (1 + Math.abs(raw - held) * 1.2));
    const g = grab.current;
    if (g && near !== g.near) {
      g.near = near;
      wave(near);
      setPreview(near);
      navigator.vibrate?.(near === last ? 14 : 6);
    }
    run();
  };
  const drop = (commit) => {
    const g = grab.current;
    if (!g) return;
    grab.current = null;
    m.dragging = false;
    setPreview(null);
    if (commit) choose(g.near);
    else {
      m.to = at;
      run();
    }
  };
  const roll = "motion-reduce:animate-none";
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "step-slider", className: cn("w-full", disabled && "opacity-50", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-1.5 flex items-baseline justify-between gap-3 text-sm", children: [
      /* @__PURE__ */ jsx("span", { className: "text-foreground", children: label }),
      /* @__PURE__ */ jsx("span", { className: "overflow-hidden", children: /* @__PURE__ */ jsx("span", { "data-rise": rise, className: cn("yunui-step-name block font-semibold", roll, shown === 0 ? "text-muted-foreground" : "yunui-step-ink"), children: steps[shown]?.label }, shown) })
    ] }),
    /* @__PURE__ */ jsxs(
      "div",
      {
        ref: root,
        "data-dragging": preview !== null || void 0,
        "data-last": shown === last || void 0,
        className: cn("yunui-step group/step relative flex h-9 touch-none select-none items-center", disabled ? "cursor-not-allowed" : "cursor-grab active:cursor-grabbing"),
        style: { ["--p"]: at / last },
        onPointerDown: (e) => {
          if (disabled || e.button !== 0 || grab.current) return;
          e.preventDefault();
          e.currentTarget.setPointerCapture?.(e.pointerId);
          e.currentTarget.querySelector("[role=slider]")?.focus({ preventScroll: true });
          grab.current = { id: e.pointerId, near: at };
          m.dragging = true;
          setOver(null);
          setPreview(at);
          follow(e.clientX);
        },
        onPointerMove: (e) => {
          if (grab.current?.id === e.pointerId) follow(e.clientX);
          else if (!disabled && e.pointerType === "mouse") setOver(Math.round(clamp(place(e.clientX), 0, last)));
        },
        onPointerUp: (e) => grab.current?.id === e.pointerId && drop(true),
        onPointerCancel: (e) => grab.current?.id === e.pointerId && drop(false),
        onLostPointerCapture: (e) => grab.current?.id === e.pointerId && drop(false),
        onPointerLeave: () => setOver(null),
        children: [
          /* @__PURE__ */ jsxs("span", { "aria-hidden": true, className: "yunui-step-track absolute inset-x-0 h-7 overflow-hidden rounded-full", children: [
            /* @__PURE__ */ jsx("span", { className: "yunui-step-fill absolute inset-y-0 left-0 rounded-full" }),
            /* @__PURE__ */ jsx("canvas", { ref: canvas, className: "yunui-step-pixels absolute inset-0 size-full" }),
            steps.map((s, i) => /* @__PURE__ */ jsx(
              "span",
              {
                "data-stop": "",
                className: cn(
                  "absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[scale,background-color] duration-(--dur-fast)",
                  i < shown ? "bg-white/60" : "bg-muted-foreground/45",
                  over === i && preview === null && i !== shown && "scale-[2]"
                ),
                style: { left: `calc(${INSET}px + (100% - ${INSET * 2}px) * ${i / last})` }
              },
              s.value
            ))
          ] }),
          /* @__PURE__ */ jsx(
            "span",
            {
              role: "slider",
              tabIndex: disabled ? -1 : 0,
              "aria-label": label,
              "aria-orientation": "horizontal",
              "aria-valuemin": 0,
              "aria-valuemax": last,
              "aria-valuenow": shown,
              "aria-valuetext": steps[shown]?.label,
              "aria-disabled": disabled || void 0,
              className: "yunui-step-knob absolute size-[22px] rounded-full bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              onKeyDown: (e) => {
                if (disabled || grab.current) return;
                const i = { ArrowRight: at + 1, ArrowUp: at + 1, PageUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, PageDown: at - 1, Home: 0, End: last }[e.key];
                if (i === void 0) return;
                e.preventDefault();
                const next = clamp(i, 0, last);
                if (next === at && i !== at) m.over = Math.sign(i - at) * 0.5;
                choose(next);
              }
            }
          )
        ]
      }
    )
  ] });
}
function Marquee({
  className,
  reverse,
  pauseOnHover = false,
  children,
  vertical = false,
  repeat = 4,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      ...props,
      className: cn(
        "group flex overflow-hidden p-2 [--duration:40s] [--gap:1rem] gap-(--gap)",
        {
          "flex-row": !vertical,
          "flex-col": vertical
        },
        className
      ),
      children: Array(repeat).fill(0).map((_, i) => /* @__PURE__ */ jsx(
        "div",
        {
          className: cn("flex shrink-0 justify-around gap-(--gap)", {
            "animate-marquee flex-row": !vertical,
            "animate-marquee-vertical flex-col": vertical,
            "group-hover:[animation-play-state:paused]": pauseOnHover,
            "[animation-direction:reverse]": reverse
          }),
          children
        },
        i
      ))
    }
  );
}
var BentoGrid = ({
  className,
  children
}) => {
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: cn(
        "grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto",
        className
      ),
      children
    }
  );
};
var BentoCard = ({
  className,
  title,
  description,
  header,
  icon
}) => {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "row-span-1 glass-card relative p-6 flex flex-col justify-between space-y-4 group/bento overflow-hidden",
        // The house hover, matching `.card-interactive`: a single-pixel
        // lift and one step up the shadow ramp. Content stays put —
        // sliding or scaling it (the stock bento-grid trick this card
        // used to carry) reads as jitter and matches nothing else here.
        // The richer glow treatment belongs to `FeatureCard`, which is a
        // faithful extraction of Yunxin's marketing tile; keeping it out
        // of here stops the two from competing.
        "transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) hover:-translate-y-px hover:shadow-md",
        className
      ),
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            "aria-hidden": true,
            className: "pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-foreground/15 to-transparent"
          }
        ),
        header,
        /* @__PURE__ */ jsxs("div", { className: "relative", children: [
          /* @__PURE__ */ jsx("div", { className: "mb-2 text-[var(--text-primary)]", children: icon }),
          /* @__PURE__ */ jsx("div", { className: "font-semibold text-[var(--text-primary)] text-lg mb-2 mt-2", children: title }),
          /* @__PURE__ */ jsx("div", { className: "font-normal text-[var(--text-secondary)] text-sm leading-relaxed", children: description })
        ] })
      ]
    }
  );
};
var Collapsible = Primitive.Root;
var CollapsibleTrigger2 = Primitive.CollapsibleTrigger;
var CollapsibleContent2 = forwardRef(({ children, ...props }, ref) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return /* @__PURE__ */ jsx(
    Primitive.CollapsibleContent,
    {
      ref,
      ...props,
      className: cn(
        "overflow-hidden",
        mounted && "data-[state=closed]:animate-fd-collapsible-up data-[state=open]:animate-fd-collapsible-down",
        props.className
      ),
      children
    }
  );
});
CollapsibleContent2.displayName = Primitive.CollapsibleContent.displayName;
var ScrollArea = React7.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsxs(
  ScrollAreaPrimitive.Root,
  {
    ref,
    className: cn("relative overflow-hidden", className),
    ...props,
    children: [
      /* @__PURE__ */ jsx(ScrollAreaPrimitive.Viewport, { className: "h-full w-full rounded-[inherit]", children }),
      /* @__PURE__ */ jsx(ScrollBar, {}),
      /* @__PURE__ */ jsx(ScrollAreaPrimitive.Corner, {})
    ]
  }
));
ScrollArea.displayName = ScrollAreaPrimitive.Root.displayName;
var ScrollBar = React7.forwardRef(({ className, orientation = "vertical", ...props }, ref) => /* @__PURE__ */ jsx(
  ScrollAreaPrimitive.ScrollAreaScrollbar,
  {
    ref,
    orientation,
    className: cn(
      "flex touch-none select-none transition-colors",
      orientation === "vertical" && "h-full w-2.5 border-l border-l-transparent p-[1px]",
      orientation === "horizontal" && "h-2.5 flex-col border-t border-t-transparent p-[1px]",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx(ScrollAreaPrimitive.ScrollAreaThumb, { className: "relative flex-1 rounded-full bg-border" })
  }
));
ScrollBar.displayName = ScrollAreaPrimitive.ScrollAreaScrollbar.displayName;
var sizeClasses = {
  sm: {
    track: "w-8 h-4",
    thumb: "w-2.5 h-2.5",
    thumbTranslate: "translate-x-3.5"
  },
  md: {
    track: "w-11 h-6",
    thumb: "w-4 h-4",
    thumbTranslate: "translate-x-5"
  }
};
var variantClasses = {
  default: {
    checkedTrack: "border-primary bg-primary/10",
    uncheckedTrack: "border-(--border-strong) bg-muted",
    checkedThumb: "bg-primary",
    uncheckedThumb: "bg-(--border-strong)"
  },
  success: {
    checkedTrack: "border-(--success) bg-success-soft",
    uncheckedTrack: "border-(--border-strong) bg-muted",
    checkedThumb: "bg-(--success)",
    uncheckedThumb: "bg-(--border-strong)"
  },
  warning: {
    checkedTrack: "border-(--warning) bg-warning-soft",
    uncheckedTrack: "border-(--border-strong) bg-muted",
    checkedThumb: "bg-(--warning)",
    uncheckedThumb: "bg-(--border-strong)"
  },
  danger: {
    checkedTrack: "border-(--error) bg-error-soft",
    uncheckedTrack: "border-(--border-strong) bg-muted",
    checkedThumb: "bg-(--error)",
    uncheckedThumb: "bg-(--border-strong)"
  }
};
var Switch = forwardRef(
  ({ checked, onCheckedChange, disabled = false, size = "sm", variant = "default", className = "", id, label, ...props }, ref) => {
    const sizeClass = sizeClasses[size];
    const variantClass = variantClasses[variant];
    return /* @__PURE__ */ jsx(
      "button",
      {
        ...props,
        ref,
        type: "button",
        role: "switch",
        "aria-checked": checked,
        ...label ? { "aria-label": label } : {},
        id,
        onClick: () => !disabled && onCheckedChange(!checked),
        disabled,
        className: `
                    relative [@media(pointer:coarse)]:after:absolute [@media(pointer:coarse)]:after:-inset-3 [@media(pointer:coarse)]:after:content-['']
                    yunui-switch ${sizeClass.track} rounded-full border-2 flex items-center px-0.5
                    transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)
                    outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background
                    ${checked ? variantClass.checkedTrack : variantClass.uncheckedTrack}
                    ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                    ${className}
                `,
        children: /* @__PURE__ */ jsx(
          "span",
          {
            className: `
                        yunui-switch-thumb ${sizeClass.thumb} rounded-full transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)
                        ${checked ? variantClass.checkedThumb + " " + sizeClass.thumbTranslate : variantClass.uncheckedThumb + " translate-x-0"}
                        shadow-sm
                    `
          }
        )
      }
    );
  }
);
Switch.displayName = "Switch";
function shouldSpring(lastChangeAt, now, settleMs) {
  return lastChangeAt === null || now - lastChangeAt >= settleMs;
}
function format(value, decimals, suffix) {
  const numStr = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
  return Number(numStr).toString() + suffix;
}
function AnimatedNumber({
  value,
  suffix = "",
  decimals = 0,
  immediate,
  settleMs = 5e3
}) {
  const [autoImmediate, setAutoImmediate] = useState(() => {
    const env = globalThis.process;
    return env?.env?.NODE_ENV === "test";
  });
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAutoImmediate((was) => was || mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const skip = immediate ?? autoImmediate;
  const [shownValue, setShownValue] = useState(() => skip ? value : 0);
  const lastChangeAt = useRef(null);
  const current = useRef(skip ? value : 0);
  useEffect(() => {
    const now = Date.now();
    const animate = !skip && shouldSpring(lastChangeAt.current, now, settleMs);
    lastChangeAt.current = now;
    if (!animate) {
      current.current = value;
      setShownValue(value);
      return;
    }
    const from = current.current;
    const start = performance.now();
    const duration = 900;
    let raf = 0;
    const tick = (t) => {
      const k = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - k, 3);
      current.current = from + (value - from) * eased;
      setShownValue(current.current);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, skip, settleMs]);
  return /* @__PURE__ */ jsx("span", { className: "yunui-num", children: skip ? format(value, decimals, suffix) : format(shownValue, decimals, suffix) });
}
function Digit({ digit }) {
  const [rolling, setRolling] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setRolling(true);
    const id = window.setTimeout(() => setRolling(false), 280);
    return () => window.clearTimeout(id);
  }, [digit]);
  return /* @__PURE__ */ jsx("span", { className: "yunui-mn-col", "aria-hidden": "true", children: /* @__PURE__ */ jsx("span", { className: "yunui-mn-strip", "data-rolling": rolling, style: { ["--mn-digit"]: digit } }) });
}
function MotionNumber({ value, decimals = 0, prefix = "", suffix = "", format: format2, grouping = false, locale, className }) {
  const text = prefix + (typeof value === "string" ? value : format2 ? format2(value) : grouping ? new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value) : value.toFixed(decimals)) + suffix;
  const chars = Array.from(text);
  const outer = useRef(null);
  const inner = useRef(null);
  const mounted = useRef(false);
  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const w = i.getBoundingClientRect().width;
    if (!mounted.current) {
      o.style.transition = "none";
      o.style.width = `${w}px`;
      void o.offsetWidth;
      o.style.transition = "";
      mounted.current = true;
    } else {
      o.style.width = `${w}px`;
    }
  }, [text]);
  return /* @__PURE__ */ jsxs("span", { ref: outer, className: cn("yunui-mn", className), "data-yunui": "motion-number", style: { overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx("span", { className: "sr-only", children: text }),
    /* @__PURE__ */ jsx("span", { ref: inner, className: "inline-flex", "aria-hidden": "true", children: chars.map((ch, idx) => {
      const fromRight = chars.length - idx;
      return ch >= "0" && ch <= "9" ? /* @__PURE__ */ jsx(Digit, { digit: Number(ch) }, `d${fromRight}`) : /* @__PURE__ */ jsx("span", { className: "yunui-mn-glyph", "data-c": ch }, `c${fromRight}`);
    }) })
  ] });
}
async function runViewTransition(update, kind = "page") {
  const doc = typeof document === "undefined" ? void 0 : document;
  const start = doc?.startViewTransition;
  const reduced2 = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
  if (!doc || typeof start !== "function" || reduced2) {
    if (kind === "theme" && doc) {
      doc.documentElement.dataset.yunuiVt = "theme";
      update();
      await new Promise((resolve) => requestAnimationFrame(() => resolve()));
      delete doc.documentElement.dataset.yunuiVt;
      return;
    }
    update();
    return;
  }
  const root = doc.documentElement;
  root.dataset.yunuiVt = kind;
  try {
    const transition = start.call(doc, () => {
      flushSync(update);
    });
    await transition.finished.catch(() => void 0);
  } finally {
    delete root.dataset.yunuiVt;
  }
}
function useViewTransition() {
  const start = useCallback((update, kind = "page") => runViewTransition(update, kind), []);
  return { start };
}
var STATE_TONE = {
  live: "accent",
  held: "neutral",
  idle: "accent"
};
function MetricHero({
  value,
  unit,
  label,
  state = "idle",
  decimals = 0,
  history,
  min,
  max,
  animate = false,
  labels,
  className
}) {
  const hasValue = value != null && Number.isFinite(value);
  const stateText = state === "live" ? labels?.live ?? "Live" : state === "held" ? labels?.held ?? "Held" : null;
  const spoken = `${label}: ${hasValue ? Number(value.toFixed(decimals)) : "\u2014"}${typeof unit === "string" ? ` ${unit}` : ""}${stateText ? `, ${stateText}` : ""}`;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "group",
      "aria-label": label,
      "data-state": state,
      className: cn("flex items-end justify-between gap-4", className),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-xs font-medium text-muted-foreground", children: [
            /* @__PURE__ */ jsx("span", { children: label }),
            stateText && /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsx(
                "span",
                {
                  "aria-hidden": true,
                  className: cn("h-1.5 w-1.5 rounded-full", state === "live" && "motion-safe:animate-pulse"),
                  style: {
                    backgroundColor: state === "live" ? "var(--success)" : "var(--color-muted-foreground)"
                  }
                }
              ),
              stateText
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "mt-1 flex items-baseline gap-1.5", children: [
            /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "text-4xl font-semibold leading-none tabular-nums text-foreground", children: hasValue ? /* @__PURE__ */ jsx(AnimatedNumber, { value, decimals, immediate: animate ? void 0 : true }) : "\u2014" }),
            unit != null && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "text-sm font-medium text-muted-foreground", children: unit })
          ] }),
          /* @__PURE__ */ jsx("span", { className: "sr-only", children: spoken })
        ] }),
        history && history.length >= 2 && /* @__PURE__ */ jsx(
          Sparkline,
          {
            data: history,
            min,
            max,
            tone: STATE_TONE[state],
            width: 120,
            height: 36,
            area: true,
            className: "shrink-0"
          }
        )
      ]
    }
  );
}
var TONE = {
  accent: "var(--color-accent, var(--text-primary))",
  info: "var(--info)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  neutral: "var(--color-muted-foreground)"
};
var clamp012 = (n) => Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
function stackedFractions(segments, total) {
  if (!(total > 0)) return segments.map(() => 0);
  let left = 1;
  return segments.map((s) => {
    const f = Math.min(left, clamp012(s.value / total));
    left -= f;
    return f;
  });
}
function StackedProgress({ segments, total, label, valueText: valueText2, height = 4, className }) {
  const fractions = stackedFractions(segments, total);
  const filled = fractions.reduce((a, b) => a + b, 0);
  const tip = segments.filter((s, i) => s.label && fractions[i] > 0).map((s) => s.label).join(" \xB7 ");
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "progressbar",
      "aria-label": label,
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuenow": Math.round(filled * 100),
      "aria-valuetext": valueText2,
      title: tip || valueText2,
      "data-yunui": "stacked-progress",
      className: cn("flex w-full overflow-hidden rounded-full bg-(--bg-elevated)", className),
      style: { height },
      children: segments.map(
        (s, i) => fractions[i] > 0 ? /* @__PURE__ */ jsx(
          "span",
          {
            "data-tone": s.tone,
            className: "h-full",
            style: { width: `${fractions[i] * 100}%`, backgroundColor: TONE[s.tone] }
          },
          i
        ) : null
      )
    }
  );
}
var TONE_VAR3 = {
  accent: "var(--color-accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  info: "var(--info)",
  neutral: "var(--color-muted-foreground)"
};
function Gauge({
  value,
  size = 72,
  thickness = 6,
  tone = "accent",
  color,
  label,
  ariaLabel,
  counterClockwise = false,
  className
}) {
  const pct = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  const stroke = color ?? TONE_VAR3[tone];
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const dash = pct / 100 * c;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn("relative inline-flex items-center justify-center", className),
      style: { width: size, height: size },
      role: "progressbar",
      "aria-label": typeof label === "string" ? label : ariaLabel,
      "aria-valuenow": Math.round(pct),
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      children: [
        /* @__PURE__ */ jsxs("svg", { width: size, height: size, className: "-rotate-90", children: [
          /* @__PURE__ */ jsx(
            "circle",
            {
              cx: size / 2,
              cy: size / 2,
              r,
              fill: "none",
              stroke: "var(--color-border)",
              strokeWidth: thickness
            }
          ),
          /* @__PURE__ */ jsx(
            "circle",
            {
              cx: size / 2,
              cy: size / 2,
              r,
              fill: "none",
              stroke,
              strokeWidth: thickness,
              strokeLinecap: "round",
              strokeDasharray: `${dash} ${c}`,
              className: "transition-[stroke-dasharray] duration-(--dur-slow) ease-out",
              transform: counterClockwise ? `scale(1,-1) translate(0,${-size})` : void 0
            }
          )
        ] }),
        label !== null && /* @__PURE__ */ jsx("span", { className: "absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums", children: label ?? `${Math.round(pct)}%` })
      ]
    }
  );
}
var TONE_VAR4 = {
  accent: "var(--color-accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  info: "var(--info)",
  neutral: "var(--color-muted-foreground)"
};
var markColor = (m) => m.color ?? (m.tone ? TONE_VAR4[m.tone] : "var(--color-foreground)");
var segColor = (s) => s.color ?? TONE_VAR4[s.tone ?? "accent"];
function SegmentedBar({
  segments,
  total,
  marks,
  height = 8,
  legend = false,
  formatValue,
  label,
  className
}) {
  const sum = segments.reduce((a, s) => a + Math.max(0, s.value), 0);
  const axis = total ?? (sum || 1);
  return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col gap-2", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "relative w-full", children: [
      /* @__PURE__ */ jsx(
        "div",
        {
          className: "flex w-full overflow-hidden rounded-full bg-muted",
          style: { height },
          role: label ? "img" : void 0,
          "aria-label": label,
          children: segments.map((s, i) => {
            const w = Math.max(0, s.value) / axis * 100;
            if (w <= 0) return null;
            return /* @__PURE__ */ jsx(
              "div",
              {
                className: "yunui-bar-fill h-full transition-[width] duration-(--dur-slow) first:rounded-l-full last:rounded-r-full",
                style: { width: `${w}%`, backgroundColor: segColor(s) },
                title: typeof s.label === "string" ? s.label : void 0
              },
              i
            );
          })
        }
      ),
      (marks ?? []).map((m, i) => {
        if (!Number.isFinite(m.value)) return null;
        const pos = Math.min(100, Math.max(0, m.value / axis * 100));
        return /* @__PURE__ */ jsx(
          "span",
          {
            "aria-hidden": true,
            "data-bar-mark": "",
            title: typeof m.label === "string" ? m.label : void 0,
            className: "pointer-events-auto absolute -top-0.5 -bottom-0.5 w-0.5 -translate-x-1/2 rounded-full",
            style: { left: `${pos}%`, backgroundColor: markColor(m) }
          },
          i
        );
      })
    ] }),
    legend && /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-x-4 gap-y-1", children: [
      segments.map((s, i) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 text-xs text-muted-foreground", children: [
        /* @__PURE__ */ jsx(
          "span",
          {
            className: "h-2 w-2 shrink-0 rounded-full",
            style: { backgroundColor: segColor(s) }
          }
        ),
        s.label != null && /* @__PURE__ */ jsx("span", { children: s.label }),
        /* @__PURE__ */ jsx("span", { className: "yunui-legend-value font-medium tabular-nums text-foreground/80", children: formatValue ? formatValue(s.value) : s.value })
      ] }, i)),
      (marks ?? []).map(
        (m, i) => m.label != null && Number.isFinite(m.value) ? /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 text-xs text-muted-foreground", children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              "aria-hidden": true,
              className: "h-2.5 w-0.5 shrink-0 rounded-full",
              style: { backgroundColor: markColor(m) }
            }
          ),
          /* @__PURE__ */ jsx("span", { children: m.label }),
          /* @__PURE__ */ jsx("span", { className: "font-medium tabular-nums text-foreground/80", children: formatValue ? formatValue(m.value) : m.value })
        ] }, `m${i}`) : null
      )
    ] })
  ] });
}
var TONE_COLOR = {
  accent: "var(--color-accent)",
  info: "var(--info)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  neutral: "var(--color-muted-foreground)"
};
function clamp013(value) {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}
function meterPosition(value, curve = "linear") {
  const v = clamp013(value);
  if (curve === "linear" || v <= 0) return v;
  const db = Math.max(-60, Math.min(0, 20 * Math.log10(v)));
  if (curve === "log") return (db + 60) / 60;
  return db >= -20 ? 0.5 + 0.5 * ((db + 20) / 20) : 0.5 * ((db + 60) / 40);
}
function segmentBand(index, segments, warnAt, dangerAt) {
  const upper = (index + 1) / segments;
  if (dangerAt !== null && upper > dangerAt) return "danger";
  if (warnAt !== null && upper > warnAt) return "warning";
  return "tone";
}
function SegmentMeter({
  value,
  hold = 0,
  segments = 24,
  curve = "linear",
  warnAt = 0.9,
  dangerAt = 0.96,
  tone = "accent",
  label,
  valueText: valueText2,
  trackColor = "var(--bg-elevated)",
  className
}) {
  const count = Math.max(1, Math.floor(segments));
  const position = meterPosition(value, curve);
  const filled = position * count;
  const holdIndex = Math.floor(meterPosition(hold, curve) * count);
  const percent = Math.round(clamp013(value) * 100);
  const cells = [];
  for (let index = 0; index < count; index += 1) {
    const band = segmentBand(index, count, warnAt, dangerAt);
    const color = band === "danger" ? "var(--error)" : band === "warning" ? "var(--warning)" : TONE_COLOR[tone];
    const lit = index < filled;
    const held = !lit && index === holdIndex && holdIndex > 0;
    cells.push(
      /* @__PURE__ */ jsx(
        "span",
        {
          "data-lit": lit ? "true" : void 0,
          "data-hold": held ? "true" : void 0,
          "data-band": band,
          className: "h-full rounded-[1.5px]",
          style: {
            backgroundColor: lit || held ? color : trackColor,
            opacity: held ? 0.45 : void 0
          }
        },
        index
      )
    );
  }
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "meter",
      "aria-label": label,
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuenow": percent,
      "aria-valuetext": valueText2 ?? `${percent}%`,
      "data-yunui": "segment-meter",
      className: cn("grid h-1.5 w-full gap-[2px]", className),
      style: { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` },
      children: cells
    }
  );
}
function FileDropzone({
  onFiles,
  accept,
  multiple = false,
  disabled = false,
  icon,
  label = "Drop a file here, or click to browse",
  hint,
  children,
  className
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const emit = (list) => {
    if (!list || list.length === 0) return;
    onFiles(Array.from(list));
  };
  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    emit(e.dataTransfer.files);
  };
  const onDragOver = (e) => {
    e.preventDefault();
    if (!disabled) setDragging(true);
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      onClick: () => !disabled && inputRef.current?.click(),
      onDrop,
      onDragOver,
      onDragLeave: () => setDragging(false),
      role: "button",
      tabIndex: disabled ? -1 : 0,
      "aria-disabled": disabled,
      onKeyDown: (e) => {
        if (disabled) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      },
      className: cn(
        "flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors",
        disabled ? "cursor-not-allowed opacity-50 border-border" : "cursor-pointer border-border hover:border-accent hover:bg-muted/40",
        dragging && !disabled && "border-accent bg-accent/10",
        className
      ),
      children: [
        /* @__PURE__ */ jsx(
          "input",
          {
            ref: inputRef,
            type: "file",
            accept,
            multiple,
            disabled,
            className: "hidden",
            onChange: (e) => {
              emit(e.target.files);
              e.target.value = "";
            }
          }
        ),
        children ?? /* @__PURE__ */ jsxs(Fragment, { children: [
          icon && /* @__PURE__ */ jsx("div", { className: "text-muted-foreground", children: icon }),
          /* @__PURE__ */ jsx("div", { className: "text-sm font-medium text-balance", children: label }),
          hint && /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground text-balance", children: hint })
        ] })
      ]
    }
  );
}
var TONE_VAR5 = {
  accent: "var(--color-accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  info: "var(--info)",
  neutral: "var(--color-muted-foreground)"
};
var VIEW_H = 140;
function normalize(data) {
  return data.map((d) => typeof d === "number" ? { value: d } : d);
}
function AreaChart({
  data,
  tone = "accent",
  color,
  height = VIEW_H,
  formatValue,
  showGrid = true,
  showTooltip = true,
  showXAxis = false,
  strokeWidth = 2,
  ariaLabel = "Area chart",
  noDataLabel = "No data",
  className
}) {
  const gradientId = useId();
  const stroke = color ?? TONE_VAR5[tone];
  const containerRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [hovered, setHovered] = useState(null);
  const points = useMemo(() => normalize(data), [data]);
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      if (entries[0]) setWidth(entries[0].contentRect.width);
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);
  const values = points.map((p) => Number.isFinite(p.value) ? p.value : 0);
  const maxVal = Math.max(...values, 1);
  const minVal = Math.min(...values, 0);
  const span = maxVal - minVal || 1;
  const chartWidth = width || 600;
  const getPoint = (i) => {
    const x = i / Math.max(points.length - 1, 1) * chartWidth;
    const normalized = (values[i] - minVal) / span;
    const y = VIEW_H - normalized * VIEW_H * 0.85 - VIEW_H * 0.05;
    return { x, y };
  };
  const linePath = useMemo(() => {
    if (points.length === 0) return "";
    const start = getPoint(0);
    let path = `M ${start.x},${start.y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const curr = getPoint(i);
      const next = getPoint(i + 1);
      const cpx = (curr.x + next.x) / 2;
      path += ` C ${cpx},${curr.y} ${cpx},${next.y} ${next.x},${next.y}`;
    }
    return path;
  }, [points, values, maxVal, minVal, chartWidth]);
  const areaPath = linePath ? `${linePath} L ${chartWidth},${VIEW_H} L 0,${VIEW_H} Z` : "";
  const hoveredCoords = hovered !== null ? getPoint(hovered) : null;
  const fmt = formatValue ?? ((v) => String(v));
  const xLabels = points.filter((p) => p.label != null);
  return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col", className), children: [
    /* @__PURE__ */ jsxs("div", { ref: containerRef, className: "relative w-full", style: { height }, children: [
      points.length < 2 ? /* @__PURE__ */ jsx("div", { className: "flex h-full items-center justify-center text-sm text-muted-foreground", children: noDataLabel }) : /* @__PURE__ */ jsxs(
        "svg",
        {
          viewBox: `0 0 ${chartWidth} ${VIEW_H}`,
          preserveAspectRatio: "none",
          className: "h-full w-full overflow-visible",
          role: "img",
          "aria-label": ariaLabel,
          onMouseMove: (e) => {
            if (!showTooltip) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const idx = Math.min(
              Math.max(0, Math.round(mouseX / rect.width * (points.length - 1))),
              points.length - 1
            );
            setHovered(idx);
          },
          onMouseLeave: () => setHovered(null),
          children: [
            /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", { id: gradientId, x1: "0", y1: "0", x2: "0", y2: "1", children: [
              /* @__PURE__ */ jsx("stop", { offset: "0%", stopColor: stroke, stopOpacity: 0.32 }),
              /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: stroke, stopOpacity: 0 })
            ] }) }),
            showGrid && [0, 0.25, 0.5, 0.75, 1].map((tick) => /* @__PURE__ */ jsx(
              "line",
              {
                x1: 0,
                y1: VIEW_H * tick,
                x2: chartWidth,
                y2: VIEW_H * tick,
                stroke: "currentColor",
                strokeOpacity: 0.1,
                strokeDasharray: "4 4",
                className: "text-muted-foreground"
              },
              tick
            )),
            /* @__PURE__ */ jsx("path", { d: areaPath, fill: `url(#${gradientId})` }),
            /* @__PURE__ */ jsx(
              "path",
              {
                d: linePath,
                fill: "none",
                stroke,
                strokeWidth,
                strokeLinecap: "round",
                strokeLinejoin: "round",
                vectorEffect: "non-scaling-stroke"
              }
            ),
            hoveredCoords && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(
                "line",
                {
                  x1: hoveredCoords.x,
                  y1: 0,
                  x2: hoveredCoords.x,
                  y2: VIEW_H,
                  stroke,
                  strokeOpacity: 0.4,
                  strokeDasharray: "4 4"
                }
              ),
              /* @__PURE__ */ jsx(
                "circle",
                {
                  cx: hoveredCoords.x,
                  cy: hoveredCoords.y,
                  r: 4,
                  fill: stroke,
                  stroke: "var(--color-background)",
                  strokeWidth: 2,
                  vectorEffect: "non-scaling-stroke"
                }
              )
            ] })
          ]
        }
      ),
      showTooltip && hovered !== null && points[hovered] && chartWidth > 0 && /* @__PURE__ */ jsxs(
        "div",
        {
          className: "pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-border bg-popover p-2 text-xs shadow-lg",
          style: {
            left: `${Math.min(Math.max(getPoint(hovered).x / chartWidth * 100, 8), 92)}%`,
            top: Math.max(getPoint(hovered).y / VIEW_H * height - 8, 0)
          },
          children: [
            points[hovered].label != null && /* @__PURE__ */ jsx("div", { className: "mb-0.5 font-medium", children: points[hovered].label }),
            /* @__PURE__ */ jsx("div", { className: "tabular-nums text-muted-foreground", children: fmt(values[hovered]) })
          ]
        }
      )
    ] }),
    showXAxis && xLabels.length > 1 && /* @__PURE__ */ jsx("div", { className: "mt-1.5 flex justify-between px-1 text-xs text-muted-foreground", children: points.filter((p, i) => p.label != null && i % Math.ceil(points.length / 6) === 0).map((p, i) => /* @__PURE__ */ jsx("span", { className: "truncate", children: p.label }, i)) })
  ] });
}
var TONE_COLOR2 = {
  accent: "var(--color-accent)",
  info: "var(--info)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  neutral: "var(--color-muted-foreground)"
};
var DEFAULT_HEIGHT = 252;
var DEFAULT_WIDTH = 640;
var MARGIN = { top: 14, right: 14, bottom: 34, left: 54 };
var Y_TICK_COUNT = 5;
var X_TICK_COUNT = 5;
function normalizeData(data) {
  const sorted = data.map((point, inputIndex) => ({ ...point, inputIndex })).filter((point) => Number.isFinite(point.x)).sort((a, b) => a.x - b.x || a.inputIndex - b.inputIndex);
  const byX = /* @__PURE__ */ new Map();
  for (const point of sorted) byX.set(point.x, { x: point.x, values: point.values });
  return [...byX.values()].sort((a, b) => a.x - b.x);
}
function validValue(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : void 0;
}
function niceStep(span) {
  if (!Number.isFinite(span) || span <= 0) return 1;
  const rough = span / (Y_TICK_COUNT - 1);
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const fraction = rough / magnitude;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return nice * magnitude;
}
function makeYTicks(min, max, integerOnly = false, scale = 1) {
  const span = max - min;
  const base = integerOnly ? Math.max(1, Math.ceil(niceStep(span))) : niceStep(span);
  const step = base * scale;
  const first = Math.ceil(min / step) * step;
  const values = [];
  for (let value = first, guard = 0; value <= max + step * 1e-8 && guard < 12; value += step, guard += 1) {
    values.push(Number(value.toPrecision(12)));
  }
  if (!values.length) values.push(min, max);
  return values;
}
function selectXTickValues(points, min, max, count, plotWidth = Infinity, minSpacing = 0) {
  if (points.length <= 1) return points.map((point) => point.x);
  if (count <= 1) return [points[Math.floor((points.length - 1) / 2)].x];
  const candidates = Array.from({ length: count }, (_, index) => min + (max - min) * index / (count - 1));
  const selected = [];
  for (const candidate of candidates) {
    let nearest = points[0].x;
    let distance = Math.abs(nearest - candidate);
    for (let index = 1; index < points.length; index += 1) {
      const next = points[index].x;
      const nextDistance = Math.abs(next - candidate);
      if (nextDistance < distance) {
        nearest = next;
        distance = nextDistance;
      }
    }
    if (selected.at(-1) !== nearest) selected.push(nearest);
  }
  if (minSpacing <= 0 || !Number.isFinite(plotWidth) || max <= min) return selected;
  const px = (x) => (x - min) / (max - min) * plotWidth;
  const kept = [];
  for (const x of selected) if (!kept.length || px(x) - px(kept.at(-1)) >= minSpacing) kept.push(x);
  const last = selected.at(-1);
  if (kept.at(-1) !== last) {
    while (kept.length && px(last) - px(kept.at(-1)) < minSpacing) kept.pop();
    kept.push(last);
  }
  return kept;
}
function pointForX(points, x) {
  if (x == null || !points.length) return null;
  let nearest = points[0];
  let distance = Math.abs(nearest.x - x);
  for (let index = 1; index < points.length; index += 1) {
    const point = points[index];
    const nextDistance = Math.abs(point.x - x);
    if (nextDistance < distance) {
      nearest = point;
      distance = nextDistance;
    }
  }
  return nearest;
}
function formatDefault(value) {
  return new Intl.NumberFormat(void 0, { maximumFractionDigits: 2 }).format(value);
}
function segmentsForSeries(points, definition, xScale, yScale, maxGap) {
  const segments = [];
  let current = [];
  let previousX;
  for (const point of points) {
    const value = validValue(point.values[definition.key]);
    const gap = previousX !== void 0 && maxGap !== void 0 && point.x - previousX > maxGap;
    if (value === void 0 || gap) {
      if (current.length) segments.push(current);
      current = [];
    }
    if (value !== void 0) {
      current.push({ x: xScale(point.x), y: yScale(value) });
    }
    previousX = point.x;
  }
  if (current.length) segments.push(current);
  return segments;
}
function closestPointIndex(points, value) {
  let result = 0;
  let distance = Math.abs(points[0].x - value);
  for (let index = 1; index < points.length; index += 1) {
    const nextDistance = Math.abs(points[index].x - value);
    if (nextDistance < distance) {
      result = index;
      distance = nextDistance;
    }
  }
  return result;
}
function TimeSeriesChart({
  data,
  series,
  ariaLabel,
  emptyLabel = "No data",
  unavailableLabel = "No finite values for the visible series",
  hiddenLabel = "All series are hidden",
  missingValueLabel = "\u2014",
  legendLabel = "series",
  keyboardHint = "Use left and right arrow keys, Home or End to inspect sample values.",
  height = DEFAULT_HEIGHT,
  formatX = formatDefault,
  formatY = formatDefault,
  maxGap,
  activeX,
  showReadout = true,
  onActiveXChange,
  showLegend = true,
  idle: idleProp = false,
  baseline = "zero",
  xDomain,
  xTicks,
  yMax,
  minSamples = 0,
  collectingLabel = (have, need) => `Collecting samples (${have}/${need})`,
  className
}) {
  const instanceId = useId();
  const chartRef = useRef(null);
  const pointerSelectionRef = useRef(false);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [hiddenKeys, setHiddenKeys] = useState(() => /* @__PURE__ */ new Set());
  const [internalActiveX, setInternalActiveX] = useState(null);
  const [keyboardAnnouncement, setKeyboardAnnouncement] = useState("");
  const controlledActiveX = activeX !== void 0;
  const selectedX = controlledActiveX ? activeX != null && Number.isFinite(activeX) ? activeX : null : internalActiveX;
  const canSetActiveX = !controlledActiveX || Boolean(onActiveXChange);
  const points = useMemo(() => normalizeData(data), [data]);
  const definitions = useMemo(() => {
    const seen = /* @__PURE__ */ new Set();
    return series.filter((item) => {
      if (!item.key || seen.has(item.key)) return false;
      seen.add(item.key);
      return true;
    });
  }, [series]);
  const visibleSeries = useMemo(() => definitions.filter((item) => !hiddenKeys.has(item.key)), [definitions, hiddenKeys]);
  const maxGapValue = maxGap !== void 0 && Number.isFinite(maxGap) && maxGap >= 0 ? maxGap : void 0;
  const plotWidth = Math.max(1, width - MARGIN.left - MARGIN.right);
  const plotHeight = Math.max(1, height - MARGIN.top - MARGIN.bottom);
  useEffect(() => {
    const element = chartRef.current;
    if (!element) return;
    const measure = () => {
      const next = Math.floor(element.getBoundingClientRect().width);
      if (next > 0) setWidth((current) => current === next ? current : next);
    };
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measure);
      observer.observe(element);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  const finiteValues = useMemo(() => {
    const result = [];
    for (const point of points) for (const definition of visibleSeries) {
      const value = validValue(point.values[definition.key]);
      if (value !== void 0) result.push(value);
    }
    return result;
  }, [points, visibleSeries]);
  const hasPlottableValues = finiteValues.length > 0;
  const fixedX = xDomain && Number.isFinite(xDomain[0]) && Number.isFinite(xDomain[1]) && xDomain[1] > xDomain[0] ? xDomain : void 0;
  const rawMinX = fixedX ? fixedX[0] : points[0]?.x ?? 0;
  const rawMaxX = fixedX ? fixedX[1] : points.at(-1)?.x ?? 1;
  const xPadding = rawMinX === rawMaxX ? 0.5 : 0;
  const minX = rawMinX - xPadding;
  const maxX = rawMaxX + xPadding;
  const dataMinY = hasPlottableValues ? finiteValues.reduce((min, value) => Math.min(min, value), Infinity) : 0;
  const rawMinY = baseline === "zero" && dataMinY >= 0 ? 0 : dataMinY;
  const collecting = minSamples > 0 && points.length < minSamples;
  const idle = idleProp || collecting;
  const dataMaxY = hasPlottableValues ? finiteValues.reduce((max, value) => Math.max(max, value), -Infinity) : 1;
  const rawMaxY = yMax !== void 0 && Number.isFinite(yMax) ? Math.max(yMax, dataMaxY) : dataMaxY;
  const yPadding = rawMinY === rawMaxY ? Math.max(Math.abs(rawMinY) * 0.05, 1) : 0;
  const minY = rawMinY - yPadding;
  const maxY = rawMaxY + yPadding;
  const integerOnly = finiteValues.every(Number.isInteger);
  const yTicks = useMemo(() => {
    if (!hasPlottableValues) return [];
    let ticks = [];
    for (const scale of [1, 2, 5, 10, 20, 50, 100]) {
      ticks = makeYTicks(minY, maxY, integerOnly, scale);
      const labels = ticks.map((tick) => formatY(tick));
      if (new Set(labels).size === labels.length) break;
    }
    return ticks;
  }, [hasPlottableValues, minY, maxY, integerOnly, formatY]);
  const widestXLabel = useMemo(() => points.reduce((length, point) => Math.max(length, formatX(point.x).length), 0), [points, formatX]);
  const minXLabelSpacing = Math.max(80, widestXLabel * 6.5 + 16);
  const xTickCount = Math.max(1, Math.min(X_TICK_COUNT, Math.floor(plotWidth / minXLabelSpacing) + 1));
  const xTickValues = useMemo(() => hasPlottableValues ? xTicks ? xTicks.filter((tick) => tick >= minX && tick <= maxX) : selectXTickValues(points, minX, maxX, xTickCount, plotWidth, minXLabelSpacing) : [], [hasPlottableValues, xTicks, points, minX, maxX, xTickCount, plotWidth, minXLabelSpacing]);
  const { xScale, yScale } = useMemo(() => ({
    xScale: (x) => MARGIN.left + (x - minX) / (maxX - minX || 1) * plotWidth,
    yScale: (y) => MARGIN.top + plotHeight - (y - minY) / (maxY - minY || 1) * plotHeight
  }), [minX, maxX, minY, maxY, plotWidth, plotHeight]);
  const plottedSeries = useMemo(() => visibleSeries.map((definition) => ({
    definition,
    color: definition.color ?? TONE_COLOR2[definition.tone ?? "accent"],
    segments: segmentsForSeries(points, definition, xScale, yScale, maxGapValue).flatMap((segment) => segment.length === 1 ? [{ point: segment[0] }] : collecting ? segment.map((point) => ({ point })) : [{ path: monotonePath(segment) }])
  })), [visibleSeries, points, xScale, yScale, maxGapValue, collecting]);
  const activePoint = pointForX(points, selectedX);
  const readoutPoint = activePoint ?? points.at(-1) ?? null;
  const canNavigate = points.length > 0 && hasPlottableValues && canSetActiveX;
  const xFormatter = formatX;
  const yFormatter = formatY;
  const clipId = `${instanceId}-plot-clip`;
  const chartWidth = Math.max(width, MARGIN.left + MARGIN.right + 1);
  const setActivePoint = (nextX, fromKeyboard) => {
    pointerSelectionRef.current = !fromKeyboard && !controlledActiveX && nextX !== null;
    if (fromKeyboard) {
      const nextPoint = pointForX(points, nextX);
      setKeyboardAnnouncement(nextPoint ? `${xFormatter(nextPoint.x)}. ${definitions.map((definition) => {
        const value = validValue(nextPoint.values[definition.key]);
        return `${definition.label}: ${value === void 0 ? missingValueLabel : yFormatter(value)}`;
      }).join(". ")}` : "");
    } else {
      setKeyboardAnnouncement("");
    }
    if (!canSetActiveX) return;
    if (!controlledActiveX) setInternalActiveX(nextX);
    onActiveXChange?.(nextX);
  };
  const handlePointerMove = (event) => {
    if (!canSetActiveX || !points.length || !hasPlottableValues) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const svgX = (event.clientX - rect.left) / rect.width * chartWidth;
    const domainX = minX + (svgX - MARGIN.left) / plotWidth * (maxX - minX);
    const index = closestPointIndex(points, domainX);
    setActivePoint(points[index].x, false);
  };
  const handleKeyDown = (event) => {
    if (!canNavigate) return;
    if (event.key === "Escape") {
      event.preventDefault();
      setActivePoint(null, true);
      return;
    }
    const currentIndex = activePoint ? closestPointIndex(points, activePoint.x) : -1;
    let nextIndex;
    if (event.key === "ArrowRight") nextIndex = currentIndex < 0 ? 0 : Math.min(points.length - 1, currentIndex + 1);
    else if (event.key === "ArrowLeft") nextIndex = currentIndex < 0 ? points.length - 1 : Math.max(0, currentIndex - 1);
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = points.length - 1;
    if (nextIndex === void 0) return;
    event.preventDefault();
    setActivePoint(points[nextIndex].x, true);
  };
  const toggleSeries = (key) => {
    setHiddenKeys((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };
  const tooltipX = activePoint ? xScale(activePoint.x) : 0;
  const tooltipMaxWidth = Math.max(0, Math.min(288, chartWidth - 16));
  const tooltipHalf = tooltipMaxWidth / 2;
  const tooltipLeft = activePoint ? Math.max(8 + tooltipHalf, Math.min(chartWidth - 8 - tooltipHalf, tooltipX)) : 0;
  const noDataText = data.length === 0 ? emptyLabel : definitions.length > 0 && visibleSeries.length === 0 ? hiddenLabel : unavailableLabel;
  return /* @__PURE__ */ jsxs("figure", { className: cn("min-w-0", className), "data-yunui": "time-series-chart", "data-active-x": activePoint?.x ?? void 0, children: [
    showLegend && definitions.length > 0 ? /* @__PURE__ */ jsx("div", { className: "mb-2 flex flex-wrap items-center gap-1.5", role: "group", "aria-label": `${ariaLabel} ${legendLabel}`, children: definitions.map((definition) => {
      const visible = !hiddenKeys.has(definition.key);
      const color = definition.color ?? TONE_COLOR2[definition.tone ?? "accent"];
      return /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          "aria-pressed": visible,
          onClick: () => toggleSeries(definition.key),
          className: cn(
            "btn btn-ghost btn-sm yunui-fine-print inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[11px]",
            !visible && "opacity-50"
          ),
          children: [
            /* @__PURE__ */ jsx(
              "span",
              {
                "aria-hidden": "true",
                className: "inline-block w-3 shrink-0 border-t-2",
                style: { borderColor: color, borderStyle: definition.dashed ? "dashed" : "solid" }
              }
            ),
            definition.label
          ]
        },
        definition.key
      );
    }) }) : null,
    /* @__PURE__ */ jsxs(
      "div",
      {
        ref: chartRef,
        className: "relative min-w-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        role: "group",
        "aria-label": ariaLabel,
        tabIndex: canNavigate ? 0 : -1,
        onKeyDown: handleKeyDown,
        onPointerLeave: () => {
          if (!controlledActiveX && pointerSelectionRef.current && selectedX !== null) setActivePoint(null, false);
        },
        "data-yunui": "time-series-interaction",
        children: [
          hasPlottableValues ? /* @__PURE__ */ jsxs(
            "svg",
            {
              className: "block w-full overflow-visible",
              width: "100%",
              height,
              viewBox: `0 0 ${chartWidth} ${height}`,
              preserveAspectRatio: "none",
              "aria-hidden": "true",
              "data-idle": idle ? "true" : void 0,
              style: idle ? { opacity: 0.35 } : void 0,
              onPointerMove: handlePointerMove,
              children: [
                /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("clipPath", { id: clipId, children: /* @__PURE__ */ jsx("rect", { x: MARGIN.left, y: MARGIN.top, width: plotWidth, height: plotHeight }) }) }),
                yTicks.map((tick) => {
                  const y = yScale(tick);
                  return /* @__PURE__ */ jsxs("g", { children: [
                    /* @__PURE__ */ jsx("line", { x1: MARGIN.left, x2: chartWidth - MARGIN.right, y1: y, y2: y, stroke: "var(--border-default)", strokeDasharray: "3 5", strokeOpacity: "0.72" }),
                    /* @__PURE__ */ jsx("text", { "data-axis": "y", x: MARGIN.left - 8, y: y + 3.5, textAnchor: "end", fill: "var(--text-tertiary)", fontSize: "10", fontFamily: "var(--font-mono, ui-monospace, monospace)", children: yFormatter(tick) })
                  ] }, `y-${tick}`);
                }),
                xTickValues.map((tick) => {
                  const x = xScale(tick);
                  const anchor = x < MARGIN.left + 26 ? "start" : x > chartWidth - MARGIN.right - 26 ? "end" : "middle";
                  return /* @__PURE__ */ jsxs("g", { children: [
                    /* @__PURE__ */ jsx("line", { x1: x, x2: x, y1: MARGIN.top, y2: height - MARGIN.bottom, stroke: "var(--border-default)", strokeOpacity: "0.22" }),
                    /* @__PURE__ */ jsx("text", { "data-axis": "x", x, y: height - 9, textAnchor: anchor, fill: "var(--text-tertiary)", fontSize: "10", fontFamily: "var(--font-mono, ui-monospace, monospace)", children: xFormatter(tick) })
                  ] }, `x-${tick}`);
                }),
                idle ? [1, 2].map((third) => {
                  const y = MARGIN.top + plotHeight * third / 3;
                  return /* @__PURE__ */ jsx("line", { "data-idle-rule": "true", x1: MARGIN.left, x2: chartWidth - MARGIN.right, y1: y, y2: y, stroke: "var(--border-hairline)", strokeWidth: "1", vectorEffect: "non-scaling-stroke" }, `idle-${third}`);
                }) : null,
                /* @__PURE__ */ jsxs("g", { clipPath: `url(#${clipId})`, children: [
                  plottedSeries.map(({ definition, color, segments }) => {
                    return /* @__PURE__ */ jsxs("g", { children: [
                      segments.map((segment, index) => segment.point ? /* @__PURE__ */ jsx("circle", { cx: segment.point.x, cy: segment.point.y, r: collecting ? "2" : "3", fill: color }, `${definition.key}-point-${index}`) : /* @__PURE__ */ jsx("path", { d: segment.path ?? "", fill: "none", stroke: color, strokeWidth: "1.5", strokeDasharray: definition.dashed ? "5 4" : void 0, strokeLinecap: "round", strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" }, `${definition.key}-segment-${index}`)),
                      activePoint ? (() => {
                        const value = validValue(activePoint.values[definition.key]);
                        return value === void 0 ? null : /* @__PURE__ */ jsx("circle", { cx: xScale(activePoint.x), cy: yScale(value), r: "3.25", fill: "var(--bg-card)", stroke: color, strokeWidth: "2", vectorEffect: "non-scaling-stroke" });
                      })() : null
                    ] }, definition.key);
                  }),
                  activePoint ? /* @__PURE__ */ jsx("line", { x1: xScale(activePoint.x), x2: xScale(activePoint.x), y1: MARGIN.top, y2: height - MARGIN.bottom, stroke: "var(--text-tertiary)", strokeOpacity: "0.65", strokeDasharray: "3 4", vectorEffect: "non-scaling-stroke" }) : null
                ] })
              ]
            }
          ) : /* @__PURE__ */ jsx("div", { role: "status", className: "flex min-h-[180px] items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground", children: noDataText }),
          collecting && hasPlottableValues ? /* @__PURE__ */ jsx("div", { "data-yunui": "time-series-collecting", className: "pointer-events-none absolute inset-x-0 flex items-center justify-center text-xs text-muted-foreground", style: { top: MARGIN.top, height: height - MARGIN.top - MARGIN.bottom }, children: collectingLabel(points.length, minSamples) }) : null,
          activePoint && hasPlottableValues ? /* @__PURE__ */ jsxs(
            "div",
            {
              "aria-hidden": "true",
              className: "pointer-events-none absolute top-1 z-10 max-h-40 overflow-auto rounded-lg border border-border bg-card px-3 py-2 shadow-lg",
              style: { left: tooltipLeft, maxWidth: tooltipMaxWidth, transform: "translateX(-50%)" },
              children: [
                /* @__PURE__ */ jsx("p", { className: "yunui-fine-print mb-1 whitespace-nowrap font-mono text-[10px] text-muted-foreground", children: xFormatter(activePoint.x) }),
                /* @__PURE__ */ jsx("div", { className: "space-y-1", children: definitions.map((definition) => {
                  const value = validValue(activePoint.values[definition.key]);
                  const color = definition.color ?? TONE_COLOR2[definition.tone ?? "accent"];
                  return /* @__PURE__ */ jsxs("div", { className: "yunui-fine-print flex min-w-0 items-baseline justify-between gap-4 text-[11px]", children: [
                    /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", style: { color }, children: definition.label }),
                    /* @__PURE__ */ jsx("span", { className: "shrink-0 font-mono tabular-nums text-foreground", children: value === void 0 ? missingValueLabel : yFormatter(value) })
                  ] }, definition.key);
                }) })
              ]
            }
          ) : null
        ]
      }
    ),
    showReadout && readoutPoint ? /* @__PURE__ */ jsxs("div", { className: "mt-2 flex min-h-8 flex-wrap items-baseline gap-x-3 gap-y-1 rounded-md bg-muted/40 px-2.5 py-2 text-[11px] yunui-fine-print", "aria-live": "off", "data-yunui": "time-series-readout", children: [
      /* @__PURE__ */ jsx("span", { className: "font-mono text-muted-foreground", children: xFormatter(readoutPoint.x) }),
      definitions.map((definition) => {
        const value = validValue(readoutPoint.values[definition.key]);
        const visible = !hiddenKeys.has(definition.key);
        return /* @__PURE__ */ jsxs("span", { className: cn("inline-flex items-baseline gap-1", !visible && "opacity-50"), children: [
          /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: definition.label }),
          /* @__PURE__ */ jsx("span", { className: "yunui-readout-value font-mono tabular-nums text-foreground", children: value === void 0 ? missingValueLabel : yFormatter(value) })
        ] }, definition.key);
      })
    ] }) : null,
    /* @__PURE__ */ jsxs("figcaption", { className: "sr-only", children: [
      ariaLabel,
      ". ",
      keyboardHint
    ] }),
    /* @__PURE__ */ jsx("span", { className: "sr-only", "data-yunui": "time-series-keyboard-announcement", "aria-live": keyboardAnnouncement ? "polite" : "off", "aria-atomic": "true", children: keyboardAnnouncement })
  ] });
}
var TONE_COLOR3 = {
  accent: "var(--accent-solid-strong)",
  success: "var(--success-solid-strong)",
  warning: "var(--warning-solid-strong)",
  error: "var(--danger-solid-strong)",
  info: "var(--info-solid-strong)",
  neutral: "var(--neutral-solid-strong)"
};
var TONE_TEXT = {
  accent: "var(--accent-on-solid-strong)",
  success: "var(--success-on-solid-strong)",
  warning: "var(--warning-on-solid-strong)",
  error: "var(--danger-on-solid-strong)",
  info: "var(--info-on-solid-strong)",
  neutral: "var(--neutral-on-solid-strong)"
};
var monoColor = (index) => `color-mix(in srgb, var(--color-foreground) ${Math.max(16, 58 - index * 16)}%, transparent)`;
var valueText = (value, formatValue) => formatValue ? formatValue(value) : String(value);
var BAR_SLOT_PX = 56;
var BAR_GUTTER_PX = 56;
var BAR_SLOT_COMPACT_PX = 28;
function BarChart({
  data,
  ariaLabel,
  formatValue,
  emptyLabel = "No data",
  unavailableLabel = "Unavailable",
  height = 240,
  onSelect,
  density = "default",
  axis = true,
  className
}) {
  const compact = density === "compact";
  const showAxis = axis && !compact;
  const values = data.map(
    (datum) => typeof datum.value === "number" && Number.isFinite(datum.value) && datum.value >= 0 ? datum.value : null
  );
  const max = Math.max(0, ...values.filter((value) => value !== null));
  const scroller = useRef(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    setWidth(el.clientWidth);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, [data.length === 0]);
  const slot = compact ? BAR_SLOT_COMPACT_PX : BAR_SLOT_PX;
  const room = width > 0 ? Math.max(1, width - (showAxis ? BAR_GUTTER_PX : 0)) : Number.POSITIVE_INFINITY;
  const fits = data.length * slot <= room;
  const every = fits ? 1 : Math.max(1, Math.ceil(data.length * slot / room));
  if (data.length === 0) {
    return /* @__PURE__ */ jsx("div", { role: "img", "aria-label": ariaLabel, className: cn("flex items-center justify-center text-sm text-muted-foreground", className), style: { height }, children: emptyLabel });
  }
  return /* @__PURE__ */ jsx("div", { role: "group", "aria-label": ariaLabel, className: cn("w-full", className), children: /* @__PURE__ */ jsxs("div", { ref: scroller, "data-fit": fits ? void 0 : "true", className: cn("relative min-w-0 border-b border-border/60 pb-2", fits ? "overflow-x-auto" : "overflow-x-hidden"), style: { height }, children: [
    showAxis && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "absolute left-1 top-1 text-[10px] tabular-nums text-muted-foreground", children: valueText(max, formatValue) }),
      /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "absolute bottom-8 left-1 text-[10px] tabular-nums text-muted-foreground", children: "0" }),
      /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "absolute bottom-8 left-7 top-8 border-l border-border/60" })
    ] }),
    /* @__PURE__ */ jsx("div", { className: cn("flex h-full min-w-0 items-end", compact ? "gap-1.5" : cn("px-2", showAxis && "pl-10 pt-5", fits ? "gap-3" : "gap-1")), children: data.map((datum, index) => {
      const value = values[index];
      const unavailable = value === null;
      const percent = value === null ? 0 : max > 0 ? value / max * 100 : 0;
      const color = datum.color ?? TONE_COLOR3[datum.tone ?? "accent"];
      const text = unavailable ? unavailableLabel : valueText(value, formatValue);
      const label = `${datum.label}: ${text}`;
      return /* @__PURE__ */ jsxs("div", { className: cn("group flex h-full flex-1 flex-col items-center justify-end", compact ? "min-w-0 gap-1" : cn("gap-2", fits ? "min-w-14" : "min-w-0")), children: [
        /* @__PURE__ */ jsx("span", { className: cn("truncate text-center tabular-nums text-muted-foreground", compact ? "max-w-full text-[10px]" : "max-w-28 text-xs", index % every !== 0 && "invisible"), children: text }),
        /* @__PURE__ */ jsx("div", { className: "flex min-h-0 w-full flex-1 items-end justify-center", children: /* @__PURE__ */ jsx(
          "div",
          {
            role: onSelect ? "button" : "img",
            "aria-label": label,
            "aria-disabled": onSelect ? unavailable || void 0 : void 0,
            tabIndex: 0,
            onClick: (event) => {
              if (unavailable) return;
              event.currentTarget.focus({ preventScroll: true });
              onSelect?.(datum);
            },
            onKeyDown: (event) => {
              if (onSelect && (event.key === "Enter" || event.key === " ")) {
                event.preventDefault();
                if (!unavailable) onSelect(datum);
              }
            },
            className: cn(
              "relative flex w-full max-w-12 justify-center rounded-t-md outline-none transition-[height,opacity] focus-visible:ring-2 focus-visible:ring-accent-solid-strong focus-visible:ring-offset-2",
              unavailable ? "min-h-1 border border-dashed border-border bg-muted/50" : value === 0 ? "h-px" : "",
              onSelect && !unavailable && "cursor-pointer hover:opacity-80",
              onSelect && unavailable && "cursor-not-allowed"
            ),
            style: unavailable ? { height: "5%" } : { height: value === 0 ? "1px" : `${Math.max(percent, 2)}%`, backgroundColor: color },
            title: label
          }
        ) }),
        /* @__PURE__ */ jsx("span", { className: cn("text-center text-foreground", compact ? "text-[10px] whitespace-nowrap" : "max-w-28 truncate text-xs", index % every !== 0 && "invisible"), children: datum.label })
      ] }, `${datum.id}:${index}`);
    }) })
  ] }) });
}
function DonutChart({
  data,
  ariaLabel,
  formatValue,
  emptyLabel = "No data",
  unavailableLabel = "Unavailable",
  center,
  monochrome = false,
  size = 208,
  onSelect,
  density = "default",
  className
}) {
  const compact = density === "compact";
  const values = data.map(
    (datum) => typeof datum.value === "number" && Number.isFinite(datum.value) && datum.value >= 0 ? datum.value : null
  );
  const total = values.reduce((sum, value) => sum + (value ?? 0), 0);
  const hasValidValues = values.some((value) => value !== null);
  let cursor = 0;
  const stops = data.flatMap((datum, index) => {
    const value = values[index];
    if (value === null || value <= 0 || total <= 0) return [];
    const start = cursor / total * 100;
    cursor += value;
    const end = cursor / total * 100;
    return [`${datum.color ?? (monochrome ? monoColor(index) : TONE_COLOR3[datum.tone ?? "accent"])} ${start}% ${end}%`];
  });
  const ring = total > 0 ? `conic-gradient(${stops.join(", ")})` : "conic-gradient(var(--border) 0% 100%)";
  return /* @__PURE__ */ jsxs("figure", { role: "group", "aria-label": ariaLabel, className: cn("flex min-w-0 flex-wrap items-center justify-center", compact ? "gap-3" : "gap-6", className), children: [
    /* @__PURE__ */ jsx("div", { className: "relative shrink-0 rounded-full", style: { width: `min(${size}px, 100%)`, aspectRatio: "1 / 1", background: ring }, "aria-hidden": "true", children: /* @__PURE__ */ jsx("div", { className: cn("absolute inset-[18%] flex items-center justify-center overflow-hidden rounded-full border border-border/60 bg-background px-2 text-center font-medium tabular-nums", compact ? "text-xs" : "text-sm"), children: center ?? (hasValidValues ? valueText(total, formatValue) : emptyLabel) }) }),
    /* @__PURE__ */ jsx("ul", { className: cn("m-0 grid flex-1 list-none p-0", compact ? "min-w-0 gap-0.5" : "min-w-44 gap-2"), children: data.length === 0 ? /* @__PURE__ */ jsx("li", { className: "text-sm text-muted-foreground", children: emptyLabel }) : data.map((datum, index) => {
      const value = values[index];
      const available = value !== null;
      const percent = available && total > 0 ? value / total * 100 : null;
      const content = /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("span", { className: cn("shrink-0 rounded-sm", compact ? "mt-1 size-2" : "mt-1 size-2.5"), style: { backgroundColor: available ? datum.color ?? (monochrome ? monoColor(index) : TONE_COLOR3[datum.tone ?? "accent"]) : "var(--border)" }, "aria-hidden": "true" }),
        /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: datum.label }),
        /* @__PURE__ */ jsx("span", { className: "shrink-0 text-muted-foreground tabular-nums", children: available ? valueText(value, formatValue) : unavailableLabel }),
        /* @__PURE__ */ jsx("span", { className: cn("shrink-0 text-right text-muted-foreground tabular-nums", compact ? "w-8" : "w-12"), children: percent === null ? "\u2014" : `${percent.toFixed(compact ? 0 : 1)}%` })
      ] });
      return /* @__PURE__ */ jsx("li", { children: onSelect ? /* @__PURE__ */ jsx("button", { type: "button", disabled: !available, className: cn("flex w-full items-start gap-2 rounded-md text-left", compact ? "px-1 py-0.5 text-xs" : "px-2 py-1 text-sm", "outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-accent-solid-strong disabled:cursor-not-allowed disabled:opacity-60"), onClick: (event) => {
        event.currentTarget.focus({ preventScroll: true });
        onSelect(datum);
      }, children: content }) : /* @__PURE__ */ jsx("div", { className: cn("flex items-start gap-2", compact ? "px-1 py-0.5 text-xs" : "px-2 py-1 text-sm"), children: content }) }, `${datum.id}:${index}`);
    }) })
  ] });
}
function Heatmap({
  rows,
  columns,
  data,
  ariaLabel,
  formatValue,
  emptyLabel = "No data",
  unavailableLabel = "Unavailable",
  tone = "accent",
  onSelect,
  density = "table",
  rowLabels = "all",
  readout: showReadout = true,
  className
}) {
  const [active, setActive] = useState({ row: 0, column: 0 });
  const [hovered, setHovered] = useState(null);
  const refs = useRef([]);
  const color = TONE_COLOR3[tone];
  const values = useMemo(() => rows.flatMap((_, rowIndex) => columns.map((_2, columnIndex) => {
    const value = data[rowIndex]?.[columnIndex];
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  })), [rows, columns, data]);
  const maxMagnitude = Math.max(0, ...values.filter((value) => value !== null).map(Math.abs));
  const hasCells = rows.length > 0 && columns.length > 0;
  const rowCount = rows.length;
  const columnCount = columns.length;
  const readout = hovered ?? active;
  const activeRow = Math.min(active.row, Math.max(rowCount - 1, 0));
  const activeColumn = Math.min(active.column, Math.max(columnCount - 1, 0));
  const compact = density === "compact";
  const labelEvery = compact ? Math.max(1, Math.ceil(columnCount / 6)) : 1;
  useEffect(() => {
    setActive({ row: 0, column: 0 });
    setHovered(null);
    refs.current = [];
  }, [rowCount, columnCount]);
  const focusCell = (row, column) => {
    const next = { row: Math.max(0, Math.min(rowCount - 1, row)), column: Math.max(0, Math.min(columnCount - 1, column)) };
    setActive(next);
    refs.current[next.row * columnCount + next.column]?.focus();
  };
  const moveFocus = (event, row, column) => {
    let nextRow = row;
    let nextColumn = column;
    if (event.key === "ArrowUp") nextRow--;
    else if (event.key === "ArrowDown") nextRow++;
    else if (event.key === "ArrowLeft") nextColumn--;
    else if (event.key === "ArrowRight") nextColumn++;
    else if (event.key === "Home") nextColumn = 0;
    else if (event.key === "End") nextColumn = columnCount - 1;
    else return;
    event.preventDefault();
    focusCell(nextRow, nextColumn);
  };
  if (!hasCells) return /* @__PURE__ */ jsx("div", { role: "img", "aria-label": ariaLabel, className: cn("p-4 text-sm text-muted-foreground", className), children: emptyLabel });
  return /* @__PURE__ */ jsxs("div", { className: cn("min-w-0", className), children: [
    /* @__PURE__ */ jsx("div", { className: cn("max-w-full overflow-x-auto", !compact && "rounded-md border border-border/60"), children: /* @__PURE__ */ jsxs(
      "div",
      {
        role: "grid",
        "aria-label": ariaLabel,
        className: cn("grid", compact ? "w-full gap-[3px]" : "w-max min-w-full"),
        style: { gridTemplateColumns: compact ? `auto repeat(${columnCount}, minmax(0.625rem, 1fr))` : `minmax(4rem,auto) repeat(${columnCount}, minmax(3.25rem, 1fr))` },
        children: [
          /* @__PURE__ */ jsxs("div", { role: "row", className: "contents", children: [
            /* @__PURE__ */ jsx("span", { role: "columnheader", className: cn(compact ? "" : "sticky left-0 z-10 border-b border-border/60 bg-background p-2") }),
            columns.map((column, index) => /* @__PURE__ */ jsx(
              "span",
              {
                role: "columnheader",
                "aria-label": column,
                className: cn(
                  "text-xs font-medium text-muted-foreground",
                  compact ? "overflow-visible pb-1 text-[0.6875rem] leading-none whitespace-nowrap tabular-nums" : "border-b border-border/60 p-2 text-center"
                ),
                children: compact && (index % labelEvery !== 0 || index > 0 && columnCount - index < 3) ? "" : column
              },
              `${column}:${index}`
            ))
          ] }),
          rows.map((row, rowIndex) => /* @__PURE__ */ jsxs("div", { role: "row", className: "contents", children: [
            /* @__PURE__ */ jsx("span", { role: "rowheader", className: cn("flex items-center text-xs font-medium", !compact && "sticky left-0 z-10 bg-background", compact ? "pr-1.5 text-[0.6875rem] leading-none text-muted-foreground" : "px-2 py-1", !compact && rowIndex < rowCount - 1 && "border-b border-border/40"), children: compact && rowLabels === "alternate" && rowIndex % 2 === 0 ? /* @__PURE__ */ jsx("span", { className: "sr-only", children: row }) : row }),
            columns.map((column, columnIndex) => {
              const index = rowIndex * columnCount + columnIndex;
              const value = values[index];
              const unavailable = value === null;
              const label = `${row}, ${column}: ${unavailable ? unavailableLabel : valueText(value, formatValue)}`;
              const opacity = unavailable || maxMagnitude === 0 ? 0 : Math.max(0.12, Math.abs(value) / maxMagnitude);
              const empty = !unavailable && value === 0;
              return /* @__PURE__ */ jsx("div", { className: cn("group relative", !compact && "p-1", !compact && rowIndex < rowCount - 1 && "border-b border-border/40"), children: /* @__PURE__ */ jsx(
                "button",
                {
                  ref: (node) => {
                    refs.current[index] = node;
                  },
                  type: "button",
                  role: "gridcell",
                  "aria-label": label,
                  tabIndex: activeRow === rowIndex && activeColumn === columnIndex ? 0 : -1,
                  onFocus: () => setActive({ row: rowIndex, column: columnIndex }),
                  onMouseEnter: () => setHovered({ row: rowIndex, column: columnIndex }),
                  onMouseLeave: () => setHovered(null),
                  onClick: (event) => {
                    event.currentTarget.focus({ preventScroll: true });
                    setActive({ row: rowIndex, column: columnIndex });
                    onSelect?.(rowIndex, columnIndex);
                  },
                  onKeyDown: (event) => moveFocus(event, rowIndex, columnIndex),
                  className: cn(
                    "relative flex w-full items-center justify-center outline-none focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-accent-solid-strong",
                    compact ? cn("aspect-square rounded-[3px] transition-[box-shadow] hover:ring-1 hover:ring-foreground/50", unavailable ? "border border-dashed border-border/60" : empty && "bg-muted") : cn("h-9 min-w-12 rounded-sm border border-border/50 text-xs tabular-nums", unavailable ? "border-dashed bg-muted/50 text-muted-foreground" : "hover:border-foreground/60")
                  ),
                  style: unavailable || compact && empty ? void 0 : { backgroundColor: `color-mix(in srgb, ${color} ${opacity * 100}%, transparent)`, color: opacity >= 0.55 ? TONE_TEXT[tone] : "var(--foreground)" },
                  title: compact && showReadout ? void 0 : label,
                  children: !compact && /* @__PURE__ */ jsx("span", { className: "max-w-full truncate px-1", children: unavailable ? unavailableLabel : valueText(value, formatValue) })
                }
              ) }, `${rowIndex}:${columnIndex}`);
            })
          ] }, `${row}:${rowIndex}`))
        ]
      }
    ) }),
    showReadout && (() => {
      const row = rows[readout.row];
      const column = columns[readout.column];
      const value = data[readout.row]?.[readout.column];
      if (row === void 0 || column === void 0) return null;
      const available = typeof value === "number" && Number.isFinite(value);
      return /* @__PURE__ */ jsxs("p", { "aria-live": "off", className: "mt-2 break-words text-xs text-muted-foreground", children: [
        row,
        " \xB7 ",
        column,
        ": ",
        available ? valueText(value, formatValue) : unavailableLabel
      ] });
    })()
  ] });
}
var defaultClassNames = {
  toast: "bg-card border border-border rounded-xl shadow-lg p-4",
  title: "text-sm font-medium",
  description: "text-xs text-muted-foreground",
  actionButton: "bg-foreground text-background text-xs px-3 py-1.5 rounded-lg",
  cancelButton: "text-muted-foreground text-xs px-3 py-1.5 rounded-lg hover:bg-muted"
};
function Toaster({
  position = "bottom-right",
  visibleToasts = 1,
  expand = true,
  toastOptions,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    Toaster$1,
    {
      ...props,
      position,
      visibleToasts,
      expand,
      toastOptions: {
        ...toastOptions,
        classNames: {
          ...defaultClassNames,
          ...toastOptions?.classNames
        }
      }
    }
  );
}
var extras = (options) => ({
  ...options?.action ? { action: { label: options.action.label, onClick: () => options.action.onClick() } } : {},
  ...options?.duration !== void 0 ? { duration: options.duration } : {},
  ...options?.id !== void 0 ? { id: options.id } : {}
});
var toast = {
  success: (message, description, options) => {
    toast$1.success(message, {
      description,
      ...extras(options),
      icon: /* @__PURE__ */ jsx(CheckCircle2, { className: "w-5 h-5 text-success" })
    });
  },
  error: (message, description, options) => {
    toast$1.error(message, {
      description,
      ...extras(options),
      icon: /* @__PURE__ */ jsx(AlertCircle, { className: "w-5 h-5 text-error" })
    });
  },
  info: (message, description, options) => {
    toast$1.info(message, {
      description,
      ...extras(options),
      icon: /* @__PURE__ */ jsx(Info, { className: "w-5 h-5 text-info" })
    });
  },
  warning: (message, description, options) => {
    toast$1.warning(message, {
      description,
      ...extras(options),
      icon: /* @__PURE__ */ jsx(AlertTriangle, { className: "w-5 h-5 text-warning" })
    });
  },
  /**
   * A message with an Undo button, for something done at once that can still be taken back
   * (the caller does the real work only when `onUndo` was not called by the time it closes).
   */
  undo: (message, onUndo, options) => {
    return toast$1.message(message, {
      description: options?.description,
      duration: options?.duration ?? 6e3,
      action: { label: options?.label ?? "Undo", onClick: onUndo }
    });
  },
  loading: (message) => {
    return toast$1.loading(message, {
      icon: /* @__PURE__ */ jsx(Loader2, { className: "w-5 h-5 animate-spin" })
    });
  },
  dismiss: (id) => {
    toast$1.dismiss(id);
  },
  promise: (promise, messages) => {
    return toast$1.promise(promise, {
      loading: messages.loading,
      success: messages.success,
      error: messages.error
    });
  }
};
var useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
var CLIPPING_OVERFLOW = /^(auto|scroll|hidden|clip|overlay)$/;
function getClippingAncestors(element) {
  const ancestors = [];
  for (let ancestor = element.parentElement; ancestor; ancestor = ancestor.parentElement) {
    if (ancestor === document.body || ancestor === document.documentElement) continue;
    const style = window.getComputedStyle(ancestor);
    if (CLIPPING_OVERFLOW.test(style.overflowX || style.overflow) || CLIPPING_OVERFLOW.test(style.overflowY || style.overflow)) {
      ancestors.push(ancestor);
    }
  }
  return ancestors;
}
function getClippingBounds(element) {
  const bounds = {
    top: 0,
    right: window.innerWidth,
    bottom: window.innerHeight,
    left: 0
  };
  for (const ancestor of getClippingAncestors(element)) {
    const style = window.getComputedStyle(ancestor);
    const clipsX = CLIPPING_OVERFLOW.test(style.overflowX || style.overflow);
    const clipsY = CLIPPING_OVERFLOW.test(style.overflowY || style.overflow);
    const rect = ancestor.getBoundingClientRect();
    if (clipsX) {
      bounds.left = Math.max(bounds.left, rect.left);
      bounds.right = Math.min(bounds.right, rect.right);
    }
    if (clipsY) {
      bounds.top = Math.max(bounds.top, rect.top);
      bounds.bottom = Math.min(bounds.bottom, rect.bottom);
    }
  }
  return bounds;
}
function useAnchoredPosition(open, panelRef, opts) {
  const gutter = opts?.gutter ?? 8;
  const minHeight = opts?.minHeight ?? 160;
  const [pos, setPos] = useState({ shift: 0, maxHeight: void 0, maxWidth: void 0, placement: "bottom" });
  useIsoLayoutEffect(() => {
    if (!open) {
      setPos({ shift: 0, maxHeight: void 0, maxWidth: void 0, placement: "bottom" });
      return;
    }
    const el = panelRef.current;
    const parent = el?.offsetParent;
    if (!el || !parent) return;
    const compute = () => {
      const parentRect = parent.getBoundingClientRect();
      const bounds = getClippingBounds(el);
      const box = opts?.boundary?.current?.getBoundingClientRect();
      if (box) {
        bounds.left = Math.max(bounds.left, box.left);
        bounds.right = Math.min(bounds.right, box.right);
      }
      const availableWidth = Math.max(0, bounds.right - bounds.left - gutter * 2);
      const maxWidth = opts?.maxWidth === void 0 ? void 0 : Math.min(opts.maxWidth, availableWidth);
      const naturalWidth = maxWidth === void 0 ? el.offsetWidth : Math.min(el.offsetWidth, maxWidth);
      const appliedShift = (Number.parseFloat(el.style.marginLeft) || 0) - (Number.parseFloat(el.style.marginRight) || 0);
      const naturalLeft = parentRect.left + el.offsetLeft - appliedShift;
      const naturalRight = naturalLeft + naturalWidth;
      let dx = 0;
      if (naturalRight > bounds.right - gutter) dx = bounds.right - gutter - naturalRight;
      if (naturalLeft + dx < bounds.left + gutter) dx = bounds.left + gutter - naturalLeft;
      dx = Math.round(dx);
      const belowSpace = Math.max(0, Math.floor(bounds.bottom - parentRect.bottom - gutter));
      const aboveSpace = Math.max(0, Math.floor(parentRect.top - bounds.top - gutter));
      const naturalHeight = el.scrollHeight;
      const preferredHeight = Math.min(naturalHeight, minHeight);
      const placement = belowSpace >= preferredHeight || belowSpace >= aboveSpace ? "bottom" : "top";
      const side = placement === "bottom" ? belowSpace : aboveSpace;
      const maxHeight = naturalHeight > side ? side : void 0;
      setPos((current) => current.shift === dx && current.maxHeight === maxHeight && current.maxWidth === maxWidth && current.placement === placement ? current : { shift: dx, maxHeight, maxWidth, placement });
    };
    let frame = 0;
    const scheduleMeasure = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        compute();
      });
    };
    compute();
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleMeasure) : null;
    if (resizeObserver) {
      const observed = /* @__PURE__ */ new Set([el, parent, ...getClippingAncestors(el)]);
      observed.forEach((element) => resizeObserver.observe(element));
    }
    window.addEventListener("resize", compute);
    window.addEventListener("scroll", scheduleMeasure, { capture: true, passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", compute);
      window.removeEventListener("scroll", scheduleMeasure, true);
    };
  }, [open, gutter, minHeight, opts?.maxWidth, panelRef]);
  return pos;
}
function CommandPalette({
  open,
  onClose,
  query,
  onQueryChange,
  items = [],
  loading = false,
  empty,
  initial,
  footer,
  labels,
  className
}) {
  const { Link } = useYunUI();
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const listId = useId();
  useEffect(() => setMounted(true), []);
  useEffect(() => setCursor(0), [items]);
  const { present, shown } = usePresence(open);
  useEffect(() => {
    if (open && present && mounted) inputRef.current?.focus();
  }, [open, present, mounted]);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);
  const select = useCallback(
    (item) => {
      if (!item) return;
      item.onSelect?.();
      onClose();
    },
    [onClose]
  );
  const onKeyDown = (event) => {
    if (isComposingKey(event)) return;
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (items.length === 0) return;
      setCursor((c) => {
        const next = event.key === "ArrowDown" ? c + 1 : c - 1;
        const wrapped = (next + items.length) % items.length;
        listRef.current?.querySelectorAll("[data-command-item]")[wrapped]?.scrollIntoView({ block: "nearest" });
        return wrapped;
      });
      return;
    }
    if (event.key === "Enter") {
      const item = items[cursor];
      if (item?.href) {
        listRef.current?.querySelectorAll("[data-command-item]")[cursor]?.click();
        return;
      }
      event.preventDefault();
      select(item);
    }
  };
  const grouped = useMemo(() => {
    const out = [];
    for (const item of items) {
      const last = out[out.length - 1];
      if (last && last.group === item.group) last.items.push(item);
      else out.push({ group: item.group, items: [item] });
    }
    return out;
  }, [items]);
  if (!present || !mounted) return null;
  let index = -1;
  return createPortal(
    /* @__PURE__ */ jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-label": labels?.title ?? "Search",
        "data-state": shown ? "open" : "closed",
        className: cn(
          "fixed inset-0 z-100 flex items-start justify-center bg-black/40 px-4 pt-[12vh] transition-opacity duration-(--dur-fast) ease-out motion-reduce:transition-none",
          shown ? "opacity-100" : "opacity-0"
        ),
        onMouseDown: (e) => {
          if (e.target === e.currentTarget) onClose();
        },
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            onKeyDown,
            className: cn(
              "w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-popover shadow-lg shadow-black/5 transition-[opacity,transform] duration-(--dur-fast) ease-out motion-reduce:transition-none",
              shown ? "translate-y-0 scale-100 opacity-100" : "-translate-y-1 scale-[0.98] opacity-0",
              className
            ),
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2.5 border-b border-border px-4", children: [
                /* @__PURE__ */ jsx(Search, { "aria-hidden": true, className: "h-4 w-4 shrink-0 text-muted-foreground" }),
                /* @__PURE__ */ jsx(
                  "input",
                  {
                    ref: inputRef,
                    value: query,
                    onChange: (e) => onQueryChange(e.target.value),
                    placeholder: labels?.placeholder ?? "Search\u2026",
                    className: "h-12 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground",
                    autoComplete: "off",
                    spellCheck: false,
                    role: "combobox",
                    "aria-expanded": items.length > 0,
                    "aria-controls": listId,
                    "aria-activedescendant": items.length ? `${listId}-${cursor}` : void 0
                  }
                ),
                loading && /* @__PURE__ */ jsx(Spinner, { className: "h-4 w-4 shrink-0" }),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: onClose,
                    "aria-label": labels?.close ?? "Close",
                    className: "rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    children: /* @__PURE__ */ jsx(X, { className: "h-4 w-4" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsx(
                ScrollFade,
                {
                  ref: listRef,
                  id: listId,
                  role: "listbox",
                  "aria-label": labels?.title ?? "Search",
                  className: "max-h-[55vh] p-1.5",
                  tabIndex: -1,
                  children: loading && items.length === 0 ? /* @__PURE__ */ jsx("div", { className: "p-8 text-center text-sm text-muted-foreground", children: "\u2026" }) : items.length === 0 ? /* @__PURE__ */ jsx("div", { className: "p-6 text-center text-sm text-muted-foreground", children: query ? empty : initial }) : grouped.map((section, s) => /* @__PURE__ */ jsxs("div", { children: [
                    section.group && /* @__PURE__ */ jsx("div", { className: "px-3 pt-2 pb-1 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase", children: section.group }),
                    section.items.map((item) => {
                      index += 1;
                      const active = index === cursor;
                      const myIndex = index;
                      const rowClass = cn(
                        "flex w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left transition-colors outline-none",
                        active ? "bg-foreground/5" : "hover:bg-foreground/5"
                      );
                      const body = /* @__PURE__ */ jsxs(Fragment, { children: [
                        item.icon && /* @__PURE__ */ jsx("span", { className: "mt-0.5 shrink-0 text-muted-foreground", children: item.icon }),
                        /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
                          /* @__PURE__ */ jsx("span", { className: "block truncate text-sm", children: item.title }),
                          item.description && /* @__PURE__ */ jsx("span", { className: "text-caption block truncate", children: item.description })
                        ] })
                      ] });
                      const shared = {
                        id: `${listId}-${myIndex}`,
                        role: "option",
                        "aria-selected": active,
                        "data-command-item": true,
                        onMouseEnter: () => setCursor(myIndex),
                        className: rowClass
                      };
                      return item.href ? /* @__PURE__ */ jsx(
                        Link,
                        {
                          href: item.href,
                          ...shared,
                          onClick: () => {
                            item.onSelect?.();
                            onClose();
                          },
                          children: body
                        },
                        item.id
                      ) : /* @__PURE__ */ jsx(
                        "button",
                        {
                          type: "button",
                          ...shared,
                          onClick: () => select(item),
                          children: body
                        },
                        item.id
                      );
                    })
                  ] }, section.group ?? s))
                }
              ),
              footer != null && /* @__PURE__ */ jsx("div", { className: "text-caption flex items-center justify-between gap-3 border-t border-border px-4 py-2.5", children: footer })
            ]
          }
        )
      }
    ),
    document.body
  );
}
function useCommandPaletteShortcut(onOpen) {
  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpen();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onOpen]);
}

export { AnimatedNumber, AreaChart, BarChart, BarModel, BentoCard, BentoGrid, BurstGovernor, ChoiceCard, Collapsible, CollapsibleContent2 as CollapsibleContent, CollapsibleTrigger2 as CollapsibleTrigger, CommandPalette, CustomSelect, DonutChart, EmptyValue, FileDropzone, Gauge, Heatmap, HeldText, HoldButton, HugWidth, ListItem, LiveBar, LiveNumber, LiveSparkline, Marquee, MetricHero, MotionNumber, NavItem, NavTabs, PaletteSwatches, Presence, READOUT_MS, Readout, ScrollArea, ScrollBar, SegmentMeter, SegmentedBar, SegmentedMultiSelect, SegmentedSelect, SegmentedTray, ShinyButton, SkeletonSwap, StableHeight, StackedProgress, StepSlider, Switch, Ticker, TimeSeriesChart, Toaster, Toolbar, ToolbarItem, UnitValue, WidthRatchet, balancedBreaks, mayAnimate, meterPosition, reducedMotion, runViewTransition, segmentBand, slide, sparkGeometry, stackedFractions, ticker, toast, useAnchoredPosition, useCommandPaletteShortcut, useSlidingPill, useViewTransition };
//# sourceMappingURL=chunk-YO6WJMIW.js.map
//# sourceMappingURL=chunk-YO6WJMIW.js.map