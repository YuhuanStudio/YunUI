"use client";
import { StateMessage } from './chunk-BHIR3AEU.js';
import { IconAction } from './chunk-MNURJOQA.js';
import { useYunUI } from './chunk-5BLBDAAO.js';
import { cn } from './chunk-B6TUHL4I.js';
import { Bell, Trash2 } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

function NotificationBell({ count = 0, max = 99, label = "Notifications", icon, onClick, className }) {
  return /* @__PURE__ */ jsxs(IconAction, { label, size: "lg", onClick, "aria-description": count > 0 ? String(count) : void 0, className: cn("relative", className), children: [
    icon ?? /* @__PURE__ */ jsx(Bell, {}),
    count > 0 && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-(--error) px-1 text-2xs font-semibold tabular-nums text-pure-white", children: count > max ? `${max}+` : count })
  ] });
}
function NotificationItem({
  icon,
  iconClassName,
  title,
  body,
  time,
  unread,
  unreadLabel = "Unread",
  href,
  onSelect,
  dismissible,
  onDismiss,
  dismissLabel = "Dismiss",
  className
}) {
  const { Link } = useYunUI();
  const inner = /* @__PURE__ */ jsxs(Fragment, { children: [
    icon != null && // bare, level with the title; a background from an older host's `iconClassName` is dropped, its ink kept
    /* @__PURE__ */ jsx("span", { className: cn("mt-0.5 flex size-4 shrink-0 items-center justify-center self-start text-muted-foreground [&_svg]:size-4", iconClassName, "bg-transparent"), children: icon }),
    /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
      /* @__PURE__ */ jsx("p", { className: cn("m-0 truncate text-ui", unread ? "font-medium" : "text-muted-foreground"), children: title }),
      body && /* @__PURE__ */ jsx("p", { className: "m-0 line-clamp-1 text-xs text-muted-foreground", children: body })
    ] }),
    (unread || time != null) && /* @__PURE__ */ jsxs("span", { className: "flex shrink-0 items-center gap-1.5 text-2xs tabular-nums text-muted-foreground", children: [
      unread && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": true, "data-unread-dot": "", className: "size-1.5 rounded-full bg-(--fill-ink,var(--color-foreground))" }),
        /* @__PURE__ */ jsx("span", { className: "sr-only", children: unreadLabel })
      ] }),
      time
    ] })
  ] });
  const rowClass = cn("flex min-h-11 items-center gap-2 rounded-xl py-2 pl-3 focus-ring-inset", dismissible ? "pr-10 [@media(hover:hover)]:pr-3 [@media(hover:hover)]:group-hover/notif:pr-10 [@media(hover:hover)]:group-focus-within/notif:pr-10" : "pr-3");
  return /* @__PURE__ */ jsxs("div", { className: cn("group/notif relative rounded-xl transition-colors hover:bg-hover", className), children: [
    href ? /* @__PURE__ */ jsx(Link, { href, onClick: onSelect, className: rowClass, children: inner }) : /* @__PURE__ */ jsx("button", { type: "button", onClick: onSelect, className: cn(rowClass, "w-full text-left"), children: inner }),
    dismissible && /* @__PURE__ */ jsx(
      IconAction,
      {
        label: dismissLabel,
        tone: "danger",
        onClick: (e) => {
          e.stopPropagation();
          e.preventDefault();
          onDismiss?.();
        },
        className: "absolute right-2 top-1/2 -translate-y-1/2 focus-visible:opacity-100 group-hover/notif:opacity-100 group-focus-within/notif:opacity-100 [@media(hover:hover)]:opacity-0",
        children: /* @__PURE__ */ jsx(Trash2, { "aria-hidden": true })
      }
    )
  ] });
}
function NotificationPanel({
  title,
  unreadCount = 0,
  loading,
  empty,
  labels,
  unreadLabel,
  loadingLabel,
  emptyLabel,
  footer,
  children,
  className
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "w-80 max-w-[calc(100vw-1rem)] sm:w-[400px] rounded-2xl border border-border bg-popover shadow-raised",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 px-4 py-3", children: [
          /* @__PURE__ */ jsx("h3", { className: "m-0 min-w-0 truncate text-sm font-semibold", children: title }),
          unreadCount > 0 && /* @__PURE__ */ jsxs("span", { className: "shrink-0 text-2xs tabular-nums text-muted-foreground", children: [
            unreadCount,
            labels?.unread ?? unreadLabel ? /* @__PURE__ */ jsxs(Fragment, { children: [
              " ",
              labels?.unread ?? unreadLabel
            ] }) : null
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "flex max-h-[min(25rem,60dvh)] flex-col gap-0.5 overflow-y-auto px-1 pb-1", children: loading ? /* @__PURE__ */ jsx(StateMessage, { status: "loading", size: "panel", title: labels?.loading ?? loadingLabel ?? "Loading\u2026" }) : empty ? /* @__PURE__ */ jsx(StateMessage, { size: "panel", icon: /* @__PURE__ */ jsx(Bell, {}), title: labels?.empty ?? emptyLabel ?? "No notifications" }) : children }),
        footer && /* @__PURE__ */ jsx("div", { className: "px-1 pb-1 text-center text-xs text-muted-foreground [&>a]:block [&>a]:rounded-xl [&>a]:py-2 [&>a]:transition-colors [&>a:hover]:bg-hover [&>a:hover]:text-foreground", children: footer })
      ]
    }
  );
}

export { NotificationBell, NotificationItem, NotificationPanel };
//# sourceMappingURL=chunk-DGFMLEPA.js.map
//# sourceMappingURL=chunk-DGFMLEPA.js.map