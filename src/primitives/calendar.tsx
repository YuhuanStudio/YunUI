// =====================================================
// CALENDAR
// A controlled month (or single-week) grid for picking a day and seeing which
// days have something on them. Presentational: the host owns the visible month,
// the selected day and what the marks mean.
// =====================================================

"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../lib/cn";
import { IconAction, TextAction } from "./parts";
import { monthHeading, useCalendarLocale, weekdayInitials, weekStart, type WeekStart } from "./calendar-locale";

/** A day as `YYYY-MM-DD` (local calendar date, no time zone). */
export type CalendarDay = string;

export interface CalendarLabels {
  /** Previous month / week button. @defaultValue "Previous month" (week view: "Previous week") */
  previous?: string;
  /** Next month / week button. @defaultValue "Next month" (week view: "Next week") */
  next?: string;
  /** Jump back to today. @defaultValue "Today" */
  today?: string;
  /** Accessible name for the grid. @defaultValue "Calendar" */
  grid?: string;
  /** Names a day button, e.g. `(day, marks) => "December 9, 2 events"`. @defaultValue the ISO date */
  day?: (day: CalendarDay, markCount: number) => string;
  /** After the name of the first day of a `range`. @defaultValue "start of range" */
  rangeStart?: string;
  /** After the name of its last day. @defaultValue "end of range" */
  rangeEnd?: string;
}

export interface CalendarProps {
  /** Any day inside the month (or week) to show. */
  month: CalendarDay;
  /** Called with a day inside the month / week the user moved to. */
  onMonthChange: (month: CalendarDay) => void;
  /** Days chosen from one to another; either end may still be missing. `selected` is not needed with it. */
  range?: { start?: CalendarDay | ""; end?: CalendarDay | "" } | null;
  /** The day under the pointer or the focus, for a preview of a range; null when the pointer leaves. */
  onDayHover?: (day: CalendarDay | null) => void;
  /** Months side by side, from `month` on. In `week` view there is one. @defaultValue 1 */
  months?: 1 | 2;
  /** The selected day. */
  selected?: CalendarDay | null;
  /** Called when a day is picked (click, Enter / Space). */
  onSelect?: (day: CalendarDay) => void;
  /** "Today" for highlighting and the today button. @defaultValue the local date */
  today?: CalendarDay;
  /** Days with something on them: up to three dot colours each (CSS colours). */
  marks?: Readonly<Record<CalendarDay, readonly string[]>>;
  /** First column, 0 is Sunday. @defaultValue the locale's, or 1 (Monday) where Intl does not say */
  weekStartsOn?: WeekStart;
  /** For the month heading, weekday initials and first column. @defaultValue the page's `lang` */
  locale?: string;
  /** `month` (default) draws the whole month; `week` one row around `month`. */
  view?: "month" | "week";
  /** Weekday headings, Sunday first. @defaultValue the locale's initials */
  weekdays?: readonly string[];
  /** Month heading. @defaultValue the month and year as the locale writes them */
  formatMonth?: (year: number, month: number) => string;
  /** Hide the heading row (month name and arrows), e.g. when the host draws its own. */
  hideHeader?: boolean;
  /** `md` (default) has 32 px days; `sm` 28 px with smaller type, for cards and widgets. */
  size?: "sm" | "md";
  /** Days that can't be picked (shown faded, skipped by Enter / click), e.g. before a minimum. */
  disabled?: (day: CalendarDay) => boolean;
  /** Every string the control announces. */
  labels?: CalendarLabels;
  className?: string;
}

const pad = (n: number) => String(n).padStart(2, "0");
const keyOf = (d: Date): CalendarDay => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (k: CalendarDay) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};
const addDays = (k: CalendarDay, n: number) => {
  const d = parse(k);
  d.setDate(d.getDate() + n);
  return keyOf(d);
};
const addMonths = (k: CalendarDay, n: number) => {
  const d = parse(k);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return keyOf(d);
};
const startOfWeek = (k: CalendarDay, weekStartsOn: WeekStart) => {
  const d = parse(k);
  return addDays(k, -((d.getDay() - weekStartsOn + 7) % 7));
};

/** The days to draw: whole weeks covering the month (or the one week). */
function gridDays(month: CalendarDay, view: "month" | "week", weekStartsOn: WeekStart): CalendarDay[] {
  if (view === "week") {
    const start = startOfWeek(month, weekStartsOn);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }
  const m = parse(month);
  const first = keyOf(new Date(m.getFullYear(), m.getMonth(), 1));
  const last = keyOf(new Date(m.getFullYear(), m.getMonth() + 1, 0));
  const start = startOfWeek(first, weekStartsOn);
  const days: CalendarDay[] = [];
  for (let k = start; days.length < 42; k = addDays(k, 1)) {
    days.push(k);
    if (k >= last && days.length % 7 === 0) break;
  }
  return days;
}

/**
 * A month (or week) of days you can move through and pick from, with up to three
 * coloured marks per day. Keyboard: arrows move a day / week, PageUp / PageDown a
 * month (a week in week view), Home / End the start / end of the week, Enter or
 * Space picks. One Tab stop (roving tabindex).
 */
export const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>(function Calendar(
  { month, onMonthChange, selected, range, onDayHover, months: monthsProp = 1, onSelect, today: todayProp, marks, weekStartsOn: weekStartsOnProp, locale: localeProp, view = "month", weekdays, formatMonth, hideHeader = false, size = "md", disabled, labels, className },
  ref,
) {
  const locale = useCalendarLocale(localeProp);
  const weekStartsOn = weekStartsOnProp ?? weekStart(locale);
  const today = todayProp ?? keyOf(new Date());
  const months = view === "week" ? 1 : monthsProp;
  const panels = Array.from({ length: months }, (_, i) => {
    const anchor = i ? addMonths(month, i) : month;
    return { anchor, date: parse(anchor), days: gridDays(anchor, view, weekStartsOn) };
  });
  const within = (k: CalendarDay, date: Date) => view === "week" || (parse(k).getMonth() === date.getMonth() && parse(k).getFullYear() === date.getFullYear());
  const inMonth = (k: CalendarDay) => panels.some((panel) => within(k, panel.date));
  // two months side by side leave out each other's days; one shows the neighbours faded
  const days = months > 1 ? panels.flatMap((panel) => panel.days.filter((k) => within(k, panel.date))) : panels[0].days;
  // the focusable day: the selected one if it's shown, else today, else the first of the month
  const [focus, setFocus] = React.useState<CalendarDay | null>(null);
  const chosen = selected ?? (range?.start || null);
  const roving = focus && days.includes(focus) ? focus : chosen && days.includes(chosen) ? chosen : days.includes(today) ? today : days.find(inMonth)!;
  const buttons = React.useRef(new Map<CalendarDay, HTMLButtonElement>());
  const [pendingFocus, setPendingFocus] = React.useState<CalendarDay | null>(null);
  React.useEffect(() => {
    if (!pendingFocus) return;
    buttons.current.get(pendingFocus)?.focus();
    setPendingFocus(null);
  }, [pendingFocus, month]);

  const heads = weekdays ?? weekdayInitials(locale);
  const ordered = [...heads.slice(weekStartsOn), ...heads.slice(0, weekStartsOn)];
  const move = (n: number) => onMonthChange(view === "week" ? addDays(month, n * 7) : addMonths(month, n));
  const go = (to: CalendarDay) => {
    setFocus(to);
    // past the last month shown it scrolls by one, so that day is in the last panel
    if (!days.includes(to) || (view === "month" && !inMonth(to))) onMonthChange(months > 1 && to > panels[0].anchor ? addMonths(to, 1 - months) : to);
    setPendingFocus(to);
  };
  const onKey = (e: React.KeyboardEvent, day: CalendarDay) => {
    const keys: Record<string, () => CalendarDay> = {
      ArrowLeft: () => addDays(day, -1),
      ArrowRight: () => addDays(day, 1),
      ArrowUp: () => addDays(day, -7),
      ArrowDown: () => addDays(day, 7),
      PageUp: () => (view === "week" ? addDays(day, -7) : addMonths(day, -1)),
      PageDown: () => (view === "week" ? addDays(day, 7) : addMonths(day, 1)),
      Home: () => startOfWeek(day, weekStartsOn),
      End: () => addDays(startOfWeek(day, weekStartsOn), 6),
    };
    const to = keys[e.key]?.();
    if (!to) return;
    e.preventDefault();
    go(to);
  };

  const sm = size === "sm";
  const showToday = !days.includes(today) || (view === "month" && !inMonth(today));
  const from = range?.start || undefined;
  const until = range?.end || undefined;
  const [low, high] = from && until && until < from ? [until, from] : [from, until];

  const cell = (day: CalendarDay, date: Date) => {
    const out = !within(day, date);
    if (out && months > 1) return <span key={day} role="gridcell" />;
    const dots = marks?.[day] ?? [];
    const end = day === low || day === high;
    const between = !!low && !!high && day > low && day < high;
    const isSel = range ? end : day === selected;
    const isToday = day === today;
    const off = disabled?.(day) ?? false;
    // the band behind a range: whole cells between the ends, half a cell at each end
    const band = !!low && !!high && low !== high && (between || end);
    const name = labels?.day ? labels.day(day, dots.length) : day;
    return (
      <span key={day} role="gridcell" aria-selected={isSel || between} className={cn("relative flex justify-center", band && "before:absolute before:inset-y-0 before:bg-selected first:before:rounded-s-full last:before:rounded-e-full", band && (day === low ? "before:start-1/2 before:end-0" : day === high ? "before:start-0 before:end-1/2" : "before:inset-x-0"))}>
        <button
          ref={(el) => {
            if (el) buttons.current.set(day, el);
            else buttons.current.delete(day);
          }}
          type="button"
          tabIndex={day === roving ? 0 : -1}
          aria-label={range && end ? `${name}, ${day === low ? labels?.rangeStart ?? "start of range" : labels?.rangeEnd ?? "end of range"}` : name}
          aria-current={isToday ? "date" : undefined}
          aria-disabled={off || undefined}
          onClick={() => {
            setFocus(day);
            if (!off) onSelect?.(day);
          }}
          onPointerEnter={onDayHover && !off ? () => onDayHover(day) : undefined}
          onFocus={onDayHover && !off ? () => onDayHover(day) : undefined}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && onSelect) {
              e.preventDefault();
              if (!off) onSelect(day);
              return;
            }
            onKey(e, day);
          }}
          className={cn(
            "relative flex flex-col items-center justify-center rounded-full tabular-nums transition-colors",
            // never wider than its column, and round at any width
            "aspect-square h-auto min-w-0 max-w-full",
            sm ? "w-7 text-2xs" : "w-8 text-xs",
            "focus-ring-inset",
            isSel ? "bg-primary font-semibold text-primary-foreground" : off ? "cursor-default" : "hover:bg-hover",
            !isSel && isToday && "font-semibold text-[color:var(--brand-ink,var(--text-primary))] ring-1 ring-primary/50 ring-inset",
            !isSel && (out || off) && "font-normal text-muted-foreground",
            off && "line-through opacity-50",
          )}
        >
          {parse(day).getDate()}
          {dots.length > 0 && (
            <span className="absolute bottom-0.5 flex gap-0.5" aria-hidden>
              {dots.slice(0, 3).map((c, i) => (
                <span key={i} className="size-1 rounded-full" style={{ background: isSel ? "currentColor" : c }} />
              ))}
            </span>
          )}
        </button>
      </span>
    );
  };

  return (
    <div ref={ref} className={cn("select-none", months > 1 && "flex gap-4", className)} onPointerLeave={onDayHover ? () => onDayHover(null) : undefined}>
      {panels.map((panel, p) => {
        const heading = formatMonth ? formatMonth(panel.date.getFullYear(), panel.date.getMonth() + 1) : monthHeading(locale, panel.date.getFullYear(), panel.date.getMonth() + 1);
        return (
          <div key={p} className={cn(months > 1 && (sm ? "w-[12.25rem]" : "w-56"))}>
            {!hideHeader && (
              <div className={cn("flex items-center gap-1", sm ? "mb-0.5 min-h-6" : "mb-1.5 min-h-6")}>
                {months > 1 && p === 0 && (
                  <IconAction size="md" label={labels?.previous ?? "Previous month"} onClick={() => move(-1)}>
                    <ChevronLeft aria-hidden />
                  </IconAction>
                )}
                <span className={cn("min-w-0 flex-1 truncate text-sm font-semibold", months > 1 && "text-center")}>{heading}</span>
                {showToday && p === months - 1 && months === 1 && (
                  <TextAction size="md" onClick={() => onMonthChange(today)}>
                    {labels?.today ?? "Today"}
                  </TextAction>
                )}
                {months === 1 && (
                  <IconAction size="md" label={labels?.previous ?? (view === "week" ? "Previous week" : "Previous month")} onClick={() => move(-1)}>
                    <ChevronLeft aria-hidden />
                  </IconAction>
                )}
                {p === months - 1 && (
                  <IconAction size="md" label={labels?.next ?? (view === "week" ? "Next week" : "Next month")} onClick={() => move(1)}>
                    <ChevronRight aria-hidden />
                  </IconAction>
                )}
                {/* holds the heading in the middle under the one arrow of the other month */}
                {months > 1 && <span aria-hidden className="size-6 shrink-0" style={{ order: p === 0 ? 1 : -1 }} />}
              </div>
            )}
            <div role="grid" aria-label={months > 1 ? `${labels?.grid ?? "Calendar"}, ${heading}` : labels?.grid ?? "Calendar"} aria-multiselectable={range ? true : undefined} className="grid grid-cols-7 gap-y-0.5 text-center">
              <div role="row" className="contents">
                {ordered.map((h, i) => (
                  <span key={i} role="columnheader" className={cn("text-2xs font-medium text-muted-foreground", sm ? "pb-0.5" : "pb-1")}>
                    {h}
                  </span>
                ))}
              </div>
              {Array.from({ length: panel.days.length / 7 }, (_, w) => (
                <div key={w} role="row" className="contents">
                  {panel.days.slice(w * 7, w * 7 + 7).map((day) => cell(day, panel.date))}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
});

/** Helpers hosts often need with the calendar (local dates as `YYYY-MM-DD`). */
export const calendarDay = { keyOf, parse, addDays, addMonths };
