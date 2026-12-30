"use client";
import { useCalendarLocale, weekStart, weekdayInitials, monthHeading } from './chunk-JDSCQ3PX.js';
import { IconAction, TextAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

var pad = (n) => String(n).padStart(2, "0");
var keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
var parse = (k) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};
var addDays = (k, n) => {
  const d = parse(k);
  d.setDate(d.getDate() + n);
  return keyOf(d);
};
var addMonths = (k, n) => {
  const d = parse(k);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return keyOf(d);
};
var startOfWeek = (k, weekStartsOn) => {
  const d = parse(k);
  return addDays(k, -((d.getDay() - weekStartsOn + 7) % 7));
};
function gridDays(month, view, weekStartsOn) {
  if (view === "week") {
    const start2 = startOfWeek(month, weekStartsOn);
    return Array.from({ length: 7 }, (_, i) => addDays(start2, i));
  }
  const m = parse(month);
  const first = keyOf(new Date(m.getFullYear(), m.getMonth(), 1));
  const last = keyOf(new Date(m.getFullYear(), m.getMonth() + 1, 0));
  const start = startOfWeek(first, weekStartsOn);
  const days = [];
  for (let k = start; days.length < 42; k = addDays(k, 1)) {
    days.push(k);
    if (k >= last && days.length % 7 === 0) break;
  }
  return days;
}
var Calendar = /* @__PURE__ */ React.forwardRef(function Calendar2({ month, onMonthChange, selected, range, onDayHover, months: monthsProp = 1, onSelect, today: todayProp, marks, weekStartsOn: weekStartsOnProp, locale: localeProp, view = "month", weekdays, formatMonth, hideHeader = false, size = "md", disabled, labels, className }, ref) {
  const locale = useCalendarLocale(localeProp);
  const weekStartsOn = weekStartsOnProp ?? weekStart(locale);
  const today = todayProp ?? keyOf(/* @__PURE__ */ new Date());
  const months = view === "week" ? 1 : monthsProp;
  const panels = Array.from({ length: months }, (_, i) => {
    const anchor = i ? addMonths(month, i) : month;
    return { anchor, date: parse(anchor), days: gridDays(anchor, view, weekStartsOn) };
  });
  const within = (k, date) => view === "week" || parse(k).getMonth() === date.getMonth() && parse(k).getFullYear() === date.getFullYear();
  const inMonth = (k) => panels.some((panel) => within(k, panel.date));
  const days = months > 1 ? panels.flatMap((panel) => panel.days.filter((k) => within(k, panel.date))) : panels[0].days;
  const [focus, setFocus] = React.useState(null);
  const chosen = selected ?? (range?.start || null);
  const roving = focus && days.includes(focus) ? focus : chosen && days.includes(chosen) ? chosen : days.includes(today) ? today : days.find(inMonth);
  const buttons = React.useRef(/* @__PURE__ */ new Map());
  const [pendingFocus, setPendingFocus] = React.useState(null);
  React.useEffect(() => {
    if (!pendingFocus) return;
    buttons.current.get(pendingFocus)?.focus();
    setPendingFocus(null);
  }, [pendingFocus, month]);
  const heads = weekdays ?? weekdayInitials(locale);
  const ordered = [...heads.slice(weekStartsOn), ...heads.slice(0, weekStartsOn)];
  const move = (n) => onMonthChange(view === "week" ? addDays(month, n * 7) : addMonths(month, n));
  const go = (to) => {
    setFocus(to);
    if (!days.includes(to) || view === "month" && !inMonth(to)) onMonthChange(months > 1 && to > panels[0].anchor ? addMonths(to, 1 - months) : to);
    setPendingFocus(to);
  };
  const onKey = (e, day) => {
    const keys = {
      ArrowLeft: () => addDays(day, -1),
      ArrowRight: () => addDays(day, 1),
      ArrowUp: () => addDays(day, -7),
      ArrowDown: () => addDays(day, 7),
      PageUp: () => view === "week" ? addDays(day, -7) : addMonths(day, -1),
      PageDown: () => view === "week" ? addDays(day, 7) : addMonths(day, 1),
      Home: () => startOfWeek(day, weekStartsOn),
      End: () => addDays(startOfWeek(day, weekStartsOn), 6)
    };
    const to = keys[e.key]?.();
    if (!to) return;
    e.preventDefault();
    go(to);
  };
  const sm = size === "sm";
  const showToday = !days.includes(today) || view === "month" && !inMonth(today);
  const from = range?.start || void 0;
  const until = range?.end || void 0;
  const [low, high] = from && until && until < from ? [until, from] : [from, until];
  const cell = (day, date) => {
    const out = !within(day, date);
    if (out && months > 1) return /* @__PURE__ */ jsx("span", { role: "gridcell" }, day);
    const dots = marks?.[day] ?? [];
    const end = day === low || day === high;
    const between = !!low && !!high && day > low && day < high;
    const isSel = range ? end : day === selected;
    const isToday = day === today;
    const off = disabled?.(day) ?? false;
    const band = !!low && !!high && low !== high && (between || end);
    const name = labels?.day ? labels.day(day, dots.length) : day;
    return /* @__PURE__ */ jsx("span", { role: "gridcell", "aria-selected": isSel || between, className: cn("relative flex justify-center", band && "before:absolute before:inset-y-0 before:bg-selected first:before:rounded-s-full last:before:rounded-e-full", band && (day === low ? "before:start-1/2 before:end-0" : day === high ? "before:start-0 before:end-1/2" : "before:inset-x-0")), children: /* @__PURE__ */ jsxs(
      "button",
      {
        ref: (el) => {
          if (el) buttons.current.set(day, el);
          else buttons.current.delete(day);
        },
        type: "button",
        tabIndex: day === roving ? 0 : -1,
        "aria-label": range && end ? `${name}, ${day === low ? labels?.rangeStart ?? "start of range" : labels?.rangeEnd ?? "end of range"}` : name,
        "aria-current": isToday ? "date" : void 0,
        "aria-disabled": off || void 0,
        onClick: () => {
          setFocus(day);
          if (!off) onSelect?.(day);
        },
        onPointerEnter: onDayHover && !off ? () => onDayHover(day) : void 0,
        onFocus: onDayHover && !off ? () => onDayHover(day) : void 0,
        onKeyDown: (e) => {
          if ((e.key === "Enter" || e.key === " ") && onSelect) {
            e.preventDefault();
            if (!off) onSelect(day);
            return;
          }
          onKey(e, day);
        },
        className: cn(
          "relative flex flex-col items-center justify-center rounded-full tabular-nums transition-colors",
          // never wider than its column, and round at any width
          "aspect-square h-auto min-w-0 max-w-full",
          sm ? "w-7 text-2xs" : "w-8 text-xs",
          "focus-ring-inset",
          isSel ? "bg-primary font-semibold text-primary-foreground" : off ? "cursor-default" : "hover:bg-hover",
          !isSel && isToday && "font-semibold text-[color:var(--brand-ink,var(--text-primary))] ring-1 ring-primary/50 ring-inset",
          !isSel && (out || off) && "font-normal text-muted-foreground",
          off && "line-through opacity-50"
        ),
        children: [
          parse(day).getDate(),
          dots.length > 0 && /* @__PURE__ */ jsx("span", { className: "absolute bottom-0.5 flex gap-0.5", "aria-hidden": true, children: dots.slice(0, 3).map((c, i) => /* @__PURE__ */ jsx("span", { className: "size-1 rounded-full", style: { background: isSel ? "currentColor" : c } }, i)) })
        ]
      }
    ) }, day);
  };
  return /* @__PURE__ */ jsx("div", { ref, className: cn("select-none", months > 1 && "flex gap-4", className), onPointerLeave: onDayHover ? () => onDayHover(null) : void 0, children: panels.map((panel, p) => {
    const heading = formatMonth ? formatMonth(panel.date.getFullYear(), panel.date.getMonth() + 1) : monthHeading(locale, panel.date.getFullYear(), panel.date.getMonth() + 1);
    return /* @__PURE__ */ jsxs("div", { className: cn(months > 1 && (sm ? "w-[12.25rem]" : "w-56")), children: [
      !hideHeader && /* @__PURE__ */ jsxs("div", { className: cn("flex items-center gap-1", sm ? "mb-0.5 min-h-6" : "mb-1.5 min-h-6"), children: [
        months > 1 && p === 0 && /* @__PURE__ */ jsx(IconAction, { size: "md", label: labels?.previous ?? "Previous month", onClick: () => move(-1), children: /* @__PURE__ */ jsx(ChevronLeft, { "aria-hidden": true }) }),
        /* @__PURE__ */ jsx("span", { className: cn("min-w-0 flex-1 truncate text-sm font-semibold", months > 1 && "text-center"), children: heading }),
        showToday && p === months - 1 && months === 1 && /* @__PURE__ */ jsx(TextAction, { size: "md", onClick: () => onMonthChange(today), children: labels?.today ?? "Today" }),
        months === 1 && /* @__PURE__ */ jsx(IconAction, { size: "md", label: labels?.previous ?? (view === "week" ? "Previous week" : "Previous month"), onClick: () => move(-1), children: /* @__PURE__ */ jsx(ChevronLeft, { "aria-hidden": true }) }),
        p === months - 1 && /* @__PURE__ */ jsx(IconAction, { size: "md", label: labels?.next ?? (view === "week" ? "Next week" : "Next month"), onClick: () => move(1), children: /* @__PURE__ */ jsx(ChevronRight, { "aria-hidden": true }) }),
        months > 1 && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "size-6 shrink-0", style: { order: p === 0 ? 1 : -1 } })
      ] }),
      /* @__PURE__ */ jsxs("div", { role: "grid", "aria-label": months > 1 ? `${labels?.grid ?? "Calendar"}, ${heading}` : labels?.grid ?? "Calendar", "aria-multiselectable": range ? true : void 0, className: "grid grid-cols-7 gap-y-0.5 text-center", children: [
        /* @__PURE__ */ jsx("div", { role: "row", className: "contents", children: ordered.map((h, i) => /* @__PURE__ */ jsx("span", { role: "columnheader", className: cn("text-2xs font-medium text-muted-foreground", sm ? "pb-0.5" : "pb-1"), children: h }, i)) }),
        Array.from({ length: panel.days.length / 7 }, (_, w) => /* @__PURE__ */ jsx("div", { role: "row", className: "contents", children: panel.days.slice(w * 7, w * 7 + 7).map((day) => cell(day, panel.date)) }, w))
      ] })
    ] }, p);
  }) });
});
var calendarDay = { keyOf, parse, addDays, addMonths };

export { Calendar, calendarDay };
//# sourceMappingURL=chunk-GKKO3L77.js.map
//# sourceMappingURL=chunk-GKKO3L77.js.map