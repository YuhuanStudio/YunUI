"use client";
import { ChatMessage } from './chunk-CFBZV7DK.js';
import { Badge } from './chunk-SP7DUSTN.js';
import { Button } from './chunk-FPLQ3UT3.js';
import { cn } from './chunk-HB7CGNBN.js';
import { useRef, useEffect, useState, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var GAP = 12;
var MARGIN = 16;
function rectOf(anchor) {
  if (!anchor) return null;
  if (typeof anchor.x === "number" && !("getBoundingClientRect" in anchor) && !("width" in anchor)) {
    const p = anchor;
    return { left: p.x, right: p.x, top: p.y, bottom: p.y };
  }
  const r = "getBoundingClientRect" in anchor ? anchor.getBoundingClientRect() : anchor;
  return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
}
function clear(at, w, h, selector) {
  const rects = [...document.querySelectorAll(selector)].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
  const hit = (p) => rects.filter((r) => p.left < r.right && p.left + w > r.left && p.top < r.bottom && p.top + h > r.top);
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
function ChatNudgeBubble({ label, text, action, onReply, onDismiss, variant = "bubble", anchor, placement = "auto", avoid, autoDismissMs, labels, className, ...rest }) {
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  useEffect(() => {
    if (!autoDismissMs) return;
    const t = setTimeout(() => dismissRef.current?.(), autoDismissMs);
    return () => clearTimeout(t);
  }, [autoDismissMs, text]);
  const actionButton = action ? /* @__PURE__ */ jsx(Button, { size: "sm", variant: variant === "bubble" ? "primary" : "secondary", className: "h-7 px-2.5 text-xs", onClick: action.onClick, children: action.label }) : null;
  if (variant === "inline") {
    return /* @__PURE__ */ jsx(
      ChatMessage,
      {
        role: "system",
        variant: "note",
        className,
        badges: label ? /* @__PURE__ */ jsx(Badge, { variant: "outline", children: label }) : void 0,
        actions: actionButton || onReply ? /* @__PURE__ */ jsxs(Fragment, { children: [
          actionButton,
          onReply && /* @__PURE__ */ jsx(Button, { size: "sm", variant: "ghost", className: "h-7 px-2.5 text-xs", onClick: onReply, children: labels?.reply ?? "Reply" })
        ] }) : void 0,
        children: text
      }
    );
  }
  return /* @__PURE__ */ jsx(
    BubbleBody,
    {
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
      rest
    }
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
  rest
}) {
  const box = useRef(null);
  const [pos, setPos] = useState(null);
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
      const next = { ...free, arrowLeft: Math.min(Math.max(14, cx - left), w - 14), side, moved: free.left !== at.left || free.top !== at.top };
      setPos((was) => was && Object.keys(next).every((k) => was[k] === next[k]) ? was : next);
    };
    place();
    const follow = avoid ? setInterval(place, 200) : void 0;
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
  const body = /* @__PURE__ */ jsx(
    "div",
    {
      ...rest,
      ref: box,
      role: "status",
      "aria-live": "polite",
      "data-yunui": "chat-nudge-bubble",
      "data-side": pos?.side,
      className: cn("fixed z-50 w-[min(300px,calc(100vw-32px))]", !pos && "invisible", className),
      style: { left: pos?.left ?? 0, top: pos?.top ?? 0 },
      children: /* @__PURE__ */ jsxs("div", { className: "relative rounded-2xl border border-border bg-popover/90 p-3 text-[13px] text-popover-foreground shadow-lg shadow-black/5 backdrop-blur-2xl", children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-1 flex min-h-5 items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsx("span", { className: "truncate text-[11px] font-medium text-muted-foreground", children: label }),
          onDismiss && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              "aria-label": labels?.dismiss ?? "Dismiss",
              onClick: onDismiss,
              className: "-m-1 inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              children: /* @__PURE__ */ jsx(X, { "aria-hidden": true, className: "size-3.5" })
            }
          )
        ] }),
        onReply ? /* @__PURE__ */ jsx("button", { type: "button", className: "block w-full rounded-sm text-left leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring/50", onClick: onReply, children: text }) : /* @__PURE__ */ jsx("p", { className: "leading-relaxed", children: text }),
        (actionButton || onReply) && /* @__PURE__ */ jsxs("div", { className: "mt-2 flex flex-wrap gap-1.5", children: [
          actionButton,
          onReply && /* @__PURE__ */ jsx(Button, { size: "sm", variant: "ghost", className: "h-7 px-2.5 text-xs", onClick: onReply, children: labels?.reply ?? "Reply" })
        ] }),
        !pos?.moved && /* @__PURE__ */ jsx(
          "span",
          {
            "aria-hidden": true,
            "data-arrow": true,
            className: cn("absolute size-3 -translate-x-1/2 rotate-45 border-border bg-popover/90", pos?.side === "bottom" ? "-top-[7px] border-l border-t" : "-bottom-[7px] border-b border-r"),
            style: { left: pos?.arrowLeft ?? 0 }
          }
        )
      ] })
    }
  );
  return createPortal(body, document.body);
}

export { ChatNudgeBubble };
//# sourceMappingURL=chunk-QVXP7XRF.js.map
//# sourceMappingURL=chunk-QVXP7XRF.js.map