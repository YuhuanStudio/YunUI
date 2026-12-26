"use client";

import * as React from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "../lib/cn";
import { Button } from "../primitives";
import { IconAction } from "../primitives/parts";
import { ChatMessage } from "./chat-message";

export interface ChatNudgeAction {
  label: string;
  onClick: () => void;
}

export type ChatNudgeAnchor = HTMLElement | DOMRect | { x: number; y: number } | null | undefined;

export interface ChatNudgeBubbleProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "style" | "onReset"> {
  /** What it noticed ("Focus session ended"): a small line of plain words above what is said. */
  label?: React.ReactNode;
  /** What the assistant says. */
  text: React.ReactNode;
  /** One suggested action. */
  action?: ChatNudgeAction;
  /** Reply: shown as a button, and the text itself is tappable (bubble). Omit to hide both. */
  onReply?: () => void;
  /** Close it. Shown as a close button on the bubble and on the inline card. */
  onDismiss?: () => void;
  /**
   * `bubble` floats by `anchor` (a dock icon) with an arrow, over everything; `inline` is a
   * card inside the conversation thread.
   * @defaultValue "bubble"
   */
  variant?: "bubble" | "inline";
  /** What the bubble points at: an element, a rect, or a point. Without one it sits at the bottom-left of the window. */
  anchor?: ChatNudgeAnchor;
  /** Which side of the anchor. `auto` picks above unless there is no room. @defaultValue "auto" */
  placement?: "top" | "bottom" | "auto";
  /**
   * A selector for things the bubble must not lie over (a player beside the dock). It rises above the ones in its way, or
   * steps to their right where there is no room above, and follows when they appear, move or go.
   */
  avoid?: string;
  /** Call `onDismiss` after this many milliseconds (the words stay wherever the host keeps them). */
  autoDismissMs?: number;
  labels?: {
    /** Accessible name of the close button. Default "Dismiss". */
    dismiss?: string;
    /** The reply button. Default "Reply". */
    reply?: string;
  };
  className?: string;
}

const GAP = 12;
const MARGIN = 16;

function rectOf(anchor: ChatNudgeAnchor): { left: number; right: number; top: number; bottom: number } | null {
  if (!anchor) return null;
  if (typeof (anchor as { x?: unknown }).x === "number" && !("getBoundingClientRect" in anchor) && !("width" in anchor)) {
    const p = anchor as { x: number; y: number };
    return { left: p.x, right: p.x, top: p.y, bottom: p.y };
  }
  const r = "getBoundingClientRect" in anchor ? anchor.getBoundingClientRect() : (anchor as DOMRect);
  return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
}

/** The nearest place that covers none of `selector`: higher, or to the right; where neither fits, where it was. */
function clear(at: { left: number; top: number }, w: number, h: number, selector: string) {
  const rects = [...document.querySelectorAll(selector)].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
  const hit = (p: { left: number; top: number }) => rects.filter((r) => p.left < r.right && p.left + w > r.left && p.top < r.bottom && p.top + h > r.top);
  let up = at;
  for (let i = 0; i <= rects.length; i++) {
    const over = hit(up);
    if (!over.length) return up;
    up = { left: at.left, top: Math.min(...over.map((r) => r.top)) - GAP - h };
    if (up.top < MARGIN) break;
  }
  const beside = { left: Math.max(...hit(at).map((r) => r.right)) + GAP, top: at.top };
  return beside.left + w + MARGIN <= innerWidth && !hit(beside).length ? beside : at;
}

/**
 * The assistant speaking up on its own. As a `bubble` it floats beside the thing it
 * belongs to (a dock icon) with an arrow, like someone next to you rather than a
 * banner; as an `inline` card it sits in the thread. Presentational: the host
 * decides when it shows, what the buttons do, and where the words are kept.
 */
export function ChatNudgeBubble({ label, text, action, onReply, onDismiss, variant = "bubble", anchor, placement = "auto", avoid, autoDismissMs, labels, className, ...rest }: ChatNudgeBubbleProps) {
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  useEffect(() => {
    if (!autoDismissMs) return;
    const t = setTimeout(() => dismissRef.current?.(), autoDismissMs);
    return () => clearTimeout(t);
  }, [autoDismissMs, text]);

  const actionButton = action ? (
    <Button size="sm" variant={variant === "bubble" ? "primary" : "secondary"} onClick={action.onClick}>
      {action.label}
    </Button>
  ) : null;

  if (variant === "inline") {
    return (
      <ChatMessage
        role="system"
        variant="note"
        className={className}
        // plain words: a capsule read as a second button
        badges={label ? <span className="min-w-0 truncate font-medium">{label}</span> : undefined}
        timestamp={onDismiss ? (
          <IconAction label={labels?.dismiss ?? "Dismiss"} onClick={onDismiss} className="-m-1">
            <X aria-hidden />
          </IconAction>
        ) : undefined}
        actions={
          actionButton || onReply ? (
            <>
              {actionButton}
              {onReply && (
                <Button size="sm" variant="ghost" onClick={onReply}>
                  {labels?.reply ?? "Reply"}
                </Button>
              )}
            </>
          ) : undefined
        }
      >
        {text}
      </ChatMessage>
    );
  }
  return (
    <BubbleBody
      label={label}
      text={text}
      actionButton={actionButton}
      onReply={onReply}
      onDismiss={onDismiss}
      anchor={anchor}
      placement={placement}
      avoid={avoid}
      labels={labels}
      className={className}
      rest={rest}
    />
  );
}

function BubbleBody({
  label,
  text,
  actionButton,
  onReply,
  onDismiss,
  anchor,
  placement,
  avoid,
  labels,
  className,
  rest,
}: Pick<ChatNudgeBubbleProps, "label" | "text" | "onReply" | "onDismiss" | "anchor" | "avoid" | "labels" | "className"> & { rest: React.HTMLAttributes<HTMLDivElement>; actionButton: React.ReactNode; placement: NonNullable<ChatNudgeBubbleProps["placement"]> }) {
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number; arrowLeft: number; side: "top" | "bottom"; moved: boolean } | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useLayoutEffect(() => {
    if (!mounted) return;
    const place = () => {
      const el = box.current;
      if (!el) return;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const a = rectOf(anchor) ?? { left: MARGIN, right: MARGIN + 40, top: innerHeight - 80, bottom: innerHeight - 40 };
      const cx = (a.left + a.right) / 2;
      const left = Math.min(Math.max(MARGIN, cx - 30), Math.max(MARGIN, innerWidth - w - MARGIN));
      const roomAbove = a.top - GAP - h >= MARGIN;
      const side = placement === "top" ? "top" : placement === "bottom" ? "bottom" : roomAbove ? "top" : "bottom";
      const at = { left, top: Math.max(MARGIN, side === "top" ? a.top - GAP - h : a.bottom + GAP) };
      const free = avoid ? clear(at, w, h, avoid) : at;
      const next = { ...free, arrowLeft: Math.min(Math.max(14, cx - left), w - 14), side, moved: free.left !== at.left || free.top !== at.top } as const;
      setPos((was) => (was && (Object.keys(next) as (keyof typeof next)[]).every((k) => was[k] === next[k]) ? was : next));
    };
    place();
    // what it steps aside for comes, goes and slides without telling anyone
    const follow = avoid ? setInterval(place, 200) : undefined;
    addEventListener("resize", place);
    const ro = typeof ResizeObserver !== "undefined" && box.current ? new ResizeObserver(place) : null;
    if (ro && box.current) ro.observe(box.current);
    return () => {
      removeEventListener("resize", place);
      clearInterval(follow);
      ro?.disconnect();
    };
  }, [mounted, anchor, placement, avoid, text, label]);

  if (!mounted) return null;
  const body = (
    <div
      {...rest}
      ref={box}
      role="status"
      aria-live="polite"
      data-yunui="chat-nudge-bubble"
      data-side={pos?.side}
      onKeyDown={(event) => {
        rest.onKeyDown?.(event);
        // only with focus inside: the bubble never takes Escape from the page
        if (event.defaultPrevented || event.key !== "Escape" || !onDismiss) return;
        event.stopPropagation();
        onDismiss();
      }}
      className={cn("fixed z-50 w-[min(300px,calc(100vw-32px))]", !pos && "invisible", className)}
      style={{ left: pos?.left ?? 0, top: pos?.top ?? 0 }}
    >
      <div className="relative rounded-2xl border border-border bg-popover p-3 text-ui text-foreground shadow-raised">
        <div className="mb-1 flex min-h-5 items-center justify-between gap-2">
          <span className="truncate text-2xs font-medium text-muted-foreground">{label}</span>
          {onDismiss && (
            <IconAction label={labels?.dismiss ?? "Dismiss"} onClick={onDismiss} className="-m-1">
              <X aria-hidden />
            </IconAction>
          )}
        </div>
        {onReply ? (
          <button type="button" className="block w-full rounded-sm text-left leading-relaxed focus-ring" onClick={onReply}>
            {text}
          </button>
        ) : (
          <p className="leading-relaxed">{text}</p>
        )}
        {(actionButton || onReply) && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {actionButton}
            {onReply && (
              <Button size="sm" variant="ghost" onClick={onReply}>
                {labels?.reply ?? "Reply"}
              </Button>
            )}
          </div>
        )}
        {/* moved aside, it would point at the thing it made way for */}
        {!pos?.moved && (
          <span
            aria-hidden
            data-arrow
            // design-ok: the two outer edges of the bubble's arrow
            className={cn("absolute size-3 -translate-x-1/2 rotate-45 border-border bg-popover", pos?.side === "bottom" ? "-top-[7px] border-l border-t" : "-bottom-[7px] border-b border-r")}
            style={{ left: pos?.arrowLeft ?? 0 }}
          />
        )}
      </div>
    </div>
  );
  return createPortal(body, document.body);
}
