// =====================================================
// DATE PICKER
// A field that shows a day and opens the Calendar to pick one. Looks like
// Input (same height, border, radius, focus ring); the value is a
// `YYYY-MM-DD` string so it round-trips with forms and storage.
// =====================================================

"use client";

import * as React from "react";
import { CalendarDays, X } from "lucide-react";
import { cn } from "../lib/cn";
import { fieldClass, IconAction } from "./parts";
import { useCalendarLocale, type WeekStart } from "./calendar-locale";
import { Calendar, calendarDay, type CalendarDay, type CalendarLabels } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface DatePickerLabels extends CalendarLabels {
  /** Clears the value (shown when `clearable`). @defaultValue "Clear" */
  clear?: string;
}

export interface DatePickerProps {
  /** The picked day, `YYYY-MM-DD`, or empty. */
  value: CalendarDay | "" | null | undefined;
  /** Called with the picked day, or `""` when cleared. */
  onChange: (value: CalendarDay | "") => void;
  /** Shown when there's no value. */
  placeholder?: string;
  /** Earliest day that can be picked (`YYYY-MM-DD`). */
  min?: CalendarDay;
  /** Latest day that can be picked (`YYYY-MM-DD`). */
  max?: CalendarDay;
  /** How the picked day reads in the field. @defaultValue the locale's short date */
  formatValue?: (day: CalendarDay) => string;
  /** Weekday headings, Sunday first (passed to Calendar). */
  weekdays?: readonly string[];
  /** Month heading (passed to Calendar). */
  formatMonth?: (year: number, month: number) => string;
  /** First column, 0 is Sunday. @defaultValue the locale's, or 1 (Monday) where Intl does not say */
  weekStartsOn?: WeekStart;
  /** For the field, the month heading and the calendar. @defaultValue the page's `lang` */
  locale?: string;
  /** A small ✕ in the field empties it. */
  clearable?: boolean;
  /** `sm` is 28 px tall (cards, widgets, toolbars); `md` 36 px like Input. @defaultValue "md" */
  size?: "sm" | "md";
  disabled?: boolean;
  id?: string;
  "aria-label"?: string;
  labels?: DatePickerLabels;
  className?: string;
}

const defaultFormat = (day: CalendarDay, locale?: string) => calendarDay.parse(day).toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric", weekday: "short" });

/** Pick a day from a calendar in a popover; keyboard: the calendar's own (arrows, PageUp/Down, Enter), Escape closes. */
export const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(function DatePicker(
  {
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
    className,
  },
  ref,
) {
  const locale = useCalendarLocale(localeProp);
  const formatValue = formatValueProp ?? ((day: CalendarDay) => defaultFormat(day, locale));
  const [open, setOpen] = React.useState(false);
  const today = calendarDay.keyOf(new Date());
  const [month, setMonth] = React.useState<CalendarDay>(value || min || today);
  const outside = React.useCallback((d: CalendarDay) => (min ? d < min : false) || (max ? d > max : false), [min, max]);
  const sm = size === "sm";
  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        if (disabled) return;
        // reopening shows the month of the current value
        if (o) setMonth(value || (min && min > today ? min : today));
        setOpen(o);
      }}
    >
      <div className={cn("relative", className)}>
        <PopoverTrigger asChild>
          <button
            ref={ref}
            id={id}
            type="button"
            disabled={disabled}
            aria-label={ariaLabel}
            aria-haspopup="dialog"
            className={cn(
              fieldClass({ size }),
              "flex items-center gap-2 text-left data-[state=open]:border-(--color-ring)",
              clearable && value && "pr-8",
            )}
          >
            <CalendarDays aria-hidden className={cn("shrink-0 text-muted-foreground", sm ? "size-3.5" : "size-4")} />
            <span className={cn("min-w-0 flex-1 truncate tabular-nums", !value && "text-muted-foreground")}>{value ? formatValue(value) : placeholder}</span>
          </button>
        </PopoverTrigger>
        {clearable && value && !disabled && (
          <IconAction label={labels?.clear ?? "Clear"} onClick={() => onChange("")} className={cn("absolute top-1/2 -translate-y-1/2", sm ? "right-0.5" : "right-1.5")}>
            <X aria-hidden />
          </IconAction>
        )}
      </div>
      <PopoverContent
        align="start"
        className="w-auto min-w-0 p-3"
        // Open on the day, not on the first button of the heading: the arrows work at once.
        onOpenAutoFocus={(e) => {
          const day = (e.currentTarget as HTMLElement).querySelector<HTMLElement>('[role="gridcell"] button[tabindex="0"]');
          if (!day) return;
          e.preventDefault();
          day.focus();
        }}
      >
        <Calendar
          month={month}
          onMonthChange={setMonth}
          selected={value || null}
          onSelect={(d) => {
            onChange(d);
            setOpen(false);
          }}
          today={today}
          weekdays={weekdays}
          formatMonth={formatMonth}
          weekStartsOn={weekStartsOn}
          locale={locale}
          disabled={min || max ? outside : undefined}
          labels={labels}
        />
      </PopoverContent>
    </Popover>
  );
});
