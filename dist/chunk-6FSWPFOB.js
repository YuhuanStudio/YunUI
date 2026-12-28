"use client";
import { Input } from './chunk-KXIMVJGD.js';
import { onDemand } from './chunk-ZKCJNDIN.js';
import { StateMessage } from './chunk-6QDKOE7U.js';
import { rovingIndex } from './chunk-7NZQUPSB.js';
import { useShownBlocks, canWindow, toBlocks, RowBlock } from './chunk-HG5FLMWB.js';
import { IconAction, Chevron, disclosureClass, TextAction, rowHeadingClass } from './chunk-NHSJQR4H.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { useState, useDeferredValue, useRef, useMemo, useEffect } from 'react';
import { MoreHorizontal, PinOff, Pin, Search, Pencil, Download, ArchiveRestore, Archive, Trash2 } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var extras = /* @__PURE__ */ onDemand(() => import('./parts/chat/conversation-extras.js'));
var exporter = /* @__PURE__ */ onDemand(() => import('./parts/chat/conversation-export.js'));
var DAY = 864e5;
var lower = /* @__PURE__ */ new WeakMap();
function searchable(item) {
  let kept = lower.get(item);
  if (!kept || kept.from !== item.title || kept.of !== item.text) {
    const title = item.title.toLowerCase();
    kept = { title, all: item.text ? `${title}
${item.text.toLowerCase()}` : title, from: item.title, of: item.text };
    lower.set(item, kept);
  }
  return kept;
}
function snippetOf(item, words) {
  if (!item.text || words.every((word2) => searchable(item).title.includes(word2))) return void 0;
  const text = item.text.replace(/\s+/g, " ");
  const low = text.toLowerCase();
  const word = words.find((w) => !searchable(item).title.includes(w) && low.includes(w));
  if (!word) return void 0;
  const at = low.indexOf(word);
  const from = Math.max(0, at - 18);
  return `${from > 0 ? "\u2026" : ""}${text.slice(from, at + word.length + 60)}`;
}
function marked(text, pattern) {
  if (!pattern) return text;
  return text.split(pattern).map((piece, i) => i % 2 ? /* @__PURE__ */ jsx("mark", { className: "bg-transparent font-semibold text-foreground underline decoration-border underline-offset-2", children: piece }, i) : piece);
}
function headingOf(time, today, zone, locale, labels) {
  if (time >= today) return labels?.today ?? "Today";
  if (time >= today - DAY) return labels?.yesterday ?? "Yesterday";
  if (time >= today - 7 * DAY) return labels?.week ?? "Previous 7 days";
  if (time >= today - 30 * DAY) return labels?.month ?? "Previous 30 days";
  const year = (at) => zone ? new Date(at).getUTCFullYear() : new Date(at).getFullYear();
  return new Intl.DateTimeFormat(locale, { month: "long", year: year(time) === year(today) ? void 0 : "numeric", timeZone: zone }).format(time);
}
var never = () => () => {
};
function arrange(items, groupBy, today, zone, locale, labels, words) {
  const by = groupBy ?? (items.some((item) => item.updatedAt != null) ? "day" : "group");
  const time = (item) => item.updatedAt == null ? 0 : +new Date(item.updatedAt);
  const ordered = by === "day" ? [...items].sort((a, b) => time(b) - time(a)) : items;
  const groups = /* @__PURE__ */ new Map();
  const pinned = [];
  for (const item of ordered) {
    const entry = { kind: "row", key: item.id, item, snippet: words.length ? snippetOf(item, words) : void 0 };
    if (item.pinned) {
      pinned.push(entry);
      continue;
    }
    const label = by === "day" && item.updatedAt != null ? headingOf(time(item), today, zone, locale, labels) : by === "group" ? item.group ?? "" : "";
    const group = groups.get(label);
    if (group) group.push(entry);
    else groups.set(label, [entry]);
  }
  const rest = [];
  for (const [label, rows] of groups) {
    if (label) rest.push({ kind: "heading", key: `#${label}`, label });
    rest.push(...rows);
  }
  if (pinned.length) pinned.unshift({ kind: "heading", key: "#pinned", label: labels?.pinned ?? "Pinned" });
  return { pinned, rest };
}
var Row = /* @__PURE__ */ React.memo(function Row2({ item, snippet, pattern, active, cursor, renaming, menuOpen, hasMenu, canPin, act, labels }) {
  const tab = cursor ? 0 : -1;
  const pin = item.pinned ? labels?.unpin ?? "Unpin" : labels?.pin ?? "Pin";
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-id": item.id,
      "data-pinned": item.pinned ? "" : void 0,
      "data-pinnable": canPin ? "" : void 0,
      className: "yunui-conversation nav-item-row",
      onContextMenu: hasMenu && !renaming ? (event) => {
        event.preventDefault();
        act.current.menu(item.id, event.currentTarget);
      } : void 0,
      children: [
        renaming ? /* @__PURE__ */ jsx("div", { className: "px-1.5 py-0.5", children: /* @__PURE__ */ jsx(React.Suspense, { fallback: /* @__PURE__ */ jsx("div", { className: "h-7" }), children: /* @__PURE__ */ jsx(Renaming, { item, label: labels?.renameField ?? "Conversation title", act }) }) }) : /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            "data-row": "",
            tabIndex: tab,
            "aria-current": active ? "true" : void 0,
            "aria-busy": item.running || void 0,
            className: cn("nav-item min-h-8 w-full py-1.5 text-left", active && "active"),
            onClick: () => act.current.select(item.id),
            children: [
              /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "nav-state-indicator", "data-active": active ? "true" : "false", "data-running": item.running ? "true" : void 0 }),
              item.icon,
              /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
                /* @__PURE__ */ jsx("span", { className: cn("block truncate", item.unread && "font-semibold text-foreground"), title: item.title, children: marked(item.title, pattern) }),
                (snippet || item.meta != null && item.meta !== false && item.meta !== "") && /* @__PURE__ */ jsx("span", { "data-yunui": "conversation-meta", className: "block truncate text-2xs font-normal leading-4 text-muted-foreground", children: snippet ? marked(snippet, pattern) : item.meta })
              ] }),
              item.running && /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels?.running ?? "Running" }),
              item.unread && /* @__PURE__ */ jsxs("span", { className: "flex shrink-0 items-center", children: [
                /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "size-1.5 rounded-full bg-foreground" }),
                /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels?.unread ?? "Unread" })
              ] })
            ]
          }
        ),
        !renaming && (hasMenu || canPin) && /* @__PURE__ */ jsxs("div", { className: "nav-item-action", children: [
          hasMenu && /* @__PURE__ */ jsx(IconAction, { label: `${labels?.more ?? "More"}: ${item.title}`, tabIndex: tab, "aria-haspopup": "menu", "aria-expanded": menuOpen, onClick: (event) => act.current.menu(item.id, event.currentTarget), children: /* @__PURE__ */ jsx(MoreHorizontal, { "aria-hidden": true }) }),
          canPin && // with no pointer to bring it, one button a row: the pin is in the menu
          /* @__PURE__ */ jsx(IconAction, { label: `${pin}: ${item.title}`, "data-pin": "", className: "[@media(hover:none)]:hidden", tabIndex: tab, onClick: () => act.current.pin(item), children: item.pinned ? /* @__PURE__ */ jsx(PinOff, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Pin, { "aria-hidden": true }) })
        ] })
      ]
    }
  );
});
function Renaming({ item, label, act }) {
  const part = React.use(extras());
  return part ? /* @__PURE__ */ jsx(part.RenameField, { title: item.title, label, onDone: (title) => act.current.renamed(item.id, title) }) : null;
}
function Part({ draw }) {
  const part = React.use(extras());
  return part ? /* @__PURE__ */ jsx(Fragment, { children: draw(part) }) : null;
}
var later = (draw) => /* @__PURE__ */ jsx(React.Suspense, { fallback: null, children: /* @__PURE__ */ jsx(Part, { draw }) });
function ConversationList({
  items,
  activeId,
  onSelect,
  groupBy,
  now,
  locale = "en-US",
  searchable: hasSearch = false,
  query: queryProp,
  onQueryChange,
  filter = true,
  onRename,
  onDelete,
  onRestore,
  onPin,
  onArchive,
  actions,
  exportConversation,
  exportFormats = ["markdown", "json"],
  hasMore = false,
  onLoadMore,
  loadingMore = false,
  loading = false,
  error,
  onRetry,
  header,
  labels,
  className
}) {
  const [ownQuery, setOwnQuery] = useState("");
  const query = queryProp ?? ownQuery;
  const deferred = useDeferredValue(query);
  const [renaming, setRenaming] = useState(null);
  const [menu, setMenu] = useState(null);
  const [deleted, setDeleted] = useState(null);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);
  const [cursorId, setCursorId] = useState(null);
  const root = useRef(null);
  const list = useRef(null);
  const focusNext = useRef(null);
  const [, shownBlock] = useShownBlocks();
  const words = useMemo(() => deferred.toLowerCase().split(/\s+/).filter(Boolean), [deferred]);
  const pattern = useMemo(() => words.length ? new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi") : null, [words]);
  const zone = React.useSyncExternalStore(never, () => void 0, () => "UTC");
  const today = new Date(now ?? Date.now())[zone ? "setUTCHours" : "setHours"](0, 0, 0, 0);
  const { pinned, rest, archived } = useMemo(() => {
    const found = filter && words.length ? items.filter((item) => words.every((word) => searchable(item).all.includes(word))) : items;
    const live = found.filter((item) => !item.archived);
    return {
      ...arrange(live, groupBy, today, zone, locale, labels, words),
      archived: found.filter((item) => item.archived).map((item) => ({ kind: "row", key: item.id, item, snippet: words.length ? snippetOf(item, words) : void 0 }))
    };
  }, [items, words, filter, groupBy, today, zone, locale, labels?.today, labels?.yesterday, labels?.week, labels?.month, labels?.pinned]);
  const showArchived = archiveOpen || words.length > 0 && archived.length > 0;
  const order = useMemo(() => [...pinned, ...rest, ...showArchived ? archived : []].flatMap((entry) => entry.kind === "row" ? [entry.item.id] : []), [pinned, rest, archived, showArchived]);
  const cursor = cursorId && order.includes(cursorId) ? cursorId : activeId && order.includes(activeId) ? activeId : order[0];
  const windowed = canWindow(rest.length);
  const blocks = useMemo(() => windowed ? toBlocks(rest) : [rest], [rest, windowed]);
  const rowButton = (id) => list.current?.querySelector(`[data-id="${id.replace(/["\\]/g, "\\$&")}"] [data-row]`);
  const focusRow = (id) => {
    focusNext.current = id;
    setCursorId(id);
  };
  useEffect(() => {
    const id = focusNext.current;
    if (!id) return;
    const button = rowButton(id);
    if (!button) return;
    focusNext.current = null;
    button.focus({ preventScroll: true });
    button.scrollIntoView?.({ block: "nearest" });
  });
  const byId = (id) => items.find((item) => item.id === id);
  const remove = (id) => {
    const item = byId(id);
    if (!item || !onDelete) return;
    const at = order.indexOf(id);
    const next = order[at + 1] ?? order[at - 1];
    onDelete(id);
    if (onRestore) setDeleted({ id, title: item.title });
    if (next) focusRow(next);
  };
  const act = useRef(null);
  act.current = {
    select: (id) => {
      setCursorId(id);
      onSelect?.(id);
    },
    pin: (item) => {
      onPin?.(item.id, !item.pinned);
      focusRow(item.id);
    },
    menu: (id, anchor) => {
      const box = root.current.getBoundingClientRect();
      const at = anchor.getBoundingClientRect();
      setCursorId(id);
      setMenu({ id, at: { top: at.top - box.top, left: at.left - box.left, width: at.width, height: at.height } });
    },
    renamed: (id, title) => {
      if (title) onRename?.(id, title);
      setRenaming(null);
      focusRow(id);
    }
  };
  const exportAs = async (item, format) => {
    setExportFailed(false);
    try {
      const [part, data] = await Promise.all([exporter(), exportConversation(item.id)]);
      if (!part) return setExportFailed(true);
      part.saveConversation(format, item.title, data, { you: labels?.you ?? "You", assistant: labels?.assistant ?? "Assistant", sources: labels?.sources ?? "Sources" });
    } catch {
      setExportFailed(true);
    }
  };
  const menuItems = (item) => [
    ...onRename ? [{ id: "rename", label: labels?.rename ?? "Rename", icon: /* @__PURE__ */ jsx(Pencil, { "aria-hidden": true }), onSelect: () => setRenaming(item.id) }] : [],
    // on touch the pin's button is not drawn, so it is here as well
    ...onPin ? [{ id: "pin", label: item.pinned ? labels?.unpin ?? "Unpin" : labels?.pin ?? "Pin", icon: item.pinned ? /* @__PURE__ */ jsx(PinOff, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Pin, { "aria-hidden": true }), onSelect: () => onPin(item.id, !item.pinned) }] : [],
    ...exportConversation ? exportFormats.map((format) => ({ id: `export-${format}`, label: format === "json" ? labels?.exportJson ?? "Export as JSON" : labels?.exportMarkdown ?? "Export as Markdown", icon: /* @__PURE__ */ jsx(Download, { "aria-hidden": true }), onSelect: () => void exportAs(item, format) })) : [],
    ...actions?.(item) ?? [],
    ...onArchive ? [{ id: "archive", label: item.archived ? labels?.unarchive ?? "Unarchive" : labels?.archive ?? "Archive", icon: item.archived ? /* @__PURE__ */ jsx(ArchiveRestore, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Archive, { "aria-hidden": true }), onSelect: () => onArchive(item.id, !item.archived) }] : [],
    ...onDelete ? [{ id: "delete", label: labels?.delete ?? "Delete", icon: /* @__PURE__ */ jsx(Trash2, { "aria-hidden": true }), danger: true, onSelect: () => remove(item.id) }] : []
  ];
  const hasMenu = Boolean(onRename || onDelete || onArchive || onPin || actions || exportConversation);
  const onKeyDown = (event) => {
    const at = event.target.closest("[data-id]");
    const id = at?.getAttribute("data-id");
    if (!id || !event.target.closest("button")) return;
    if (event.key === "F2" && onRename) {
      event.preventDefault();
      setRenaming(id);
      return;
    }
    if (event.key === "Delete" && onDelete) {
      event.preventDefault();
      remove(id);
      return;
    }
    if (event.key === "ContextMenu" || event.key === "F10" && event.shiftKey) {
      if (!hasMenu) return;
      event.preventDefault();
      act.current.menu(id, at.querySelector("[aria-haspopup=menu]") ?? at);
      return;
    }
    const next = rovingIndex(event.key, order.indexOf(id), order.length, "vertical");
    if (next == null || !order[next]) return;
    event.preventDefault();
    focusRow(order[next]);
  };
  const end = useRef(null);
  const more = useRef(onLoadMore);
  more.current = onLoadMore;
  useEffect(() => {
    const node = end.current;
    if (!node || !hasMore || loadingMore || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[entries.length - 1].isIntersecting) more.current?.();
    }, { root: list.current, rootMargin: "0px 0px 200px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, items.length]);
  const top = (pinned[0] ?? rest[0])?.key;
  const draw = (entry) => entry.kind === "heading" ? /* @__PURE__ */ jsx("div", { role: "presentation", className: cn(rowHeadingClass, entry.key === top ? "pt-1" : "pt-3"), children: entry.label }, entry.key) : /* @__PURE__ */ jsx(
    Row,
    {
      item: entry.item,
      snippet: entry.snippet,
      pattern,
      active: entry.item.id === activeId,
      cursor: entry.item.id === cursor,
      renaming: renaming === entry.item.id,
      menuOpen: menu?.id === entry.item.id,
      hasMenu,
      canPin: Boolean(onPin),
      act,
      labels
    },
    entry.key
  );
  const nothing = pinned.length === 0 && rest.length === 0 && archived.length === 0;
  const menuItem = menu ? byId(menu.id) : void 0;
  return /* @__PURE__ */ jsxs("div", { ref: root, "data-yunui": "conversation-list", className: cn("relative flex h-full min-h-0 w-full min-w-0 flex-col gap-1", className), onPointerEnter: () => void extras(), onFocus: () => void extras(), children: [
    header,
    hasSearch && /* @__PURE__ */ jsx(
      Input,
      {
        type: "search",
        icon: /* @__PURE__ */ jsx(Search, { "aria-hidden": true, className: "size-3.5" }),
        className: "h-8 pl-9",
        "aria-label": labels?.search ?? "Search conversations",
        placeholder: labels?.search ?? "Search conversations",
        value: query,
        onChange: (event) => {
          setOwnQuery(event.target.value);
          onQueryChange?.(event.target.value);
          if (list.current) list.current.scrollTop = 0;
        },
        onKeyDown: (event) => {
          if (event.key === "ArrowDown" && order[0]) {
            event.preventDefault();
            focusRow(order[0]);
          }
        }
      }
    ),
    /* @__PURE__ */ jsx("div", { ref: list, role: "group", "aria-label": labels?.list ?? "Conversations", "aria-busy": loading || void 0, onKeyDown, className: "yunui-soft-edges -mr-(--yunui-scrollbar,0px) min-h-0 flex-1 [overflow-y:var(--yunui-scroll,auto)] overscroll-contain [overflow-anchor:none] [scrollbar-gutter:stable]", children: loading && nothing ? /* @__PURE__ */ jsx(StateMessage, { status: "loading", size: "panel", title: labels?.loading ?? "Loading\u2026" }) : error && nothing ? /* @__PURE__ */ jsx(StateMessage, { status: "error", size: "panel", title: labels?.error ?? "Could not load conversations", description: error, onRetry, retryLabel: labels?.retry ?? "Retry" }) : nothing ? /* @__PURE__ */ jsx(StateMessage, { size: "panel", title: words.length ? labels?.noMatches ?? "No matching conversations" : labels?.empty ?? "No conversations yet" }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      pinned.length > 0 && /* @__PURE__ */ jsx("div", { role: "presentation", children: pinned.map(draw) }),
      blocks.map((block, i) => windowed ? /* @__PURE__ */ jsx(
        RowBlock,
        {
          listRef: list,
          count: block.length,
          estimate: block.some((entry) => entry.kind === "row" && entry.item.meta != null) ? 48 : 34,
          startShown: i === 0,
          keep: block.some((entry) => entry.kind === "row" && (entry.item.id === cursor || entry.item.id === renaming || entry.item.id === menu?.id)),
          onShown: (shown) => shownBlock(String(i), shown),
          children: () => block.map(draw)
        },
        block[0]?.key ?? i
      ) : /* @__PURE__ */ jsx("div", { role: "presentation", children: block.map(draw) }, i)),
      archived.length > 0 && /* @__PURE__ */ jsxs("div", { role: "presentation", className: "pt-2", children: [
        /* @__PURE__ */ jsxs("button", { type: "button", "aria-expanded": showArchived, onClick: () => setArchiveOpen(!showArchived), className: cn(disclosureClass, "text-muted-foreground"), children: [
          /* @__PURE__ */ jsxs("span", { className: "flex-1 text-2xs font-medium", children: [
            labels?.archived ?? "Archived",
            " ",
            /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: archived.length })
          ] }),
          /* @__PURE__ */ jsx(Chevron, { open: showArchived })
        ] }),
        showArchived && archived.map(draw)
      ] }),
      error ? /* @__PURE__ */ jsx(StateMessage, { status: "error", size: "line", title: error, onRetry, retryLabel: labels?.retry ?? "Retry" }) : null,
      hasMore && /* @__PURE__ */ jsx("div", { ref: end, className: "flex justify-center py-1", children: loadingMore ? /* @__PURE__ */ jsx(StateMessage, { status: "loading", size: "line", title: labels?.loading ?? "Loading\u2026" }) : /* @__PURE__ */ jsx(TextAction, { size: "md", onClick: onLoadMore, children: labels?.loadMore ?? "Load more" }) })
    ] }) }),
    deleted && !items.some((item) => item.id === deleted.id) && later(({ UndoLine }) => /* @__PURE__ */ jsx(
      UndoLine,
      {
        text: labels?.deleted?.(deleted.title) ?? `Deleted \u201C${deleted.title}\u201D`,
        undo: labels?.undo ?? "Undo",
        dismiss: labels?.dismiss ?? "Dismiss",
        onUndo: () => {
          onRestore?.(deleted.id);
          focusRow(deleted.id);
          setDeleted(null);
        },
        onDismiss: () => setDeleted(null)
      }
    )),
    exportFailed && /* @__PURE__ */ jsx(StateMessage, { status: "error", size: "line", title: labels?.exportFailed ?? "Could not export the conversation" }),
    menu && menuItem && later(({ ConversationMenu }) => /* @__PURE__ */ jsx(
      ConversationMenu,
      {
        at: menu.at,
        items: menuItems(menuItem),
        label: `${labels?.more ?? "More"}: ${menuItem.title}`,
        onClose: (chosen) => {
          setMenu(null);
          if (chosen) chosen.onSelect();
          if (chosen?.id !== "rename" && chosen?.id !== "delete") focusRow(menu.id);
        }
      }
    ))
  ] });
}

export { ConversationList };
//# sourceMappingURL=chunk-6FSWPFOB.js.map
//# sourceMappingURL=chunk-6FSWPFOB.js.map