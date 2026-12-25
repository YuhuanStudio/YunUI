"use client";
import { NavStateIndicator } from './chunk-A7H7LLGM.js';
import { cn } from './chunk-HB7CGNBN.js';
import { Check, Loader2, LogOut, Globe, Clock } from 'lucide-react';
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
        className: cn("group/session flex min-w-0 items-center gap-2", inactive && "opacity-50", className),
        children: [
          /* @__PURE__ */ jsx("span", { className: "flex size-4 shrink-0 items-center justify-center text-foreground", children: icon ?? (selected ? /* @__PURE__ */ jsx(Check, { size: 14, "aria-hidden": true }) : null) }),
          /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: name }),
          running && (labels?.running ?? runningLabel) != null && /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels?.running ?? runningLabel }),
          time != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-[11px] text-(--text-tertiary)", children: time }),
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
              className: "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-(--text-tertiary) opacity-0 transition-colors outline-none hover:bg-error-soft hover:text-error focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring group-hover/session:opacity-100 [@media(hover:none)]:opacity-100",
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
        "relative flex items-start gap-3 overflow-hidden rounded-lg bg-(--bg-elevated) p-2",
        selected && "text-foreground",
        inactive && "opacity-50",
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
            /* @__PURE__ */ jsx("span", { className: "block min-w-0 flex-1 truncate text-xs font-medium", children: name }),
            current && /* @__PURE__ */ jsx("span", { className: "text-[10px] px-1.5 py-0.5 rounded-full badge-success shrink-0", children: labels?.current ?? currentLabel }),
            inactive && /* @__PURE__ */ jsx("span", { className: "text-[10px] px-1.5 py-0.5 rounded-full badge-neutral shrink-0", children: labels?.inactive ?? inactiveLabel })
          ] }),
          detail && /* @__PURE__ */ jsx("div", { className: "text-[10px] text-(--text-tertiary) mt-0.5 truncate", children: detail }),
          (ip != null || time != null) && /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-2 mt-1 text-[10px] text-(--text-tertiary)", children: [
            ip != null && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-0.5", children: [
              /* @__PURE__ */ jsx(Globe, { size: 8 }),
              ip
            ] }),
            time != null && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-0.5", children: [
              /* @__PURE__ */ jsx(Clock, { size: 8 }),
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
            className: "p-1.5 hover:bg-error-soft rounded text-(--text-tertiary) hover:text-error transition-colors shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring",
            children: revoking ? /* @__PURE__ */ jsx(Loader2, { size: 12, className: "animate-spin" }) : /* @__PURE__ */ jsx(LogOut, { size: 12 })
          }
        )
      ]
    }
  );
}

export { SessionItem };
//# sourceMappingURL=chunk-DBN4JX4S.js.map
//# sourceMappingURL=chunk-DBN4JX4S.js.map