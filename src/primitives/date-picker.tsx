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
import { formatTime, snap, timeOf, uses12h } from "../lib/time";
import { useClientWidth } from "../lib/hooks";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";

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

// presets and typed times arrive when a picker that has them is first reached for
const loadExtras = () => import("./date-picker-extras");
const Presets = React.lazy(() => loadExtras().then((m) => ({ default: m.PresetList })));
const Times = React.lazy(() => loadExtras().then((m) => ({ default: m.TimeRows })));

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

  const thisYear = (value: string) => value.slice(0, 4) === today.slice(0, 4);
  const dayWords = (value: string, options: Intl.DateTimeFormatOptions) => calendarDay.parse(dayOf(value)).toLocaleDateString(locale, options);
  const timeWords = (value: string) => (withTime && value.length > 10 ? formatTime(value.slice(11, 16), locale, twelve) : "");
  /**
   * The value as the field says it: in words, and in figures for a field too narrow for them. Each is a list of pieces
   * that are never broken; a field narrower still puts them on two lines. A date is never cut.
   */
  const say = (narrow: boolean): string[] => {
    const spanned = range && !!chosen.end;
    const ends = spanned ? [chosen.start, chosen.end] : [chosen.start];
    let pieces: string[];
    if (formatValue) pieces = ends.map(formatValue);
    else if (!narrow && spanned && !withTime) {
      // days alone are joined as the locale joins them ("Dec 20 – 26, 2026")
      const intl = new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
      const at = (value: string) => new Date(`${dayOf(value)}T00:00Z`);
      const span = intl.formatRange ? intl.formatRange(at(chosen.start), at(chosen.end)) : `${intl.format(at(chosen.start))} – ${intl.format(at(chosen.end))}`;
      // which kind of space Intl puts around the dash differs between a server and a browser, and React would see two texts
      return [span.replace(/\s+/g, " ")];
    } else {
      // a range with times does not say this year
      const bare = narrow ? ends.every(thisYear) : spanned && ends.every(thisYear);
      const options: Intl.DateTimeFormatOptions = narrow
        ? { month: "numeric", day: "numeric", ...(bare ? null : { year: "numeric" }) }
        : { month: "short", day: "numeric", ...(bare ? null : { year: "numeric" }), ...(range || withTime ? null : { weekday: "short" }) };
      // the day and the time are put together here: engines disagree on the words between them
      pieces = ends.map((value) => [dayWords(value, options), timeWords(value)].filter(Boolean).join(" "));
      if (!spanned && withTime) return [dayWords(chosen.start, options), timeWords(chosen.start)].filter(Boolean);
    }
    return pieces.length > 1 ? [`${pieces[0]} –`, pieces[1]] : pieces;
  };
  const words = has ? say(false) : [];
  const box = React.useRef<HTMLSpanElement>(null);
  const ghost = React.useRef<HTMLSpanElement>(null);
  const width = useClientWidth(box);
  const [needed, setNeeded] = React.useState(0);
  const full = words.join(" ");
  useIsomorphicLayoutEffect(() => setNeeded(ghost.current?.scrollWidth ?? 0), [full, width]);
  const narrow = has && width > 0 && needed > width;
  const pieces = narrow ? say(true) : words;
  const prefetch = props.mode === "range" && props.presets?.length ? true : withTime;

  const start = draft || dayOf(chosen.start);
  const end = draft ? hover ?? "" : dayOf(chosen.end);
  const sm = size === "sm";

  const setTime = (which: "start" | "end", time: string) => {
    if (!range) return emit({ start: stamp(dayOf(chosen.start), time), end: "" });
    const times = { start: timeIn(chosen.start, 0), end: timeIn(chosen.end, 1439), [which]: time };
    const next = withTimes(chosen.start, chosen.end, times.start, times.end);
    // the end typed before the start: the start gives way
    const last = `${dayOf(chosen.end)}T${time}`;
    emit(which === "end" && next.end === next.start && last < next.start ? { start: stamp(dayOf(chosen.end), time), end: stamp(dayOf(chosen.end), time) } : next);
  };
  const choose = (preset: DateRangePreset) => {
    const { start, end } = preset.value;
    setDraft("");
    emit(withTimes(start, end, start.length > 10 ? start.slice(11, 16) : timeOf(0), end.length > 10 ? end.slice(11, 16) : timeOf(snap(1439, step))));
    setMonth(dayOf(months === 2 ? calendarDay.addMonths(dayOf(end), -1) : end));
    if (!withTime) setOpen(false);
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
            onPointerEnter={prefetch ? () => void loadExtras() : undefined}
            onFocus={prefetch ? () => void loadExtras() : undefined}
            className={cn(
              fieldClass({ size, invalid: inField?.invalid }),
              // one line is the capsule; a second one makes it taller and turns on the same corner
              "flex h-auto items-start gap-2 rounded-2xl text-left leading-5 data-[state=open]:border-(--color-ring)",
              sm ? "min-h-7 py-[3px]" : "min-h-9 py-[7px]",
              clearable && has && "pr-9",
            )}
          >
            <CalendarDays aria-hidden className={cn("shrink-0 text-muted-foreground", sm ? "mt-[3px] size-3.5" : "mt-0.5 size-4")} />
            <span ref={box} className="relative min-w-0 flex-1 tabular-nums">
              {has ? (
                <>
                  <span data-yunui="date-value" className="flex flex-wrap gap-x-1">
                    {pieces.map((piece, i) => (
                      <span key={i} className={formatValue ? "min-w-0 break-words" : "whitespace-nowrap"}>{piece}</span>
                    ))}
                  </span>
                  {/* how wide the words would be, to know when to say it in figures */}
                  <span ref={ghost} aria-hidden="true" className="invisible absolute inset-x-0 top-0 h-0 overflow-hidden whitespace-nowrap">{full}</span>
                </>
              ) : (
                <span className="block truncate text-muted-foreground">{placeholder}</span>
              )}
            </span>
          </button>
        </PopoverTrigger>
        {clearable && has && !disabled && (
          <IconAction label={labels?.clear ?? "Clear"} onClick={() => emit(NONE)} className={cn("absolute", sm ? "top-0.5 right-0.5" : "top-1.5 right-1.5")}>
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
              <React.Suspense fallback={null}>
                <Presets presets={presets} current={draft ? NONE : chosen} label={labels?.presets ?? "Quick ranges"} onChoose={choose} />
              </React.Suspense>
            ) : null}
            <div className={cn("flex flex-col p-3", presets?.length && "sm:pl-2")}>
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
                <React.Suspense fallback={null}>
                  <Times value={chosen} range={range} wide={months === 2} waiting={!!draft} step={step} locale={locale} twelve={twelve} labels={labels} onTime={setTime} onDone={() => setOpen(false)} />
                </React.Suspense>
              ) : null}
            </div>
          </div>
        </FieldContext.Provider>
      </PopoverContent>
    </Popover>
  );
});
