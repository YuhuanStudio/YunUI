"use client";
import { uses12h, timeOf, snap, formatTime, TimeField } from './chunk-UVKHEKQK.js';
import { calendarDay, Calendar } from './chunk-VZ56SLIE.js';
import { useCalendarLocale } from './chunk-JDSCQ3PX.js';
import { Popover, PopoverTrigger, PopoverContent } from './chunk-F466PTFK.js';
import { Button } from './chunk-HGTLJQ75.js';
import { useFieldControl, FieldContext } from './chunk-SDCOK5RI.js';
import { fieldClass, IconAction } from './chunk-7Q3SMPFW.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { CalendarDays, X } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var NONE = { start: "", end: "" };
var dayOf = (value) => value.slice(0, 10);
var WIDE = "(min-width: 640px)";
var subscribeWide = (onChange) => {
  const query = window.matchMedia?.(WIDE);
  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
};
var isWide = () => window.matchMedia?.(WIDE).matches === true;
var DatePicker = /* @__PURE__ */ React.forwardRef(function DatePicker2(props, ref) {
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
    className
  } = props;
  const range = props.mode === "range";
  const chosen = props.mode === "range" ? props.value ?? NONE : { start: props.value ?? "", end: "" };
  const has = !!chosen.start;
  const locale = useCalendarLocale(localeProp);
  const twelve = hourCycle ? hourCycle === 12 : withTime && uses12h(locale);
  const step = Math.max(1, minuteStep);
  const wide = React.useSyncExternalStore(subscribeWide, isWide, () => false);
  const months = range && wide ? 2 : 1;
  const control = useFieldControl({ id, "aria-describedby": describedBy });
  const inField = control.field;
  const [open, setOpen] = React.useState(false);
  const today = calendarDay.keyOf(/* @__PURE__ */ new Date());
  const [month, setMonth] = React.useState(dayOf(chosen.start || min || today));
  const [draft, setDraft] = React.useState("");
  const [hover, setHover] = React.useState(null);
  const low = min ? min.length > 10 ? min : `${min}T00:00` : void 0;
  const high = max ? max.length > 10 ? max : `${max}T23:59` : void 0;
  const outside = React.useCallback((day) => (min ? day < dayOf(min) : false) || (max ? day > dayOf(max) : false), [min, max]);
  const stamp = (day, time) => {
    const at = `${day}T${time}`;
    return low && at < low ? low : high && at > high ? high : at;
  };
  const timeIn = (value, fallback) => value.length > 10 ? value.slice(11, 16) : timeOf(snap(fallback, step));
  const withTimes = (start2, end2, startTime = timeIn(chosen.start, 0), endTime = timeIn(chosen.end, 1439)) => {
    if (!withTime) return { start: dayOf(start2), end: dayOf(end2) };
    const from = stamp(dayOf(start2), startTime);
    const to = stamp(dayOf(end2), endTime);
    return { start: from, end: to < from ? from : to };
  };
  const emit = (value) => {
    if (props.mode === "range") props.onChange(value);
    else props.onChange(value.start);
  };
  const pick = (day) => {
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
  const format = (value) => {
    if (formatValue) return formatValue(value);
    const day = calendarDay.parse(dayOf(value)).toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric", ...range || withTime ? null : { weekday: "short" } });
    return withTime && value.length > 10 ? `${day} ${formatTime(value.slice(11, 16), locale, twelve)}` : day;
  };
  const formatSpan = ({ start: start2, end: end2 }) => {
    if (formatValue) return `${formatValue(start2)} \u2013 ${formatValue(end2)}`;
    if (!withTime || start2.length <= 10 || end2.length <= 10) {
      const intl = new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
      const at = (value) => /* @__PURE__ */ new Date(`${dayOf(value)}T00:00Z`);
      const span = intl.formatRange ? intl.formatRange(at(start2), at(end2)) : `${intl.format(at(start2))} \u2013 ${intl.format(at(end2))}`;
      return span.replace(/\s+/g, " ");
    }
    const thisYear = start2.slice(0, 4) === today.slice(0, 4) && end2.slice(0, 4) === today.slice(0, 4);
    const part = (value) => `${calendarDay.parse(dayOf(value)).toLocaleDateString(locale, { month: "short", day: "numeric", ...thisYear ? null : { year: "numeric" } })} ${formatTime(value.slice(11, 16), locale, twelve)}`;
    return `${part(start2)} \u2013 ${part(end2)}`;
  };
  const shown = !has ? placeholder : range && chosen.end ? formatSpan(chosen) : format(chosen.start);
  const start = draft || dayOf(chosen.start);
  const end = draft ? hover ?? "" : dayOf(chosen.end);
  const sm = size === "sm";
  const timeRow = (which) => {
    const value = chosen[which];
    return /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxs("span", { className: "min-w-0 truncate text-xs text-muted-foreground", children: [
        range ? which === "start" ? labels?.start ?? "Start" : labels?.end ?? "End" : labels?.time ?? "Time",
        range && value ? /* @__PURE__ */ jsx("span", { className: "ml-2 text-foreground tabular-nums", children: calendarDay.parse(dayOf(value)).toLocaleDateString(locale, { month: "short", day: "numeric" }) }) : null
      ] }),
      /* @__PURE__ */ jsx(
        TimeField,
        {
          value: value.length > 10 ? value.slice(11, 16) : "",
          disabled: !value || range && !!draft,
          step,
          locale,
          twelve,
          label: range ? which === "start" ? labels?.startTime ?? "Start time" : labels?.endTime ?? "End time" : labels?.time ?? "Time",
          onChange: (time) => {
            if (!range) return emit({ start: stamp(dayOf(value), time), end: "" });
            const times = { start: timeIn(chosen.start, 0), end: timeIn(chosen.end, 1439), [which]: time };
            const next = withTimes(chosen.start, chosen.end, times.start, times.end);
            emit(which === "end" && next.end === next.start && `${dayOf(chosen.end)}T${time}` < next.start ? { start: stamp(dayOf(chosen.end), time), end: stamp(dayOf(chosen.end), time) } : next);
          }
        }
      )
    ] });
  };
  const presets = props.mode === "range" ? props.presets : void 0;
  return /* @__PURE__ */ jsxs(
    Popover,
    {
      open,
      onOpenChange: (o) => {
        if (disabled) return;
        if (o) {
          setDraft("");
          setHover(null);
          const first = dayOf(chosen.start || (min && dayOf(min) > today ? min : today));
          const last = max && months === 2 ? calendarDay.addMonths(dayOf(max), -1) : void 0;
          setMonth(last && (has ? first.slice(0, 7) > last.slice(0, 7) : dayOf(max) <= today) ? last : first);
        }
        setOpen(o);
      },
      children: [
        /* @__PURE__ */ jsxs("div", { className: cn("relative", className), children: [
          /* @__PURE__ */ jsx(PopoverTrigger, { asChild: true, children: /* @__PURE__ */ jsxs(
            "button",
            {
              ref,
              id: inField ? control.id : id,
              type: "button",
              disabled,
              "aria-label": ariaLabel,
              "aria-labelledby": inField && !ariaLabel ? `${inField.labelId} ${control.id}` : void 0,
              "aria-describedby": control.describedBy,
              "aria-invalid": inField?.invalid || void 0,
              "aria-required": inField?.required || void 0,
              "aria-haspopup": "dialog",
              className: cn(
                fieldClass({ size, invalid: inField?.invalid }),
                "flex items-center gap-2 text-left data-[state=open]:border-(--color-ring)",
                clearable && has && "pr-8"
              ),
              children: [
                /* @__PURE__ */ jsx(CalendarDays, { "aria-hidden": true, className: cn("shrink-0 text-muted-foreground", sm ? "size-3.5" : "size-4") }),
                /* @__PURE__ */ jsx("span", { title: has ? shown : void 0, className: cn("min-w-0 flex-1 truncate tabular-nums", !has && "text-muted-foreground"), children: shown })
              ]
            }
          ) }),
          clearable && has && !disabled && /* @__PURE__ */ jsx(IconAction, { label: labels?.clear ?? "Clear", onClick: () => emit(NONE), className: cn("absolute top-1/2 -translate-y-1/2", sm ? "right-0.5" : "right-1.5"), children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
        ] }),
        /* @__PURE__ */ jsx(
          PopoverContent,
          {
            align: "start",
            className: "w-auto min-w-0 p-0",
            onOpenAutoFocus: (e) => {
              const day = e.currentTarget.querySelector('[role="gridcell"] button[tabindex="0"]');
              if (!day) return;
              e.preventDefault();
              day.focus();
            },
            children: /* @__PURE__ */ jsx(FieldContext.Provider, { value: null, children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row", children: [
              presets?.length ? /* @__PURE__ */ jsx("div", { role: "group", "aria-label": labels?.presets ?? "Quick ranges", className: "flex flex-wrap gap-0.5 p-2 pb-0 max-sm:w-[15.5rem] sm:w-36 sm:flex-col sm:flex-nowrap sm:pb-2 sm:pr-0", children: presets.map((preset) => {
                const on = dayOf(preset.value.start) === dayOf(chosen.start) && dayOf(preset.value.end) === dayOf(chosen.end) && !draft;
                return /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    "aria-pressed": on,
                    onClick: () => {
                      setDraft("");
                      emit(withTimes(preset.value.start, preset.value.end, preset.value.start.length > 10 ? preset.value.start.slice(11, 16) : timeOf(0), preset.value.end.length > 10 ? preset.value.end.slice(11, 16) : timeOf(snap(1439, step))));
                      setMonth(dayOf(months === 2 ? calendarDay.addMonths(dayOf(preset.value.end), -1) : preset.value.end));
                      if (!withTime) setOpen(false);
                    },
                    className: cn("dropdown-item h-7 min-h-0 py-0 text-left text-xs focus-ring-inset", on && "active"),
                    children: preset.label
                  },
                  preset.label
                );
              }) }) : null,
              /* @__PURE__ */ jsxs("div", { className: "flex flex-col p-3", children: [
                /* @__PURE__ */ jsx(
                  Calendar,
                  {
                    month,
                    onMonthChange: setMonth,
                    months,
                    selected: range ? void 0 : dayOf(chosen.start) || null,
                    range: range ? { start, end } : void 0,
                    onDayHover: range && draft ? setHover : void 0,
                    onSelect: pick,
                    today,
                    weekdays,
                    formatMonth,
                    weekStartsOn,
                    locale,
                    disabled: min || max ? outside : void 0,
                    labels,
                    className: months === 1 ? "w-56" : void 0
                  }
                ),
                withTime ? /* @__PURE__ */ jsxs("div", { className: "mt-4 flex flex-col gap-1.5", children: [
                  /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col gap-1.5", months === 2 && "flex-row gap-4 [&>div]:w-56"), children: [
                    timeRow("start"),
                    range ? timeRow("end") : null
                  ] }),
                  /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "secondary", className: "mt-1 self-end", onClick: () => setOpen(false), children: labels?.done ?? "Done" })
                ] }) : null
              ] })
            ] }) })
          }
        )
      ]
    }
  );
});

export { DatePicker };
//# sourceMappingURL=chunk-Q4SHMRLS.js.map
//# sourceMappingURL=chunk-Q4SHMRLS.js.map