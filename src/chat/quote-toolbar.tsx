"use client";

import * as React from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { TextQuote } from "lucide-react";
import { TextAction } from "../primitives/parts";
import type { ChatMessageListLabels } from "./chat-message-list";

/** A passage selected in a reply. */
export interface ChatSelection {
  text: string;
  /** The message it is from, when its row carries `data-message-id` (as `AgentChat`'s do). */
  messageId?: string;
}

/** A host's own thing to do with a selected passage: explain, look up, translate. */
export interface ChatSelectionAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onSelect: (selection: ChatSelection) => void;
}

const REPLY = '[data-yunui="chat-message"][data-role="assistant"]';

/** The reply a node of the selection stands in. */
const replyOf = (node: Node | null) => (node instanceof Element ? node : node?.parentElement)?.closest(REPLY) ?? null;

function read(scroller: HTMLElement): { quote: ChatSelection; range: Range } | null {
  const selection = document.getSelection();
  if (!selection || selection.isCollapsed || !selection.rangeCount) return null;
  const reply = replyOf(selection.anchorNode);
  const text = selection.toString().trim();
  // within one reply: a selection across messages is for copying
  if (!reply || !text || !scroller.contains(reply) || replyOf(selection.focusNode) !== reply) return null;
  const messageId = reply.closest("[data-message-id]")?.getAttribute("data-message-id") ?? undefined;
  return { quote: { text, messageId }, range: selection.getRangeAt(0) };
}

/**
 * A small bar by the selected words of a reply. With a mouse it stands above them; on touch below, clear of the
 * system's own selection menu and handles, which are left as they are.
 */
export default function QuoteToolbar({ scroller, onQuote, actions, labels }: {
  scroller: React.RefObject<HTMLDivElement | null>;
  onQuote?: (selection: ChatSelection) => void;
  actions?: readonly ChatSelectionAction[];
  labels?: ChatMessageListLabels;
}) {
  const [found, setFound] = useState<{ quote: ChatSelection; range: Range } | null>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let wait = 0;
    let dragging = false;
    const look = () => {
      // the keyboard is on the bar: the selection it was opened for still counts
      if (bar.current?.contains(document.activeElement)) return;
      setFound(scroller.current ? read(scroller.current) : null);
    };
    // a selection being dragged out is left alone until it stands
    const later = () => {
      window.clearTimeout(wait);
      if (!dragging) wait = window.setTimeout(look, 200);
    };
    const down = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || bar.current?.contains(event.target as Node)) return;
      dragging = true;
      setFound(null);
    };
    const up = () => {
      if (!dragging) return;
      dragging = false;
      later();
    };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") setFound(null); };
    document.addEventListener("selectionchange", later);
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("pointerup", up, true);
    document.addEventListener("keydown", key);
    return () => {
      window.clearTimeout(wait);
      document.removeEventListener("selectionchange", later);
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("pointerup", up, true);
      document.removeEventListener("keydown", key);
    };
  }, [scroller]);

  // written straight to the element: it follows its words while the list scrolls
  useLayoutEffect(() => {
    const el = bar.current;
    const list = scroller.current;
    if (!found || !el || !list) return;
    const place = () => {
      const rects = found.range.getClientRects?.();
      if (!rects?.length) return;
      const frame = el.offsetParent?.getBoundingClientRect() ?? list.getBoundingClientRect();
      const view = list.getBoundingClientRect();
      const first = rects[0]!, last = rects[rects.length - 1]!;
      const touch = window.matchMedia?.("(pointer: coarse)").matches;
      const above = !touch && first.top - el.offsetHeight - 8 >= view.top;
      const line = above ? first : last;
      // the handles of a touch selection hang about 20px under its last line
      const y = above ? first.top - el.offsetHeight - 6 : last.bottom + (touch ? 24 : 6);
      const x = Math.max(view.left + 8, Math.min(view.right - el.offsetWidth - 8, line.left + line.width / 2 - el.offsetWidth / 2));
      el.style.transform = `translate(${Math.round(x - frame.left)}px, ${Math.round(y - frame.top)}px)`;
      el.style.visibility = y > view.bottom - 8 || y + el.offsetHeight < view.top + 8 ? "hidden" : "visible";
    };
    place();
    list.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    return () => {
      list.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
    };
  }, [found, scroller]);

  if (!found) return null;
  const act = (run: (selection: ChatSelection) => void) => () => {
    run(found.quote);
    document.getSelection()?.removeAllRanges();
    setFound(null);
  };
  return (
    <div
      ref={bar}
      role="toolbar"
      aria-label={labels?.selection ?? "Selected text"}
      data-yunui="chat-selection-toolbar"
      // The press must not take the selection with it. On mousedown: WebKit drops the click of a tap whose pointerdown
      // was prevented.
      onMouseDown={(event) => event.preventDefault()}
      className="absolute left-0 top-0 z-20 flex w-max select-none max-w-[calc(100%-1rem)] items-center gap-0.5 overflow-x-auto rounded-full border border-border bg-popover p-0.5 text-foreground shadow-raised [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {onQuote ? <TextAction size="md" className="gap-1.5 text-foreground [&_svg]:size-3.5" onClick={act(onQuote)}><TextQuote aria-hidden />{labels?.quote ?? "Quote"}</TextAction> : null}
      {actions?.map((action) => (
        <TextAction key={action.id} size="md" className="gap-1.5 text-foreground [&_svg]:size-3.5" onClick={act(action.onSelect)}>{action.icon}{action.label}</TextAction>
      ))}
    </div>
  );
}
