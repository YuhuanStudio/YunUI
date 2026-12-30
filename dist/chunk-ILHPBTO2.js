"use client";
import { useMenu } from './chunk-WJJ2ZMV6.js';
import { FloatingPanel } from './chunk-U766DGQ3.js';
import { IconAction, panelClass } from './chunk-OKETOVS5.js';
import { useYunUI } from './chunk-SG7PLPQ5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { holdTransitions } from './chunk-YQZMSOMH.js';
import * as React from 'react';
import { Sun, Moon, Droplet, Monitor } from 'lucide-react';
import { useTheme } from 'next-themes';
import { jsx, jsxs } from 'react/jsx-runtime';

function ThemeToggle({ align = "right", className = "" }) {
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
    return /* @__PURE__ */ jsx("div", { className, children: /* @__PURE__ */ jsx("div", { className: "size-9" }) });
  }
  return /* @__PURE__ */ jsxs("div", { ref: containerRef, className: `relative ${className}`, children: [
    /* @__PURE__ */ jsxs(
      IconAction,
      {
        ref: triggerRef,
        size: "lg",
        label: t("toggle"),
        onClick: () => setIsOpen(!isOpen),
        className: "relative flex",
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
              holdTransitions();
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
//# sourceMappingURL=chunk-ILHPBTO2.js.map
//# sourceMappingURL=chunk-ILHPBTO2.js.map