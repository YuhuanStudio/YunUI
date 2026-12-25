"use client";
import { Spinner } from './chunk-5FCHPPN4.js';
import { ScrollFade } from './chunk-6EGRD5W5.js';
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { usePresence } from './chunk-PCTRXDER.js';
import { useYunUI } from './chunk-CR3LZQJ4.js';
import { cn } from './chunk-HB7CGNBN.js';
import { useState, useRef, useId, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Search, X } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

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

export { CommandPalette, useCommandPaletteShortcut };
//# sourceMappingURL=chunk-JY3WDD4R.js.map
//# sourceMappingURL=chunk-JY3WDD4R.js.map