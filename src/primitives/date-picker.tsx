// =====================================================
// DATE PICKER
// A field that shows a day and opens the Calendar to pick one. Looks like
// Input (same height, border, radius, focus ring). Values are plain strings in
// local time: `YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` with `withTime` (the format of
// `<input type="datetime-local">`), so they round-trip with forms and storage.
// =====================================================

"use client";

import * as React from "react";
import { CalendarDays, X } from "lucide-react";
import { cn } from "../lib/cn";
import { FieldContext, useFieldControl } from "../lib/field-context";
import { Button } from "./button";
import { fieldClass, IconAction } from "./parts";
import { useCalendarLocale, type WeekStart } from "./calendar-locale";
import { Calendar, calendarDay, type CalendarDay, type CalendarLabels } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { formatTime, minutesOf, snap, TimeField, timeOf, uses12h } from "./time-field";

export interface DatePickerLabels extends CalendarLabels {
  /** Clears the value (shown when `clearable`). @defaultValue "Clear" */
  clear?: string;
  /** Shuts a picker that has a time. @defaultValue "Done" */
  done?: string;
  /** @defaultValue "Time" */
  time?: string;
  /** Before the two times of a range. @defaultValue "Start" */
  start?: string;
  /** @defaultValue "End" */
  end?: string;
  /** The names of the two time fields. @defaultValue "Start time" / "End time" */
  startTime?: string;
  endTime?: string;
  /** The name of the list of presets. @defaultValue "Quick ranges" */
  presets?: string;
}

/** A range as two values in the picker's own format; both empty when there is none. */
export interface DateRange {
  start: CalendarDay | "";
  end: CalendarDay | "";
}

/** A range the host offers by name ("Last 7 days"). The host works out the days. */
export interface DateRangePreset {
  label: string;
  value: DateRange;
}

interface SharedProps {
  /** Shown when there's no value. */
  placeholder?: string;
  /** Earliest day, or day and time, that can be picked (local). */
  min?: CalendarDay;
  /** Latest day, or day and time, that can be picked (local). */
  max?: CalendarDay;
  /** How a picked value reads in the field. @defaultValue the locale's short date (and time) */
  formatValue?: (value: string) => string;
  /** Weekday headings, Sunday first (passed to Calendar). */
  weekdays?: readonly string[];
  /** Month heading (passed to Calendar). */
  formatMonth?: (year: number, month: number) => string;
  /** First column, 0 is Sunday. @defaultValue the locale's, or 1 (Monday) where Intl does not say */
  weekStartsOn?: WeekStart;
  /** For the field, the month heading, the calendar and the clock. @defaultValue the page's `lang` */
  locale?: string;
  /** A time of day with the day: the value is `YYYY-MM-DDTHH:mm`. */
  withTime?: boolean;
  /** Minutes the time moves in and is rounded to. @defaultValue 1 */
  minuteStep?: number;
  /** 12 or 24 hour clock. @defaultValue the locale's */
  hourCycle?: 12 | 24;
  /** A small ✕ in the field empties it. */
  clearable?: boolean;
  /** `sm` is 28 px tall (cards, widgets, toolbars); `md` 36 px like Input. @defaultValue "md" */
  size?: "sm" | "md";
  disabled?: boolean;
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  labels?: DatePickerLabels;
  className?: string;
}

export interface DatePickerProps extends SharedProps {
  mode?: "single";
  /** The picked day (`YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` with `withTime`), or empty. */
  value: CalendarDay | "" | null | undefined;
  /** Called with the picked value, or `""` when cleared. */
  onChange: (value: CalendarDay | "") => void;
}

export interface DateRangePickerProps extends SharedProps {
  /** A start and an end. Two months where there is room, one on a phone. */
  mode: "range";
  value: DateRange | null | undefined;
  /** Called once both ends are picked, and with two empty strings when cleared. */
  onChange: (value: DateRange) => void;
  presets?: readonly DateRangePreset[];
}

const NONE: DateRange = { start: "", end: "" };
const dayOf = (value: string) => value.slice(0, 10);

const WIDE = "(min-width: 640px)";
const subscribeWide = (onChange: () => void) => {
  const query = window.matchMedia?.(WIDE);
  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
};
const isWide = () => window.matchMedia?.(WIDE).matches === true;

/**
 * Pick a day, a day and a time, or a range from a calendar in a popover; keyboard: the calendar's own (arrows,
 * PageUp/Down, Enter), Escape closes.
 */
export const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps | DateRangePickerProps>(function DatePicker(props, ref) {
  const {
    placeholder,
    min,
    max,
    formatValue,
    weekdays,
    formatMonth,
    weekStartsOn,
    locale: localeProp,
    withTime = false,
    minuteStep = 1,
    hourCycle,
    clearable = false,
    size = "md",
    disabled,
    id,
    "aria-label": ariaLabel,
    "aria-describedby": describedBy,
    labels,
    className,
  } = props;
  const range = props.mode === "range";
  const chosen: DateRange = props.mode === "range" ? props.value ?? NONE : { start: props.value ?? "", end: "" };
  const has = !!chosen.start;
  const locale = useCalendarLocale(localeProp);
  const twelve = hourCycle ? hourCycle === 12 : withTime && uses12h(locale);
  const step = Math.max(1, minuteStep);
  const wide = React.useSyncExternalStore(subscribeWide, isWide, () => false);
  const months = range && wide ? 2 : 1;
  const control = useFieldControl({ id, "aria-describedby": describedBy });
  const inField = control.field;
  const [open, setOpen] = React.useState(false);
  const today = calendarDay.keyOf(new Date());
  const [month, setMonth] = React.useState<CalendarDay>(dayOf(chosen.start || min || today));
  // the start of a range that has no end yet, and the day the pointer is on
  const [draft, setDraft] = React.useState("");
  const [hover, setHover] = React.useState<CalendarDay | null>(null);

  const low = min ? (min.length > 10 ? min : `${min}T00:00`) : undefined;
  const high = max ? (max.length > 10 ? max : `${max}T23:59`) : undefined;
  const outside = React.useCallback((day: CalendarDay) => (min ? day < dayOf(min) : false) || (max ? day > dayOf(max) : false), [min, max]);
  /** A day and a time, kept inside `min` and `max`. */
  const stamp = (day: string, time: string) => {
    const at = `${day}T${time}`;
    return low && at < low ? low : high && at > high ? high : at;
  };
  const timeIn = (value: string, fallback: number) => (value.length > 10 ? value.slice(11, 16) : timeOf(snap(fallback, step)));
  /** The two days of a range as values, with the times they had or the whole of each day. */
  const withTimes = (start: string, end: string, startTime = timeIn(chosen.start, 0), endTime = timeIn(chosen.end, 1439)): DateRange => {
    if (!withTime) return { start: dayOf(start), end: dayOf(end) };
    const from = stamp(dayOf(start), startTime);
    const to = stamp(dayOf(end), endTime);
    return { start: from, end: to < from ? from : to };
  };

  const emit = (value: DateRange) => {
    if (props.mode === "range") props.onChange(value);
    else props.onChange(value.start);
  };
  const pick = (day: CalendarDay) => {
    if (!range) {
      emit({ start: withTime ? stamp(day, timeIn(chosen.start, 0)) : day, end: "" });
      if (!withTime) setOpen(false);
      return;
    }
    if (!draft) {
      setDraft(day);
      return;
    }
    const [first, last] = day < draft ? [day, draft] : [draft, day];
    setDraft("");
    setHover(null);
    emit(withTimes(first, last));
    if (!withTime) setOpen(false);
  };

  const format = (value: string) => {
    if (formatValue) return formatValue(value);
    const day = calendarDay.parse(dayOf(value)).toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric", ...(range || withTime ? null : { weekday: "short" }) });
    return withTime && value.length > 10 ? `${day} ${formatTime(value.slice(11, 16), locale, twelve)}` : day;
  };
  /** The two ends in one. */
  const formatSpan = ({ start, end }: DateRange) => {
    if (formatValue) return `${formatValue(start)} – ${formatValue(end)}`;
    // days alone are joined as the locale joins them ("Dec 20 – 26, 2026")
    if (!withTime || start.length <= 10 || end.length <= 10) {
      const intl = new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
      const at = (value: string) => new Date(`${dayOf(value)}T00:00Z`);
      const span = intl.formatRange ? intl.formatRange(at(start), at(end)) : `${intl.format(at(start))} – ${intl.format(at(end))}`;
      // which kind of space Intl puts around the dash differs between a server and a browser, and React would see two texts
      return span.replace(/\s+/g, " ");
    }
    // with times the two are put together here: engines disagree on the words between a day and a time. This year is not said.
    const thisYear = start.slice(0, 4) === today.slice(0, 4) && end.slice(0, 4) === today.slice(0, 4);
    const part = (value: string) => `${calendarDay.parse(dayOf(value)).toLocaleDateString(locale, { month: "short", day: "numeric", ...(thisYear ? null : { year: "numeric" }) })} ${formatTime(value.slice(11, 16), locale, twelve)}`;
    return `${part(start)} – ${part(end)}`;
  };
  const shown = !has ? placeholder : range && chosen.end ? formatSpan(chosen) : format(chosen.start);

  const start = draft || dayOf(chosen.start);
  const end = draft ? hover ?? "" : dayOf(chosen.end);
  const sm = size === "sm";

  const timeRow = (which: "start" | "end") => {
    const value = chosen[which];
    return (
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 truncate text-xs text-muted-foreground">
          {range ? (which === "start" ? labels?.start ?? "Start" : labels?.end ?? "End") : labels?.time ?? "Time"}
          {range && value ? <span className="ml-2 text-foreground tabular-nums">{calendarDay.parse(dayOf(value)).toLocaleDateString(locale, { month: "short", day: "numeric" })}</span> : null}
        </span>
        <TimeField
          value={value.length > 10 ? value.slice(11, 16) : ""}
          disabled={!value || (range && !!draft)}
          step={step}
          locale={locale}
          twelve={twelve}
          label={range ? (which === "start" ? labels?.startTime ?? "Start time" : labels?.endTime ?? "End time") : labels?.time ?? "Time"}
          onChange={(time) => {
            if (!range) return emit({ start: stamp(dayOf(value), time), end: "" });
            const times = { start: timeIn(chosen.start, 0), end: timeIn(chosen.end, 1439), [which]: time };
            const next = withTimes(chosen.start, chosen.end, times.start, times.end);
            // the end typed before the start: the start gives way
            emit(which === "end" && next.end === next.start && `${dayOf(chosen.end)}T${time}` < next.start ? { start: stamp(dayOf(chosen.end), time), end: stamp(dayOf(chosen.end), time) } : next);
          }}
        />
      </div>
    );
  };

  const presets = props.mode === "range" ? props.presets : undefined;

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        if (disabled) return;
        // reopening shows the month of the current value; a range picked half way is let go
        if (o) {
          setDraft("");
          setHover(null);
          const first = dayOf(chosen.start || (min && dayOf(min) > today ? min : today));
          // nothing later than today can be picked: show the months up to it
          // two months that would end past `max` show the one before instead of a month with nothing to pick
          const last = max && months === 2 ? calendarDay.addMonths(dayOf(max), -1) : undefined;
          setMonth(last && (has ? first.slice(0, 7) > last.slice(0, 7) : dayOf(max!) <= today) ? last : first);
        }
        setOpen(o);
      }}
    >
      <div className={cn("relative", className)}>
        <PopoverTrigger asChild>
          <button
            ref={ref}
            id={inField ? control.id : id}
            type="button"
            disabled={disabled}
            aria-label={ariaLabel}
            aria-labelledby={inField && !ariaLabel ? `${inField.labelId} ${control.id}` : undefined}
            aria-describedby={control.describedBy}
            aria-invalid={inField?.invalid || undefined}
            aria-required={inField?.required || undefined}
            aria-haspopup="dialog"
            className={cn(
              fieldClass({ size, invalid: inField?.invalid }),
              "flex items-center gap-2 text-left data-[state=open]:border-(--color-ring)",
              clearable && has && "pr-8",
            )}
          >
            <CalendarDays aria-hidden className={cn("shrink-0 text-muted-foreground", sm ? "size-3.5" : "size-4")} />
            <span title={has ? shown : undefined} className={cn("min-w-0 flex-1 truncate tabular-nums", !has && "text-muted-foreground")}>{shown}</span>
          </button>
        </PopoverTrigger>
        {clearable && has && !disabled && (
          <IconAction label={labels?.clear ?? "Clear"} onClick={() => emit(NONE)} className={cn("absolute top-1/2 -translate-y-1/2", sm ? "right-0.5" : "right-1.5")}>
            <X aria-hidden />
          </IconAction>
        )}
      </div>
      <PopoverContent
        align="start"
        className="w-auto min-w-0 p-0"
        // Open on the day, not on the first button of the heading: the arrows work at once.
        onOpenAutoFocus={(e) => {
          const day = (e.currentTarget as HTMLElement).querySelector<HTMLElement>('[role="gridcell"] button[tabindex="0"]');
          if (!day) return;
          e.preventDefault();
          day.focus();
        }}
      >
        <FieldContext.Provider value={null}>
          <div className="flex flex-col sm:flex-row">
            {presets?.length ? (
              <div role="group" aria-label={labels?.presets ?? "Quick ranges"} className="flex flex-wrap gap-0.5 p-2 pb-0 max-sm:w-[15.5rem] sm:w-36 sm:flex-col sm:flex-nowrap sm:pb-2 sm:pr-0">
                {presets.map((preset) => {
                  const on = dayOf(preset.value.start) === dayOf(chosen.start) && dayOf(preset.value.end) === dayOf(chosen.end) && !draft;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        setDraft("");
                        emit(withTimes(preset.value.start, preset.value.end, preset.value.start.length > 10 ? preset.value.start.slice(11, 16) : timeOf(0), preset.value.end.length > 10 ? preset.value.end.slice(11, 16) : timeOf(snap(1439, step))));
                        setMonth(dayOf(months === 2 ? calendarDay.addMonths(dayOf(preset.value.end), -1) : preset.value.end));
                        if (!withTime) setOpen(false);
                      }}
                      className={cn("dropdown-item h-7 min-h-0 py-0 text-left text-xs focus-ring-inset", on && "active")}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            ) : null}
            <div className="flex flex-col p-3">
              <Calendar
                month={month}
                onMonthChange={setMonth}
                months={months}
                selected={range ? undefined : dayOf(chosen.start) || null}
                range={range ? { start, end } : undefined}
                onDayHover={range && draft ? setHover : undefined}
                onSelect={pick}
                today={today}
                weekdays={weekdays}
                formatMonth={formatMonth}
                weekStartsOn={weekStartsOn}
                locale={locale}
                disabled={min || max ? outside : undefined}
                labels={labels}
                className={months === 1 ? "w-56" : undefined}
              />
              {withTime ? (
                <div className="mt-4 flex flex-col gap-1.5">
                  <div className={cn("flex flex-col gap-1.5", months === 2 && "flex-row gap-4 [&>div]:w-56")}>
                    {timeRow("start")}
                    {range ? timeRow("end") : null}
                  </div>
                  <Button type="button" size="sm" variant="secondary" className="mt-1 self-end" onClick={() => setOpen(false)}>
                    {labels?.done ?? "Done"}
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        </FieldContext.Provider>
      </PopoverContent>
    </Popover>
  );
});
