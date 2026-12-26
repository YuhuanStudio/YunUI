"use client";

import * as React from "react";
import { useRef, useState } from "react";
import { ArrowUp, GripVertical, Pencil, X } from "lucide-react";
import { isComposingKey } from "../lib/composing";
import { cn } from "../lib/cn";
import { useReorder, type ReorderLabels } from "../lib/use-reorder";
import { IconAction, TextAction } from "../primitives/parts";
import { ChatAttachment } from "./chat-attachment";
import type { ChatComposerLabels, ChatComposerPaste, ChatComposerQuote } from "./chat-composer";

export interface ChatComposerQueueItem {
  id: string;
  text: string;
}

/**
 * Messages written while a reply runs, waiting their turn. The host holds them and sends them; every action is a
 * request it may act on. Leaving a callback out removes its button.
 */
export interface ChatComposerQueue {
  items: readonly ChatComposerQueueItem[];
  onEdit?: (id: string, text: string) => void;
  onRemove?: (id: string) => void;
  /** Send this one now: steer the running reply with it, or stop and send. */
  onSendNow?: (id: string) => void;
  /** The new order of all the ids. */
  onReorder?: (ids: string[]) => void;
}

export interface ChatComposerQueueLabels {
  /** @defaultValue "Queued" */
  queue?: string;
  /** @defaultValue "Send now" */
  sendNow?: string;
  /** @defaultValue "Edit" */
  editQueued?: string;
  /** The field of the row being edited. @defaultValue "Queued message" */
  queuedMessage?: string;
  /** @defaultValue "Delete" */
  removeQueued?: string;
  /** @defaultValue "Move" */
  moveQueued?: string;
  /** @defaultValue "3 more" */
  moreQueued?: (count: number) => string;
  /** @defaultValue "Show less" */
  lessQueued?: string;
  /** What is spoken while moving a row. */
  reorder?: ReorderLabels;
}

/** Rows shown before the rest folds away. */
const SHOWN = 3;

/** The waiting messages, over the prompt: one line each. */
export function ComposerQueue({ queue, labels, disabled }: { queue: ChatComposerQueue; labels?: ChatComposerQueueLabels; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const { items } = queue;
  const folded = !open && items.length > SHOWN;
  const shown = folded ? items.slice(0, SHOWN) : items;
  const ids = shown.map((item) => item.id);
  const reorder = useReorder({
    ids,
    disabled: disabled || !queue.onReorder,
    labels: labels?.reorder,
    name: (id) => items.find((item) => item.id === id)?.text ?? "",
    // the folded ones keep their places after those that moved
    onReorder: (next) => queue.onReorder?.([...next, ...items.slice(next.length).map((item) => item.id)]),
  });
  const title = labels?.queue ?? "Queued";

  /** The row left the list or stopped being a field: the keyboard goes to its neighbour, or the prompt. */
  const refocus = (index: number) => requestAnimationFrame(() => {
    const rows = root.current?.querySelectorAll<HTMLElement>("li");
    const row = rows?.[Math.min(index, rows.length - 1)];
    (row?.querySelector<HTMLElement>("button:not([data-reorder-handle])") ?? root.current?.closest("[data-yunui=chat-composer]")?.querySelector<HTMLElement>("textarea"))?.focus();
  });
  const finish = (index: number, save: boolean) => {
    if (!editing) return;
    const text = editing.text.trim();
    if (save && text) queue.onEdit?.(editing.id, text);
    setEditing(null);
    refocus(index);
  };

  return (
    <div ref={root} data-yunui="chat-composer-queue" className="-mx-1 mb-2">
          <div aria-hidden className="flex h-5 items-center gap-1 px-2 text-2xs font-medium text-muted-foreground">
            <span>{title}</span>
            <span className="tabular-nums">{items.length}</span>
          </div>
          <ul aria-label={title} className={cn("m-0 list-none p-0", open && "max-h-40 overflow-y-auto overscroll-contain")}>
            {shown.map((item, index) => (
              <li key={item.id} {...reorder.item(item.id)} className="flex h-7 min-w-0 items-center gap-1 rounded-xl pl-1 pr-0.5 data-[reorder=active]:bg-selected">
                {queue.onReorder && shown.length > 1 ? (
                  <button type="button" aria-label={`${labels?.moveQueued ?? "Move"}: ${item.text}`} disabled={disabled} className="hit-area flex size-5 shrink-0 cursor-grab items-center justify-center rounded-md text-muted-foreground focus-ring active:cursor-grabbing disabled:opacity-40" {...reorder.handle(item.id)}>
                    <GripVertical aria-hidden className="size-3.5" />
                  </button>
                ) : (
                  <span aria-hidden className="w-1 shrink-0" />
                )}
                {editing?.id === item.id ? (
                  <input
                    autoFocus
                    value={editing.text}
                    aria-label={labels?.queuedMessage ?? "Queued message"}
                    onChange={(event) => setEditing({ id: item.id, text: event.target.value })}
                    onKeyDown={(event) => {
                      if (isComposingKey(event)) return;
                      if (event.key !== "Enter" && event.key !== "Escape") return;
                      event.preventDefault();
                      event.stopPropagation();
                      finish(index, event.key === "Enter");
                    }}
                    // leaving keeps what was typed
                    onBlur={() => { const text = editing.text.trim(); if (text && text !== item.text) queue.onEdit?.(item.id, text); setEditing(null); }}
                    className="h-6 min-w-0 flex-1 rounded-full border border-border bg-card px-2.5 text-base field-focus md:text-ui"
                  />
                ) : (
                  <span title={item.text} onDoubleClick={queue.onEdit && !disabled ? () => setEditing({ id: item.id, text: item.text }) : undefined} className="min-w-0 flex-1 truncate px-1 text-ui text-soft">
                    {item.text}
                  </span>
                )}
                {editing?.id !== item.id && (
                  <span className="flex shrink-0 items-center">
                    {queue.onSendNow && <IconAction label={labels?.sendNow ?? "Send now"} disabled={disabled} onClick={() => { queue.onSendNow!(item.id); refocus(index); }}><ArrowUp aria-hidden /></IconAction>}
                    {queue.onEdit && <IconAction label={labels?.editQueued ?? "Edit"} disabled={disabled} onClick={() => setEditing({ id: item.id, text: item.text })}><Pencil aria-hidden /></IconAction>}
                    {queue.onRemove && <IconAction label={labels?.removeQueued ?? "Delete"} disabled={disabled} onClick={() => { queue.onRemove!(item.id); refocus(index); }}><X aria-hidden /></IconAction>}
                  </span>
                )}
              </li>
            ))}
          </ul>
          {items.length > SHOWN && (
            <TextAction aria-expanded={open} onClick={() => setOpen((value) => !value)} className="ml-6">
              {open ? labels?.lessQueued ?? "Show less" : labels?.moreQueued?.(items.length - SHOWN) ?? `${items.length - SHOWN} more`}
            </TextAction>
          )}
      {reorder.status}
    </div>
  );
}

/* The chips: a passage being answered, and long pastes set aside. */

export function ComposerQuote({ quote, labels, disabled, onRemove }: { quote: ChatComposerQuote; labels?: ChatComposerLabels; disabled?: boolean; onRemove: () => void }) {
  return (
    <div data-yunui="chat-composer-quote" className="mb-1 flex min-w-0 items-center gap-2 rounded-xl bg-muted-soft py-1 pl-3 pr-1 text-xs text-muted-foreground">
      <span title={quote.text} className="min-w-0 flex-1 truncate">
        <span className="sr-only">{labels?.quoting ?? "Replying to"}: </span>
        “{quote.text}”
      </span>
      <IconAction label={labels?.removeQuote ?? "Remove quote"} disabled={disabled} onClick={onRemove}><X aria-hidden /></IconAction>
    </div>
  );
}

export function ComposerPastes({ pastes, labels, disabled, removeLabel, onPutBack, onRemove }: {
  pastes: readonly ChatComposerPaste[];
  labels?: ChatComposerLabels;
  disabled?: boolean;
  removeLabel: (name: string) => string;
  onPutBack: (paste: ChatComposerPaste) => void;
  onRemove: (id: string) => void;
}) {
  return pastes.map((paste) => (
    <ChatAttachment
      key={paste.id}
      name={paste.name}
      meta={paste.meta}
      className="max-w-full pr-1 [&_[title]]:max-w-56"
      actions={(
        <>
          <TextAction disabled={disabled} onClick={() => onPutBack(paste)}>{labels?.putBack ?? "Put back as text"}</TextAction>
          <IconAction label={removeLabel(paste.name)} disabled={disabled} onClick={() => onRemove(paste.id)}><X aria-hidden /></IconAction>
        </>
      )}
    />
  ));
}
