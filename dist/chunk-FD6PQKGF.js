"use client";
import { useInRowList, rowBoxClass } from './chunk-AVK3SMJV.js';
import { NavStateIndicator } from './chunk-ZZRQXLET.js';
import { IconTile } from './chunk-LLPIGRPP.js';
import { Badge } from './chunk-QYPDAQKN.js';
import { Spinner } from './chunk-DRQJL6LP.js';
import { IconAction } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import { LogOut, Globe, Clock } from 'lucide-react';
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
  const inList = useInRowList();
  const revokeName = labels?.revoke ?? revokeLabel ?? "Revoke";
  if (variant === "row") {
    return /* @__PURE__ */ jsxs(
      "div",
      {
        "data-yunui": "session-item-row",
        "data-selected": selected || void 0,
        "data-running": running || void 0,
        "aria-busy": running || void 0,
        className: cn("group/session relative flex min-w-0 items-center gap-2 pl-(--row-x)", inactive && "text-muted-foreground", className),
        children: [
          (selected || running) && /* @__PURE__ */ jsx(NavStateIndicator, { active: true, running }),
          icon != null && /* @__PURE__ */ jsx("span", { className: "flex size-4 shrink-0 items-center justify-center text-foreground", children: icon }),
          /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: name }),
          running && (labels?.running ?? runningLabel) != null && /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels?.running ?? runningLabel }),
          time != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-2xs text-muted-foreground", children: time }),
          !current && onRevoke && /* @__PURE__ */ jsx(
            IconAction,
            {
              label: revokeName,
              tone: "danger",
              onClick: (e) => {
                e.preventDefault();
                e.stopPropagation();
                onRevoke();
              },
              disabled: revoking,
              className: "opacity-0 focus-visible:opacity-100 group-hover/session:opacity-100 [@media(hover:none)]:opacity-100",
              children: revoking ? /* @__PURE__ */ jsx(Spinner, { size: "sm", className: "[&_svg]:size-3.5" }) : actionIcon ?? /* @__PURE__ */ jsx(LogOut, {})
            }
          )
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-yunui": "session-item",
      "data-selected": selected || void 0,
      "data-running": running || void 0,
      "aria-busy": running || void 0,
      className: cn("relative flex items-center gap-3 p-3", !inList && rowBoxClass, className),
      children: [
        (selected || running) && /* @__PURE__ */ jsx(
          NavStateIndicator,
          {
            active: true,
            running,
            "data-session-activity-rail": true,
            style: { left: 4 }
          }
        ),
        running && (labels?.running ?? runningLabel) != null && /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels?.running ?? runningLabel }),
        icon != null && /* @__PURE__ */ jsx(IconTile, { size: "sm", children: icon }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { title: typeof name === "string" ? name : void 0, className: cn("min-w-0 flex-1 truncate text-ui font-medium", inactive && "text-muted-foreground"), children: name }),
            current && /* @__PURE__ */ jsx(Badge, { variant: "success", children: labels?.current ?? currentLabel ?? "Current" }),
            inactive && /* @__PURE__ */ jsx(Badge, { children: labels?.inactive ?? inactiveLabel ?? "Inactive" })
          ] }),
          detail && /* @__PURE__ */ jsx("div", { className: "truncate text-2xs text-muted-foreground", children: detail }),
          (ip != null || time != null) && /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-x-2 text-2xs tabular-nums text-muted-foreground", children: [
            ip != null && /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 items-center gap-1", children: [
              /* @__PURE__ */ jsx(Globe, { size: 12, "aria-hidden": true }),
              ip
            ] }),
            time != null && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
              /* @__PURE__ */ jsx(Clock, { size: 12, "aria-hidden": true }),
              time
            ] })
          ] })
        ] }),
        !current && onRevoke && /* @__PURE__ */ jsx(IconAction, { label: revokeName, tone: "danger", size: "md", onClick: onRevoke, disabled: revoking, children: revoking ? /* @__PURE__ */ jsx(Spinner, { size: "sm", className: "[&_svg]:size-3.5" }) : /* @__PURE__ */ jsx(LogOut, { "aria-hidden": true }) })
      ]
    }
  );
}

export { SessionItem };
//# sourceMappingURL=chunk-FD6PQKGF.js.map
//# sourceMappingURL=chunk-FD6PQKGF.js.map