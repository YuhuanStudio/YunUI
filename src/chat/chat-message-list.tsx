"use client";

import * as React from "react";
import { useEffect, useRef, useCallback, useState } from "react";
import { ArrowDown } from "lucide-react";
import { cn } from "../lib/cn";
import { TextAction } from "../primitives/parts";

/** What a row far from the screen is assumed to take until it has been drawn once. */
const ROW_ESTIMATE = "auto 120px";

/**
 * Rows far from the screen are neither styled, laid out nor painted (`content-visibility: auto`): a long thread cost
 * every one of them on every streamed word and every scrolled frame. A row is drawn whole once first, so its height
 * is remembered and nothing shifts when it is scrolled back to, and a row near the screen is left without any
 * containment, so what hangs out of it is not clipped. Find in page, selection, focus and readers reach the rest.
 */
function useSkipFarRows(scroller: React.RefObject<HTMLDivElement | null>, hasChildren: boolean) {
  const observer = useRef<IntersectionObserver | null>(null);
  const seen = useRef(new WeakSet<Element>());
  useEffect(() => {
    const root = scroller.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    observer.current = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) (target as HTMLElement).style.contentVisibility = isIntersecting ? "" : "auto";
    }, { root, rootMargin: "100% 0px" });
    seen.current = new WeakSet();
    return () => { observer.current?.disconnect(); observer.current = null; };
  }, [scroller, hasChildren]);
  // after every render of the list: rows come with its children
  useEffect(() => {
    const watch = observer.current;
    if (!watch) return;
    for (const row of scroller.current?.querySelectorAll<HTMLElement>('[data-yunui="chat-message"]') ?? []) {
      if (seen.current.has(row)) continue;
      seen.current.add(row);
      row.style.containIntrinsicSize = ROW_ESTIMATE;
      watch.observe(row);
    }
  });
}

export interface ChatMessageListProps {
  /** The message rows (e.g. <ChatMessage/> elements). */
  children?: React.ReactNode;
  /** Shown centered when there are no messages. */
  empty?: React.ReactNode;
  /**
   * Auto-stick to the bottom as content grows — but only while the user is
   * already near the bottom, so scrolling up to read isn't interrupted.
   * @defaultValue true
   */
  autoScroll?: boolean;
  /** Distance (px) from the bottom still considered "at the bottom". @defaultValue 120 */
  stickThreshold?: number;
  /** Label of the pill that returns to the newest message. @defaultValue "Jump to latest" */
  jumpToLatestLabel?: string;
  className?: string;
}

/**
 * Scrollable message container with smart stick-to-bottom. Marks itself with
 * `data-scroll-container="true"` so lazy content images (from
 * `@yuhuanowo/yunui/content`) use it as their IntersectionObserver root.
 */
export function ChatMessageList({
  children,
  empty,
  autoScroll = true,
  stickThreshold = 120,
  jumpToLatestLabel = "Jump to latest",
  className,
}: ChatMessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);
  const lastTopRef = useRef(0);
  const frameRef = useRef(0);
  const [away, setAway] = useState(false);
  const hasChildren = React.Children.count(children) > 0;

  useSkipFarRows(scrollRef, hasChildren);

  const atBottom = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight <= stickThreshold;
  }, [stickThreshold]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    // Our own steps only ever move down; a move up is the person reading back.
    const movedUp = el.scrollTop < lastTopRef.current - 2;
    lastTopRef.current = el.scrollTop;
    if (movedUp || !stickRef.current) stickRef.current = atBottom();
    setAway((prev) => (prev === !stickRef.current ? prev : !stickRef.current));
  }, [atBottom]);

  // Follow new content on a soft lerp so text glides up instead of jumping a line at a
  // time. Scrolling up releases the pin; reaching the bottom again takes it back.
  const follow = useCallback(() => {
    const el = scrollRef.current;
    if (!el || frameRef.current) return;
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const step = () => {
      frameRef.current = 0;
      if (!stickRef.current) return;
      const target = el.scrollHeight - el.clientHeight;
      const dist = target - el.scrollTop;
      if (dist < 1) return;
      const next = reduce || dist < 2 ? target : el.scrollTop + Math.max(1, dist * 0.22);
      el.scrollTop = next;
      lastTopRef.current = el.scrollTop;
      if (next < target) frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    if (!autoScroll) return;
    const el = scrollRef.current;
    if (!el) return;
    // Pin the list's OWN scroll container to the bottom. Never use
    // `scrollIntoView` here: it scrolls every scrollable ancestor including the
    // document, so on a long page (e.g. the showcase) the whole window jumps
    // down to this chat instead of only the chat scrolling internally.
    if (stickRef.current) {
      el.scrollTop = el.scrollHeight;
      lastTopRef.current = el.scrollTop;
    }
    const observer = new ResizeObserver(() => {
      if (stickRef.current) follow();
    });
    observer.observe(el);
    // Observe the growing inner content too.
    const inner = el.firstElementChild;
    if (inner) observer.observe(inner);
    return () => {
      observer.disconnect();
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    };
  }, [autoScroll, hasChildren, follow]);

  const jumpToLatest = (event: React.MouseEvent<HTMLButtonElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    // the pill is about to hide: a keyboard user's focus goes to the list, not to nothing
    if (document.activeElement === event.currentTarget) el.focus({ preventScroll: true });
    stickRef.current = true;
    setAway(false);
    follow();
  };

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollRef}
        data-scroll-container="true"
        tabIndex={-1}
        onScroll={handleScroll}
        className={cn("relative flex-1 overflow-y-auto focus-ring-inset", className)}
      >
        {hasChildren ? (
          <div>{children}</div>
        ) : (
          empty && (
            <div className="h-full flex items-center justify-center">{empty}</div>
          )
        )}
      </div>
      {autoScroll && hasChildren ? (
        <TextAction
          size="md"
          onClick={jumpToLatest}
          tabIndex={away ? 0 : -1}
          aria-hidden={!away}
          data-yunui="jump-to-latest"
          data-visible={away}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 gap-1.5 rounded-full border border-border bg-popover px-3 text-foreground shadow-raised transition-[opacity,transform] duration-(--dur-spring) ease-(--ease-spring) [&_svg]:size-3.5 data-[visible=false]:pointer-events-none data-[visible=false]:translate-y-2 data-[visible=false]:opacity-0 motion-reduce:transition-none"
        >
          <ArrowDown aria-hidden />
          {jumpToLatestLabel}
        </TextAction>
      ) : null}
    </div>
  );
}
