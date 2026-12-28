"use client";
import { linearTicks } from './chunk-47BHZ46V.js';
import { Segmented } from './chunk-AYTO3TLA.js';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from './chunk-76TIYTGK.js';
import { ScrollFade } from './chunk-T43KDVIM.js';
import { cn } from './chunk-QPQLRDFA.js';
import { memo, useId, useState, useMemo, useRef, useCallback } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var TONE_VAR = {
  accent: "var(--color-accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  info: "var(--info)",
  neutral: "var(--color-muted-foreground)"
};
var defaultFormat = (t) => `${Math.round(t * 10) / 10} ms`;
var spanColor = (s) => s.color ?? TONE_VAR[s.tone ?? "accent"];
var markerColor = (m) => m.color ?? (m.tone ? TONE_VAR[m.tone] : "var(--color-foreground)");
var TICKS = 4;
var NO_MARKERS = [];
var EMPTY_ROW = [];
var Lane = /* @__PURE__ */ memo(function Lane2({ track: t, row, openIds, tabbable, axis, markers, formatTime, running, expand, uid, actions }) {
  const ids = openIds.split("\0");
  const open = row.filter((s) => ids.includes(s.id));
  const pct = (at) => Math.min(100, Math.max(0, at / axis * 100));
  return /* @__PURE__ */ jsxs("div", { className: "py-1.5", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsx("div", { className: "w-24 shrink-0 truncate text-xs font-medium text-muted-foreground", children: t.label }),
      /* @__PURE__ */ jsxs("div", { className: "relative h-8 flex-1", children: [
        /* @__PURE__ */ jsx("div", { className: "absolute inset-x-0 bottom-0 h-6 rounded-md bg-muted-soft" }),
        markers.filter((m) => Number.isFinite(m.at) && m.track === t.id).map((m) => /* @__PURE__ */ jsx(
          "span",
          {
            "data-trace-marker": m.id,
            title: `${m.label} \xB7 ${formatTime(m.at)}`,
            className: "absolute inset-y-0 z-1 w-px",
            style: { left: `${pct(m.at)}%`, backgroundColor: markerColor(m) },
            children: /* @__PURE__ */ jsx(
              "span",
              {
                "aria-hidden": true,
                className: "absolute top-px left-1/2 size-1.5 -translate-x-1/2 rotate-45",
                style: { backgroundColor: markerColor(m) }
              }
            )
          },
          m.id
        )),
        row.map((s) => {
          const left = pct(s.start);
          const width = Math.max(pct(s.end ?? axis) - left, 0.4);
          const c = spanColor(s);
          const isOpen = open.includes(s);
          const expandable = s.detail != null;
          const name = `${s.label}, ${formatTime(s.start)} \u2013 ${s.end == null ? running : formatTime(s.end)}${s.end == null ? "" : ` (${formatTime(s.end - s.start)})`}`;
          return /* @__PURE__ */ jsx(
            "button",
            {
              ref: (el) => actions.register(s.id, el),
              type: "button",
              "data-trace-span": s.id,
              "data-open-ended": s.end == null ? "" : void 0,
              tabIndex: tabbable === s.id ? 0 : -1,
              "aria-label": name,
              "aria-description": expandable ? expand : void 0,
              "aria-expanded": expandable ? isOpen : void 0,
              "aria-controls": expandable && isOpen ? `${uid}-${s.id}` : void 0,
              title: name,
              onFocus: () => actions.focus(s.id),
              onClick: () => actions.toggle(s),
              onKeyDown: (e) => actions.keyDown(e, s),
              className: cn(
                // design-ok: a bar on a time axis, square so its ends mark its times
                "yunui-fine-print @container absolute bottom-0 z-2 flex h-6 min-w-0 items-center overflow-hidden rounded-md text-left text-2xs font-medium text-foreground transition-colors focus-ring-inset",
                // the mark that says where it starts: an island inside the bar, never on its edge
                "before:absolute before:inset-y-1 before:left-0.5 before:w-0.5 before:rounded-full before:bg-(--span-ink)",
                s.end == null && "border-r border-dashed",
                expandable ? "cursor-pointer" : "cursor-default"
              ),
              style: {
                left: `${left}%`,
                width: `${width}%`,
                borderColor: c,
                ["--span-ink"]: c,
                // opaque, so the text keeps one contrast and marker lines stay behind it
                backgroundColor: `color-mix(in srgb, ${c} ${isOpen ? 26 : 14}%, var(--color-card))`
              },
              children: /* @__PURE__ */ jsx("span", { className: "truncate pl-2 pr-1.5 @max-[2.5rem]:hidden", children: s.label })
            },
            s.id
          );
        })
      ] })
    ] }),
    open.map((s) => /* @__PURE__ */ jsxs(
      "div",
      {
        id: `${uid}-${s.id}`,
        role: "region",
        "aria-label": s.label,
        className: "relative z-3 mt-1 ml-27 rounded-xl px-3 py-2 text-xs text-muted-foreground",
        style: { backgroundColor: "color-mix(in srgb, var(--color-foreground) 4%, var(--color-card))" },
        children: [
          /* @__PURE__ */ jsxs("div", { className: "mb-1 flex items-center gap-2 font-medium text-foreground", children: [
            /* @__PURE__ */ jsx(
              "span",
              {
                "aria-hidden": true,
                className: "h-2 w-2 shrink-0 rounded-full",
                style: { backgroundColor: spanColor(s) }
              }
            ),
            s.label,
            /* @__PURE__ */ jsxs("span", { className: "font-normal tabular-nums text-muted-foreground", children: [
              formatTime(s.start),
              " \u2013",
              " ",
              s.end == null ? running : formatTime(s.end)
            ] })
          ] }),
          s.detail
        ]
      },
      s.id
    ))
  ] });
});
function TraceTimeline({
  tracks,
  spans,
  markers = NO_MARKERS,
  duration,
  formatTime = defaultFormat,
  label,
  title,
  surface = "plain",
  labels,
  minWidth,
  expanded: expandedProp,
  defaultExpanded,
  onExpandedChange,
  view: viewProp,
  defaultView = "timeline",
  onViewChange,
  className
}) {
  const uid = useId();
  const [expandedState, setExpandedState] = useState(defaultExpanded ?? []);
  const expanded = expandedProp ?? expandedState;
  const [viewState, setViewState] = useState(defaultView);
  const view = viewProp ?? viewState;
  const finite = (n) => n != null && Number.isFinite(n);
  const validSpans = useMemo(
    () => spans.filter((s) => finite(s.start) && (s.end == null || finite(s.end))),
    [spans]
  );
  const axis = useMemo(() => {
    if (finite(duration) && duration > 0) return duration;
    let max = 0;
    for (const s of validSpans) max = Math.max(max, s.end ?? s.start);
    for (const m of markers) if (finite(m.at)) max = Math.max(max, m.at);
    return max || 1;
  }, [duration, validSpans, markers]);
  const byTrack = useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    for (const t of tracks) map.set(t.id, []);
    for (const s of validSpans) map.get(s.track)?.push(s);
    for (const list of map.values()) list.sort((a, b) => a.start - b.start);
    return map;
  }, [tracks, validSpans]);
  const [active, setActive] = useState(null);
  const refs = useRef(/* @__PURE__ */ new Map());
  const firstId = useMemo(() => {
    for (const t of tracks) {
      const first = byTrack.get(t.id)?.[0];
      if (first) return first.id;
    }
    return null;
  }, [tracks, byTrack]);
  const tabbable = active && validSpans.some((s) => s.id === active) ? active : firstId;
  const setExpanded = useCallback(
    (next) => {
      if (expandedProp === void 0) setExpandedState(next);
      onExpandedChange?.(next);
    },
    [expandedProp, onExpandedChange]
  );
  const toggle = (span) => {
    if (span.detail == null) return;
    setExpanded(expanded.includes(span.id) ? expanded.filter((id) => id !== span.id) : [...expanded, span.id]);
  };
  const focusSpan = (id) => {
    if (!id) return;
    setActive(id);
    refs.current.get(id)?.focus();
  };
  const onKeyDown = (e, span) => {
    const row = byTrack.get(span.track) ?? [];
    const i = row.findIndex((s) => s.id === span.id);
    const trackIdx = tracks.findIndex((t) => t.id === span.track);
    const neighbour = (dir) => {
      for (let k = trackIdx + dir; k >= 0 && k < tracks.length; k += dir) {
        const list = byTrack.get(tracks[k].id) ?? [];
        if (!list.length) continue;
        return list.reduce(
          (best, s) => Math.abs(s.start - span.start) < Math.abs(best.start - span.start) ? s : best
        );
      }
      return void 0;
    };
    let target;
    if (e.key === "ArrowRight") target = row[i + 1];
    else if (e.key === "ArrowLeft") target = row[i - 1];
    else if (e.key === "Home") target = row[0];
    else if (e.key === "End") target = row[row.length - 1];
    else if (e.key === "ArrowDown") target = neighbour(1);
    else if (e.key === "ArrowUp") target = neighbour(-1);
    else return;
    e.preventDefault();
    focusSpan(target?.id);
  };
  const setView = (v) => {
    if (viewProp === void 0) setViewState(v);
    onViewChange?.(v);
  };
  const latest = useRef({ toggle, onKeyDown });
  latest.current = { toggle, onKeyDown };
  const actions = useMemo(
    () => ({
      register: (id, el) => {
        if (el) refs.current.set(id, el);
        else refs.current.delete(id);
      },
      focus: setActive,
      toggle: (span) => latest.current.toggle(span),
      keyDown: (event, span) => latest.current.onKeyDown(event, span)
    }),
    []
  );
  const L = {
    view: labels?.view ?? "View",
    timeline: labels?.timeline ?? "Timeline",
    table: labels?.table ?? "Table",
    track: labels?.track ?? "Track",
    span: labels?.span ?? "Span",
    start: labels?.start ?? "Start",
    end: labels?.end ?? "End",
    duration: labels?.duration ?? "Duration",
    marker: labels?.marker ?? "Marker",
    running: labels?.running ?? "running",
    expand: labels?.expand ?? "Press Enter to show details"
  };
  const pct = (t) => Math.min(100, Math.max(0, t / axis * 100));
  const rowLabel = (id) => tracks.find((t) => t.id === id)?.label;
  return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col gap-2", surface === "card" && "rounded-2xl border border-border bg-card p-4", className), role: "group", "aria-label": label, children: [
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center justify-between gap-3", children: [
      title != null ? /* @__PURE__ */ jsx("h3", { className: "m-0 min-w-0 truncate text-sm font-semibold", children: title }) : /* @__PURE__ */ jsx("span", {}),
      /* @__PURE__ */ jsx(
        Segmented,
        {
          "aria-label": L.view,
          options: [{ value: "timeline", label: L.timeline }, { value: "table", label: L.table }],
          value: view,
          onChange: setView,
          className: "shrink-0"
        }
      )
    ] }),
    view === "table" ? /* @__PURE__ */ jsxs(Table, { children: [
      /* @__PURE__ */ jsx(TableHeader, { children: /* @__PURE__ */ jsxs(TableRow, { children: [
        /* @__PURE__ */ jsx(TableHead, { children: L.track }),
        /* @__PURE__ */ jsx(TableHead, { children: L.span }),
        /* @__PURE__ */ jsx(TableHead, { children: L.start }),
        /* @__PURE__ */ jsx(TableHead, { children: L.end }),
        /* @__PURE__ */ jsx(TableHead, { children: L.duration })
      ] }) }),
      /* @__PURE__ */ jsxs(TableBody, { children: [
        tracks.flatMap(
          (t) => (byTrack.get(t.id) ?? []).map((s) => /* @__PURE__ */ jsxs(TableRow, { children: [
            /* @__PURE__ */ jsx(TableCell, { children: t.label }),
            /* @__PURE__ */ jsx(TableCell, { children: s.label }),
            /* @__PURE__ */ jsx(TableCell, { className: "tabular-nums", children: formatTime(s.start) }),
            /* @__PURE__ */ jsx(TableCell, { className: "tabular-nums", children: s.end == null ? L.running : formatTime(s.end) }),
            /* @__PURE__ */ jsx(TableCell, { className: "tabular-nums", children: s.end == null ? "\u2014" : formatTime(s.end - s.start) })
          ] }, s.id))
        ),
        markers.filter((m) => finite(m.at)).map((m) => /* @__PURE__ */ jsxs(TableRow, { children: [
          /* @__PURE__ */ jsx(TableCell, { children: m.track ? rowLabel(m.track) : "\u2014" }),
          /* @__PURE__ */ jsxs(TableCell, { children: [
            L.marker,
            ": ",
            m.label
          ] }),
          /* @__PURE__ */ jsx(TableCell, { className: "tabular-nums", children: formatTime(m.at) }),
          /* @__PURE__ */ jsx(TableCell, { children: "\u2014" }),
          /* @__PURE__ */ jsx(TableCell, { children: "\u2014" })
        ] }, `m-${m.id}`))
      ] })
    ] }) : /* @__PURE__ */ jsx(ScrollFade, { axis: "x", depth: 32, children: /* @__PURE__ */ jsxs("div", { className: "@container relative pr-px", style: { minWidth }, children: [
      /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "pointer-events-none absolute bottom-0 left-27 right-px top-5", children: markers.filter((m) => finite(m.at) && !m.track).map((m) => /* @__PURE__ */ jsx("span", { "data-trace-marker": m.id, className: "absolute inset-y-0 z-1 w-px", style: { left: `${pct(m.at)}%`, backgroundColor: markerColor(m) }, children: /* @__PURE__ */ jsx("span", { className: "absolute left-1/2 top-0 size-1.5 -translate-x-1/2 rotate-45", style: { backgroundColor: markerColor(m) } }) }, m.id)) }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-end gap-3 pb-1", children: [
        /* @__PURE__ */ jsx("div", { className: "w-24 shrink-0" }),
        /* @__PURE__ */ jsx("div", { className: "yunui-fine-print relative h-4 flex-1 text-2xs tabular-nums text-muted-foreground", "aria-hidden": true, children: linearTicks(0, axis, TICKS).map((tick) => /* @__PURE__ */ jsx(
          "span",
          {
            className: cn("absolute top-0 whitespace-nowrap @max-[22rem]:even:hidden", tick > 0 && pct(tick) < 92 && "-translate-x-1/2"),
            style: pct(tick) < 92 ? { left: `${pct(tick)}%` } : { right: 0 },
            children: formatTime(tick)
          },
          tick
        )) })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "flex flex-col", children: tracks.map((t) => {
        const row = byTrack.get(t.id) ?? EMPTY_ROW;
        return /* @__PURE__ */ jsx(
          Lane,
          {
            track: t,
            row,
            openIds: row.filter((s) => s.detail != null && expanded.includes(s.id)).map((s) => s.id).join("\0"),
            tabbable: row.some((s) => s.id === tabbable) ? tabbable : null,
            axis,
            markers,
            formatTime,
            running: L.running,
            expand: L.expand,
            uid,
            actions
          },
          t.id
        );
      }) })
    ] }) }),
    view === "timeline" && markers.some((m) => finite(m.at)) && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-x-4 gap-y-1", children: markers.filter((m) => finite(m.at)).map((m) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 text-xs text-muted-foreground", children: [
      /* @__PURE__ */ jsx(
        "span",
        {
          "aria-hidden": true,
          className: "h-1.5 w-1.5 shrink-0 rotate-45",
          style: { backgroundColor: markerColor(m) }
        }
      ),
      /* @__PURE__ */ jsx("span", { children: m.label }),
      /* @__PURE__ */ jsx("span", { className: "font-medium tabular-nums text-soft", children: formatTime(m.at) })
    ] }, m.id)) })
  ] });
}

export { TraceTimeline };
//# sourceMappingURL=chunk-52G2BBUS.js.map
//# sourceMappingURL=chunk-52G2BBUS.js.map