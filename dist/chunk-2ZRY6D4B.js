"use client";
import { useInRowList, rowBoxClass } from './chunk-AVK3SMJV.js';
import { NavStateIndicator } from './chunk-ZZRQXLET.js';
import { IconTile } from './chunk-LLPIGRPP.js';
import { Badge } from './chunk-4ZX2OXC5.js';
import { Spinner } from './chunk-DRQJL6LP.js';
import { IconAction, TextAction } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import { LogOut } from 'lucide-react';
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
  const revokeName = labels?.revoke ?? revokeLabel ?? "Sign out";
  if (variant === "row") {
    return /* @__PURE__ */ jsxs(
      "div",
      {
        "data-yunui": "session-item-row",
        "data-selected": selected || void 0,
        "data-running": running || void 0,
        "aria-busy": running || void 0,
        className: cn("group/session relative flex min-w-0 items-center gap-2 pl-(--row-x)", onRevoke ? "pr-1" : "pr-(--row-x)", inactive && "text-muted-foreground", className),
        children: [
          (selected || running) && /* @__PURE__ */ jsx(NavStateIndicator, { active: true, running }),
          icon != null && /* @__PURE__ */ jsx("span", { className: "flex size-4 shrink-0 items-center justify-center text-foreground", children: icon }),
          /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: name }),
          running && (labels?.running ?? runningLabel) != null && /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels?.running ?? runningLabel }),
          time != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-2xs text-muted-foreground", children: time }),
          current && onRevoke && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "size-6 shrink-0" }),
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
            inactive && time == null && /* @__PURE__ */ jsx(Badge, { children: labels?.inactive ?? inactiveLabel ?? "Inactive" })
          ] }),
          detail && /* @__PURE__ */ jsx("div", { className: "truncate text-2xs text-muted-foreground", children: detail }),
          (ip != null || time != null && !current) && /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-x-2 text-2xs tabular-nums text-muted-foreground", children: [
            ip != null && /* @__PURE__ */ jsx("span", { className: "min-w-0 break-all", children: ip }),
            time != null && !current && /* @__PURE__ */ jsx("span", { children: time })
          ] })
        ] }),
        !current && onRevoke && /* @__PURE__ */ jsxs(TextAction, { size: "md", tone: "danger", onClick: onRevoke, disabled: revoking, "aria-busy": revoking || void 0, className: "-mr-1", children: [
          revoking && /* @__PURE__ */ jsx(Spinner, { size: "sm" }),
          revokeName
        ] })
      ]
    }
  );
}

export { SessionItem };
//# sourceMappingURL=chunk-2ZRY6D4B.js.map
//# sourceMappingURL=chunk-2ZRY6D4B.js.map