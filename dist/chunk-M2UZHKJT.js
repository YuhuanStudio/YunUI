"use client";
import { useAnchoredPosition, useDismissOnOutside } from './chunk-Z3FXPJNU.js';
import { Globe } from 'lucide-react';
import { useState, useRef, useId, useEffect } from 'react';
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
  const { shift, maxHeight, placement } = useAnchoredPosition(isOpen, panelRef);
  useDismissOnOutside(isOpen, () => setIsOpen(false), containerRef, { escape: false });
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [isOpen]);
  const handleLocaleChange = (newLocale) => {
    if (pending) return;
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
          className: "flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-full text-sm font-medium transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) bg-(--bg-elevated) hover:bg-(--bg-elevated)/80 border border-(--border-hairline) text-(--text-secondary) hover:text-(--text-primary) disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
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
          className: "w-9 h-9 rounded-lg flex items-center justify-center hover:bg-foreground/5 transition-colors disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          disabled: pending,
          "aria-label": `${label}: ${currentLabel}`,
          "aria-expanded": isOpen,
          "aria-controls": isOpen ? panelId : void 0,
          children: /* @__PURE__ */ jsx(Globe, { className: "h-[1.2rem] w-[1.2rem]" })
        }
      ),
      isOpen && /* @__PURE__ */ jsx(
        "div",
        {
          ref: panelRef,
          id: panelId,
          role: "group",
          "aria-label": label,
          "aria-busy": pending || void 0,
          style: { ...align === "left" ? { marginLeft: shift } : { marginRight: -shift }, maxHeight },
          className: `absolute ${align === "left" ? "left-0" : "right-0"} ${placement === "top" ? "bottom-full mb-2 origin-bottom" : "top-full mt-2 origin-top"} z-50 flex flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-lg shadow-black/5 motion-pop`,
          children: /* @__PURE__ */ jsx("div", { className: "p-1 flex-1 min-h-0 overflow-y-auto", children: locales.map((lang) => /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              disabled: pending,
              "aria-pressed": currentLocale === lang.value,
              onClick: () => handleLocaleChange(lang.value),
              className: `dropdown-item w-full text-left !text-[var(--text-secondary)] ${currentLocale === lang.value ? "active" : ""}`,
              style: currentLocale === lang.value ? { color: "var(--text-primary)" } : void 0,
              children: /* @__PURE__ */ jsx("span", { className: "flex-1", children: lang.label })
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
//# sourceMappingURL=chunk-M2UZHKJT.js.map
//# sourceMappingURL=chunk-M2UZHKJT.js.map