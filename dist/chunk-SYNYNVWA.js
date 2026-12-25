"use client";
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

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
var Calendar = /* @__PURE__ */ React.forwardRef(function Calendar2({ month, onMonthChange, selected, onSelect, today: todayProp, marks, weekStartsOn = 1, view = "month", weekdays, formatMonth, hideHeader = false, size = "md", disabled, labels, className }, ref) {
  const today = todayProp ?? keyOf(/* @__PURE__ */ new Date());
  const days = gridDays(month, view, weekStartsOn);
  const m = parse(month);
  const inMonth = (k) => view === "week" || parse(k).getMonth() === m.getMonth();
  const [focus, setFocus] = React.useState(null);
  const roving = focus && days.includes(focus) ? focus : selected && days.includes(selected) ? selected : days.includes(today) ? today : days.find(inMonth);
  const buttons = React.useRef(/* @__PURE__ */ new Map());
  const [pendingFocus, setPendingFocus] = React.useState(null);
  React.useEffect(() => {
    if (!pendingFocus) return;
    buttons.current.get(pendingFocus)?.focus();
    setPendingFocus(null);
  }, [pendingFocus, days]);
  const heads = weekdays ?? ["S", "M", "T", "W", "T", "F", "S"];
  const ordered = weekStartsOn === 1 ? [...heads.slice(1), heads[0]] : [...heads];
  const move = (n) => onMonthChange(view === "week" ? addDays(month, n * 7) : addMonths(month, n));
  const go = (to) => {
    setFocus(to);
    if (!days.includes(to) || view === "month" && !inMonth(to)) onMonthChange(to);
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
  const navButton = "inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-(--bg-hover) hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20";
  const showToday = !days.includes(today) || view === "month" && !inMonth(today);
  return /* @__PURE__ */ jsxs("div", { ref, className: cn("select-none", className), children: [
    !hideHeader && /* @__PURE__ */ jsxs("div", { className: cn("flex items-center gap-1", sm ? "mb-0.5" : "mb-1.5"), children: [
      /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate text-sm font-semibold", children: formatMonth ? formatMonth(m.getFullYear(), m.getMonth() + 1) : `${m.getFullYear()}-${pad(m.getMonth() + 1)}` }),
      showToday && /* @__PURE__ */ jsx("button", { type: "button", onClick: () => onMonthChange(today), className: "h-7 rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-(--bg-hover) hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20", children: labels?.today ?? "Today" }),
      /* @__PURE__ */ jsx("button", { type: "button", "aria-label": labels?.previous ?? (view === "week" ? "Previous week" : "Previous month"), onClick: () => move(-1), className: navButton, children: /* @__PURE__ */ jsx(ChevronLeft, { size: 16 }) }),
      /* @__PURE__ */ jsx("button", { type: "button", "aria-label": labels?.next ?? (view === "week" ? "Next week" : "Next month"), onClick: () => move(1), className: navButton, children: /* @__PURE__ */ jsx(ChevronRight, { size: 16 }) })
    ] }),
    /* @__PURE__ */ jsxs("div", { role: "grid", "aria-label": labels?.grid ?? "Calendar", className: "grid grid-cols-7 gap-y-0.5 text-center", children: [
      /* @__PURE__ */ jsx("div", { role: "row", className: "contents", children: ordered.map((h, i) => /* @__PURE__ */ jsx("span", { role: "columnheader", className: cn("font-medium text-muted-foreground", sm ? "pb-0.5 text-[10px]" : "pb-1 text-[11px]"), children: h }, i)) }),
      Array.from({ length: days.length / 7 }, (_, w) => /* @__PURE__ */ jsx("div", { role: "row", className: "contents", children: days.slice(w * 7, w * 7 + 7).map((day) => {
        const dots = marks?.[day] ?? [];
        const isSel = day === selected;
        const isToday = day === today;
        const out = !inMonth(day);
        const off = disabled?.(day) ?? false;
        return /* @__PURE__ */ jsx("span", { role: "gridcell", "aria-selected": isSel, className: "flex justify-center", children: /* @__PURE__ */ jsxs(
          "button",
          {
            ref: (el) => {
              if (el) buttons.current.set(day, el);
              else buttons.current.delete(day);
            },
            type: "button",
            tabIndex: day === roving ? 0 : -1,
            "aria-label": labels?.day ? labels.day(day, dots.length) : day,
            "aria-current": isToday ? "date" : void 0,
            "aria-disabled": off || void 0,
            onClick: () => {
              setFocus(day);
              if (!off) onSelect?.(day);
            },
            onKeyDown: (e) => {
              if ((e.key === "Enter" || e.key === " ") && onSelect) {
                e.preventDefault();
                if (!off) onSelect(day);
                return;
              }
              onKey(e, day);
            },
            className: cn(
              "relative flex flex-col items-center justify-center rounded-lg tabular-nums transition-colors",
              sm ? "size-7 text-[11px]" : "size-8 text-xs",
              " focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
              isSel ? "bg-primary font-semibold text-primary-foreground" : off ? "cursor-default" : "hover:bg-(--bg-hover)",
              !isSel && isToday && "font-semibold text-primary ring-1 ring-primary/50 ring-inset",
              !isSel && (out || off) && "text-muted-foreground/50",
              off && "line-through decoration-muted-foreground/40"
            ),
            children: [
              parse(day).getDate(),
              dots.length > 0 && /* @__PURE__ */ jsx("span", { className: "absolute bottom-0.5 flex gap-0.5", "aria-hidden": true, children: dots.slice(0, 3).map((c, i) => /* @__PURE__ */ jsx("span", { className: "size-1 rounded-full", style: { background: isSel ? "currentColor" : c } }, i)) })
            ]
          }
        ) }, day);
      }) }, w))
    ] })
  ] });
});
var calendarDay = { keyOf, parse, addDays, addMonths };

export { Calendar, calendarDay };
//# sourceMappingURL=chunk-SYNYNVWA.js.map
//# sourceMappingURL=chunk-SYNYNVWA.js.map