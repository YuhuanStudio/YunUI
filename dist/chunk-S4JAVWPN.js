"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { FileText, Loader2, AlertCircle } from 'lucide-react';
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
  if (size === "lg") {
    return /* @__PURE__ */ jsxs("div", { "data-size": "lg", title, className: cn("group relative size-16 shrink-0 text-foreground", className), ...props, children: [
      /* @__PURE__ */ jsx("div", { className: cn("flex size-full items-center justify-center overflow-hidden rounded-xl border text-muted-foreground [&>img]:size-full [&>img]:object-cover", status === "error" ? "surface-error" : "border-border bg-muted"), children: preview ?? icon ?? /* @__PURE__ */ jsx(FileText, { "aria-hidden": true, className: "size-5" }) }),
      /* @__PURE__ */ jsxs("span", { className: "sr-only", children: [
        name,
        meta != null && /* @__PURE__ */ jsxs(Fragment, { children: [
          ", ",
          meta
        ] })
      ] }),
      onOpen ? /* @__PURE__ */ jsx("button", { type: "button", "aria-label": openName, onClick: onOpen, className: "absolute inset-0 rounded-xl focus-ring" }) : null,
      status === "loading" ? /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute bottom-1 left-1 flex size-5 items-center justify-center rounded-full bg-popover", children: /* @__PURE__ */ jsx(Loader2, { "aria-hidden": true, className: "size-3.5 animate-spin text-muted-foreground motion-reduce:animate-none" }) }) : status === "error" ? /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute bottom-1 left-1 flex size-5 items-center justify-center rounded-full bg-popover", children: /* @__PURE__ */ jsx(AlertCircle, { "aria-hidden": true, className: "size-3.5 text-error" }) }) : null,
      status === "loading" && boundedProgress !== void 0 ? /* @__PURE__ */ jsx("div", { role: "progressbar", "aria-label": title, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": boundedProgress, className: "absolute inset-x-2 bottom-0.5 h-0.5 overflow-hidden rounded-full bg-border", children: /* @__PURE__ */ jsx("div", { className: "h-full rounded-full bg-primary transition-[width] duration-(--dur-fast)", style: { width: `${boundedProgress}%` } }) }) : null,
      actions ? (
        // On the picture, so it needs a ground of its own.
        /* @__PURE__ */ jsx("div", { className: "absolute right-1 top-1 flex rounded-full bg-black/60 [&_button]:hit-area [&_button]:size-5 [&_button]:text-white [&_button:hover]:bg-white/20 [&_svg]:size-3", children: actions })
      ) : null
    ] });
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "group relative flex min-h-8 min-w-0 items-center gap-2 rounded-xl border px-2 py-1 text-foreground",
        // Was a bare `error` colour name with an alpha modifier, which emits
        // nothing: `error` is a CSS custom property, not a registered Tailwind
        // palette colour, so the tint was invisible. The `-soft` helpers are real.
        status === "error" ? "surface-error" : "border-border bg-card",
        className
      ),
      ...props,
      children: [
        onOpen ? /* @__PURE__ */ jsx("button", { type: "button", "aria-label": openName, onClick: onOpen, className: "hit-area flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md text-muted-foreground focus-ring", children: preview ?? icon ?? /* @__PURE__ */ jsx(FileText, { "aria-hidden": true, className: "h-4 w-4" }) }) : /* @__PURE__ */ jsx("div", { className: "flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md text-muted-foreground", children: preview ?? icon ?? /* @__PURE__ */ jsx(FileText, { "aria-hidden": true, className: "h-4 w-4" }) }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsx("div", { title: typeof name === "string" ? name : void 0, className: "truncate text-xs font-medium leading-4 text-foreground", children: name }),
          meta != null ? /* @__PURE__ */ jsx("div", { className: cn("truncate text-2xs leading-4 text-muted-foreground", status === "error" && "text-error"), children: meta }) : null,
          status === "loading" && boundedProgress !== void 0 ? /* @__PURE__ */ jsx(
            "div",
            {
              className: "mt-1 h-0.5 overflow-hidden rounded-full bg-border",
              role: "progressbar",
              "aria-label": typeof name === "string" ? name : void 0,
              "aria-valuemin": 0,
              "aria-valuemax": 100,
              "aria-valuenow": boundedProgress,
              children: /* @__PURE__ */ jsx(
                "div",
                {
                  className: "h-full rounded-full bg-primary transition-[width] duration-(--dur-fast)",
                  style: { width: `${boundedProgress}%` }
                }
              )
            }
          ) : null
        ] }),
        status === "loading" && boundedProgress === void 0 ? /* @__PURE__ */ jsx(Loader2, { "aria-hidden": true, className: "size-3.5 shrink-0 animate-spin text-muted-foreground motion-reduce:animate-none" }) : null,
        status === "error" ? /* @__PURE__ */ jsx(AlertCircle, { "aria-hidden": true, className: "size-3.5 shrink-0 text-error" }) : null,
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
//# sourceMappingURL=chunk-S4JAVWPN.js.map
//# sourceMappingURL=chunk-S4JAVWPN.js.map