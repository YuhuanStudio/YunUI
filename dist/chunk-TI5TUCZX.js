"use client";
import { FloatingPanel } from './chunk-OLIBZDKN.js';
import { useDismissOnOutside } from './chunk-ASHJD3FR.js';
import { panelClass } from './chunk-4JOKVHAR.js';
import { cn } from './chunk-B6TUHL4I.js';
import { Globe } from 'lucide-react';
import { useState, useRef, useId, useMemo, useEffect } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

function LanguageSwitcher({
  locales,
  currentLocale,
  onChange,
  variant = "icon",
  align = "right",
  label = "Language",
  pending = false,
  className = ""
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const id = useId();
  const panelId = `${id}-language-options`;
  const insideRefs = useMemo(() => [panelRef], []);
  useDismissOnOutside(isOpen, () => setIsOpen(false), containerRef, { escape: false, extraRefs: insideRefs });
  useEffect(() => {
    if (!isOpen) return;
    const options = () => Array.from(panelRef.current?.querySelectorAll("button:not(:disabled)") ?? []);
    const frame = requestAnimationFrame(() => {
      const all = options();
      (all.find((option) => option.getAttribute("aria-pressed") === "true") ?? all[0])?.focus();
    });
    const onKey = (e) => {
      const all = options();
      const at = all.indexOf(document.activeElement);
      const next = e.key === "ArrowDown" ? (at + 1) % all.length : e.key === "ArrowUp" ? (at <= 0 ? all.length : at) - 1 : e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : void 0;
      if (at >= 0 && next !== void 0) {
        e.preventDefault();
        e.stopPropagation();
        all[next]?.focus();
        return;
      }
      if (e.key === "Tab" && at >= 0) {
        triggerRef.current?.focus();
        setIsOpen(false);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [isOpen]);
  const handleLocaleChange = (newLocale) => {
    if (pending) return;
    triggerRef.current?.focus();
    setIsOpen(false);
    if (newLocale === currentLocale) return;
    onChange(newLocale);
  };
  const currentLabel = locales.find((l) => l.value === currentLocale)?.label ?? currentLocale;
  return (
    // inline-flex so the root shrink-wraps the trigger; a block root filled the row and made the
    // right-0 dropdown anchor to the row's far edge instead of the trigger.
    /* @__PURE__ */ jsxs("div", { ref: containerRef, className: `relative inline-flex ${className}`, children: [
      variant === "pill" ? /* @__PURE__ */ jsxs(
        "button",
        {
          ref: triggerRef,
          type: "button",
          onClick: () => setIsOpen(!isOpen),
          className: "flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-full text-sm font-medium transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) bg-muted hover:bg-selected border border-hairline text-soft hover:text-foreground disabled:opacity-50 focus-ring",
          disabled: pending,
          "aria-label": `${label}: ${currentLabel}`,
          "aria-expanded": isOpen,
          "aria-controls": isOpen ? panelId : void 0,
          children: [
            /* @__PURE__ */ jsx(Globe, { size: 14, className: "shrink-0" }),
            /* @__PURE__ */ jsx("span", { className: "whitespace-nowrap", children: currentLabel })
          ]
        }
      ) : /* @__PURE__ */ jsx(
        "button",
        {
          ref: triggerRef,
          type: "button",
          onClick: () => setIsOpen(!isOpen),
          className: "w-9 h-9 rounded-full flex items-center justify-center hover:bg-hover transition-colors disabled:opacity-50 focus-ring",
          disabled: pending,
          "aria-label": `${label}: ${currentLabel}`,
          "aria-expanded": isOpen,
          "aria-controls": isOpen ? panelId : void 0,
          children: /* @__PURE__ */ jsx(Globe, { className: "size-4" })
        }
      ),
      isOpen && /* @__PURE__ */ jsx(
        FloatingPanel,
        {
          ref: panelRef,
          anchorRef: containerRef,
          align: align === "left" ? "start" : "end",
          id: panelId,
          role: "group",
          "aria-label": label,
          "aria-busy": pending || void 0,
          className: cn(panelClass, "flex min-w-36 flex-col motion-pop"),
          children: /* @__PURE__ */ jsx("div", { className: "p-1 flex-1 min-h-0 overflow-y-auto", children: locales.map((lang) => /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              disabled: pending,
              "aria-pressed": currentLocale === lang.value,
              onClick: () => handleLocaleChange(lang.value),
              className: cn("dropdown-item w-full text-left disabled:opacity-50", currentLocale === lang.value && "active"),
              children: /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: lang.label })
            },
            lang.value
          )) })
        }
      )
    ] })
  );
}
var language_switcher_default = LanguageSwitcher;

export { LanguageSwitcher, language_switcher_default };
//# sourceMappingURL=chunk-TI5TUCZX.js.map
//# sourceMappingURL=chunk-TI5TUCZX.js.map