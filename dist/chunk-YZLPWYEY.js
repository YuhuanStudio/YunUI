"use client";
import { useYunUI } from './chunk-PQGWA4C6.js';
import { jsx, jsxs } from 'react/jsx-runtime';

var DEFAULT_WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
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
  weekdays = DEFAULT_WEEKDAYS,
  formatMonth = (year, month) => `${year}-${String(month).padStart(2, "0")}`,
  formatCount,
  formatDayLabel = (date) => date,
  className = ""
}) {
  const { Link } = useYunUI();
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
  return /* @__PURE__ */ jsx("div", { className: `grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${className}`, children: grid.map(({ year, month }) => {
    const { days, firstDay } = monthShape(year, month);
    const cells = [
      ...Array.from({ length: firstDay }, () => null),
      ...Array.from({ length: days }, (_, i) => i + 1)
    ];
    const filled = cells.filter(
      (day) => day && have.has(`${year}-${pad(month)}-${pad(day)}`)
    ).length;
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs("div", { className: "mb-2 flex items-baseline justify-between", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold tabular-nums", children: formatMonth(year, month) }),
        formatCount && /* @__PURE__ */ jsx("span", { className: "text-xs tabular-nums text-muted-foreground", children: formatCount(filled) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-7 justify-items-center gap-y-0.5", role: "presentation", children: [
        weekdays.map((label, i) => /* @__PURE__ */ jsx(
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
                className: "grid size-8 place-items-center text-xs tabular-nums text-muted-foreground",
                children: day
              },
              date
            );
          }
          return /* @__PURE__ */ jsx(
            Link,
            {
              href: href(date),
              className: "grid size-8 place-items-center rounded-lg border border-border text-xs font-medium tabular-nums text-foreground transition-colors hover:border-edge hover:bg-hover focus-ring",
              "aria-label": formatDayLabel(date),
              children: day
            },
            date
          );
        })
      ] })
    ] }, `${year}-${month}`);
  }) });
}

export { ArchiveCalendar };
//# sourceMappingURL=chunk-YZLPWYEY.js.map
//# sourceMappingURL=chunk-YZLPWYEY.js.map