"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import { cn } from '../lib/cn.js';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../primitives/index.js';
import { NavStateIndicator } from './nav-state-indicator.js';

function SettingsShell({
  header,
  groups,
  value,
  onValueChange,
  children,
  navigationLabel = "Settings",
  className,
  sidebarClassName,
  contentClassName
}) {
  const items = groups.flatMap((group) => group.items);
  const activeItem = items.find((item) => item.key === value);
  const ActiveIcon = activeItem?.icon;
  return /* @__PURE__ */ jsxs("div", { className: cn("flex h-full min-h-0", className), children: [
    /* @__PURE__ */ jsxs(
      "aside",
      {
        className: cn(
          "hidden w-56 shrink-0 flex-col border-r border-border bg-muted/15 sm:flex",
          sidebarClassName
        ),
        children: [
          /* @__PURE__ */ jsx("div", { className: "shrink-0 px-6 pb-4 pt-6", children: header }),
          /* @__PURE__ */ jsx(
            "nav",
            {
              "aria-label": navigationLabel,
              className: "min-h-0 flex-1 overflow-y-auto px-3 pb-5",
              children: groups.map((group, groupIndex) => /* @__PURE__ */ jsxs(
                "section",
                {
                  "aria-label": typeof group.label === "string" ? group.label : void 0,
                  className: cn(groupIndex > 0 && "mt-4 border-t border-border/70 pt-4"),
                  children: [
                    group.label ? /* @__PURE__ */ jsx("div", { className: "px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground", children: group.label }) : null,
                    /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-1", children: group.items.map((item) => {
                      const Icon = item.icon;
                      const active = item.key === value;
                      return /* @__PURE__ */ jsxs(
                        "button",
                        {
                          type: "button",
                          className: cn(
                            "nav-item w-full text-left",
                            active && "active"
                          ),
                          "aria-current": active ? "page" : void 0,
                          onClick: () => onValueChange(item.key),
                          children: [
                            /* @__PURE__ */ jsx(NavStateIndicator, { active }),
                            Icon ? /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, size: 18, strokeWidth: 1.75, className: "shrink-0" }) : null,
                            /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate text-left", children: item.label })
                          ]
                        },
                        item.key
                      );
                    }) })
                  ]
                },
                group.key
              ))
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-col", children: [
      /* @__PURE__ */ jsxs("div", { className: "shrink-0 border-b border-border px-4 pb-3 pt-4 sm:hidden", children: [
        /* @__PURE__ */ jsx("div", { className: "mb-3", children: header }),
        /* @__PURE__ */ jsxs(Select, { value, onValueChange, children: [
          /* @__PURE__ */ jsx(SelectTrigger, { "aria-label": navigationLabel, className: "h-10 bg-background", children: /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 items-center gap-2", children: [
            ActiveIcon ? /* @__PURE__ */ jsx(ActiveIcon, { "aria-hidden": true, size: 16, strokeWidth: 1.75, className: "shrink-0 text-muted-foreground" }) : null,
            /* @__PURE__ */ jsx(SelectValue, {})
          ] }) }),
          /* @__PURE__ */ jsx(SelectContent, { className: "bg-popover backdrop-blur-none", children: groups.map((group) => /* @__PURE__ */ jsxs("div", { children: [
            group.label ? /* @__PURE__ */ jsx("div", { className: "px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground", children: group.label }) : null,
            group.items.map((item) => /* @__PURE__ */ jsx(SelectItem, { value: item.key, children: item.label }, item.key))
          ] }, group.key)) })
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: cn("min-h-0 flex-1 overflow-hidden", contentClassName), children })
    ] })
  ] });
}

export { SettingsShell };
//# sourceMappingURL=settings-shell.js.map
//# sourceMappingURL=settings-shell.js.map