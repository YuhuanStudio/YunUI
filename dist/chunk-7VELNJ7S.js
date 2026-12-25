"use client";
import { useMenu } from './chunk-KO55HH3C.js';
import { FloatingPanel } from './chunk-LS2TRFBA.js';
import { IconAction, panelClass } from './chunk-XYEYUS2E.js';
import { useYunUI } from './chunk-PQGWA4C6.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { Sun, Moon, Droplet, Monitor } from 'lucide-react';
import { useTheme } from 'next-themes';
import { jsx, jsxs } from 'react/jsx-runtime';

function ThemeToggle({ variant = "icon", align = "right", className = "" }) {
  const { theme, setTheme } = useTheme();
  const t = useYunUI().useT("common.theme");
  const [mounted, setMounted] = React.useState(false);
  const { open: isOpen, setOpen: setIsOpen, close, rootRef: containerRef, triggerRef, panelRef } = useMenu();
  React.useEffect(() => {
    setMounted(true);
  }, []);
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
      /* @__PURE__ */ jsx("div", { className: "h-9 w-10 rounded-full bg-muted border border-hairline" })
    ) : /* @__PURE__ */ jsx("div", { className: "size-9" }) });
  }
  return /* @__PURE__ */ jsxs("div", { ref: containerRef, className: `relative ${className}`, children: [
    variant === "pill" ? /* @__PURE__ */ jsx(
      "button",
      {
        ref: triggerRef,
        type: "button",
        onClick: () => setIsOpen(!isOpen),
        className: "flex items-center gap-1.5 h-9 px-3 rounded-full text-sm font-medium transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) bg-muted hover:bg-selected border border-hairline text-soft hover:text-foreground focus-ring",
        "aria-label": t("toggle"),
        "aria-expanded": isOpen,
        "aria-haspopup": "menu",
        children: /* @__PURE__ */ jsxs("span", { className: "relative flex h-3.5 w-3.5 items-center justify-center", children: [
          /* @__PURE__ */ jsx(Sun, { size: 14, className: "rotate-0 scale-100 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) dark:-rotate-90 dark:scale-0" }),
          /* @__PURE__ */ jsx(Moon, { size: 14, className: "absolute inset-0 rotate-90 scale-0 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) dark:rotate-0 dark:scale-100" })
        ] })
      }
    ) : /* @__PURE__ */ jsxs(
      IconAction,
      {
        ref: triggerRef,
        size: "lg",
        label: t("toggle"),
        onClick: () => setIsOpen(!isOpen),
        className: "relative",
        "aria-expanded": isOpen,
        "aria-haspopup": "menu",
        children: [
          /* @__PURE__ */ jsx(Sun, { className: "absolute rotate-0 scale-100 transition-[rotate,scale] duration-(--dur-fast) ease-(--ease-standard) dark:-rotate-90 dark:scale-0" }),
          /* @__PURE__ */ jsx(Moon, { className: "absolute rotate-90 scale-0 transition-[rotate,scale] duration-(--dur-fast) ease-(--ease-standard) dark:rotate-0 dark:scale-100" })
        ]
      }
    ),
    isOpen && /* @__PURE__ */ jsx(
      FloatingPanel,
      {
        ref: panelRef,
        anchorRef: containerRef,
        align: align === "left" ? "start" : "end",
        className: cn(panelClass, "flex flex-col motion-pop"),
        children: /* @__PURE__ */ jsx("div", { role: "menu", "aria-label": t("toggle"), className: "min-h-0 min-w-36 flex-1 overflow-y-auto p-1", children: themes.map((themeItem) => /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            role: "menuitemradio",
            "aria-checked": theme === themeItem.value,
            tabIndex: -1,
            "data-no-tap-target": "",
            onClick: () => {
              setTheme(themeItem.value);
              close();
            },
            className: cn("dropdown-item min-h-8 w-full text-left [&_svg]:shrink-0", theme === themeItem.value && "active"),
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

export { ThemeToggle };
//# sourceMappingURL=chunk-7VELNJ7S.js.map
//# sourceMappingURL=chunk-7VELNJ7S.js.map