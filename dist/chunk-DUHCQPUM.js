"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { Sparkles, User } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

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
  variant = "default"
}) {
  const cfg = roleDefaults[role] ?? roleDefaults.assistant;
  const Icon = cfg.icon;
  const isUser = role === "user";
  if (!isUser && variant === "inline") {
    return /* @__PURE__ */ jsxs("div", { "data-yunui": "chat-message", "data-role": role, "data-variant": "inline", className: cn("yunui-chat-row mx-auto flex w-full max-w-[820px] items-center gap-1.5 py-1 pl-10 text-xs text-muted-foreground", className), children: [
      avatar !== null && /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center", children: avatar ?? /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, className: "size-3.5" }) }),
      /* @__PURE__ */ jsx("div", { className: "min-w-0 [overflow-wrap:anywhere]", children })
    ] });
  }
  if (!isUser && variant === "note") {
    return /* @__PURE__ */ jsxs("div", { "data-yunui": "chat-message", "data-role": role, "data-variant": "note", className: cn("yunui-chat-row mx-auto my-2 flex w-full max-w-[820px] flex-col gap-2 rounded-2xl border border-border bg-muted-soft p-3 text-ui", className), children: [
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
        "yunui-chat-row group min-w-0",
        isUser ? density === "compact" ? "mx-auto flex w-full max-w-[820px] justify-end py-1.5" : "mx-auto flex w-full max-w-[820px] justify-end py-2.5" : density === "compact" ? "mx-auto flex w-full max-w-[820px] gap-2.5 py-3" : "mx-auto flex w-full max-w-[820px] gap-3 py-5",
        className
      ),
      children: isUser ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 max-w-[560px] flex-col items-end gap-1.5", children: [
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 max-w-full rounded-2xl border border-border bg-muted px-3 py-2 text-sm leading-relaxed text-foreground has-[[data-yunui=message-editor]_textarea:focus]:border-ring", children: [
            (name != null || badges || timestamp != null) && /* @__PURE__ */ jsxs("div", { className: "mb-1 flex min-w-0 items-center justify-end gap-2 text-2xs leading-4 text-muted-foreground", children: [
              name != null && /* @__PURE__ */ jsx("span", { className: "truncate font-medium", children: name }),
              badges && /* @__PURE__ */ jsx("span", { className: "flex min-w-0 items-center gap-1", children: badges }),
              timestamp != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 whitespace-nowrap", children: timestamp })
            ] }),
            children != null && /* @__PURE__ */ jsx("div", { className: "min-w-0 [overflow-wrap:anywhere]", children }),
            footer
          ] }),
          actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center justify-end gap-1 text-xs text-muted-foreground", children: actions })
        ] }),
        avatar != null && /* @__PURE__ */ jsx("div", { className: "mt-1 shrink-0", children: avatar })
      ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { className: "mt-0.5 shrink-0", children: avatar ?? /* @__PURE__ */ jsx("div", { className: cn("flex size-7 items-center justify-center rounded-lg", role === "assistant" ? "bg-foreground text-background" : "bg-tile text-muted-foreground"), children: /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, className: "size-3.5" }) }) }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1 space-y-2 text-sm leading-relaxed text-foreground", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex min-h-6 items-start justify-between gap-2", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-start gap-x-2", children: [
              /* @__PURE__ */ jsx("div", { className: "shrink-0 text-ui font-semibold leading-6 text-foreground", children: name ?? cfg.label }),
              badges && /* @__PURE__ */ jsx("div", { className: "flex min-h-6 min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 text-xs", children: badges })
            ] }),
            timestamp != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 whitespace-nowrap text-2xs leading-6 text-muted-foreground", children: timestamp })
          ] }),
          children != null && /* @__PURE__ */ jsx("div", { className: "min-w-0 [overflow-wrap:anywhere]", children }),
          footer,
          actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-1 text-xs text-muted-foreground", children: actions })
        ] })
      ] })
    }
  );
}

export { ChatMessage };
//# sourceMappingURL=chunk-DUHCQPUM.js.map
//# sourceMappingURL=chunk-DUHCQPUM.js.map