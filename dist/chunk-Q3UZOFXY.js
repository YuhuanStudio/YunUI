"use client";
import { useCalendarLocale, weekStart, weekdayInitials, monthHeading } from './chunk-JDSCQ3PX.js';
import { useYunUI } from './chunk-EEWQJM6B.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function parts(date) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
}
function pad(n) {
  return String(n).padStart(2, "0");
}
function monthShape(year, month) {
  return {
    days: new Date(Date.UTC(year, month, 0)).getUTCDate(),
    firstDay: new Date(Date.UTC(year, month - 1, 1)).getUTCDay()
  };
}
function ArchiveCalendar({
  dates,
  href,
  maxMonths = 24,
  weekdays: weekdaysProp,
  formatMonth: formatMonthProp,
  weekStartsOn: weekStartsOnProp,
  locale: localeProp,
  formatCount,
  formatDayLabel = (date) => date,
  className = ""
}) {
  const { Link } = useYunUI();
  const locale = useCalendarLocale(localeProp);
  const start = weekStartsOnProp ?? weekStart(locale);
  const weekdays = weekdaysProp ?? weekdayInitials(locale);
  const heads = [...weekdays.slice(start), ...weekdays.slice(0, start)];
  const formatMonth = formatMonthProp ?? ((year, month) => monthHeading(locale, year, month));
  const have = new Set(dates);
  const sorted = dates.filter((date) => parts(date)).sort();
  const newest = parts(sorted.at(-1) ?? "");
  const oldest = parts(sorted[0] ?? "");
  if (!newest || !oldest) return null;
  const span = (newest.y - oldest.y) * 12 + (newest.m - oldest.m) + 1;
  const grid = [];
  for (let back = 0; back < Math.min(span, maxMonths); back++) {
    const month = newest.m - back;
    grid.push({
      year: newest.y + Math.floor((month - 1) / 12),
      month: ((month - 1) % 12 + 12) % 12 + 1
    });
  }
  return (
    // Columns by the room there is, not by the window: a month is never squeezed under 15rem.
    /* @__PURE__ */ jsx("div", { className: cn("grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-6", className), children: grid.map(({ year, month }) => {
      const { days, firstDay } = monthShape(year, month);
      const cells = [
        ...Array.from({ length: (firstDay - start + 7) % 7 }, () => null),
        ...Array.from({ length: days }, (_, i) => i + 1)
      ];
      const filled = cells.filter(
        (day) => day && have.has(`${year}-${pad(month)}-${pad(day)}`)
      ).length;
      return /* @__PURE__ */ jsxs("div", { className: "w-full max-w-70", children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-2 flex items-baseline justify-between", children: [
          /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold tabular-nums", children: formatMonth(year, month) }),
          formatCount && /* @__PURE__ */ jsx("span", { className: "text-xs tabular-nums text-muted-foreground", children: formatCount(filled) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-7 justify-items-center gap-1", role: "presentation", children: [
          heads.map((label, i) => /* @__PURE__ */ jsx(
            "div",
            {
              "aria-hidden": true,
              className: "grid h-6 place-items-center text-2xs font-medium text-muted-foreground",
              children: label
            },
            `${label}-${i}`
          )),
          cells.map((day, i) => {
            if (!day) return /* @__PURE__ */ jsx("div", { "aria-hidden": true }, `pad-${i}`);
            const date = `${year}-${pad(month)}-${pad(day)}`;
            if (!have.has(date)) {
              return /* @__PURE__ */ jsx(
                "div",
                {
                  className: "grid aspect-square w-full max-w-7 place-items-center text-xs tabular-nums text-muted-foreground",
                  children: day
                },
                date
              );
            }
            return /* @__PURE__ */ jsx(
              Link,
              {
                href: href(date),
                className: "grid aspect-square w-full max-w-7 place-items-center rounded-full border border-border text-xs font-medium tabular-nums text-foreground transition-colors hover:border-edge hover:bg-hover focus-ring",
                "aria-label": formatDayLabel(date),
                children: day
              },
              date
            );
          })
        ] })
      ] }, `${year}-${month}`);
    }) })
  );
}

export { ArchiveCalendar };
//# sourceMappingURL=chunk-Q3UZOFXY.js.map
//# sourceMappingURL=chunk-Q3UZOFXY.js.map