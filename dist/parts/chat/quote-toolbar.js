"use client";
import { TextAction } from '../../chunk-NKHVPDMY.js';
import '../../chunk-QPQLRDFA.js';
import '../../chunk-YQZMSOMH.js';
import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { TextQuote } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var REPLY = '[data-yunui="chat-message"][data-role="assistant"]';
var replyOf = (node) => (node instanceof Element ? node : node?.parentElement)?.closest(REPLY) ?? null;
function read(scroller) {
  const selection = document.getSelection();
  if (!selection || selection.isCollapsed || !selection.rangeCount) return null;
  const reply = replyOf(selection.anchorNode);
  const text = selection.toString().trim();
  if (!reply || !text || !scroller.contains(reply) || replyOf(selection.focusNode) !== reply) return null;
  const messageId = reply.closest("[data-message-id]")?.getAttribute("data-message-id") ?? void 0;
  return { quote: { text, messageId }, range: selection.getRangeAt(0) };
}
function QuoteToolbar({ scroller, onQuote, actions, labels }) {
  const [found, setFound] = useState(null);
  const bar = useRef(null);
  useEffect(() => {
    let wait = 0;
    let dragging = false;
    const look = () => {
      if (bar.current?.contains(document.activeElement)) return;
      setFound(scroller.current ? read(scroller.current) : null);
    };
    const later = () => {
      window.clearTimeout(wait);
      if (!dragging) wait = window.setTimeout(look, 200);
    };
    const down = (event) => {
      if (event.pointerType !== "mouse" || bar.current?.contains(event.target)) return;
      dragging = true;
      setFound(null);
    };
    const up = () => {
      if (!dragging) return;
      dragging = false;
      later();
    };
    const key = (event) => {
      if (event.key === "Escape") setFound(null);
    };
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
  useLayoutEffect(() => {
    const el = bar.current;
    const list = scroller.current;
    if (!found || !el || !list) return;
    const place = () => {
      const rects = found.range.getClientRects?.();
      if (!rects?.length) return;
      const frame = el.offsetParent?.getBoundingClientRect() ?? list.getBoundingClientRect();
      const view = list.getBoundingClientRect();
      const first = rects[0], last = rects[rects.length - 1];
      const touch = window.matchMedia?.("(pointer: coarse)").matches;
      const above = !touch && first.top - el.offsetHeight - 8 >= view.top;
      const line = above ? first : last;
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
  const act = (run) => () => {
    run(found.quote);
    document.getSelection()?.removeAllRanges();
    setFound(null);
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: bar,
      role: "toolbar",
      "aria-label": labels?.selection ?? "Selected text",
      "data-yunui": "chat-selection-toolbar",
      onMouseDown: (event) => event.preventDefault(),
      className: "absolute left-0 top-0 z-20 flex w-max select-none max-w-[calc(100%-1rem)] items-center gap-0.5 overflow-x-auto rounded-full border border-border bg-popover p-0.5 text-foreground shadow-raised [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      children: [
        onQuote ? /* @__PURE__ */ jsxs(TextAction, { size: "md", className: "gap-1.5 text-foreground [&_svg]:size-3.5", onClick: act(onQuote), children: [
          /* @__PURE__ */ jsx(TextQuote, { "aria-hidden": true }),
          labels?.quote ?? "Quote"
        ] }) : null,
        actions?.map((action) => /* @__PURE__ */ jsxs(TextAction, { size: "md", className: "gap-1.5 text-foreground [&_svg]:size-3.5", onClick: act(action.onSelect), children: [
          action.icon,
          action.label
        ] }, action.id))
      ]
    }
  );
}

export { QuoteToolbar as default };
//# sourceMappingURL=quote-toolbar.js.map
//# sourceMappingURL=quote-toolbar.js.map