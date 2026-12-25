"use client";
import { calendarDay, Calendar } from './chunk-HR7GPCGR.js';
import { useCalendarLocale } from './chunk-JDSCQ3PX.js';
import { Popover, PopoverTrigger, PopoverContent } from './chunk-3F4OCIUZ.js';
import { fieldClass, IconAction } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { CalendarDays, X } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var defaultFormat = (day, locale) => calendarDay.parse(day).toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric", weekday: "short" });
var DatePicker = /* @__PURE__ */ React.forwardRef(function DatePicker2({
  value,
  onChange,
  placeholder,
  min,
  max,
  formatValue: formatValueProp,
  weekdays,
  formatMonth,
  weekStartsOn,
  locale: localeProp,
  clearable = false,
  size = "md",
  disabled,
  id,
  "aria-label": ariaLabel,
  labels,
  className
}, ref) {
  const locale = useCalendarLocale(localeProp);
  const formatValue = formatValueProp ?? ((day) => defaultFormat(day, locale));
  const [open, setOpen] = React.useState(false);
  const today = calendarDay.keyOf(/* @__PURE__ */ new Date());
  const [month, setMonth] = React.useState(value || min || today);
  const outside = React.useCallback((d) => (min ? d < min : false) || (max ? d > max : false), [min, max]);
  const sm = size === "sm";
  return /* @__PURE__ */ jsxs(
    Popover,
    {
      open,
      onOpenChange: (o) => {
        if (disabled) return;
        if (o) setMonth(value || (min && min > today ? min : today));
        setOpen(o);
      },
      children: [
        /* @__PURE__ */ jsxs("div", { className: cn("relative", className), children: [
          /* @__PURE__ */ jsx(PopoverTrigger, { asChild: true, children: /* @__PURE__ */ jsxs(
            "button",
            {
              ref,
              id,
              type: "button",
              disabled,
              "aria-label": ariaLabel,
              "aria-haspopup": "dialog",
              className: cn(
                fieldClass({ size }),
                "flex items-center gap-2 text-left data-[state=open]:border-(--color-ring)",
                clearable && value && "pr-8"
              ),
              children: [
                /* @__PURE__ */ jsx(CalendarDays, { "aria-hidden": true, className: cn("shrink-0 text-muted-foreground", sm ? "size-3.5" : "size-4") }),
                /* @__PURE__ */ jsx("span", { className: cn("min-w-0 flex-1 truncate tabular-nums", !value && "text-muted-foreground"), children: value ? formatValue(value) : placeholder })
              ]
            }
          ) }),
          clearable && value && !disabled && /* @__PURE__ */ jsx(IconAction, { label: labels?.clear ?? "Clear", onClick: () => onChange(""), className: cn("absolute top-1/2 -translate-y-1/2", sm ? "right-0.5" : "right-1.5"), children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
        ] }),
        /* @__PURE__ */ jsx(
          PopoverContent,
          {
            align: "start",
            className: "w-auto min-w-0 p-3",
            onOpenAutoFocus: (e) => {
              const day = e.currentTarget.querySelector('[role="gridcell"] button[tabindex="0"]');
              if (!day) return;
              e.preventDefault();
              day.focus();
            },
            children: /* @__PURE__ */ jsx(
              Calendar,
              {
                month,
                onMonthChange: setMonth,
                selected: value || null,
                onSelect: (d) => {
                  onChange(d);
                  setOpen(false);
                },
                today,
                weekdays,
                formatMonth,
                weekStartsOn,
                locale,
                disabled: min || max ? outside : void 0,
                labels
              }
            )
          }
        )
      ]
    }
  );
});

export { DatePicker };
//# sourceMappingURL=chunk-DWZKEO3J.js.map
//# sourceMappingURL=chunk-DWZKEO3J.js.map