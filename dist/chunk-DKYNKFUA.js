"use client";
import { mentionInner } from './chunk-P4IFR3WJ.js';
import { fetched } from './chunk-A2RTK36L.js';
import { TextAction, Chevron } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { Sparkles, User } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var Marks = /* @__PURE__ */ fetched(
  () => import('./parts/chat/mention-marks.js').then((m) => m.MentionMarks),
  ({ text }) => text
);
function MentionedText({ text, mentions }) {
  const inner = mentionInner(text, mentions);
  return /* @__PURE__ */ jsx("div", { className: "whitespace-pre-wrap break-words", children: /* @__PURE__ */ jsx(Marks, { text: inner.text, spans: inner.spans }) });
}
function Folded({ lines, labels, children }) {
  const inner = React.useRef(null);
  const [long, setLong] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  React.useEffect(() => {
    const el = inner.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let line = 0;
    const watch = new ResizeObserver(([entry]) => {
      const height = entry.contentRect.height;
      if (!height) return;
      line ||= parseFloat(getComputedStyle(el).lineHeight) || 20;
      setLong(height > (lines + 2) * line + 1);
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, [lines]);
  const folded = long && !open;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        id,
        "data-folded": folded || void 0,
        onFocus: folded ? () => setOpen(true) : void 0,
        className: cn("min-w-0 overflow-hidden", folded && "[mask-image:linear-gradient(to_bottom,black_calc(100%-2lh),transparent)]"),
        style: folded ? { maxHeight: `${lines}lh` } : void 0,
        children: /* @__PURE__ */ jsx("div", { ref: inner, className: "flow-root", children })
      }
    ),
    long ? /* @__PURE__ */ jsxs(TextAction, { size: "md", className: "-ml-2.5 mt-1", "aria-expanded": open, "aria-controls": id, onClick: () => setOpen(!open), children: [
      open ? labels?.showLess ?? "Show less" : labels?.showMore ?? "Show more",
      /* @__PURE__ */ jsx(Chevron, { open })
    ] }) : null
  ] });
}
var roleDefaults = {
  user: { label: "You", icon: User },
  assistant: { label: "Assistant", icon: Sparkles },
  system: { label: "System", icon: Sparkles }
};
function ChatMessage({
  role,
  name,
  avatar,
  timestamp,
  badges,
  actions,
  footer,
  className,
  children,
  density = "comfortable",
  variant = "default",
  foldLines,
  foldLabels,
  mentions,
  continued = false
}) {
  const cfg = roleDefaults[role] ?? roleDefaults.assistant;
  const Icon = cfg.icon;
  const isUser = role === "user";
  const body = isUser && mentions?.length && typeof children === "string" ? /* @__PURE__ */ jsx(MentionedText, { text: children, mentions }) : children;
  if (!isUser && variant === "inline") {
    return /* @__PURE__ */ jsxs("div", { "data-yunui": "chat-message", "data-role": role, "data-variant": "inline", className: cn("mx-auto flex w-full max-w-[820px] items-center gap-1.5 py-1 pl-10 text-xs text-muted-foreground", className), children: [
      avatar !== null && /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center", children: avatar ?? /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, className: "size-3.5" }) }),
      /* @__PURE__ */ jsx("div", { className: "min-w-0 [overflow-wrap:anywhere]", children })
    ] });
  }
  if (!isUser && variant === "note") {
    return /* @__PURE__ */ jsxs("div", { "data-yunui": "chat-message", "data-role": role, "data-variant": "note", className: cn("mx-auto my-2 flex w-full max-w-[820px] flex-col gap-2 rounded-2xl border border-border bg-muted-soft p-3 text-ui", className), children: [
      (avatar !== null || badges || timestamp != null) && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-xs text-muted-foreground", children: [
        avatar !== null && /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center", children: avatar ?? /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, className: "size-3.5" }) }),
        badges,
        timestamp != null && /* @__PURE__ */ jsx("span", { className: "ml-auto shrink-0 whitespace-nowrap text-2xs", children: timestamp })
      ] }),
      children != null && /* @__PURE__ */ jsx("div", { className: "min-w-0 [overflow-wrap:anywhere]", children }),
      footer,
      actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-1", children: actions })
    ] });
  }
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-yunui": "chat-message",
      "data-role": role,
      className: cn(
        "group min-w-0",
        continued && "pt-0!",
        isUser ? density === "compact" ? "mx-auto flex w-full max-w-[820px] justify-end gap-2.5 py-1.5" : "mx-auto flex w-full max-w-[820px] justify-end gap-3 py-2.5" : density === "compact" ? "mx-auto flex w-full max-w-[820px] gap-2.5 py-3" : "mx-auto flex w-full max-w-[820px] gap-3 py-5",
        className
      ),
      children: isUser ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 max-w-[560px] flex-col items-end gap-1.5", children: [
          continued && name != null && /* @__PURE__ */ jsx("span", { className: "sr-only", children: name }),
          (name != null && !continued || badges || timestamp != null) && /* @__PURE__ */ jsxs("div", { className: "flex max-w-full min-w-0 flex-wrap items-center justify-end gap-x-2 px-1 text-2xs leading-4 text-muted-foreground", children: [
            name != null && !continued && /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-xs font-semibold text-foreground", children: name }),
            badges && /* @__PURE__ */ jsx("span", { className: "flex min-w-0 flex-wrap items-center gap-1", children: badges }),
            timestamp != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 whitespace-nowrap", children: timestamp })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 max-w-full rounded-2xl border border-border bg-muted px-3 py-2 text-sm leading-relaxed text-foreground has-[[data-yunui=message-editor]_textarea:focus]:border-ring", children: [
            body != null && /* @__PURE__ */ jsx("div", { className: "min-w-0 [overflow-wrap:anywhere]", children: foldLines ? /* @__PURE__ */ jsx(Folded, { lines: foldLines, labels: foldLabels, children: body }) : body }),
            footer
          ] }),
          actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center justify-end gap-1 text-xs text-muted-foreground", children: actions })
        ] }),
        avatar != null && /* @__PURE__ */ jsx("div", { "aria-hidden": continued || void 0, className: cn("shrink-0", continued ? "invisible h-0 overflow-hidden" : "mt-1"), children: avatar })
      ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { "aria-hidden": continued || void 0, className: cn(
          "shrink-0",
          /* 28px beside a 24px line: level with the name */
          continued ? "invisible h-0 overflow-hidden" : "-mt-0.5"
        ), children: avatar ?? /* @__PURE__ */ jsx("div", { className: cn("flex size-7 items-center justify-center rounded-lg", role === "assistant" ? "bg-foreground text-background" : "text-muted-foreground"), children: /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, className: "size-3.5" }) }) }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1 space-y-2 text-sm leading-relaxed text-foreground", children: [
          continued && /* @__PURE__ */ jsx("span", { className: "sr-only", children: name ?? cfg.label }),
          (!continued || badges || timestamp != null) && /* @__PURE__ */ jsxs("div", { className: "flex min-h-6 items-start justify-between gap-2", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-start gap-x-2", children: [
              !continued && /* @__PURE__ */ jsx("div", { className: "shrink-0 text-ui font-semibold leading-6 text-foreground", children: name ?? cfg.label }),
              badges && /* @__PURE__ */ jsx("div", { className: "flex min-h-6 min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 text-xs", children: badges })
            ] }),
            timestamp != null && /* @__PURE__ */ jsx("span", { className: "ml-auto shrink-0 whitespace-nowrap text-2xs leading-6 text-muted-foreground", children: timestamp })
          ] }),
          children != null && /* @__PURE__ */ jsx("div", { className: "min-w-0 [overflow-wrap:anywhere]", children }),
          footer,
          actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-1 text-xs text-muted-foreground", children: actions })
        ] })
      ] })
    }
  );
}

export { ChatMessage, MentionedText };
//# sourceMappingURL=chunk-DKYNKFUA.js.map
//# sourceMappingURL=chunk-DKYNKFUA.js.map