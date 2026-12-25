"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import { isComposingKey } from '../lib/composing.js';
import { useState, useRef, useMemo, useId, useEffect } from 'react';
import { ChevronDown, Search, Loader2, X } from 'lucide-react';
import { useYunUI } from '../adapters/context.js';
import { FloatingPanel } from '../lib/floating-panel.js';
import { useDismissOnOutside } from '../lib/hooks.js';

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

export { CustomSelect };
//# sourceMappingURL=custom-select.js.map
//# sourceMappingURL=custom-select.js.map