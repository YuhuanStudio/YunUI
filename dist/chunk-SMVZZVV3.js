"use client";
import { Avatar, AvatarFallback } from './chunk-VZGNJFIN.js';
import { cn } from './chunk-HB7CGNBN.js';
import { Sparkles, User } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var roleDefaults = {
  user: {
    label: "You",
    icon: User,
    wrap: "bg-muted",
    icn: "text-muted-foreground"
  },
  assistant: {
    label: "Assistant",
    icon: Sparkles,
    wrap: "bg-transparent",
    icn: "text-primary"
  },
  system: {
    label: "System",
    icon: Sparkles,
    wrap: "bg-muted",
    icn: "text-muted-foreground"
  }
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
    return /* @__PURE__ */ jsxs("div", { "data-yunui": "chat-message", "data-role": role, "data-variant": "inline", className: cn("mx-auto flex w-full max-w-[820px] items-center gap-1.5 py-1 pl-[38px] text-xs text-muted-foreground", className), children: [
      avatar !== null && /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center", children: avatar ?? /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, className: "size-3.5" }) }),
      /* @__PURE__ */ jsx("div", { className: "min-w-0 [overflow-wrap:anywhere]", children })
    ] });
  }
  if (!isUser && variant === "note") {
    return /* @__PURE__ */ jsxs("div", { "data-yunui": "chat-message", "data-role": role, "data-variant": "note", className: cn("mx-auto my-2 flex w-full max-w-[820px] flex-col gap-1.5 rounded-xl border border-border/60 bg-muted/30 px-3 py-2.5 text-[13px]", className), children: [
      (avatar !== null || badges || timestamp != null) && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-xs text-muted-foreground", children: [
        avatar !== null && /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center", children: avatar ?? /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, className: "size-3.5 text-primary" }) }),
        badges,
        timestamp != null && /* @__PURE__ */ jsx("span", { className: "ml-auto shrink-0 whitespace-nowrap text-[11px]", children: timestamp })
      ] }),
      children != null && /* @__PURE__ */ jsx("div", { className: "min-w-0 [overflow-wrap:anywhere]", children }),
      footer,
      actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-1.5", children: actions })
    ] });
  }
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-yunui": "chat-message",
      "data-role": role,
      className: cn(
        "group min-w-0",
        isUser ? density === "compact" ? "mx-auto flex w-full max-w-[820px] justify-end py-1.5" : "mx-auto flex w-full max-w-[820px] justify-end py-2.5" : density === "compact" ? "mx-auto flex w-full max-w-[820px] gap-2.5 py-3" : "mx-auto flex w-full max-w-[820px] gap-3 py-5",
        className
      ),
      children: isUser ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 max-w-[560px] flex-col items-end gap-1.5", children: [
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 max-w-full rounded-xl bg-muted px-3.5 py-2 text-[13px] leading-[1.5] text-foreground has-[[data-yunui=message-editor]_textarea:focus-visible]:ring-2 has-[[data-yunui=message-editor]_textarea:focus-visible]:ring-ring", children: [
            (name != null || badges || timestamp != null) && /* @__PURE__ */ jsxs("div", { className: "mb-1 flex min-w-0 items-center justify-end gap-2 text-[10.5px] leading-4 text-muted-foreground", children: [
              name != null && /* @__PURE__ */ jsx("span", { className: "truncate font-medium", children: name }),
              badges && /* @__PURE__ */ jsx("span", { className: "flex min-w-0 items-center gap-1", children: badges }),
              timestamp != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 whitespace-nowrap", children: timestamp })
            ] }),
            children != null && /* @__PURE__ */ jsx("div", { className: "min-w-0 [overflow-wrap:anywhere]", children }),
            footer
          ] }),
          actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center justify-end gap-1.5 text-xs text-muted-foreground", children: actions })
        ] }),
        avatar != null && /* @__PURE__ */ jsx("div", { className: "mt-1 shrink-0", children: avatar })
      ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { className: "mt-0.5 shrink-0", children: avatar ?? (role === "assistant" ? /* @__PURE__ */ jsx("div", { className: "flex h-7 w-7 items-center justify-center rounded-[9px] bg-foreground text-background shadow-sm", children: /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, className: "h-3.5 w-3.5 text-background" }) }) : /* @__PURE__ */ jsx(Avatar, { className: "h-7 w-7", children: /* @__PURE__ */ jsx(AvatarFallback, { className: "border border-border/70 bg-muted/70", children: /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, className: cn("h-3.5 w-3.5", cfg.icn) }) }) })) }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1 space-y-2 text-sm leading-relaxed text-foreground", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex min-h-6 items-start justify-between gap-2", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-start gap-x-2", children: [
              /* @__PURE__ */ jsx("div", { className: "shrink-0 text-[13px] font-semibold leading-6 text-foreground", children: name ?? cfg.label }),
              badges && /* @__PURE__ */ jsx("div", { className: "flex min-h-6 min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 text-xs", children: badges })
            ] }),
            timestamp != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 whitespace-nowrap text-[11px] leading-6 text-muted-foreground", children: timestamp })
          ] }),
          children != null && /* @__PURE__ */ jsx("div", { className: "min-w-0 [overflow-wrap:anywhere]", children }),
          footer,
          actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-1.5 pt-1 text-xs text-muted-foreground", children: actions })
        ] })
      ] })
    }
  );
}

export { ChatMessage };
//# sourceMappingURL=chunk-SMVZZVV3.js.map
//# sourceMappingURL=chunk-SMVZZVV3.js.map