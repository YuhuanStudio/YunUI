"use client";

import * as React from "react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Archive, ArchiveRestore, MoreHorizontal, Pencil, Pin, PinOff, Search, Trash2, Download } from "lucide-react";
import { cn } from "../lib/cn";
import { onDemand } from "../lib/on-demand";
import { rovingIndex } from "../lib/roving";
import { canWindow, RowBlock, toBlocks, useShownBlocks } from "../lib/windowed-rows";
import { Input } from "../primitives/input";
import { Chevron, disclosureClass, IconAction, rowHeadingClass, TextAction } from "../primitives/parts";
import { StateMessage } from "../primitives/state-message";
import type { ConversationMenuItem } from "./conversation-extras";

const extras = onDemand(() => import("./conversation-extras"));
const exporter = onDemand(() => import("./conversation-export"));

/** What one exported conversation holds. `AgentChat`'s `messages` fit as they are. */
export interface ConversationExport {
  messages: readonly ConversationExportMessage[];
  /** Instead of the row's title. */
  title?: string;
}

/** Of each field only plain text and dates are written; markers are left out. */
export interface ConversationExportMessage {
  role: string;
  id?: unknown;
  name?: unknown;
  content?: unknown;
  /** In place of `content`: text parts in order, an artifact by its title. */
  parts?: readonly unknown[];
  timestamp?: unknown;
  sources?: readonly unknown[];
}

export interface Conversation {
  id: string;
  title: string;
  /** Places it under a day, when the list groups by day. */
  updatedAt?: number | string | Date;
  /** The host's own heading. Without `updatedAt`, or with `groupBy="group"`. */
  group?: string;
  /** Searched besides the title; where it matches, the words around the match are shown under the title. */
  text?: string;
  pinned?: boolean;
  archived?: boolean;
  /** A reply is being written: the line at the left breathes. */
  running?: boolean;
  unread?: boolean;
  icon?: React.ReactNode;
  /**
   * A quiet second line under the title: how many messages, the model, the time. One line, cut where it ends. While a
   * search shows the words it found, those stand here instead.
   */
  meta?: React.ReactNode;
}

export interface ConversationListLabels {
  /** Name of the list. @defaultValue "Conversations" */
  list?: string;
  /** @defaultValue "Search conversations" */
  search?: string;
  /** @defaultValue "Today" */
  today?: string;
  /** @defaultValue "Yesterday" */
  yesterday?: string;
  /** @defaultValue "Previous 7 days" */
  week?: string;
  /** @defaultValue "Previous 30 days" */
  month?: string;
  /** @defaultValue "Pinned" */
  pinned?: string;
  /** @defaultValue "Archived" */
  archived?: string;
  /** @defaultValue "Running" */
  running?: string;
  /** @defaultValue "Unread" */
  unread?: string;
  /** @defaultValue "More" */
  more?: string;
  /** @defaultValue "Pin" */
  pin?: string;
  /** @defaultValue "Unpin" */
  unpin?: string;
  /** @defaultValue "Rename" */
  rename?: string;
  /** @defaultValue "Conversation title" */
  renameField?: string;
  /** @defaultValue "Archive" */
  archive?: string;
  /** @defaultValue "Unarchive" */
  unarchive?: string;
  /** @defaultValue "Delete" */
  delete?: string;
  /** @defaultValue (title) => `Deleted “${title}”` */
  deleted?: (title: string) => string;
  /** @defaultValue "Undo" */
  undo?: string;
  /** @defaultValue "Dismiss" */
  dismiss?: string;
  /** @defaultValue "No conversations yet" */
  empty?: string;
  /** @defaultValue "No matching conversations" */
  noMatches?: string;
  /** @defaultValue "Load more" */
  loadMore?: string;
  /** @defaultValue "Loading…" */
  loading?: string;
  /** @defaultValue "Could not load conversations" */
  error?: string;
  /** @defaultValue "Retry" */
  retry?: string;
  /** @defaultValue "Export as Markdown" */
  exportMarkdown?: string;
  /** @defaultValue "Export as JSON" */
  exportJson?: string;
  /** @defaultValue "Could not export the conversation" */
  exportFailed?: string;
  /** Headings in an exported Markdown file. @defaultValue "You", "Assistant" and "Sources" */
  you?: string;
  assistant?: string;
  sources?: string;
}

export interface ConversationListProps {
  items: readonly Conversation[];
  activeId?: string;
  onSelect?: (id: string) => void;
  /** `day` when the items have times, else their `group`, else one run. */
  groupBy?: "day" | "group" | "none";
  /** What "today" is measured from. @defaultValue the time of rendering */
  now?: Date | number;
  /** For month names. @defaultValue "en-US" */
  locale?: string;
  /** A search field over the list. @defaultValue false */
  searchable?: boolean;
  query?: string;
  onQueryChange?: (query: string) => void;
  /** False when the host searches (a server): `items` are then shown as given, and only the words are marked. @defaultValue true */
  filter?: boolean;
  /** Leaving a callback out removes what would call it. */
  onRename?: (id: string, title: string) => void;
  onDelete?: (id: string) => void;
  /** Gives the deleted one back: the list then offers "Undo". The host should keep it until then. */
  onRestore?: (id: string) => void;
  onPin?: (id: string, pinned: boolean) => void;
  onArchive?: (id: string, archived: boolean) => void;
  /** The host's own rows in a conversation's menu: export, share, move. */
  actions?: (conversation: Conversation) => readonly ConversationMenuItem[];
  /**
   * With it a row's menu offers "Export as Markdown" and "Export as JSON": give what was said in that conversation,
   * now or when it has been fetched. The file is written and downloaded here.
   */
  exportConversation?: (id: string) => ConversationExport | Promise<ConversationExport>;
  /** @defaultValue both */
  exportFormats?: readonly ("markdown" | "json")[];
  hasMore?: boolean;
  /** Also asked by itself when the end comes into view. */
  onLoadMore?: () => void;
  loadingMore?: boolean;
  loading?: boolean;
  error?: React.ReactNode;
  onRetry?: () => void;
  /** Over the list: a "New chat" button. */
  header?: React.ReactNode;
  labels?: ConversationListLabels;
  className?: string;
}

type Entry = { kind: "heading"; key: string; label: string } | { kind: "row"; key: string; item: Conversation; snippet?: string };

const DAY = 86_400_000;
const lower = new WeakMap<Conversation, { title: string; all: string; from: string; of: string | undefined }>();
function searchable(item: Conversation) {
  let kept = lower.get(item);
  if (!kept || kept.from !== item.title || kept.of !== item.text) {
    const title = item.title.toLowerCase();
    kept = { title, all: item.text ? `${title}\n${item.text.toLowerCase()}` : title, from: item.title, of: item.text };
    lower.set(item, kept);
  }
  return kept;
}

/** The words around the first match in the text, when the title does not already hold them all. */
function snippetOf(item: Conversation, words: readonly string[]) {
  if (!item.text || words.every((word) => searchable(item).title.includes(word))) return undefined;
  const text = item.text.replace(/\s+/g, " ");
  const low = text.toLowerCase();
  const word = words.find((w) => !searchable(item).title.includes(w) && low.includes(w));
  if (!word) return undefined;
  const at = low.indexOf(word);
  const from = Math.max(0, at - 18);
  return `${from > 0 ? "…" : ""}${text.slice(from, at + word.length + 60)}`;
}

function marked(text: string, pattern: RegExp | null) {
  if (!pattern) return text;
  // the odd pieces are the matches
  return text.split(pattern).map((piece, i) => (i % 2 ? <mark key={i} className="bg-transparent font-semibold text-foreground underline decoration-border underline-offset-2">{piece}</mark> : piece));
}

function headingOf(time: number, today: number, zone: "UTC" | undefined, locale: string, labels: ConversationListLabels | undefined) {
  if (time >= today) return labels?.today ?? "Today";
  if (time >= today - DAY) return labels?.yesterday ?? "Yesterday";
  if (time >= today - 7 * DAY) return labels?.week ?? "Previous 7 days";
  if (time >= today - 30 * DAY) return labels?.month ?? "Previous 30 days";
  const year = (at: number) => (zone ? new Date(at).getUTCFullYear() : new Date(at).getFullYear());
  return new Intl.DateTimeFormat(locale, { month: "long", year: year(time) === year(today) ? undefined : "numeric", timeZone: zone }).format(time);
}

const never = () => () => {};

/** The items in the order they are drawn, with the headings between them. */
function arrange(items: readonly Conversation[], groupBy: "day" | "group" | "none" | undefined, today: number, zone: "UTC" | undefined, locale: string, labels: ConversationListLabels | undefined, words: readonly string[]) {
  const by = groupBy ?? (items.some((item) => item.updatedAt != null) ? "day" : "group");
  const time = (item: Conversation) => (item.updatedAt == null ? 0 : +new Date(item.updatedAt));
  const ordered = by === "day" ? [...items].sort((a, b) => time(b) - time(a)) : items;
  const groups = new Map<string, Entry[]>();
  const pinned: Entry[] = [];
  for (const item of ordered) {
    const entry: Entry = { kind: "row", key: item.id, item, snippet: words.length ? snippetOf(item, words) : undefined };
    if (item.pinned) { pinned.push(entry); continue; }
    const label = by === "day" && item.updatedAt != null ? headingOf(time(item), today, zone, locale, labels) : by === "group" ? item.group ?? "" : "";
    const group = groups.get(label);
    if (group) group.push(entry);
    else groups.set(label, [entry]);
  }
  const rest: Entry[] = [];
  for (const [label, rows] of groups) {
    if (label) rest.push({ kind: "heading", key: `#${label}`, label });
    rest.push(...rows);
  }
  if (pinned.length) pinned.unshift({ kind: "heading", key: "#pinned", label: labels?.pinned ?? "Pinned" });
  return { pinned, rest };
}

interface RowProps {
  item: Conversation;
  snippet?: string;
  pattern: RegExp | null;
  active: boolean;
  /** The one row in the tab order. */
  cursor: boolean;
  renaming: boolean;
  menuOpen: boolean;
  hasMenu: boolean;
  canPin: boolean;
  act: React.RefObject<RowActions>;
  labels?: ConversationListLabels;
}
interface RowActions {
  select: (id: string) => void;
  pin: (item: Conversation) => void;
  menu: (id: string, button: Element) => void;
  renamed: (id: string, title: string | null) => void;
}

const Row = React.memo(function Row({ item, snippet, pattern, active, cursor, renaming, menuOpen, hasMenu, canPin, act, labels }: RowProps) {
  const tab = cursor ? 0 : -1;
  const pin = item.pinned ? labels?.unpin ?? "Unpin" : labels?.pin ?? "Pin";
  return (
    <div
      data-id={item.id}
      data-pinned={item.pinned ? "" : undefined}
      data-pinnable={canPin ? "" : undefined}
      className="yunui-conversation nav-item-row"
      onContextMenu={hasMenu && !renaming ? (event) => { event.preventDefault(); act.current.menu(item.id, event.currentTarget); } : undefined}
    >
      {renaming ? (
        <div className="px-1.5 py-0.5">
          <React.Suspense fallback={<div className="h-7" />}>
            <Renaming item={item} label={labels?.renameField ?? "Conversation title"} act={act} />
          </React.Suspense>
        </div>
      ) : (
        <button
          type="button"
          data-row=""
          tabIndex={tab}
          aria-current={active ? "true" : undefined}
          aria-busy={item.running || undefined}
          className={cn("nav-item min-h-8 w-full py-1.5 text-left", active && "active")}
          onClick={() => act.current.select(item.id)}
        >
          <span aria-hidden className="nav-state-indicator" data-active={active ? "true" : "false"} data-running={item.running ? "true" : undefined} />
          {item.icon}
          <span className="min-w-0 flex-1">
            <span className={cn("block truncate", item.unread && "font-semibold text-foreground")} title={item.title}>{marked(item.title, pattern)}</span>
            {(snippet || (item.meta != null && item.meta !== false && item.meta !== "")) && (
              <span data-yunui="conversation-meta" className="block truncate text-2xs font-normal leading-4 text-muted-foreground">{snippet ? marked(snippet, pattern) : item.meta}</span>
            )}
          </span>
          {item.running && <span className="sr-only">{labels?.running ?? "Running"}</span>}
          {item.unread && (
            <span className="flex shrink-0 items-center">
              <span aria-hidden className="size-1.5 rounded-full bg-foreground" />
              <span className="sr-only">{labels?.unread ?? "Unread"}</span>
            </span>
          )}
        </button>
      )}
      {!renaming && (hasMenu || canPin) && (
        <div className="nav-item-action">
          {hasMenu && (
            <IconAction label={`${labels?.more ?? "More"}: ${item.title}`} tabIndex={tab} aria-haspopup="menu" aria-expanded={menuOpen} onClick={(event) => act.current.menu(item.id, event.currentTarget)}>
              <MoreHorizontal aria-hidden />
            </IconAction>
          )}
          {canPin && (
            // with no pointer to bring it, one button a row: the pin is in the menu
            <IconAction label={`${pin}: ${item.title}`} data-pin="" className="[@media(hover:none)]:hidden" tabIndex={tab} onClick={() => act.current.pin(item)}>
              {item.pinned ? <PinOff aria-hidden /> : <Pin aria-hidden />}
            </IconAction>
          )}
        </div>
      )}
    </div>
  );
});

function Renaming({ item, label, act }: { item: Conversation; label: string; act: React.RefObject<RowActions> }) {
  const part = React.use(extras());
  return part ? <part.RenameField title={item.title} label={label} onDone={(title) => act.current.renamed(item.id, title)} /> : null;
}

function Part({ draw }: { draw: (part: typeof import("./conversation-extras")) => React.ReactNode }) {
  const part = React.use(extras());
  return part ? <>{draw(part)}</> : null;
}
const later = (draw: (part: typeof import("./conversation-extras")) => React.ReactNode) => (
  <React.Suspense fallback={null}><Part draw={draw} /></React.Suspense>
);

/**
 * The reader's past conversations: grouped by day or by the host's headings, searched, renamed in place, pinned,
 * archived and deleted. The host holds the data and does the work; this draws it, two thousand rows as readily as
 * twenty. It fills the height it is given and scrolls inside it: in a `Sidebar`, a `Sheet` or a column of its own.
 */
export function ConversationList({
  items, activeId, onSelect, groupBy, now, locale = "en-US", searchable: hasSearch = false, query: queryProp, onQueryChange, filter = true,
  onRename, onDelete, onRestore, onPin, onArchive, actions, exportConversation, exportFormats = ["markdown", "json"], hasMore = false, onLoadMore, loadingMore = false,
  loading = false, error, onRetry, header, labels, className,
}: ConversationListProps) {
  const [ownQuery, setOwnQuery] = useState("");
  const query = queryProp ?? ownQuery;
  const deferred = useDeferredValue(query);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ id: string; at: { top: number; left: number; width: number; height: number } } | null>(null);
  const [deleted, setDeleted] = useState<{ id: string; title: string } | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);
  const [cursorId, setCursorId] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const focusNext = useRef<string | null>(null);
  const [, shownBlock] = useShownBlocks();

  const words = useMemo(() => deferred.toLowerCase().split(/\s+/).filter(Boolean), [deferred]);
  const pattern = useMemo(() => (words.length ? new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi") : null), [words]);
  // the server does not know the reader's days: it and the first drawing over its page count London's, then the reader's own
  const zone = React.useSyncExternalStore(never, () => undefined, () => "UTC" as const);
  const today = new Date(now ?? Date.now())[zone ? "setUTCHours" : "setHours"](0, 0, 0, 0);
  const { pinned, rest, archived } = useMemo(() => {
    const found = filter && words.length ? items.filter((item) => words.every((word) => searchable(item).all.includes(word))) : items;
    const live = found.filter((item) => !item.archived);
    return {
      ...arrange(live, groupBy, today, zone, locale, labels, words),
      archived: found.filter((item) => item.archived).map((item): Entry => ({ kind: "row", key: item.id, item, snippet: words.length ? snippetOf(item, words) : undefined })),
    };
    // labels are written inline by hosts: only their words matter here
  }, [items, words, filter, groupBy, today, zone, locale, labels?.today, labels?.yesterday, labels?.week, labels?.month, labels?.pinned]);

  // a search looks into the archive as well
  const showArchived = archiveOpen || (words.length > 0 && archived.length > 0);
  const order = useMemo(() => [...pinned, ...rest, ...(showArchived ? archived : [])].flatMap((entry) => (entry.kind === "row" ? [entry.item.id] : [])), [pinned, rest, archived, showArchived]);
  const cursor = cursorId && order.includes(cursorId) ? cursorId : activeId && order.includes(activeId) ? activeId : order[0];

  const windowed = canWindow(rest.length);
  const blocks = useMemo(() => (windowed ? toBlocks(rest) : [rest]), [rest, windowed]);

  const rowButton = (id: string) => list.current?.querySelector<HTMLElement>(`[data-id="${id.replace(/["\\]/g, "\\$&")}"] [data-row]`);
  const focusRow = (id: string) => {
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

  const byId = (id: string) => items.find((item) => item.id === id);
  const remove = (id: string) => {
    const item = byId(id);
    if (!item || !onDelete) return;
    const at = order.indexOf(id);
    const next = order[at + 1] ?? order[at - 1];
    onDelete(id);
    if (onRestore) setDeleted({ id, title: item.title });
    if (next) focusRow(next);
  };

  const act = useRef<RowActions>(null!);
  act.current = {
    select: (id) => { setCursorId(id); onSelect?.(id); },
    pin: (item) => { onPin?.(item.id, !item.pinned); focusRow(item.id); },
    menu: (id, anchor) => {
      const box = root.current!.getBoundingClientRect();
      const at = anchor.getBoundingClientRect();
      setCursorId(id);
      setMenu({ id, at: { top: at.top - box.top, left: at.left - box.left, width: at.width, height: at.height } });
    },
    renamed: (id, title) => {
      if (title) onRename?.(id, title);
      setRenaming(null);
      focusRow(id);
    },
  };

  const exportAs = async (item: Conversation, format: "markdown" | "json") => {
    setExportFailed(false);
    try {
      const [part, data] = await Promise.all([exporter(), exportConversation!(item.id)]);
      if (!part) return setExportFailed(true);
      part.saveConversation(format, item.title, data, { you: labels?.you ?? "You", assistant: labels?.assistant ?? "Assistant", sources: labels?.sources ?? "Sources" });
    } catch {
      setExportFailed(true);
    }
  };

  const menuItems = (item: Conversation): ConversationMenuItem[] => [
    ...(onRename ? [{ id: "rename", label: labels?.rename ?? "Rename", icon: <Pencil aria-hidden />, onSelect: () => setRenaming(item.id) }] : []),
    // on touch the pin's button is not drawn, so it is here as well
    ...(onPin ? [{ id: "pin", label: item.pinned ? labels?.unpin ?? "Unpin" : labels?.pin ?? "Pin", icon: item.pinned ? <PinOff aria-hidden /> : <Pin aria-hidden />, onSelect: () => onPin(item.id, !item.pinned) }] : []),
    ...(exportConversation ? exportFormats.map((format) => ({ id: `export-${format}`, label: format === "json" ? labels?.exportJson ?? "Export as JSON" : labels?.exportMarkdown ?? "Export as Markdown", icon: <Download aria-hidden />, onSelect: () => void exportAs(item, format) })) : []),
    ...(actions?.(item) ?? []),
    ...(onArchive ? [{ id: "archive", label: item.archived ? labels?.unarchive ?? "Unarchive" : labels?.archive ?? "Archive", icon: item.archived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />, onSelect: () => onArchive(item.id, !item.archived) }] : []),
    ...(onDelete ? [{ id: "delete", label: labels?.delete ?? "Delete", icon: <Trash2 aria-hidden />, danger: true, onSelect: () => remove(item.id) }] : []),
  ];
  const hasMenu = Boolean(onRename || onDelete || onArchive || onPin || actions || exportConversation);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const at = (event.target as Element).closest("[data-id]");
    const id = at?.getAttribute("data-id");
    if (!id || !(event.target as Element).closest("button")) return;
    if (event.key === "F2" && onRename) { event.preventDefault(); setRenaming(id); return; }
    if (event.key === "Delete" && onDelete) { event.preventDefault(); remove(id); return; }
    if (event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey)) {
      if (!hasMenu) return;
      event.preventDefault();
      act.current.menu(id, at!.querySelector("[aria-haspopup=menu]") ?? at!);
      return;
    }
    const next = rovingIndex(event.key, order.indexOf(id), order.length, "vertical");
    if (next == null || !order[next]) return;
    event.preventDefault();
    focusRow(order[next]!);
  };

  // the end of the list comes into view: ask for the next page
  const end = useRef<HTMLDivElement>(null);
  const more = useRef(onLoadMore);
  more.current = onLoadMore;
  useEffect(() => {
    const node = end.current;
    if (!node || !hasMore || loadingMore || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => { if (entries[entries.length - 1]!.isIntersecting) more.current?.(); }, { root: list.current, rootMargin: "0px 0px 200px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, items.length]);

  // every group stands as far from the one above; only the first of all begins at the top. (The groups are drawn in
  // blocks, so "first child" is not the first group.)
  const top = (pinned[0] ?? rest[0])?.key;
  const draw = (entry: Entry) => entry.kind === "heading" ? (
    <div key={entry.key} role="presentation" className={cn(rowHeadingClass, entry.key === top ? "pt-1" : "pt-3")}>{entry.label}</div>
  ) : (
    <Row
      key={entry.key}
      item={entry.item}
      snippet={entry.snippet}
      pattern={pattern}
      active={entry.item.id === activeId}
      cursor={entry.item.id === cursor}
      renaming={renaming === entry.item.id}
      menuOpen={menu?.id === entry.item.id}
      hasMenu={hasMenu}
      canPin={Boolean(onPin)}
      act={act}
      labels={labels}
    />
  );
  const nothing = pinned.length === 0 && rest.length === 0 && archived.length === 0;
  const menuItem = menu ? byId(menu.id) : undefined;

  return (
    <div ref={root} data-yunui="conversation-list" className={cn("relative flex h-full min-h-0 w-full min-w-0 flex-col gap-1", className)} onPointerEnter={() => void extras()} onFocus={() => void extras()}>
      {header}
      {hasSearch && (
        <Input
          type="search"
          icon={<Search aria-hidden className="size-3.5" />}
          className="h-8 pl-9"
          aria-label={labels?.search ?? "Search conversations"}
          placeholder={labels?.search ?? "Search conversations"}
          value={query}
          onChange={(event) => { setOwnQuery(event.target.value); onQueryChange?.(event.target.value); if (list.current) list.current.scrollTop = 0; }}
          onKeyDown={(event) => { if (event.key === "ArrowDown" && order[0]) { event.preventDefault(); focusRow(order[0]); } }}
        />
      )}
      <div ref={list} role="group" aria-label={labels?.list ?? "Conversations"} aria-busy={loading || undefined} onKeyDown={onKeyDown} className="yunui-soft-edges -mr-(--yunui-scrollbar,0px) min-h-0 flex-1 [overflow-y:var(--yunui-scroll,auto)] overscroll-contain [overflow-anchor:none] [scrollbar-gutter:stable]">
        {loading && nothing ? (
          <StateMessage status="loading" size="panel" title={labels?.loading ?? "Loading…"} />
        ) : error && nothing ? (
          <StateMessage status="error" size="panel" title={labels?.error ?? "Could not load conversations"} description={error} onRetry={onRetry} retryLabel={labels?.retry ?? "Retry"} />
        ) : nothing ? (
          <StateMessage size="panel" title={words.length ? labels?.noMatches ?? "No matching conversations" : labels?.empty ?? "No conversations yet"} />
        ) : (
          <>
            {pinned.length > 0 && <div role="presentation">{pinned.map(draw)}</div>}
            {blocks.map((block, i) => windowed ? (
              <RowBlock
                key={block[0]?.key ?? i}
                listRef={list}
                count={block.length}
                estimate={block.some((entry) => entry.kind === "row" && entry.item.meta != null) ? 48 : 34}
                startShown={i === 0}
                keep={block.some((entry) => entry.kind === "row" && (entry.item.id === cursor || entry.item.id === renaming || entry.item.id === menu?.id))}
                onShown={(shown) => shownBlock(String(i), shown)}
              >
                {() => block.map(draw)}
              </RowBlock>
            ) : (
              <div key={i} role="presentation">{block.map(draw)}</div>
            ))}
            {archived.length > 0 && (
              <div role="presentation" className="pt-2">
                <button type="button" aria-expanded={showArchived} onClick={() => setArchiveOpen(!showArchived)} className={cn(disclosureClass, "text-muted-foreground")}>
                  <span className="flex-1 text-2xs font-medium">{labels?.archived ?? "Archived"} <span className="tabular-nums">{archived.length}</span></span>
                  <Chevron open={showArchived} />
                </button>
                {showArchived && archived.map(draw)}
              </div>
            )}
            {error ? <StateMessage status="error" size="line" title={error} onRetry={onRetry} retryLabel={labels?.retry ?? "Retry"} /> : null}
            {hasMore && (
              <div ref={end} className="flex justify-center py-1">
                {loadingMore ? <StateMessage status="loading" size="line" title={labels?.loading ?? "Loading…"} /> : <TextAction size="md" onClick={onLoadMore}>{labels?.loadMore ?? "Load more"}</TextAction>}
              </div>
            )}
          </>
        )}
      </div>
      {deleted && !items.some((item) => item.id === deleted.id) && later(({ UndoLine }) => (
        <UndoLine
          text={labels?.deleted?.(deleted.title) ?? `Deleted “${deleted.title}”`}
          undo={labels?.undo ?? "Undo"}
          dismiss={labels?.dismiss ?? "Dismiss"}
          onUndo={() => { onRestore?.(deleted.id); focusRow(deleted.id); setDeleted(null); }}
          onDismiss={() => setDeleted(null)}
        />
      ))}
      {exportFailed && <StateMessage status="error" size="line" title={labels?.exportFailed ?? "Could not export the conversation"} />}
      {menu && menuItem && later(({ ConversationMenu }) => (
        <ConversationMenu
          at={menu.at}
          items={menuItems(menuItem)}
          label={`${labels?.more ?? "More"}: ${menuItem.title}`}
          onClose={(chosen) => {
            setMenu(null);
            if (chosen) chosen.onSelect();
            if (chosen?.id !== "rename" && chosen?.id !== "delete") focusRow(menu.id);
          }}
        />
      ))}
    </div>
  );
}
