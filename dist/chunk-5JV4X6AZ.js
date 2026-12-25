"use client";
import { NavStateIndicator } from './chunk-ZZRQXLET.js';
import { cn } from './chunk-B6TUHL4I.js';
import { Loader2, LogOut, Globe, Clock } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function SessionItem({
  icon,
  name,
  detail,
  ip,
  time,
  current,
  inactive,
  selected,
  running,
  onRevoke,
  revoking,
  labels,
  currentLabel,
  inactiveLabel,
  runningLabel,
  revokeLabel,
  variant = "card",
  actionIcon,
  className
}) {
  if (variant === "row") {
    const action = labels?.revoke ?? revokeLabel;
    return /* @__PURE__ */ jsxs(
      "div",
      {
        "data-yunui": "session-item-row",
        "data-selected": selected || void 0,
        "data-running": running || void 0,
        "aria-busy": running || void 0,
        className: cn("group/session relative flex min-w-0 items-center gap-2 pl-5", inactive && "text-muted-foreground", className),
        children: [
          (selected || running) && /* @__PURE__ */ jsx(NavStateIndicator, { active: true, running }),
          icon != null && /* @__PURE__ */ jsx("span", { className: "flex size-4 shrink-0 items-center justify-center text-foreground", children: icon }),
          /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: name }),
          running && (labels?.running ?? runningLabel) != null && /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels?.running ?? runningLabel }),
          time != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-2xs text-muted-foreground", children: time }),
          !current && onRevoke && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: (e) => {
                e.preventDefault();
                e.stopPropagation();
                onRevoke();
              },
              disabled: revoking,
              "aria-label": action,
              title: action,
              className: "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-colors hover:bg-error-soft hover:text-error focus-visible:opacity-100 group-hover/session:opacity-100 [@media(hover:none)]:opacity-100 focus-ring",
              children: revoking ? /* @__PURE__ */ jsx(Loader2, { size: 14, className: "animate-spin" }) : actionIcon ?? /* @__PURE__ */ jsx(LogOut, { size: 14 })
            }
          )
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-selected": selected || void 0,
      "data-running": running || void 0,
      "aria-busy": running || void 0,
      className: cn(
        "relative flex items-start gap-3 overflow-hidden rounded-2xl border border-border bg-card p-3",
        selected && "text-foreground",
        inactive && "[&_*]:text-muted-foreground",
        className
      ),
      children: [
        (selected || running) && /* @__PURE__ */ jsx(
          NavStateIndicator,
          {
            active: true,
            running,
            "data-session-activity-rail": true
          }
        ),
        running && (labels?.running ?? runningLabel) != null && /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels?.running ?? runningLabel }),
        icon != null && /* @__PURE__ */ jsx("div", { className: "w-8 h-8 rounded-lg bg-tile flex items-center justify-center shrink-0", children: icon }),
        /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "block min-w-0 flex-1 truncate text-ui font-medium", children: name }),
            current && /* @__PURE__ */ jsx("span", { className: "inline-flex h-5 items-center rounded-md px-1.5 text-2xs font-medium badge-success shrink-0", children: labels?.current ?? currentLabel }),
            inactive && /* @__PURE__ */ jsx("span", { className: "inline-flex h-5 items-center rounded-md px-1.5 text-2xs font-medium badge-neutral shrink-0", children: labels?.inactive ?? inactiveLabel })
          ] }),
          detail && /* @__PURE__ */ jsx("div", { className: "text-2xs text-muted-foreground mt-0.5 truncate", children: detail }),
          (ip != null || time != null) && /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-2 mt-1 text-2xs text-muted-foreground", children: [
            ip != null && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
              /* @__PURE__ */ jsx(Globe, { size: 11, "aria-hidden": true }),
              ip
            ] }),
            time != null && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
              /* @__PURE__ */ jsx(Clock, { size: 11, "aria-hidden": true }),
              time
            ] })
          ] })
        ] }),
        !current && onRevoke && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: onRevoke,
            disabled: revoking,
            "aria-label": labels?.revoke ?? revokeLabel,
            title: labels?.revoke ?? revokeLabel,
            className: "grid size-7 place-items-center rounded-lg hover:bg-error-soft text-muted-foreground hover:text-error transition-colors shrink-0 focus-ring",
            children: revoking ? /* @__PURE__ */ jsx(Loader2, { size: 12, className: "animate-spin" }) : /* @__PURE__ */ jsx(LogOut, { size: 14, "aria-hidden": true })
          }
        )
      ]
    }
  );
}

export { SessionItem };
//# sourceMappingURL=chunk-5JV4X6AZ.js.map
//# sourceMappingURL=chunk-5JV4X6AZ.js.map