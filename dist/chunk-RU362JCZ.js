"use client";
import { niceMax, linearTicks } from './chunk-533GA6DL.js';
import { ScrollFade } from './chunk-B5X4YZD7.js';
import { ChartEmpty, Swatch, TONE_VAR } from './chunk-I2OWC2QF.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useState, useLayoutEffect, useMemo, useEffect } from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var TONE_COLOR = TONE_VAR;
var TONE_TEXT = {
  accent: "var(--color-accent-foreground)",
  success: "var(--success-on-solid-strong)",
  warning: "var(--warning-on-solid-strong)",
  error: "var(--danger-on-solid-strong)",
  info: "var(--info-on-solid-strong)",
  neutral: "var(--neutral-on-solid-strong)"
};
var monoColor = (index) => `color-mix(in srgb, var(--color-foreground) ${Math.max(16, 58 - index * 16)}%, transparent)`;
var valueText = (value, formatValue) => formatValue ? formatValue(value) : String(value);
var sliceColor = (datum, index) => datum.color ?? (datum.tone ? TONE_COLOR[datum.tone] : index === 0 ? TONE_COLOR.accent : monoColor(index - 1));
var HOLE = "radial-gradient(closest-side, transparent calc(64% - 0.5px), black calc(64% + 0.5px))";
var BAR_SLOT_PX = 56;
var BAR_GUTTER_PX = 56;
var BAR_SLOT_COMPACT_PX = 28;
var textWidth = (text) => [...text].reduce((sum, c) => sum + (c.charCodeAt(0) > 11903 ? 11 : 6), 0);
function BarChart({
  data,
  ariaLabel,
  formatValue,
  emptyLabel = "No data",
  unavailableLabel = "Unavailable",
  height = 240,
  onSelect,
  density = "default",
  axis = true,
  className
}) {
  const compact = density === "compact";
  const showAxis = axis && !compact;
  const values = data.map(
    (datum) => typeof datum.value === "number" && Number.isFinite(datum.value) && datum.value >= 0 ? datum.value : null
  );
  const max = Math.max(0, ...values.filter((value) => value !== null));
  const scroller = useRef(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    setWidth(el.clientWidth);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, [data.length === 0]);
  const slot = compact ? BAR_SLOT_COMPACT_PX : BAR_SLOT_PX;
  const room = width > 0 ? Math.max(1, width - (showAxis ? BAR_GUTTER_PX : 0)) : Number.POSITIVE_INFINITY;
  const fits = data.length * slot <= room;
  const every = fits ? 1 : Math.max(1, Math.ceil(data.length * slot / room));
  const columnWidth = width > 0 ? room / Math.max(1, data.length) - 12 : Number.POSITIVE_INFINITY;
  const rows = !compact && data.length <= 12 && (!fits || data.some((datum) => textWidth(datum.label) > columnWidth * 2));
  if (data.length === 0) {
    return /* @__PURE__ */ jsx("div", { role: "img", "aria-label": ariaLabel, className, style: { height }, children: /* @__PURE__ */ jsx(ChartEmpty, { children: emptyLabel }) });
  }
  const figured = every === 1;
  const top = figured ? max : niceMax(max);
  const bar = (datum, index) => {
    const value = values[index];
    const unavailable = value === null;
    const text = unavailable ? unavailableLabel : valueText(value, formatValue);
    return {
      value,
      unavailable,
      percent: value === null ? 0 : top > 0 ? value / top * 100 : 0,
      color: datum.color ?? TONE_COLOR[datum.tone ?? "accent"],
      text,
      props: {
        role: onSelect ? "button" : "img",
        "aria-label": `${datum.label}: ${text}`,
        "aria-disabled": onSelect ? unavailable || void 0 : void 0,
        tabIndex: 0,
        title: `${datum.label}: ${text}`,
        onClick: (event) => {
          if (unavailable) return;
          event.currentTarget.focus({ preventScroll: true });
          onSelect?.(datum);
        },
        onKeyDown: (event) => {
          if (onSelect && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            if (!unavailable) onSelect(datum);
          }
        }
      }
    };
  };
  if (rows) {
    return /* @__PURE__ */ jsx("div", { role: "group", "aria-label": ariaLabel, className: cn("w-full", className), children: /* @__PURE__ */ jsx("div", { ref: scroller, "data-fit": "true", "data-layout": "rows", className: "flex min-w-0 flex-col gap-2.5", children: data.map((datum, index) => {
      const { unavailable, percent, color, text, props } = bar(datum, index);
      return /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-baseline justify-between gap-3 pb-1 text-xs", children: [
          /* @__PURE__ */ jsx("span", { className: "min-w-0 break-words text-soft", children: datum.label }),
          /* @__PURE__ */ jsx("span", { className: "shrink-0 tabular-nums text-foreground", children: text })
        ] }),
        /* @__PURE__ */ jsx(
          "div",
          {
            ...props,
            className: cn("relative h-2 w-full rounded-full bg-selected focus-ring", onSelect && !unavailable && "hit-area cursor-pointer hover:opacity-80", onSelect && unavailable && "cursor-not-allowed"),
            children: !unavailable && percent > 0 && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "absolute inset-y-0 left-0 rounded-full", style: { width: `${Math.max(percent, 1)}%`, backgroundColor: color } })
          }
        )
      ] }, `${datum.id}:${index}`);
    }) }) });
  }
  return /* @__PURE__ */ jsx("div", { role: "group", "aria-label": ariaLabel, className: cn("w-full", className), children: /* @__PURE__ */ jsxs("div", { ref: scroller, "data-fit": fits ? void 0 : "true", className: cn("relative min-w-0", fits ? "overflow-x-auto" : "overflow-x-hidden"), style: { height }, children: [
    showAxis && !figured && /* @__PURE__ */ jsxs("div", { "aria-hidden": "true", className: "pointer-events-none absolute inset-x-0 bottom-9 top-6 text-2xs tabular-nums text-muted-foreground", children: [
      linearTicks(0, top, 2).filter((tick) => tick > 0).map((tick) => /* @__PURE__ */ jsx("span", { className: "absolute inset-x-0 border-t border-hairline", style: { bottom: `${tick / top * 100}%` }, children: /* @__PURE__ */ jsx("span", { className: "absolute left-0 top-0 -translate-y-1/2 pr-1", children: valueText(tick, formatValue) }) }, tick)),
      /* @__PURE__ */ jsx("span", { className: "absolute bottom-0 left-0 translate-y-1/2 pr-1", children: "0" })
    ] }),
    /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("absolute inset-x-0 border-t border-border", compact ? "bottom-6" : "bottom-9") }),
    /* @__PURE__ */ jsx("div", { className: cn("flex h-full min-w-0 items-end", compact ? "gap-1.5" : cn("px-2", showAxis && !figured && "pl-10", fits ? "gap-3" : "gap-1")), children: data.map((datum, index) => {
      const { value, unavailable, percent, color, text, props } = bar(datum, index);
      return /* @__PURE__ */ jsxs("div", { className: cn("group flex h-full flex-1 flex-col items-center justify-end", compact ? "min-w-0" : fits ? "min-w-14" : "min-w-0"), children: [
        /* @__PURE__ */ jsxs("div", { className: "relative mt-6 flex min-h-0 w-full flex-1 items-end justify-center", children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              className: cn("pointer-events-none absolute inset-x-0 mb-0.5 truncate text-center text-2xs tabular-nums text-foreground", index % every !== 0 && "invisible"),
              style: { bottom: unavailable ? "5%" : `${value === 0 ? 0 : Math.max(percent, 2)}%` },
              children: text
            }
          ),
          /* @__PURE__ */ jsx(
            "div",
            {
              ...props,
              className: cn(
                "relative flex w-full max-w-12 justify-center rounded-t-md transition-[height,opacity] focus-ring",
                unavailable ? "min-h-1 border border-dashed border-border bg-muted" : value === 0 ? "h-px" : "",
                onSelect && !unavailable && "hit-area cursor-pointer hover:opacity-80",
                onSelect && unavailable && "cursor-not-allowed"
              ),
              style: unavailable ? { height: "5%" } : { height: value === 0 ? "1px" : `${Math.max(percent, 2)}%`, backgroundColor: color }
            }
          )
        ] }),
        /* @__PURE__ */ jsx("span", { className: cn("text-center text-2xs leading-4 tabular-nums text-muted-foreground", compact ? "h-6 whitespace-nowrap pt-1.5" : "h-9 max-w-28 line-clamp-2 break-words pt-1", index % every !== 0 && "invisible"), children: datum.label })
      ] }, `${datum.id}:${index}`);
    }) })
  ] }) });
}
function DonutChart({
  data,
  ariaLabel,
  formatValue,
  emptyLabel = "No data",
  unavailableLabel = "Unavailable",
  center,
  monochrome = false,
  size = 208,
  onSelect,
  density = "default",
  className
}) {
  const compact = density === "compact";
  const values = data.map(
    (datum) => typeof datum.value === "number" && Number.isFinite(datum.value) && datum.value >= 0 ? datum.value : null
  );
  const total = values.reduce((sum, value) => sum + (value ?? 0), 0);
  const hasValidValues = values.some((value) => value !== null);
  let cursor = 0;
  const stops = data.flatMap((datum, index) => {
    const value = values[index];
    if (value === null || value <= 0 || total <= 0) return [];
    const start = cursor / total * 100;
    cursor += value;
    const end = cursor / total * 100;
    return [`${monochrome ? datum.color ?? monoColor(index) : sliceColor(datum, index)} ${start}% ${end}%`];
  });
  const ring = total > 0 ? `conic-gradient(${stops.join(", ")})` : "conic-gradient(var(--border) 0% 100%)";
  return /* @__PURE__ */ jsxs("figure", { role: "group", "aria-label": ariaLabel, className: cn("flex min-w-0 flex-wrap items-center justify-center", compact ? "gap-3" : "gap-6", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "relative shrink-0", style: { width: `min(${size}px, 100%)`, aspectRatio: "1 / 1" }, "aria-hidden": "true", children: [
      /* @__PURE__ */ jsx("div", { className: "absolute inset-0 rounded-full", style: { background: ring, mask: HOLE, WebkitMask: HOLE } }),
      /* @__PURE__ */ jsx("div", { className: cn("absolute inset-[18%] flex items-center justify-center overflow-hidden rounded-full px-2 text-center font-medium tabular-nums", compact ? "text-xs" : "text-sm"), children: center ?? (hasValidValues ? valueText(total, formatValue) : emptyLabel) })
    ] }),
    /* @__PURE__ */ jsx("ul", { className: cn("m-0 grid flex-1 list-none p-0", compact ? "min-w-0 gap-0.5" : "min-w-44 gap-2"), children: data.length === 0 ? /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(ChartEmpty, { children: emptyLabel }) }) : data.map((datum, index) => {
      const value = values[index];
      const available = value !== null;
      const percent = available && total > 0 ? value / total * 100 : null;
      const content = /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Swatch, { shape: "square", color: !available ? "var(--color-border)" : monochrome ? datum.color ?? monoColor(index) : sliceColor(datum, index) }),
        /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: datum.label }),
        /* @__PURE__ */ jsx("span", { className: "shrink-0 text-muted-foreground tabular-nums", children: available ? valueText(value, formatValue) : unavailableLabel }),
        /* @__PURE__ */ jsx("span", { className: cn("shrink-0 text-right text-muted-foreground tabular-nums", compact ? "w-8" : "w-12"), children: percent === null ? "\u2014" : `${percent.toFixed(compact ? 0 : 1)}%` })
      ] });
      return /* @__PURE__ */ jsx("li", { children: onSelect ? /* @__PURE__ */ jsx("button", { type: "button", disabled: !available, className: cn("dropdown-item w-full gap-2 text-left focus-ring-inset disabled:cursor-default", compact && "min-h-6 py-0.5 text-xs"), onClick: (event) => {
        event.currentTarget.focus({ preventScroll: true });
        onSelect(datum);
      }, children: content }) : /* @__PURE__ */ jsx("div", { className: cn("flex items-center gap-2", compact ? "px-1 py-0.5 text-xs" : "py-1 pl-(--row-x) pr-(--row-x) text-ui"), children: content }) }, `${datum.id}:${index}`);
    }) })
  ] });
}
function Heatmap({
  rows,
  columns,
  data,
  ariaLabel,
  formatValue,
  emptyLabel = "No data",
  unavailableLabel = "Unavailable",
  tone = "accent",
  onSelect,
  density = "table",
  rowLabels = "all",
  readout: showReadout = true,
  className
}) {
  const [active, setActive] = useState({ row: 0, column: 0 });
  const [hovered, setHovered] = useState(null);
  const refs = useRef([]);
  const color = TONE_COLOR[tone];
  const values = useMemo(() => rows.flatMap((_, rowIndex) => columns.map((_2, columnIndex) => {
    const value = data[rowIndex]?.[columnIndex];
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  })), [rows, columns, data]);
  const maxMagnitude = Math.max(0, ...values.filter((value) => value !== null).map(Math.abs));
  const hasCells = rows.length > 0 && columns.length > 0;
  const rowCount = rows.length;
  const columnCount = columns.length;
  const readout = hovered ?? active;
  const activeRow = Math.min(active.row, Math.max(rowCount - 1, 0));
  const activeColumn = Math.min(active.column, Math.max(columnCount - 1, 0));
  const compact = density === "compact";
  const labelEvery = compact ? Math.max(1, Math.ceil(columnCount / 6)) : 1;
  useEffect(() => {
    setActive({ row: 0, column: 0 });
    setHovered(null);
  }, [rowCount, columnCount]);
  const gridRef = useRef(null);
  const [inks, setInks] = useState([]);
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid || compact || typeof CanvasRenderingContext2D === "undefined") return;
    const pick = () => {
      const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      if (!context) return;
      let surface = "white";
      for (let el = grid; el; el = el.parentElement) {
        const background = getComputedStyle(el).backgroundColor;
        if (background && background !== "transparent" && !/(, 0\)|\/ 0\))$/.test(background)) {
          surface = background;
          break;
        }
      }
      const next = refs.current.map((cell) => {
        if (!cell?.style.backgroundColor) return void 0;
        context.fillStyle = surface;
        context.fillRect(0, 0, 1, 1);
        context.fillStyle = getComputedStyle(cell).backgroundColor;
        context.fillRect(0, 0, 1, 1);
        const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((channel) => {
          const c = channel / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "black" : "white";
      });
      setInks(next);
    };
    pick();
    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(pick);
    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, [compact, tone, values]);
  const focusCell = (row, column) => {
    const next = { row: Math.max(0, Math.min(rowCount - 1, row)), column: Math.max(0, Math.min(columnCount - 1, column)) };
    setActive(next);
    refs.current[next.row * columnCount + next.column]?.focus();
  };
  const moveFocus = (event, row, column) => {
    let nextRow = row;
    let nextColumn = column;
    if (event.key === "ArrowUp") nextRow--;
    else if (event.key === "ArrowDown") nextRow++;
    else if (event.key === "ArrowLeft") nextColumn--;
    else if (event.key === "ArrowRight") nextColumn++;
    else if (event.key === "Home") nextColumn = 0;
    else if (event.key === "End") nextColumn = columnCount - 1;
    else return;
    event.preventDefault();
    focusCell(nextRow, nextColumn);
  };
  if (!hasCells) return /* @__PURE__ */ jsx("div", { role: "img", "aria-label": ariaLabel, className, children: /* @__PURE__ */ jsx(ChartEmpty, { children: emptyLabel }) });
  return /* @__PURE__ */ jsxs("div", { className: cn("min-w-0", className), children: [
    /* @__PURE__ */ jsx("div", { className: cn("max-w-full", !compact && "overflow-hidden rounded-2xl border border-border bg-card"), children: /* @__PURE__ */ jsx(ScrollFade, { axis: "x", depth: 32, className: "max-w-full overflow-y-hidden", children: /* @__PURE__ */ jsxs(
      "div",
      {
        ref: gridRef,
        role: "grid",
        "aria-label": ariaLabel,
        className: cn("grid", compact ? "w-full gap-[3px]" : "w-max min-w-full"),
        style: { gridTemplateColumns: compact ? `auto repeat(${columnCount}, minmax(0.625rem, 1fr))` : `minmax(4rem,auto) repeat(${columnCount}, minmax(3.25rem, 1fr))` },
        children: [
          /* @__PURE__ */ jsxs("div", { role: "row", className: "contents", children: [
            /* @__PURE__ */ jsx("span", { role: "columnheader", className: cn(compact ? "" : "sticky left-0 z-10 border-b border-hairline bg-card p-2") }),
            columns.map((column, index) => /* @__PURE__ */ jsx(
              "span",
              {
                role: "columnheader",
                "aria-label": column,
                className: cn(
                  "text-2xs font-medium tabular-nums text-muted-foreground",
                  compact ? "overflow-visible pb-1 leading-none whitespace-nowrap" : "border-b border-hairline p-2 text-center"
                ),
                children: compact && (index % labelEvery !== 0 || index > 0 && columnCount - index < 3) ? "" : column
              },
              `${column}:${index}`
            ))
          ] }),
          rows.map((row, rowIndex) => /* @__PURE__ */ jsxs("div", { role: "row", className: "contents", children: [
            /* @__PURE__ */ jsx("span", { role: "rowheader", className: cn("flex items-center text-2xs font-medium text-muted-foreground", !compact && "sticky left-0 z-10 bg-card", compact ? "pr-1.5 leading-none" : "px-2 py-1", !compact && rowIndex < rowCount - 1 && "border-b border-hairline"), children: compact && rowLabels === "alternate" && rowIndex % 2 === 0 ? /* @__PURE__ */ jsx("span", { className: "sr-only", children: row }) : row }),
            columns.map((column, columnIndex) => {
              const index = rowIndex * columnCount + columnIndex;
              const value = values[index];
              const unavailable = value === null;
              const label = `${row}, ${column}: ${unavailable ? unavailableLabel : valueText(value, formatValue)}`;
              const opacity = unavailable || maxMagnitude === 0 ? 0 : Math.max(0.12, Math.abs(value) / maxMagnitude);
              const empty = !unavailable && value === 0;
              return /* @__PURE__ */ jsx("div", { className: cn("group relative", !compact && "p-1", !compact && rowIndex < rowCount - 1 && "border-b border-hairline"), children: /* @__PURE__ */ jsx(
                "button",
                {
                  ref: (node) => {
                    refs.current[index] = node;
                  },
                  type: "button",
                  role: "gridcell",
                  "aria-label": label,
                  tabIndex: activeRow === rowIndex && activeColumn === columnIndex ? 0 : -1,
                  onFocus: () => setActive({ row: rowIndex, column: columnIndex }),
                  onMouseEnter: () => setHovered({ row: rowIndex, column: columnIndex }),
                  onMouseLeave: () => setHovered(null),
                  onClick: (event) => {
                    event.currentTarget.focus({ preventScroll: true });
                    setActive({ row: rowIndex, column: columnIndex });
                    onSelect?.(rowIndex, columnIndex);
                  },
                  onKeyDown: (event) => moveFocus(event, rowIndex, columnIndex),
                  className: cn(
                    "relative flex w-full items-center justify-center focus-visible:z-20 focus-ring",
                    compact ? cn("aspect-square rounded-sm transition-[box-shadow] hover:ring-1 hover:ring-foreground/50", unavailable ? "border border-dashed border-hairline" : empty && "bg-muted") : cn("h-9 min-w-12 rounded-md border border-hairline text-xs tabular-nums", unavailable ? "border-dashed bg-muted text-muted-foreground" : "hover:border-foreground/60")
                  ),
                  style: unavailable || compact && empty ? void 0 : { backgroundColor: `color-mix(in srgb, ${color} ${opacity * 100}%, transparent)`, color: inks[index] ?? (opacity >= 0.72 ? TONE_TEXT[tone] : "var(--color-foreground)") },
                  title: compact && showReadout ? void 0 : label,
                  children: !compact && /* @__PURE__ */ jsx("span", { className: "max-w-full truncate px-1", children: unavailable ? unavailableLabel : valueText(value, formatValue) })
                }
              ) }, `${rowIndex}:${columnIndex}`);
            })
          ] }, `${row}:${rowIndex}`))
        ]
      }
    ) }) }),
    showReadout && (() => {
      const row = rows[readout.row];
      const column = columns[readout.column];
      const value = data[readout.row]?.[readout.column];
      if (row === void 0 || column === void 0) return null;
      const available = typeof value === "number" && Number.isFinite(value);
      return /* @__PURE__ */ jsxs("p", { "aria-live": "off", className: "mt-2 break-words text-xs text-muted-foreground", children: [
        row,
        " \xB7 ",
        column,
        ": ",
        available ? valueText(value, formatValue) : unavailableLabel
      ] });
    })()
  ] });
}

export { BarChart, DonutChart, Heatmap };
//# sourceMappingURL=chunk-RU362JCZ.js.map
//# sourceMappingURL=chunk-RU362JCZ.js.map