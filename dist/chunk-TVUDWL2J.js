"use client";
import { useDismissOnOutside, FloatingPanel } from './chunk-GXUE57DC.js';
import { useYunUI } from './chunk-GWD5W5F5.js';
import { cn } from './chunk-VSS7ASN2.js';
import { jsxs, jsx } from 'react/jsx-runtime';
import * as React2 from 'react';
import { Sun, Moon, Droplet, Monitor } from 'lucide-react';
import { useTheme } from 'next-themes';

var STEPS = { sm: 28, md: 36 };
var radius = (size) => size <= 14 ? "rounded-sm" : size <= 20 ? "rounded-md" : size <= 28 ? "rounded-lg" : "rounded-xl";
function IconTile({ children, size = 36, shape = "rounded", bordered = false, className, label, style, ...rest }) {
  const px = typeof size === "number" ? size : STEPS[size];
  return /* @__PURE__ */ jsx(
    "span",
    {
      "data-yunui": "icon-tile",
      role: label ? "img" : void 0,
      "aria-label": label,
      className: cn(
        "inline-flex shrink-0 items-center justify-center text-muted-foreground",
        shape === "circle" ? "rounded-full bg-muted" : cn("bg-tile", radius(px)),
        bordered && "border border-border",
        className
      ),
      ...rest,
      style: { width: px, height: px, ["--yunui-tile-icon"]: `${Math.round(px * 0.5)}px`, ...style },
      children: /* @__PURE__ */ jsx("span", { className: "flex items-center justify-center [&>svg]:size-(--yunui-tile-icon) [&>img]:size-(--yunui-tile-icon)", children })
    }
  );
}
var TextShimmer = React2.forwardRef(
  ({ text, active = true, className, ...props }, ref) => /* @__PURE__ */ jsxs(
    "span",
    {
      ref,
      "data-active": active ? "true" : "false",
      "data-yunui": "text-shimmer",
      className: cn("yunui-text-shimmer", className),
      ...props,
      children: [
        /* @__PURE__ */ jsx("span", { className: "sr-only", children: text }),
        /* @__PURE__ */ jsxs("span", { className: "yunui-text-shimmer__paint", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsx("span", { className: "yunui-text-shimmer__base", children: text }),
          /* @__PURE__ */ jsx("span", { className: "yunui-text-shimmer__sweep", children: text })
        ] })
      ]
    }
  )
);
TextShimmer.displayName = "TextShimmer";
function ThemeToggle({ variant = "icon", align = "right", className = "" }) {
  const { theme, setTheme } = useTheme();
  const t = useYunUI().useT("common.theme");
  const [mounted, setMounted] = React2.useState(false);
  const [isOpen, setIsOpen] = React2.useState(false);
  const containerRef = React2.useRef(null);
  const triggerRef = React2.useRef(null);
  const panelRef = React2.useRef(null);
  const insideRefs = React2.useMemo(() => [panelRef], []);
  React2.useEffect(() => {
    setMounted(true);
  }, []);
  useDismissOnOutside(isOpen, () => setIsOpen(false), containerRef, { escape: false, extraRefs: insideRefs });
  React2.useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen]);
  const themes = [
    { value: "light", label: t("light"), icon: /* @__PURE__ */ jsx(Sun, { size: 14 }) },
    { value: "dark", label: t("zincDark"), icon: /* @__PURE__ */ jsx(Moon, { size: 14 }) },
    { value: "true-black", label: t("trueBlack"), icon: /* @__PURE__ */ jsx(Droplet, { size: 14, fill: "currentColor" }) },
    { value: "system", label: t("system"), icon: /* @__PURE__ */ jsx(Monitor, { size: 14 }) }
  ];
  if (!mounted) {
    return /* @__PURE__ */ jsx("div", { className, children: variant === "pill" ? (
      /* Must match the mounted trigger's footprint (h-9, px-3 + one
         14px icon ≈ w-10) — a wider skeleton reads as a stray blank
         pill strip before hydration. */
      /* @__PURE__ */ jsx("div", { className: "h-9 w-10 rounded-full bg-(--bg-elevated) border border-(--border-hairline)" })
    ) : /* @__PURE__ */ jsx("div", { className: "w-9 h-9 rounded-lg" }) });
  }
  return /* @__PURE__ */ jsxs("div", { ref: containerRef, className: `relative ${className}`, children: [
    variant === "pill" ? /* @__PURE__ */ jsx(
      "button",
      {
        ref: triggerRef,
        onClick: () => setIsOpen(!isOpen),
        className: "flex items-center gap-1.5 h-9 px-3 rounded-full text-sm font-medium transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) bg-(--bg-elevated) hover:bg-(--bg-elevated)/80 border border-(--border-hairline) text-(--text-secondary) hover:text-(--text-primary) outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "aria-label": t("toggle"),
        "aria-expanded": isOpen,
        "aria-haspopup": "listbox",
        children: /* @__PURE__ */ jsxs("span", { className: "relative flex h-3.5 w-3.5 items-center justify-center", children: [
          /* @__PURE__ */ jsx(Sun, { size: 14, className: "rotate-0 scale-100 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) dark:-rotate-90 dark:scale-0" }),
          /* @__PURE__ */ jsx(Moon, { size: 14, className: "absolute inset-0 rotate-90 scale-0 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) dark:rotate-0 dark:scale-100" })
        ] })
      }
    ) : /* @__PURE__ */ jsxs(
      "button",
      {
        ref: triggerRef,
        onClick: () => setIsOpen(!isOpen),
        className: "w-9 h-9 rounded-lg flex items-center justify-center hover:bg-foreground/5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "aria-label": t("toggle"),
        "aria-expanded": isOpen,
        "aria-haspopup": "listbox",
        children: [
          /* @__PURE__ */ jsx(Sun, { className: "h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) dark:-rotate-90 dark:scale-0 absolute" }),
          /* @__PURE__ */ jsx(Moon, { className: "h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) dark:rotate-0 dark:scale-100" }),
          /* @__PURE__ */ jsx("span", { className: "sr-only", children: t("toggle") })
        ]
      }
    ),
    isOpen && /* @__PURE__ */ jsx(
      FloatingPanel,
      {
        ref: panelRef,
        anchorRef: containerRef,
        align: align === "left" ? "start" : "end",
        className: "z-50 flex flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-lg shadow-black/5 motion-pop",
        children: /* @__PURE__ */ jsx("div", { className: "p-1 flex-1 min-h-0 overflow-y-auto", children: themes.map((themeItem) => /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: () => {
              setTheme(themeItem.value);
              setIsOpen(false);
            },
            className: `dropdown-item w-full text-left ${theme === themeItem.value ? "active" : ""}`,
            children: [
              themeItem.icon,
              /* @__PURE__ */ jsx("span", { className: "flex-1", children: themeItem.label })
            ]
          },
          themeItem.value
        )) })
      }
    )
  ] });
}

export { IconTile, TextShimmer, ThemeToggle };
//# sourceMappingURL=chunk-TVUDWL2J.js.map
//# sourceMappingURL=chunk-TVUDWL2J.js.map