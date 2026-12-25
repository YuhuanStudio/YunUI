"use client";
import { Progress } from './chunk-6I7AKXEC.js';
import { SpinnerGlyph } from './chunk-DRQJL6LP.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { FileText, AlertCircle } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

function ChatAttachment({
  name,
  meta,
  icon,
  preview,
  status = "idle",
  progress,
  actions,
  size = "sm",
  onOpen,
  openLabel,
  className,
  ...props
}) {
  const title = typeof name === "string" ? name : void 0;
  const openName = openLabel ?? `Open ${title ?? ""}`.trim();
  const boundedProgress = typeof progress === "number" && Number.isFinite(progress) ? Math.max(0, Math.min(100, progress)) : void 0;
  const repeats = typeof meta === "string" && title !== void 0 && title.toLowerCase().endsWith(`.${meta.trim().toLowerCase()}`);
  const note = repeats ? null : meta;
  const mark = status === "error" ? /* @__PURE__ */ jsx(AlertCircle, { "aria-hidden": true, className: "h-4 w-4 text-error" }) : preview ?? icon ?? /* @__PURE__ */ jsx(FileText, { "aria-hidden": true, className: "h-4 w-4" });
  if (size === "lg") {
    return /* @__PURE__ */ jsxs("div", { "data-size": "lg", title, className: cn("group relative size-16 shrink-0 text-foreground", className), ...props, children: [
      /* @__PURE__ */ jsx("div", { className: "flex size-full items-center justify-center overflow-hidden rounded-xl border border-border bg-muted text-muted-foreground [&>img]:size-full [&>img]:object-cover", children: preview ?? icon ?? /* @__PURE__ */ jsx(FileText, { "aria-hidden": true, className: "size-5" }) }),
      /* @__PURE__ */ jsxs("span", { className: "sr-only", children: [
        name,
        note != null && /* @__PURE__ */ jsxs(Fragment, { children: [
          ", ",
          note
        ] })
      ] }),
      onOpen ? /* @__PURE__ */ jsx("button", { type: "button", "aria-label": openName, onClick: onOpen, className: "absolute inset-0 rounded-xl focus-ring" }) : null,
      status === "loading" ? /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute bottom-1 left-1 flex size-5 items-center justify-center rounded-full bg-popover", children: /* @__PURE__ */ jsx(SpinnerGlyph, { className: "size-3.5 text-muted-foreground" }) }) : status === "error" ? /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute bottom-1 left-1 flex size-5 items-center justify-center rounded-full bg-popover", children: /* @__PURE__ */ jsx(AlertCircle, { "aria-hidden": true, className: "size-3.5 text-error" }) }) : null,
      status === "loading" && boundedProgress !== void 0 ? /* @__PURE__ */ jsx(Progress, { value: boundedProgress, label: title, indicatorClassName: "bg-primary", className: "absolute inset-x-2 bottom-0.5 w-auto bg-border", style: { height: 2 } }) : null,
      actions ? (
        // On the picture, so it needs a ground of its own.
        /* @__PURE__ */ jsx("div", { className: "absolute right-1 top-1 flex rounded-full bg-black/60 [&_button]:relative [&_button]:after:absolute [&_button]:after:-inset-0.5 [&_button]:after:content-[''] [&_button]:size-5 [&_button]:text-white [&_button:hover]:bg-white/20 [&_svg]:size-3", children: actions })
      ) : null
    ] });
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "group relative flex min-h-8 min-w-0 items-center gap-2 rounded-xl border px-2 py-1 text-foreground",
        // An error is an ordinary box: the mark is red and the words say what happened.
        "border-border bg-card",
        className
      ),
      ...props,
      children: [
        onOpen ? /* @__PURE__ */ jsx("button", { type: "button", "aria-label": openName, onClick: onOpen, className: "hit-area flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md text-muted-foreground focus-ring", children: mark }) : /* @__PURE__ */ jsx("div", { className: "flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md text-muted-foreground", children: mark }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsx("div", { title: typeof name === "string" ? name : void 0, className: "truncate text-xs font-medium leading-4 text-foreground", children: name }),
          note != null ? /* @__PURE__ */ jsx("div", { className: cn("truncate text-2xs leading-4", status === "error" ? "text-soft" : "text-muted-foreground"), children: note }) : null,
          status === "loading" && boundedProgress !== void 0 ? /* @__PURE__ */ jsx(Progress, { value: boundedProgress, label: title, indicatorClassName: "bg-primary", className: "mt-1 bg-border", style: { height: 2 } }) : null
        ] }),
        status === "loading" && boundedProgress === void 0 ? /* @__PURE__ */ jsx(SpinnerGlyph, { className: "size-3.5 shrink-0 text-muted-foreground" }) : null,
        actions ? /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1", children: actions }) : null
      ]
    }
  );
}
function ChatAttachmentList({ label, children, className, ...props }) {
  const items = React.Children.toArray(children);
  if (items.length === 0) return null;
  return /* @__PURE__ */ jsx("ul", { "data-yunui": "chat-attachment-list", "aria-label": label, className: cn("flex min-w-0 flex-wrap items-center gap-1.5", className), ...props, children: items.map((item, i) => /* @__PURE__ */ jsx("li", { className: "min-w-0 max-w-full", children: item }, React.isValidElement(item) && item.key != null ? item.key : i)) });
}

export { ChatAttachment, ChatAttachmentList };
//# sourceMappingURL=chunk-CKOTBV3M.js.map
//# sourceMappingURL=chunk-CKOTBV3M.js.map