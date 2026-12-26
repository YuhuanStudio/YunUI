"use client";
import { useLayerEscape, scrimClass } from './chunk-BZFTAX2U.js';
import { ScrollFade } from './chunk-TMSKWHPO.js';
import { StateMessage } from './chunk-XAWVBANJ.js';
import { Spinner } from './chunk-JOEKYTWT.js';
import { usePresence, useFocusTrap, useBodyScrollLock } from './chunk-5Z23PGLO.js';
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { IconAction, rowHeadingClass, dialogClass } from './chunk-MNURJOQA.js';
import { useYunUI } from './chunk-R6A664MJ.js';
import { cn } from './chunk-B6TUHL4I.js';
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
  const [cursorId, setCursorId] = useState(null);
  const cursor = Math.max(0, items.findIndex((item) => item.id === cursorId));
  const setCursor = (index2) => setCursorId(items[index2]?.id ?? null);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const listId = useId();
  useEffect(() => setMounted(true), []);
  useEffect(() => setCursorId(null), [query, open]);
  const { present, shown } = usePresence(open);
  const panelRef = useRef(null);
  useFocusTrap(panelRef, open && present && mounted);
  useEffect(() => {
    if (open && present && mounted) inputRef.current?.focus();
  }, [open, present, mounted]);
  useBodyScrollLock(open);
  useLayerEscape(open, onClose, panelRef);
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
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (items.length === 0) return;
      const to = (cursor + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      setCursor(to);
      listRef.current?.querySelectorAll("[data-command-item]")[to]?.scrollIntoView({ block: "nearest" });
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
          "fixed inset-0 z-100 flex items-start justify-center px-4 pt-[12vh] transition-opacity duration-(--dur-fast) ease-out motion-reduce:transition-none",
          scrimClass,
          shown ? "opacity-100" : "opacity-0"
        ),
        onMouseDown: (e) => {
          if (e.target === e.currentTarget) onClose();
        },
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            ref: panelRef,
            onKeyDown,
            className: cn(
              dialogClass,
              "w-full max-w-xl overflow-hidden transition-[opacity,transform] duration-(--dur-fast) ease-out motion-reduce:transition-none",
              shown ? "translate-y-0 scale-100 opacity-100" : "-translate-y-1 scale-[0.98] opacity-0",
              className
            ),
            children: [
              /* @__PURE__ */ jsxs("div", { className: "mx-1.5 mt-1.5 flex h-9 items-center gap-2 rounded-full bg-muted pl-3 pr-1", children: [
                /* @__PURE__ */ jsx(Search, { "aria-hidden": true, className: "size-3.5 shrink-0 text-muted-foreground" }),
                /* @__PURE__ */ jsx(
                  "input",
                  {
                    ref: inputRef,
                    value: query,
                    onChange: (e) => onQueryChange(e.target.value),
                    placeholder: labels?.placeholder ?? "Search\u2026",
                    className: "h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-ui",
                    autoComplete: "off",
                    spellCheck: false,
                    "data-layer-field": "",
                    role: "combobox",
                    "aria-label": labels?.title ?? "Search",
                    "aria-expanded": items.length > 0,
                    "aria-controls": listId,
                    "aria-activedescendant": items.length ? `${listId}-${cursor}` : void 0
                  }
                ),
                loading && items.length > 0 && /* @__PURE__ */ jsx(Spinner, { size: "sm" }),
                /* @__PURE__ */ jsx(IconAction, { size: "md", label: labels?.close ?? "Close", onClick: onClose, children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
              ] }),
              /* @__PURE__ */ jsx(
                ScrollFade,
                {
                  ref: listRef,
                  id: listId,
                  role: "listbox",
                  "aria-label": labels?.title ?? "Search",
                  className: "max-h-[55vh] px-1 py-2 yunui-soft-edges",
                  tabIndex: -1,
                  children: loading && items.length === 0 ? /* @__PURE__ */ jsx(StateMessage, { status: "loading", size: "panel" }) : items.length === 0 ? /* @__PURE__ */ jsx("div", { className: "px-3 py-5 text-center text-ui text-muted-foreground", children: query ? empty : initial }) : grouped.map((section, s) => /* @__PURE__ */ jsxs("div", { children: [
                    section.group && /* @__PURE__ */ jsx("div", { className: rowHeadingClass, children: section.group }),
                    section.items.map((item) => {
                      index += 1;
                      const active = index === cursor;
                      const myIndex = index;
                      const detail = !!item.description;
                      const body = /* @__PURE__ */ jsxs(Fragment, { children: [
                        item.icon && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex size-5 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-3.5", children: item.icon }),
                        /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
                          /* @__PURE__ */ jsx("span", { className: "block truncate", children: item.title }),
                          detail && /* @__PURE__ */ jsx("span", { className: "block truncate text-2xs font-normal text-muted-foreground", children: item.description })
                        ] })
                      ] });
                      const shared = {
                        id: `${listId}-${myIndex}`,
                        role: "option",
                        "aria-selected": active,
                        "data-command-item": true,
                        // Focus stays in the input; the rows are chosen with the arrows.
                        tabIndex: -1,
                        // Rows touch each other: the phone's enlarged target would only add a scrollbar.
                        "data-no-tap-target": "",
                        "data-highlighted": active ? "" : void 0,
                        "data-lines": detail ? 2 : void 0,
                        // Move, not enter: a list scrolling under a resting pointer keeps the keyboard's row.
                        onMouseMove: () => setCursor(myIndex),
                        className: cn("dropdown-item w-full gap-2 text-left", detail ? "min-h-11 py-1" : "min-h-8 py-1.5")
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
              footer != null && // A legend of keys is no use without a keyboard, and takes room from the list.
              /* @__PURE__ */ jsx("div", { className: "flex items-center justify-between gap-3 [@media(hover:none)]:has-[kbd]:hidden px-4 pb-2.5 pt-1.5 text-xs text-muted-foreground", children: footer })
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
//# sourceMappingURL=chunk-4JDTY6NN.js.map
//# sourceMappingURL=chunk-4JDTY6NN.js.map