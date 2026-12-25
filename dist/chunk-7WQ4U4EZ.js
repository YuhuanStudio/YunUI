"use client";
import { Popover, PopoverTrigger, PopoverContent } from './chunk-NCYYDWPE.js';
import { calendarDay, Calendar } from './chunk-SYNYNVWA.js';
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { CalendarDays, X } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var defaultFormat = (day) => calendarDay.parse(day).toLocaleDateString(void 0, { year: "numeric", month: "short", day: "numeric", weekday: "short" });
var DatePicker = /* @__PURE__ */ React.forwardRef(function DatePicker2({
  value,
  onChange,
  placeholder,
  min,
  max,
  formatValue = defaultFormat,
  weekdays,
  formatMonth,
  weekStartsOn = 1,
  clearable = false,
  size = "md",
  disabled,
  id,
  "aria-label": ariaLabel,
  labels,
  className
}, ref) {
  const [open, setOpen] = React.useState(false);
  const today = calendarDay.keyOf(/* @__PURE__ */ new Date());
  const [month, setMonth] = React.useState(value || min || today);
  React.useEffect(() => {
    if (open) setMonth(value || (min && min > today ? min : today));
  }, [open]);
  const outside = React.useCallback((d) => (min ? d < min : false) || (max ? d > max : false), [min, max]);
  const sm = size === "sm";
  return /* @__PURE__ */ jsxs(Popover, { open, onOpenChange: (o) => !disabled && setOpen(o), children: [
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
            "flex w-full items-center gap-2 border border-border bg-background text-left outline-none transition-colors",
            sm ? "h-8 rounded-lg px-3 text-sm" : "h-10 rounded-xl px-4 text-base md:text-sm",
            "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 data-[state=open]:border-ring",
            "disabled:cursor-not-allowed disabled:opacity-50",
            clearable && value && "pr-8"
          ),
          children: [
            /* @__PURE__ */ jsx(CalendarDays, { "aria-hidden": true, className: cn("shrink-0 text-muted-foreground", sm ? "size-3.5" : "size-4") }),
            /* @__PURE__ */ jsx("span", { className: cn("min-w-0 flex-1 truncate tabular-nums", !value && "text-muted-foreground"), children: value ? formatValue(value) : placeholder })
          ]
        }
      ) }),
      clearable && value && !disabled && /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          "aria-label": labels?.clear ?? "Clear",
          onClick: () => onChange(""),
          className: "absolute top-1/2 right-2 inline-flex size-5 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-(--bg-hover) hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
          children: /* @__PURE__ */ jsx(X, { className: "size-3.5" })
        }
      )
    ] }),
    /* @__PURE__ */ jsx(PopoverContent, { align: "start", className: "w-auto min-w-0 p-3", children: /* @__PURE__ */ jsx(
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
        disabled: min || max ? outside : void 0,
        labels
      }
    ) })
  ] });
});

export { DatePicker };
//# sourceMappingURL=chunk-7WQ4U4EZ.js.map
//# sourceMappingURL=chunk-7WQ4U4EZ.js.map