"use client";
import { calendarDay, Calendar } from './chunk-PCTVBECC.js';
import { uses12h, timeOf, snap, formatTime } from './chunk-TKXKJNYH.js';
import { useCalendarLocale } from './chunk-JDSCQ3PX.js';
import { Popover, PopoverTrigger, PopoverContent } from './chunk-XM22C3N6.js';
import { useFieldControl, FieldContext } from './chunk-L7S3OPDA.js';
import { useClientWidth } from './chunk-Y2ZBFPJO.js';
import { fieldClass, IconAction } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import * as React from 'react';
import { CalendarDays, X } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var loadExtras = () => import('./parts/primitives/date-picker-extras.js');
var Presets = /* @__PURE__ */ React.lazy(() => loadExtras().then((m) => ({ default: m.PresetList })));
var Times = /* @__PURE__ */ React.lazy(() => loadExtras().then((m) => ({ default: m.TimeRows })));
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
  const thisYear = (value) => value.slice(0, 4) === today.slice(0, 4);
  const dayWords = (value, options) => calendarDay.parse(dayOf(value)).toLocaleDateString(locale, options);
  const timeWords = (value) => withTime && value.length > 10 ? formatTime(value.slice(11, 16), locale, twelve) : "";
  const say = (narrow2) => {
    const spanned = range && !!chosen.end;
    const ends = spanned ? [chosen.start, chosen.end] : [chosen.start];
    let pieces2;
    if (formatValue) pieces2 = ends.map(formatValue);
    else if (!narrow2 && spanned && !withTime) {
      const intl = new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
      const at = (value) => /* @__PURE__ */ new Date(`${dayOf(value)}T00:00Z`);
      const span = intl.formatRange ? intl.formatRange(at(chosen.start), at(chosen.end)) : `${intl.format(at(chosen.start))} \u2013 ${intl.format(at(chosen.end))}`;
      return [span.replace(/\s+/g, " ")];
    } else {
      const bare = narrow2 ? ends.every(thisYear) : spanned && ends.every(thisYear);
      const options = narrow2 ? { month: "numeric", day: "numeric", ...bare ? null : { year: "numeric" } } : { month: "short", day: "numeric", ...bare ? null : { year: "numeric" }, ...range || withTime ? null : { weekday: "short" } };
      pieces2 = ends.map((value) => [dayWords(value, options), timeWords(value)].filter(Boolean).join(" "));
      if (!spanned && withTime) return [dayWords(chosen.start, options), timeWords(chosen.start)].filter(Boolean);
    }
    return pieces2.length > 1 ? [`${pieces2[0]} \u2013`, pieces2[1]] : pieces2;
  };
  const words = has ? say(false) : [];
  const box = React.useRef(null);
  const ghost = React.useRef(null);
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
  const setTime = (which, time) => {
    if (!range) return emit({ start: stamp(dayOf(chosen.start), time), end: "" });
    const times = { start: timeIn(chosen.start, 0), end: timeIn(chosen.end, 1439), [which]: time };
    const next = withTimes(chosen.start, chosen.end, times.start, times.end);
    const last = `${dayOf(chosen.end)}T${time}`;
    emit(which === "end" && next.end === next.start && last < next.start ? { start: stamp(dayOf(chosen.end), time), end: stamp(dayOf(chosen.end), time) } : next);
  };
  const choose = (preset) => {
    const { start: start2, end: end2 } = preset.value;
    setDraft("");
    emit(withTimes(start2, end2, start2.length > 10 ? start2.slice(11, 16) : timeOf(0), end2.length > 10 ? end2.slice(11, 16) : timeOf(snap(1439, step))));
    setMonth(dayOf(months === 2 ? calendarDay.addMonths(dayOf(end2), -1) : end2));
    if (!withTime) setOpen(false);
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
              onPointerEnter: prefetch ? () => void loadExtras() : void 0,
              onFocus: prefetch ? () => void loadExtras() : void 0,
              className: cn(
                fieldClass({ size, invalid: inField?.invalid }),
                // one line is the capsule; a second one makes it taller and turns on the same corner
                "flex h-auto items-start gap-2 rounded-2xl text-left leading-5 data-[state=open]:border-(--color-ring)",
                sm ? "min-h-7 py-[3px]" : "min-h-9 py-[7px]",
                clearable && has && "pr-9"
              ),
              children: [
                /* @__PURE__ */ jsx(CalendarDays, { "aria-hidden": true, className: cn("shrink-0 text-muted-foreground", sm ? "mt-[3px] size-3.5" : "mt-0.5 size-4") }),
                /* @__PURE__ */ jsx("span", { ref: box, className: "relative min-w-0 flex-1 tabular-nums", children: has ? /* @__PURE__ */ jsxs(Fragment, { children: [
                  /* @__PURE__ */ jsx("span", { "data-yunui": "date-value", className: "flex flex-wrap gap-x-1", children: pieces.map((piece, i) => /* @__PURE__ */ jsx("span", { className: formatValue ? "min-w-0 break-words" : "whitespace-nowrap", children: piece }, i)) }),
                  /* @__PURE__ */ jsx("span", { ref: ghost, "aria-hidden": "true", className: "invisible absolute inset-x-0 top-0 h-0 overflow-hidden whitespace-nowrap", children: full })
                ] }) : /* @__PURE__ */ jsx("span", { className: "block truncate text-muted-foreground", children: placeholder }) })
              ]
            }
          ) }),
          clearable && has && !disabled && /* @__PURE__ */ jsx(IconAction, { label: labels?.clear ?? "Clear", onClick: () => emit(NONE), className: cn("absolute", sm ? "top-0.5 right-0.5" : "top-1.5 right-1.5"), children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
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
              presets?.length ? /* @__PURE__ */ jsx(React.Suspense, { fallback: null, children: /* @__PURE__ */ jsx(Presets, { presets, current: draft ? NONE : chosen, label: labels?.presets ?? "Quick ranges", onChoose: choose }) }) : null,
              /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col p-3", presets?.length && "sm:pl-2"), children: [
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
                withTime ? /* @__PURE__ */ jsx(React.Suspense, { fallback: null, children: /* @__PURE__ */ jsx(Times, { value: chosen, range, wide: months === 2, waiting: !!draft, step, locale, twelve, labels, onTime: setTime, onDone: () => setOpen(false) }) }) : null
              ] })
            ] }) })
          }
        )
      ]
    }
  );
});

export { DatePicker };
//# sourceMappingURL=chunk-V6EOSRJI.js.map
//# sourceMappingURL=chunk-V6EOSRJI.js.map