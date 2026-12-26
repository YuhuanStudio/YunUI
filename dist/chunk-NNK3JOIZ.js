"use client";
import { useInRowList, rowBoxClass } from './chunk-WMKBJIRC.js';
import { NavStateIndicator } from './chunk-ZZRQXLET.js';
import { Badge } from './chunk-4ZX2OXC5.js';
import { Spinner } from './chunk-JOEKYTWT.js';
import { IconAction, TextAction } from './chunk-7Q3SMPFW.js';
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
  actions,
  minHeight,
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
        style: minHeight != null ? { minHeight } : void 0,
        className: cn("group/session relative flex min-h-8 min-w-0 items-center gap-2 pl-(--row-x) text-ui", onRevoke || actions != null ? "pr-1" : "pr-(--row-x)", inactive && "text-muted-foreground", className),
        children: [
          (selected || running) && /* @__PURE__ */ jsx(NavStateIndicator, { active: selected, running }),
          icon != null && /* @__PURE__ */ jsx("span", { className: "flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-3.5", children: icon }),
          /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: name }),
          running && (labels?.running ?? runningLabel) != null && /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels?.running ?? runningLabel }),
          time != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-2xs text-muted-foreground", children: time }),
          actions != null && /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center opacity-0 group-hover/session:opacity-100 focus-within:opacity-100 has-[[aria-expanded=true]]:opacity-100 [@media(hover:none)]:opacity-100", children: actions }),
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
  const where = ip != null || time != null && !current;
  const stacks = Boolean(detail) || where;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-yunui": "session-item",
      "data-selected": selected || void 0,
      "data-running": running || void 0,
      "aria-busy": running || void 0,
      style: minHeight != null ? { minHeight } : void 0,
      className: cn("@container relative grid w-full grid-cols-[auto_minmax(0,1fr)_auto] content-center items-center gap-x-2 p-3", !inList && rowBoxClass, className),
      children: [
        (selected || running) && /* @__PURE__ */ jsx(NavStateIndicator, { active: selected, running, "data-session-activity-rail": true }),
        running && (labels?.running ?? runningLabel) != null && /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels?.running ?? runningLabel }),
        icon != null && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "col-start-1 row-start-1 flex h-5 w-4 items-center justify-center self-start text-muted-foreground [&_svg]:size-4", children: icon }),
        /* @__PURE__ */ jsxs("div", { className: cn("col-start-2 row-start-1 flex min-w-0 items-center gap-2", stacks && "@max-[22rem]:col-end-4"), children: [
          /* @__PURE__ */ jsx("span", { title: typeof name === "string" ? name : void 0, className: cn("min-w-0 flex-1 truncate text-ui font-medium", inactive && "text-muted-foreground"), children: name }),
          current && /* @__PURE__ */ jsx(Badge, { variant: "success", children: labels?.current ?? currentLabel ?? "Current" }),
          inactive && time == null && /* @__PURE__ */ jsx(Badge, { children: labels?.inactive ?? inactiveLabel ?? "Inactive" })
        ] }),
        detail && /* @__PURE__ */ jsx("div", { title: typeof detail === "string" ? detail : void 0, className: "col-start-2 row-start-2 min-w-0 truncate text-xs text-muted-foreground @max-[22rem]:col-end-4", children: detail }),
        where && /* @__PURE__ */ jsxs("div", { title: [ip, current ? null : time].filter((x) => typeof x === "string").join(" \xB7 ") || void 0, className: "col-start-2 row-start-3 flex h-[1lh] min-w-0 flex-wrap gap-x-2 overflow-hidden text-xs tabular-nums text-muted-foreground", children: [
          ip != null && /* @__PURE__ */ jsx("span", { className: "max-w-full truncate", children: ip }),
          time != null && !current && /* @__PURE__ */ jsx("span", { className: "max-w-full truncate", children: time })
        ] }),
        (actions != null || !current && onRevoke) && /* @__PURE__ */ jsxs("div", { className: cn("col-start-3 row-span-3 row-start-1 -mr-1 flex items-center gap-1 justify-self-end", stacks && "@max-[22rem]:row-span-1 @max-[22rem]:row-start-3 @max-[22rem]:-my-1"), children: [
          actions,
          !current && onRevoke && /* @__PURE__ */ jsxs(TextAction, { size: "md", tone: "danger", onClick: onRevoke, disabled: revoking, "aria-busy": revoking || void 0, children: [
            revoking && /* @__PURE__ */ jsx(Spinner, { size: "sm" }),
            revokeName
          ] })
        ] })
      ]
    }
  );
}

export { SessionItem };
//# sourceMappingURL=chunk-NNK3JOIZ.js.map
//# sourceMappingURL=chunk-NNK3JOIZ.js.map