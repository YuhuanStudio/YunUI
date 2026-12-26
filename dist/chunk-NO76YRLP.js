"use client";
import { NavStateIndicator } from './chunk-ZZRQXLET.js';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './chunk-YOSBVT6J.js';
import { useSlidingPill } from './chunk-22WRFMMH.js';
import { rowHeadingClass, IconAction } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { X } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function SettingsShell({
  header,
  groups,
  value,
  onValueChange,
  children,
  navigationLabel = "Settings",
  onClose,
  closeLabel = "Close",
  footer,
  className,
  sidebarClassName,
  contentClassName
}) {
  const items = groups.flatMap((group) => group.items);
  const activeItem = items.find((item) => item.key === value);
  const ActiveIcon = activeItem?.icon;
  const pill = useSlidingPill(".nav-item.active", [value]);
  const close = onClose && /* @__PURE__ */ jsx(IconAction, { label: closeLabel, size: "md", onClick: onClose, className: "-my-1", children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) });
  return /* @__PURE__ */ jsxs("div", { className: cn("flex h-full min-h-0", className), children: [
    /* @__PURE__ */ jsxs(
      "aside",
      {
        className: cn(
          "hidden w-56 shrink-0 flex-col bg-muted-soft sm:flex",
          sidebarClassName
        ),
        children: [
          /* @__PURE__ */ jsxs("div", { className: cn("flex shrink-0 items-start justify-between gap-2 pb-2 pl-6.5 pt-4", close ? "pr-3" : "pr-4"), children: [
            /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1", children: header }),
            close
          ] }),
          /* @__PURE__ */ jsxs(
            "nav",
            {
              ref: pill.containerRef,
              "aria-label": navigationLabel,
              className: "yunui-soft-edges relative min-h-0 flex-1 [overflow-y:var(--yunui-scroll,auto)] pb-4 pl-3 pr-[calc(0.75rem-var(--yunui-scrollbar,0px))] pt-1 [scrollbar-gutter:stable]",
              children: [
                /* @__PURE__ */ jsx("span", { ref: pill.pillRef, "aria-hidden": "true", className: "yunui-slider-pill is-nav-bg", "data-ready": "false" }),
                groups.map((group, groupIndex) => /* @__PURE__ */ jsxs(
                  "section",
                  {
                    "aria-label": typeof group.label === "string" ? group.label : void 0,
                    className: cn(groupIndex > 0 && "mt-2"),
                    children: [
                      group.label ? /* @__PURE__ */ jsx("div", { className: "nav-section pl-(--row-x)! pt-2! pb-1!", children: group.label }) : null,
                      /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-0.5", children: group.items.map((item) => {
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
                              Icon ? /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, size: 14, className: "shrink-0" }) : null,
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
              ]
            }
          ),
          footer != null && /* @__PURE__ */ jsx("div", { className: "shrink-0 px-3 py-3", children: footer })
        ]
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-col", children: [
      /* @__PURE__ */ jsxs("div", { className: "shrink-0 px-4 pb-3 pt-4 sm:hidden", children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-3 flex items-start justify-between gap-2", children: [
          /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1", children: header }),
          close
        ] }),
        /* @__PURE__ */ jsxs(Select, { value, onValueChange, children: [
          /* @__PURE__ */ jsx(SelectTrigger, { "aria-label": navigationLabel, className: "h-9", children: /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 items-center gap-2", children: [
            ActiveIcon ? /* @__PURE__ */ jsx(ActiveIcon, { "aria-hidden": true, size: 14, className: "shrink-0 text-muted-foreground" }) : null,
            /* @__PURE__ */ jsx(SelectValue, {})
          ] }) }),
          /* @__PURE__ */ jsx(SelectContent, { className: "bg-popover", children: groups.map((group) => /* @__PURE__ */ jsxs("div", { children: [
            group.label ? /* @__PURE__ */ jsx("div", { className: rowHeadingClass, children: group.label }) : null,
            group.items.map((item) => /* @__PURE__ */ jsx(SelectItem, { value: item.key, children: item.label }, item.key))
          ] }, group.key)) })
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: cn("min-h-0 flex-1 overflow-hidden", contentClassName), children }),
      footer != null && /* @__PURE__ */ jsx("div", { className: "shrink-0 px-4 py-3 sm:hidden", children: footer })
    ] })
  ] });
}

export { SettingsShell };
//# sourceMappingURL=chunk-NO76YRLP.js.map
//# sourceMappingURL=chunk-NO76YRLP.js.map