"use client";
import { useMenu } from './chunk-AQW6IMRN.js';
import { FloatingPanel } from './chunk-U766DGQ3.js';
import { Chevron, fieldTriggerClass, panelClass } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { Globe } from 'lucide-react';
import { useId } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

function LanguageSwitcher({
  locales,
  currentLocale,
  onChange,
  variant = "icon",
  align = "right",
  label = "Language",
  pending = false,
  className = "",
  size = "md"
}) {
  const { open: isOpen, setOpen: setIsOpen, close, rootRef: containerRef, triggerRef, panelRef } = useMenu();
  const panelId = `${useId()}-language-options`;
  const handleLocaleChange = (newLocale) => {
    if (pending) return;
    close();
    if (newLocale === currentLocale) return;
    onChange(newLocale);
  };
  const currentLabel = locales.find((l) => l.value === currentLocale)?.label ?? currentLocale;
  return (
    // inline-flex so the root shrink-wraps the trigger; a block root filled the row and made the
    // right-0 dropdown anchor to the row's far edge instead of the trigger.
    /* @__PURE__ */ jsxs("div", { ref: containerRef, className: cn("relative", variant === "field" ? "flex w-full" : "inline-flex", className), children: [
      variant === "field" ? /* @__PURE__ */ jsxs(
        "button",
        {
          ref: triggerRef,
          type: "button",
          onClick: () => setIsOpen(!isOpen),
          className: cn(fieldTriggerClass(size, "field", isOpen), "focus-ring disabled:pointer-events-none disabled:opacity-50"),
          disabled: pending,
          "aria-label": `${label}: ${currentLabel}`,
          "aria-expanded": isOpen,
          "aria-controls": isOpen ? panelId : void 0,
          children: [
            /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate font-medium", children: currentLabel }),
            /* @__PURE__ */ jsx(Chevron, { open: isOpen })
          ]
        }
      ) : variant === "pill" ? /* @__PURE__ */ jsxs(
        "button",
        {
          ref: triggerRef,
          type: "button",
          onClick: () => setIsOpen(!isOpen),
          className: "flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-full text-sm font-medium transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) bg-muted hover:bg-selected text-soft hover:text-foreground disabled:opacity-50 focus-ring",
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
          align: variant === "field" || align === "left" ? "start" : "end",
          matchWidth: variant === "field",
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
//# sourceMappingURL=chunk-ZW7RLTIR.js.map
//# sourceMappingURL=chunk-ZW7RLTIR.js.map